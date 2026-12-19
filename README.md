<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://www.datalegion.ai/logo-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="https://www.datalegion.ai/logo-light.svg">
    <img alt="Data Legion" src="https://www.datalegion.ai/logo-light.svg" width="260">
  </picture>
</p>

<h1 align="center">Data Legion Node.js SDK</h1>

<p align="center">
  <a href="https://github.com/datalegion-ai/datalegion-node/actions/workflows/test.yml"><img src="https://github.com/datalegion-ai/datalegion-node/actions/workflows/test.yml/badge.svg" alt="Tests"></a>&nbsp;&nbsp;
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue.svg" alt="License: MIT"></a>&nbsp;&nbsp;
  <a href="https://nodejs.org"><img src="https://img.shields.io/badge/node-%3E%3D22-brightgreen.svg" alt="Node.js"></a>
</p>

TypeScript client for the [Data Legion API](https://www.datalegion.ai/docs). Provides typed access to the Person and Company Enrichment, Bulk Enrichment, Search and Discover endpoints, and the utility endpoints.

- Zero external dependencies -- uses built-in `fetch` (Node.js 22+)
- Full TypeScript type definitions for all request and response objects
- Async-only API

## Installation

```bash
npm install datalegion
```

## Quick Start

```typescript
import DataLegion from 'datalegion';

const client = new DataLegion({ apiKey: 'legion_...' });
```

Or set the `DATALEGION_API_KEY` environment variable and omit the constructor argument:

```typescript
const client = new DataLegion();
```

## Person Enrichment

Look up a person by email, phone, social URL, name + location, or other identifiers.

The people in these examples are made up, so a live lookup will usually find nobody, and a miss costs nothing. Start in the [sandbox](#sandbox), which answers any address with a sample record and uses no credits:

```typescript
const sandbox = new DataLegion({ apiKey: 'legion_...', sandbox: true });
const sample = await sandbox.person.enrich({ email: 'john@example.com' });
console.log(sample.full_name); // a sample record
```

Then look up someone you know:

```typescript
const person = await client.person.enrich({ email: 'john@example.com' });
console.log(person.full_name);
console.log(person.job_title, 'at', person.company_name);

// Enrich a US healthcare provider by NPI (your plan must include NPI)
const provider = await client.person.enrich({ npi: '1234567893' });
console.log(provider.npi, provider.npi_primary_taxonomy_code, provider.npi_credentials);
console.log(provider.npi_taxonomies?.[0]?.classification);
```

## Person Search

Search with exactly one of `filters`, `sql` or `es_query`. `limit` is optional: without it the API returns one result (max 100).

`filters` uses the record's own field names, the ones every response carries. A value or a list (any of them), `{ gte, lte }` for a range, `{ exists: true }` for a filled field; every field given must hold.

```typescript
const results = await client.person.search({
  filters: { job_title: ['vp of sales', 'head of sales'], state_code: 'TX' },
  limit: 10,
});

console.log(`Found ${results.total} people`);
for (const match of results.matches) {
  console.log(match.person.full_name, '-', match.person.job_title);
}
```

Location fields (`city`, `state`, `state_code`) come with contact data; on a plan without it, a filter on them is refused with a 400.

Combine sets of fields with `{ and: [...] }`, `{ or: [...] }` or `{ not: {...} }`, and search the profile text with a Boolean `keywords` string (`AND`, `OR`, `NOT` in capitals, "quoted phrases", parentheses):

```typescript
await client.person.search({
  filters: {
    and: [
      { keywords: '("data engineer" OR "analytics engineer") AND python NOT intern' },
      { or: [{ state_code: 'TX' }, { city: 'boston' }] },
    ],
  },
  limit: 10,
});
```

### SQL, query objects and cursors

`sql` takes a `SELECT * FROM people WHERE ...` statement (no `LIMIT` or `OFFSET`: use `limit` and `offset`). `es_query` takes an Elasticsearch-style query object: `bool` (`must`, `should`, `filter`, `must_not`), `term`, `terms`, `match`, `match_phrase`, `range`, `exists`, `prefix`, `wildcard` and `nested`, on the response's own field names. The older `query` parameter still works.

```typescript
await client.person.search({ sql: "SELECT * FROM people WHERE company_name ILIKE '%google%'", limit: 10 });
await client.person.search({
  es_query: { bool: { filter: [{ term: { company_name: 'google' } }, { match: { job_title: 'engineer' } }] } },
  limit: 100,
});
```

For deep paging and exports, send each page's `next_cursor` back as `cursor` (instead of `offset`). The last page has no `next_cursor`. Each record returned costs a credit, so cap how many you collect. A cursor belongs to one search on one dataset build, so after a new build, start again from the first page.

```typescript
const filters = { state_code: 'OH' };
let page = await client.person.search({ filters, limit: 100 });
const people = [...page.matches];
while (page.next_cursor && people.length < 1000) {
  page = await client.person.search({ cursor: page.next_cursor, filters, limit: 100 });
  people.push(...page.matches);
}
```

Company search takes the same inputs and `cursor`.

## Person Discover

Search for people using natural language.

```typescript
const results = await client.person.discover({
  query: 'engineers in San Francisco who worked at Google',
  limit: 10,
});

for (const match of results.matches) {
  console.log(match.person.full_name);
}

// How the query was read: each condition the search applied (on a page with records)
for (const condition of results.interpretation?.conditions ?? []) {
  console.log(condition.fields, condition.value, condition.excluded, condition.asked);
}
```

A page with records says how the query was read: each condition the search applied, the record fields it reads, its values and the query's own words. Check it before paging on.

For the next page, send `next_cursor` back as `cursor` with the same `query`: it reruns the same search, past 10,000 results too. Company discover pages the same way.

```typescript
const query = 'engineers in San Francisco who worked at Google';
let page = await client.person.discover({ limit: 100, query });
const people = [...page.matches];
while (page.next_cursor && people.length < 1000) { // each record costs a credit
  page = await client.person.discover({ cursor: page.next_cursor, limit: 100, query });
  people.push(...page.matches);
}
```

## Company Enrichment

Look up a company by domain, name, LinkedIn ID, social URL, or ticker symbol.

```typescript
const company = await client.company.enrich({ domain: 'google.com' });
console.log(company.name?.cleaned);
console.log(company.industry, '-', company.size);
console.log('Employees:', company.legion_employee_count); // a Premium field: absent on a plan without it
```

## Company Search

Search for companies with `filters`, `sql` or `es_query`, as person search does.

```typescript
const results = await client.company.search({
  filters: { industry: 'software development', 'locations.city': 'austin', 'locations.primary': true },
  limit: 10,
});
```

## Company Discover

Search for companies using natural language.

```typescript
const results = await client.company.discover({
  query: 'AI companies with more than 100 employees',
  limit: 10,
});

for (const match of results.matches) {
  console.log(match.company.name?.cleaned);
}
```

## Utility: Clean

Clean and normalize fields (email, phone, domain, name, etc.).

```typescript
const cleaned = await client.utility.clean({
  fields: {
    email: 'John.Doe+tag@gmail.com',
    phone: '(555) 123-4567',
    domain: 'https://www.Google.com/about',
  },
});

for (const [field, result] of Object.entries(cleaned.results)) {
  console.log(`${field}: ${result.original} -> ${result.cleaned}`);
}
```

## Utility: Hash Email

Hash an email address (SHA-256, SHA-1, MD5).

```typescript
const hashed = await client.utility.hashEmail({ email: 'John.Doe+tag@gmail.com' });
console.log(hashed.hashes.sha256);
```

## Utility: Validate

Validate input data and receive errors, warnings, and suggestions.

```typescript
const validation = await client.utility.validate({
  email: 'john@example.com',
  phone: '+15551234567',
  company: 'Google LLC',
});

if (validation.valid) {
  console.log('All fields are valid');
} else {
  for (const err of validation.errors) {
    console.log(`${err.field}: ${err.error}`);
  }
}
```

### Report a Data Issue

Report an inaccuracy in a person or company record against its `legion_id`. Free; see the [docs](https://www.datalegion.ai/docs/api-reference/utility-report) for the `issue_type`/`issue_level` rules.

```typescript
const report = await client.utility.reportPerson({
  legion_id: 'abc123',
  issue_type: 'incorrect',
  issue_level: 'field',
  field: 'job_title',
  observed_value: 'CEO',
  correct_value: 'CTO',
});
console.log(report.report_id, report.status);
```

Company records use `client.utility.reportCompany()` with the same parameters.

A report's status, by the `report_id` its answer gave (only your team's reports):

```typescript
const report = await client.utility.reportStatus(7);
console.log(report.status);
```

## Credits

```typescript
const balance = await client.credits.balance();
for (const contract of balance.contracts) {
  console.log(contract.endpoint, contract.credits_remaining); // '/person' 380 (null when unlimited)
}
```

Usage over a period, the last 30 days unless you give dates (`'YYYY-MM-DD'`, or a `Date`, read as its UTC day). Its counts are items, under the API's older name `total_requests`: one per record returned, and one per call that returned none (a no-match or an error); a search or Discover page that found nothing counts none:

```typescript
const usage = await client.credits.usage({ start_date: '2026-11-01', end_date: '2026-11-30' });
console.log(usage.summary.total_credits_used, usage.summary.by_endpoint);
```

## Health Check

```typescript
const health = await client.health();
console.log(health.status); // "healthy"
```

## Response Metadata

After each request, the client exposes metadata from response headers:

```typescript
await client.person.enrich({ email: 'john@example.com' });

console.log(client.requestId);           // unique request ID
console.log(client.creditsUsed);          // credits consumed
console.log(client.creditsRemaining);     // credits remaining
console.log(client.contractId);           // contract ID
console.log(client.rateLimitLimit);       // requests quota in current window
console.log(client.rateLimitRemaining);   // remaining requests in current window
console.log(client.rateLimitReset);       // unix timestamp when window resets
console.log(client.rateLimitPolicy);      // rate limit policy (e.g. "100/min")
console.log(client.retryAfter);           // seconds to wait (on 429 responses)
console.log(client.correlationId);        // echoed Correlation-ID
console.log(client.totalCountStatus);     // search/discover: "exact" | "estimate" | "page"
console.log(client.searchWarning);        // search/discover: why a filter was flagged, or null
```

On `search`/`discover`, `totalCountStatus` tells you how the response `total` was derived: `"exact"` (true count), `"estimate"` (on broad queries where the exact count runs out of time or fails: a lower bound, so read it as "at least"), or `"page"` (nothing counted reaches this page, as on a deep page of a broad query; `total` is the offset plus the rows returned).

`searchWarning` is set when a search flags one of its filters: for example an industry name that no stored value matches (the page comes back empty without being charged). It says what to change.

## Error Handling

All API errors throw typed error classes that extend `DataLegionError`:

```typescript
import { DataLegionError, AuthenticationError, NotFoundError, RateLimitError } from 'datalegion';

try {
  await client.person.enrich({ email: 'john@example.com' });
} catch (err) {
  if (err instanceof NotFoundError) {
    console.log('No match (no credits used)');
  } else if (err instanceof AuthenticationError) {
    console.error('Invalid API key:', err.message);
  } else if (err instanceof RateLimitError) {
    console.error(`Rate limited, retry after ${client.retryAfter}s:`, err.message);
  } else if (err instanceof DataLegionError) {
    console.error(`API error (${err.statusCode}):`, err.message);
  }
}
```

| Error Class                | HTTP Status | Description                                   |
| -------------------------- | ----------- | --------------------------------------------- |
| `BadRequestError`          | 400         | Malformed request, e.g. an unknown field name |
| `AuthenticationError`      | 401         | Invalid or missing API key                    |
| `InsufficientCreditsError` | 402         | Not enough credits                            |
| `PermissionDeniedError`    | 403         | Key or contract doesn't cover the endpoint    |
| `NotFoundError`            | 404         | No match; no credits used                     |
| `RequestTimeoutError`      | 408         | Search ran past the time limit                |
| `ValidationError`          | 422         | Invalid request parameters                    |
| `RateLimitError`           | 429         | Too many requests                             |
| `ServerError`              | 5xx         | Server or gateway error                       |
| `DataLegionError`          | any         | Base class for all errors                     |

Each error exposes `statusCode`, `error`, `message`, and `details` properties. The client never follows a redirect, since it would send your key to another address: a 3xx rejects with error `redirect`, and its message names the address to use as `baseURL`. The client doesn't retry unless you pass `maxRetries` (2 is a good start): it then tries again after a 429 or a 503, or a connection the API refused, none of which spends credits, waiting as `Retry-After` asks (else 1, then 2 seconds); the whole call, waits included, ends within `timeout`, and a wait over 60 seconds rejects at once. A 500, 502, 504 or a timeout is never tried again, since it may have been charged. The response fields (`client.retryAfter` and the rest) describe the last answer received. Without it, on a 429 `client.retryAfter` holds the seconds to wait.

## Sandbox

Pass `sandbox: true` to try the SDK without spending credits. Enrichment, Bulk Enrichment, Search and Discover then return sample records (Jane Sandbox, Sandbox Corp) with every field a real record has; the utilities, which are free anyway, call the real API.

```typescript
const client = new DataLegion({ apiKey: 'legion_...', sandbox: true });
const person = await client.person.enrich({ email: 'anyone@example.com' });
console.log(person.legion_id); // "sandbox_person_001"
```

Sandbox Discover answers only a few fixed example queries; the error lists them.

## Configuration

```typescript
const client = new DataLegion({
  apiKey: 'legion_...',       // required (or set DATALEGION_API_KEY env var)
  baseURL: 'https://api.datalegion.ai', // default
  timeout: 60000,                  // default: 60s
  sandbox: false,                  // default: real data; true returns sample records
  defaultHeaders: {                // optional extra headers
    'X-Custom-Header': 'value',
  },
});
```

## Documentation

Full API documentation is available at [https://www.datalegion.ai/docs](https://www.datalegion.ai/docs).
