import { AuthenticationError, BadRequestError, DataLegionError, type FixedStatusError, InsufficientCreditsError, NotFoundError, PermissionDeniedError, RateLimitError, RequestTimeoutError, ServerError, ValidationError } from './error.js';
import { VERSION } from './version.js';
import type { BulkCompanyEnrichResponse, BulkPersonEnrichResponse, CleanParams, ClientOptions, CompanyBulkEnrichParams, CompanyDiscoverResponse, CompanyEnrichParams, CompanyMatchesResponse, CompanyResponse, CountParams, CountResponse, CreditsResponse, DataIssueReportResponse, DiscoverParams, DynamicBulkEnrichParams, DynamicBulkPersonEnrichResponse, EmailHashResponse, ErrorResponse, FieldCleanResponse, HashEmailParams, HealthResponse, PersonBulkEnrichParams, PersonDiscoverResponse, PersonEnrichParams, PersonMatchesResponse, PersonResponse, ReportParams, SearchParams, UsageParams, UsageResponse, ValidateParams, ValidationResponse } from './types.js';

const DEFAULT_BASE_URL = 'https://api.datalegion.ai';
const DEFAULT_TIMEOUT = 60_000;

/**
 * The endpoints the API mirrors under `/sandbox/` (sample records, no credits). A client created with
 * `sandbox: true` sends these there; everything else (utilities, reports, health, dynamic bulk) has no sandbox.
 */
export const SANDBOX_PATHS: ReadonlySet<string> = new Set(
  ['person', 'company'].flatMap((entity) => ['enrich', 'enrich/bulk', 'search', 'search/count', 'discover'].map((op) => `/${entity}/${op}`)),
);

// The error class for each status with its own class; any other 5xx is a ServerError and
// anything else the base DataLegionError.
const STATUS_ERRORS: Partial<Record<number, FixedStatusError>> = {
  400: BadRequestError,
  401: AuthenticationError,
  402: InsufficientCreditsError,
  403: PermissionDeniedError,
  404: NotFoundError,
  408: RequestTimeoutError,
  422: ValidationError,
  429: RateLimitError,
};

/**
 * Strip `undefined` values from an object so they are not serialised as JSON
 * `null`.  This keeps request payloads clean.
 */
const stripUndefined = (obj: Record<string, unknown>): Record<string, unknown> => {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      out[key] = value;
    }
  }
  return out;
};

/**
 * Parse a numeric response header, returning `null` for a missing, empty, or
 * non-numeric value. Numeric headers can legitimately be non-numeric — e.g.
 * `Credits-Remaining: unlimited` on an unlimited contract — and must surface as
 * `null`, not `NaN` (mirrors the Python SDK's `_safe_int`).
 */
const numHeader = (headers: Headers, name: string): number | null => {
  const value = headers.get(name);
  if (value === null || value.trim() === '') {
    return null;
  }
  const n = Number(value);
  return Number.isNaN(n) ? null : n;
};

/** Person-related API methods. */
export class PersonResource {
  /** @internal */
  private _client: DataLegion;

  /** @internal */
  constructor(client: DataLegion) {
    this._client = client;
  }

  /**
   * Enrich a person by email, phone, social URL, name+location, or other
   * identifiers.
   *
   * Returns the one best match.
   */
  async enrich(params: PersonEnrichParams): Promise<PersonResponse> {
    const data = await this._client._request<PersonMatchesResponse>('POST', '/person/enrich', params);
    // Defensive: the API 404s on no match (thrown in _request before here), so a
    // 200 always has a match. Guard the invariant to avoid an opaque TypeError.
    const first = data.matches?.[0];
    if (!first) {
      throw new NotFoundError('not_found', 'No person found matching the provided parameters.');
    }
    return first.person;
  }

  /** Search for people: exactly one of `filters` (the record's own field names), `sql` or `es_query`. */
  async search(params: SearchParams): Promise<PersonMatchesResponse> {
    return this._client._request<PersonMatchesResponse>('POST', '/person/search', params);
  }

  /**
   * Count the people a search would match, without returning records. Free. Takes what `search` takes (exactly
   * one of `filters`, `sql` or `es_query`); `total` is rounded and `total_status` says how to read it.
   */
  async count(params: CountParams): Promise<CountResponse> {
    return this._client._request<CountResponse>('POST', '/person/search/count', params);
  }

  /** Discover people using a natural language query. */
  async discover(params: DiscoverParams): Promise<PersonDiscoverResponse> {
    return this._client._request<PersonDiscoverResponse>('POST', '/person/discover', params);
  }

  /** Enrich multiple people in a single request (1-50 items). */
  async bulkEnrich(params: PersonBulkEnrichParams): Promise<BulkPersonEnrichResponse> {
    return this._client._request<BulkPersonEnrichResponse>('POST', '/person/enrich/bulk', params);
  }

  /**
   * Bulk-enrich people by LinkedIn URL, returning only phones/emails (1-50 items).
   *
   * A focused, high-throughput contact-enrichment endpoint. Each item is
   * `{ social_url, fields, metadata? }` where `fields` accepts ONLY the contact
   * groups `"phones"` and/or `"emails"`; `metadata` is echoed back. Each item is
   * billed to the credit pool entitling its requested group(s).
   */
  async dynamicBulkEnrich(params: DynamicBulkEnrichParams): Promise<DynamicBulkPersonEnrichResponse> {
    return this._client._request<DynamicBulkPersonEnrichResponse>('POST', '/dynamic/person/enrich/bulk', params);
  }
}

/** Company-related API methods. */
export class CompanyResource {
  /** @internal */
  private _client: DataLegion;

  /** @internal */
  constructor(client: DataLegion) {
    this._client = client;
  }

  /**
   * Enrich a company by domain, name, LinkedIn ID, social URL, or ticker.
   *
   * Returns the one best match.
   */
  async enrich(params: CompanyEnrichParams): Promise<CompanyResponse> {
    const data = await this._client._request<CompanyMatchesResponse>('POST', '/company/enrich', params);
    // Defensive: the API 404s on no match (thrown in _request before here), so a
    // 200 always has a match. Guard the invariant to avoid an opaque TypeError.
    const first = data.matches?.[0];
    if (!first) {
      throw new NotFoundError('not_found', 'No company found matching the provided parameters.');
    }
    return first.company;
  }

  /** Search for companies: exactly one of `filters` (the record's own field names), `sql` or `es_query`. */
  async search(params: SearchParams): Promise<CompanyMatchesResponse> {
    return this._client._request<CompanyMatchesResponse>('POST', '/company/search', params);
  }

  /**
   * Count the companies a search would match, without returning records. Free. Takes what `search` takes (exactly
   * one of `filters`, `sql` or `es_query`); `total` is rounded and `total_status` says how to read it.
   */
  async count(params: CountParams): Promise<CountResponse> {
    return this._client._request<CountResponse>('POST', '/company/search/count', params);
  }

  /** Discover companies using a natural language query. */
  async discover(params: DiscoverParams): Promise<CompanyDiscoverResponse> {
    return this._client._request<CompanyDiscoverResponse>('POST', '/company/discover', params);
  }

  /** Enrich multiple companies in a single request (1-50 items). */
  async bulkEnrich(params: CompanyBulkEnrichParams): Promise<BulkCompanyEnrichResponse> {
    return this._client._request<BulkCompanyEnrichResponse>('POST', '/company/enrich/bulk', params);
  }
}

/** The team's credits. */
export class CreditsResource {
  /** @internal */
  private _client: DataLegion;

  /** @internal */
  constructor(client: DataLegion) {
    this._client = client;
  }

  /** The team's remaining credits, per contract. Free. */
  async balance(): Promise<CreditsResponse> {
    return this._client._request<CreditsResponse>('GET', '/credits');
  }

  /** Items and credits used over a period, by endpoint and by status. Free. */
  async usage(params: UsageParams = {}): Promise<UsageResponse> {
    const query = new URLSearchParams(
      Object.entries(params)
        .filter((entry): entry is [string, Date | string] => entry[1] instanceof Date || typeof entry[1] === 'string')
        .map(([name, value]) => [name, value instanceof Date ? value.toISOString().slice(0, 10) : value]),
    ).toString();
    return this._client._request<UsageResponse>('GET', `/credits/usage${query ? `?${query}` : ''}`);
  }
}

/** Utility API methods. */
export class UtilityResource {
  /** @internal */
  private _client: DataLegion;

  /** @internal */
  constructor(client: DataLegion) {
    this._client = client;
  }

  /** Clean and normalise one or more fields. */
  async clean(params: CleanParams): Promise<FieldCleanResponse> {
    return this._client._request<FieldCleanResponse>('POST', '/utility/clean', params);
  }

  /** Hash an email address (SHA-256, SHA-1, MD5). */
  async hashEmail(params: HashEmailParams): Promise<EmailHashResponse> {
    return this._client._request<EmailHashResponse>('POST', '/utility/hash/email', params);
  }

  /** Validate input data and receive errors, warnings, and suggestions. */
  async validate(params: ValidateParams): Promise<ValidationResponse> {
    return this._client._request<ValidationResponse>('POST', '/utility/validate', params);
  }

  /** Report a data-quality issue with a person record. */
  async reportPerson(params: ReportParams): Promise<DataIssueReportResponse> {
    return this._client._request<DataIssueReportResponse>('POST', '/utility/report/person', params);
  }

  /** Report a data-quality issue with a company record. */
  async reportCompany(params: ReportParams): Promise<DataIssueReportResponse> {
    return this._client._request<DataIssueReportResponse>('POST', '/utility/report/company', params);
  }

  /** A report your team submitted, with its status. Another team's report is not found. Free. */
  async reportStatus(reportId: number): Promise<DataIssueReportResponse> {
    return this._client._request<DataIssueReportResponse>('GET', `/utility/report/${Math.trunc(reportId)}`);
  }
}

/** The error for an error response. */
const errorFor = (status: number, errorBody: ErrorResponse): DataLegionError => {
  const errorCode = errorBody?.error ?? 'api_error';
  const errorMessage = errorBody?.message ?? `API request failed with status ${status}`;
  const errorDetails = (errorBody?.details as Record<string, unknown> | unknown[] | null) ?? null;

  const ErrorClass = STATUS_ERRORS[status];
  if (ErrorClass) {
    return new ErrorClass(errorCode, errorMessage, errorDetails);
  }
  if (status >= 500) {
    return new ServerError(status, errorCode, errorMessage, errorDetails);
  }
  return new DataLegionError(status, errorCode, errorMessage, errorDetails);
};

// Answers no credits were spent on: a rate limit, and the API not taking requests
const RETRY_STATUSES = new Set([429, 503]);
// Our limits can run by the month: a longer wait is no wait at all
const LONGEST_WAIT_MS = 60_000;

/** A connection the API refused: nothing reached it, so nothing was charged. */
class RefusedConnection extends Error {
  constructor(readonly error: DataLegionError) {
    super(error.message);
  }
}

// Node puts the code on the error's cause, Bun on the error itself
const refused = (err: unknown): boolean => {
  const failed = err as { code?: string; cause?: { code?: string } } | null;
  return failed?.code === 'ECONNREFUSED' || failed?.cause?.code === 'ECONNREFUSED';
};

/**
 * Milliseconds to wait before trying again, or `null` when the answer is final.
 *
 * `response` null is a refused connection. A 500, 502, 504 or a timeout is never tried again, since
 * it may have been charged. A wait that would end after `deadline` is none.
 */
const retryWait = (
  attempt: number,
  retries: number,
  response: Response | null,
  deadline: number,
): number | null => {
  if (attempt >= retries) { return null; }
  if (response && !RETRY_STATUSES.has(response.status)) { return null; }
  const asked = response ? numHeader(response.headers, 'Retry-After') : null;
  const wait = asked !== null ? asked * 1000 : 1000 * 2 ** attempt;
  if (wait > LONGEST_WAIT_MS || Date.now() + wait > deadline) { return null; }
  return wait;
};

const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * TypeScript client for the Data Legion API.
 *
 * Every API method rejects with a {@link DataLegionError} subclass for an error response: `BadRequestError`
 * (400), `AuthenticationError` (401), `InsufficientCreditsError` (402), `PermissionDeniedError` (403),
 * `NotFoundError` (404, no match), `RequestTimeoutError` (408), `ValidationError` (422), `RateLimitError` (429),
 * `ServerError` (5xx) and `DataLegionError` itself for any other status. A request that times out or cannot
 * connect rejects with a `DataLegionError` whose status is 0 and error `timeout` or `connection_error`.
 */
export class DataLegion {
  /** Person Enrichment, Search and Discover. */
  readonly person: PersonResource;

  /** Company Enrichment, Search and Discover. */
  readonly company: CompanyResource;

  /** Data cleaning, hashing, validation, and data-issue reporting utilities. */
  readonly utility: UtilityResource;

  /** The team's credits. */
  readonly credits: CreditsResource;

  /** `Request-ID` header from the most recent API response. */
  requestId: string | null = null;

  /** `Credits-Used` header from the most recent API response. */
  creditsUsed: number | null = null;

  /** `Credits-Remaining` header from the most recent API response. */
  creditsRemaining: number | null = null;

  /** `Contract-ID` header from the most recent API response. */
  contractId: string | null = null;

  /** `RateLimit-Limit` header — requests quota in the current time window. */
  rateLimitLimit: number | null = null;

  /** `RateLimit-Remaining` header — remaining requests in the current window. */
  rateLimitRemaining: number | null = null;

  /** `RateLimit-Reset` header — Unix timestamp when the current window resets. */
  rateLimitReset: number | null = null;

  /** `RateLimit-Policy` header — the rate limit policy string. */
  rateLimitPolicy: string | null = null;

  /** `Retry-After` header — seconds to wait before retrying (set on 429 responses). */
  retryAfter: number | null = null;

  /** `Correlation-ID` header — echoed back when sent by the client. */
  correlationId: string | null = null;

  /**
   * `Total-Count-Status` header (search/discover only): how the response
   * `total` was derived — `"exact"`, `"estimate"` (the count ran out of time or
   * failed: a lower bound), or `"page"` (nothing counted reaches this page).
   */
  totalCountStatus: string | null = null;

  /**
   * `Search-Warning` header (search/discover only): why a filter was flagged
   * (for example an industry name no stored value matches) and what to change.
   * `null` when the search had nothing to say.
   */
  searchWarning: string | null = null;

  /** @internal */
  private _apiKey: string;

  /** @internal */
  private _baseURL: string;

  /** @internal */
  private _timeout: number;

  /** @internal */
  private _defaultHeaders: Record<string, string>;

  /** @internal */
  private _sandbox: boolean;

  /** @internal */
  private _maxRetries: number;

  /**
   * Create a new Data Legion client.
   *
   * ```ts
   * const client = new DataLegion({ apiKey: 'legion_...' });
   * ```
   *
   * If `apiKey` is omitted the client reads `DATALEGION_API_KEY` from the
   * environment (Node.js only).
   *
   * @throws DataLegionError (`missing_api_key`) when no key is given or set.
   */
  constructor(options: ClientOptions = {}) {
    // Trimmed: a key read from a file or pasted with a newline is otherwise refused
    const apiKey = (options.apiKey ?? process.env.DATALEGION_API_KEY)?.trim();

    if (!apiKey) {
      throw new DataLegionError(
        0,
        'missing_api_key',
        'An API key must be provided via the `apiKey` option or the DATALEGION_API_KEY environment variable.',
      );
    }

    this._apiKey = apiKey;
    this._baseURL = (options.baseURL ?? DEFAULT_BASE_URL).replace(/\/$/, '');
    this._timeout = options.timeout ?? DEFAULT_TIMEOUT;
    this._defaultHeaders = options.defaultHeaders ?? {};
    this._sandbox = options.sandbox ?? false;
    this._maxRetries = Math.max(0, options.maxRetries ?? 0);

    this.company = new CompanyResource(this);
    this.person = new PersonResource(this);
    this.utility = new UtilityResource(this);
    this.credits = new CreditsResource(this);
  }

  /**
   * Check API health.
   *
   * This is the only endpoint that does not require authentication.
   */
  async health(): Promise<HealthResponse> {
    return this._request<HealthResponse>('GET', '/health');
  }

  /**
   * Capture the observability headers from a response onto the client.
   * `Headers.get()` is case-insensitive per the fetch spec.
   *
   * @internal
   */
  private _captureHeaders(headers: Headers): void {
    this.requestId = headers.get('Request-ID');
    this.creditsUsed = numHeader(headers, 'Credits-Used');
    this.creditsRemaining = numHeader(headers, 'Credits-Remaining');
    this.contractId = headers.get('Contract-ID');
    this.rateLimitLimit = numHeader(headers, 'RateLimit-Limit');
    this.rateLimitRemaining = numHeader(headers, 'RateLimit-Remaining');
    this.rateLimitReset = numHeader(headers, 'RateLimit-Reset');
    this.rateLimitPolicy = headers.get('RateLimit-Policy');
    this.retryAfter = numHeader(headers, 'Retry-After');
    this.correlationId = headers.get('Correlation-ID');
    this.totalCountStatus = headers.get('Total-Count-Status');
    this.searchWarning = headers.get('Search-Warning');
  }

  /**
   * Send a request to the Data Legion API and return the parsed JSON body.
   *
   * @internal - consumers should use the resource methods instead.
   */
  async _request<T>(
    method: 'GET' | 'POST',
    path: string,
    body?: object,
  ): Promise<T> {
    const url = `${this._baseURL}${this._sandbox && SANDBOX_PATHS.has(path) ? `/sandbox${path}` : path}`;

    const headers: Record<string, string> = {
      Accept: 'application/json',
      'API-Key': this._apiKey,
      'User-Agent': `datalegion-node/${VERSION}`,
      ...this._defaultHeaders,
    };

    // Never followed: a redirect would carry the key to another host. Not 'error', which fails every
    // request on Cloudflare Workers
    const init: RequestInit = { headers, method, redirect: 'manual' };

    if (body !== undefined) {
      headers['Content-Type'] = 'application/json';
      init.body = JSON.stringify(stripUndefined(body as Record<string, unknown>));
    }

    // The whole call, waits included, ends within the timeout
    const deadline = Date.now() + this._timeout;
    for (let attempt = 0; ; attempt++) {
      let answer: { response: Response; data: unknown } | null = null;
      let wait: number | null;
      try {
        answer = await this._attempt(url, init, deadline, method, path);
        if (answer.response.ok) { return answer.data as T; }
        // A browser hides the redirect: status 0, no Location
        if (answer.response.type === 'opaqueredirect') {
          throw new DataLegionError(0, 'redirect', 'The API answered with a redirect, which the client never follows, since it would send your key there. Use the final address as baseURL.');
        }
        if (answer.response.status >= 300 && answer.response.status < 400) {
          throw new DataLegionError(
            answer.response.status,
            'redirect',
            `The API answered with a redirect${answer.response.headers.get('Location') ? ` to ${answer.response.headers.get('Location')}` : ''}, which the client never follows, since it would send your key there. Use the final address as baseURL.`,
          );
        }
        wait = retryWait(attempt, this._maxRetries, answer.response, deadline);
      } catch (err: unknown) {
        if (!(err instanceof RefusedConnection)) { throw err; }
        wait = retryWait(attempt, this._maxRetries, null, deadline);
        if (wait === null) { throw err.error; }
      }
      if (wait === null && answer) {
        throw errorFor(answer.response.status, answer.data as ErrorResponse);
      }
      await sleep(wait ?? 0);
    }
  }

  /**
   * One attempt: the response and its parsed body, aborted at the deadline. The signal stays attached
   * through the body read, so a response that streams its headers and then stalls is still bounded.
   *
   * @internal
   */
  private async _attempt(
    url: string,
    init: RequestInit,
    deadline: number,
    method: string,
    path: string,
  ): Promise<{ response: Response; data: unknown }> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), Math.max(deadline - Date.now(), 0));
    let response: Response;
    let rawBody: string;
    try {
      response = await fetch(url, { ...init, signal: controller.signal });
      this._captureHeaders(response.headers);
      rawBody = await response.text();
    } catch (err: unknown) {
      if (err instanceof Error && err.name === 'AbortError') {
        throw new DataLegionError(
          0,
          'timeout',
          `Request to ${method} ${path} timed out after ${this._timeout}ms`,
        );
      }
      const error = new DataLegionError(
        0,
        'connection_error',
        `Failed to connect to ${url}: ${(err as Error).message}`,
      );
      throw refused(err) ? new RefusedConnection(error) : error;
    } finally {
      clearTimeout(timer);
    }

    // Parse the body as JSON, falling back to a raw-text error shape (covers an
    // empty body or a malformed body sent with a JSON content-type).
    let data: unknown;
    try {
      data = rawBody ? JSON.parse(rawBody) : {};
    } catch {
      data = { error: 'unknown', message: rawBody };
    }
    return { data, response };
  }
}
