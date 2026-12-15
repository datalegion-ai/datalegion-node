// The key: trimmed, and never sent on to another host by a redirect. No live API.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DataLegion, DataLegionError } from '../src/index';

describe('the API key', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('is trimmed, and a blank one is missing', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('{"status":"ok"}', { status: 200 }));
    await new DataLegion({ apiKey: ' legion_test\n' }).health();
    const headers = fetchMock.mock.calls[0]?.[1]?.headers as Record<string, string>;
    expect(headers['API-Key']).toBe('legion_test');
    expect(() => new DataLegion({ apiKey: '  \n' })).toThrow(DataLegionError);
  });

  it('is never sent on by a redirect: the client asks fetch not to follow, and stops at a 3xx', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(null, { headers: { Location: 'https://elsewhere.example/health' }, status: 307 }),
    );
    const call = new DataLegion({ apiKey: 'legion_test', maxRetries: 2 }).health();
    await expect(call).rejects.toMatchObject({ error: 'redirect', statusCode: 307 });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0]?.[1]?.redirect).toBe('manual');
  });
});
