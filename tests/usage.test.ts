// credits.usage and utility.reportStatus: what they send and read. No live API.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DataLegion, NotFoundError } from '../src/index';

const USAGE = {
  period: { end_date: '2026-11-30', start_date: '2026-11-01' },
  summary: {
    by_endpoint: { '/person/enrich': 12 },
    by_status_code: { 200: 9, 404: 3 },
    total_credits_used: 9,
    total_requests: 12,
  },
};
const REPORT = {
  created_at: '2026-11-02T10:00:00Z',
  field: 'job_title',
  issue_level: 'field',
  issue_type: 'wrong_value',
  legion_id: 'abc',
  report_id: 7,
  status: 'received',
  subject_type: 'person',
};

const urls = (): string[] => {
  const seen: string[] = [];
  vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
    const url = input instanceof Request ? input.url : input.toString();
    seen.push(url);
    const json = (status: number, body: unknown): Response =>
      new Response(JSON.stringify(body), { headers: { 'Content-Type': 'application/json' }, status });
    if (url.includes('/credits/usage')) { return Promise.resolve(json(200, USAGE)); }
    if (url.endsWith('/utility/report/7')) { return Promise.resolve(json(200, REPORT)); }
    return Promise.resolve(json(404, { error: 'not_found', message: 'Report not found' }));
  });
  return seen;
};

const client = (): DataLegion => new DataLegion({ apiKey: 'legion_test', baseURL: 'https://api.test' });

describe('usage and report status', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('sends only the dates given and reads the summary', async () => {
    const seen = urls();
    const usage = await client().credits.usage({ start_date: '2026-11-01' });
    await client().credits.usage();
    await client().credits.usage({ end_date: new Date(Date.UTC(2026, 10, 30)) });
    expect(seen).toEqual([
      'https://api.test/credits/usage?start_date=2026-11-01',
      'https://api.test/credits/usage',
      'https://api.test/credits/usage?end_date=2026-11-30',
    ]);
    expect([usage.summary.total_credits_used, usage.period.end_date]).toEqual([9, '2026-11-30']);
  });

  it("reads a report's status, and another team's is not found", async () => {
    urls();
    expect((await client().utility.reportStatus(7)).status).toBe('received');
    await expect(client().utility.reportStatus(8)).rejects.toBeInstanceOf(NotFoundError);
  });
});
