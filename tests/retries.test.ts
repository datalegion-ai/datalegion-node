// maxRetries: what is tried again, how long it waits, and that off means off. No live API.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DataLegion, DataLegionError, RateLimitError, ServerError } from '../src/index';

const refused = (): Error => Object.assign(new TypeError('fetch failed'), { cause: { code: 'ECONNREFUSED' } });
const bunRefused = (): Error => Object.assign(new TypeError('Unable to connect'), { code: 'ECONNREFUSED' });
const reset = (): Error => Object.assign(new TypeError('fetch failed'), { cause: { code: 'ECONNRESET' } });

const answers = (steps: (number | 'refused' | 'reset' | 'bun')[], retryAfter?: string): { calls: () => number } => {
  let n = 0;
  vi.spyOn(globalThis, 'fetch').mockImplementation(() => {
    const step = steps[Math.min(n, steps.length - 1)];
    n += 1;
    if (step === 'refused') { return Promise.reject(refused()); }
    if (step === 'reset') { return Promise.reject(reset()); }
    if (step === 'bun') { return Promise.reject(bunRefused()); }
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (retryAfter) { headers['Retry-After'] = retryAfter; }
    return Promise.resolve(new Response(JSON.stringify(step === 200 ? { status: 'ok' } : { error: 'x' }), { headers, status: step }));
  });
  return { calls: () => n };
};

const client = (options: { maxRetries?: number; timeout?: number } = {}): DataLegion =>
  new DataLegion({ apiKey: 'legion_test', ...options });

/** The call's outcome and the time its waits took on the fake clock. */
const run = async (call: Promise<unknown>): Promise<{ outcome: unknown; waited: number }> => {
  const start = Date.now();
  const settled = call.then((value) => ({ value }), (error: unknown) => ({ error }));
  await vi.runAllTimersAsync();
  const outcome = await settled;
  return { outcome, waited: Date.now() - start };
};

describe('maxRetries', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it.each([429, 503, 'refused'] as const)('is off by default: one call for %s', async (first) => {
    const { calls } = answers([first, 200]);
    const { outcome, waited } = await run(client().health());
    expect((outcome as { error: unknown }).error).toBeInstanceOf(DataLegionError);
    expect([calls(), waited]).toEqual([1, 0]);
  });

  it.each([429, 503, 'refused', 'bun'] as const)('tries %s again, after 1 then 2 seconds', async (first) => {
    const { calls } = answers([first, first, 200]);
    const { outcome, waited } = await run(client({ maxRetries: 2 }).health());
    expect(outcome).toEqual({ value: { status: 'ok' } });
    expect([calls(), waited]).toEqual([3, 3000]);
  });

  it.each([500, 502, 504, 408, 402, 400, 'reset'] as const)('never tries %s again: it may have been charged', async (status) => {
    const { calls } = answers([status, 200]);
    const { outcome, waited } = await run(client({ maxRetries: 2 }).health());
    expect((outcome as { error: unknown }).error).toBeInstanceOf(DataLegionError);
    expect([calls(), waited]).toEqual([1, 0]);
  });

  it('waits as Retry-After asks, then gives up after maxRetries', async () => {
    const { calls } = answers([429], '7');
    const { outcome, waited } = await run(client({ maxRetries: 2 }).health());
    expect((outcome as { error: unknown }).error).toBeInstanceOf(RateLimitError);
    expect([calls(), waited]).toEqual([3, 14_000]);
  });

  it('rejects at once when a wait would pass the timeout: a 42-second wait, a 10-second timeout', async () => {
    const { calls } = answers([429, 200], '42');
    const { outcome, waited } = await run(client({ maxRetries: 2, timeout: 10_000 }).health());
    expect((outcome as { error: unknown }).error).toBeInstanceOf(RateLimitError);
    expect([calls(), waited]).toEqual([1, 0]);
  });

  it('rejects at once on a wait over a minute', async () => {
    const { calls } = answers([429, 200], '3600');
    const { outcome, waited } = await run(client({ maxRetries: 2, timeout: 7_200_000 }).health());
    expect((outcome as { error: unknown }).error).toBeInstanceOf(RateLimitError);
    expect([calls(), waited]).toEqual([1, 0]);
  });

  it('keeps the waits together inside the timeout', async () => {
    const { calls } = answers([503], '6');
    const { outcome, waited } = await run(client({ maxRetries: 5, timeout: 20_000 }).health());
    expect((outcome as { error: unknown }).error).toBeInstanceOf(ServerError);
    expect([calls(), waited]).toEqual([4, 18_000]);
  });

  it('cuts a slow attempt after a wait at the timeout: the whole call stays inside it', async () => {
    let n = 0;
    vi.spyOn(globalThis, 'fetch').mockImplementation((_url, init) => {
      n += 1;
      if (n === 1) {
        return Promise.resolve(new Response('{}', { headers: { 'Retry-After': '6' }, status: 503 }));
      }
      return new Promise((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => reject(Object.assign(new Error('aborted'), { name: 'AbortError' })));
      });
    });
    const { outcome, waited } = await run(client({ maxRetries: 2, timeout: 10_000 }).health());
    expect((outcome as { error: DataLegionError }).error.error).toBe('timeout');
    expect(waited).toBe(10_000);
  });
});
