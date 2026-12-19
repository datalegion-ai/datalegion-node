// ---------------------------------------------------------------------------
// Shared / Nested Types
// ---------------------------------------------------------------------------

/** Generic `{cleaned, raw[]}` structure used for titles, degrees, headlines, etc. */
export interface CleanedRaw {
  cleaned: string | null;
  raw: string[];
}

/** Company name structure: `CleanedRaw` plus a presentational `display` form. */
export interface CleanedName extends CleanedRaw {
  display: string | null;
}

/** Phone number entry. */
export interface Phone {
  type: string | null;
  number: string | null;
  current: boolean | null;
  confidence: string | null;
  last_seen: string | null;
  num_sources: number | null;
}

/** Email entry. */
export interface Email {
  address: string | null;
  type: string | null;
  current: boolean | null;
  validated: boolean | null;
  confidence: string | null;
  last_seen: string | null;
  num_sources: number | null;
  validation_status: string | null;
  hash_sha256: string | null;
  hash_sha1: string | null;
  hash_md5: string | null;
}

/** Location entry. */
export interface Location {
  street_address: string | null;
  address_line_2: string | null;
  city: string | null;
  state: string | null;
  state_code: string | null;
  country: string | null;
  country_code: string | null;
  continent: string | null;
  continent_code: string | null;
  postal_code: string | null;
  postal_code_4: string | null;
  geo: string | null;
  raw: string[];
  current: boolean | null;
  num_sources: number | null;
  confidence: string | null;
  last_seen: string | null;
}

/** Organization within an experience entry. */
export interface ExperienceOrganization {
  legion_id: string | null;
  name: CleanedRaw | null;
  website: string | null;
  linkedin_url: string | null;
  linkedin_id: string | null;
  industry: string | null;
  size: string | null;
}

/** Experience entry. */
export interface Experience {
  title: CleanedRaw | null;
  seniority_level: string | null;
  job_function: string | null;
  expense_category: string | null;
  is_decision_maker: boolean | null;
  is_platform_worker: boolean | null;
  organization: ExperienceOrganization | null;
  start_date: string | null;
  end_date: string | null;
  current: boolean | null;
  tenure_months: number | null;
  description: CleanedRaw | null;
}

/** Organization within an education entry. */
export interface EducationOrganization {
  name: CleanedRaw | null;
  website: string | null;
  linkedin_url: string | null;
}

/** Education entry. */
export interface Education {
  organization: EducationOrganization | null;
  degree: CleanedRaw | null;
  degree_level: string | null;
  field_of_study: CleanedRaw | null;
  start_date: string | null;
  end_date: string | null;
  current: boolean | null;
}

/** Social profile entry. */
export interface Social {
  network: string | null;
  url: string | null;
  username: string | null;
  id: string | null;
  current: boolean | null;
  num_sources: number | null;
  confidence: string | null;
  last_seen: string | null;
}

/** Skill entry. */
export interface Skill {
  cleaned: string | null;
  raw: string[];
}

/** Language entry. */
export interface Language {
  cleaned: string | null;
  raw: string[];
  proficiency: string | null;
}

/** Certification entry. */
export interface Certification {
  name: CleanedRaw | null;
  institution: CleanedRaw | null;
  credential_id: string | null;
  issue_date: string | null;
  expiration_date: string | null;
}

/** One NPI taxonomy of a provider's NPI: the primary first, then by code. */
export interface NpiTaxonomy {
  code: string | null;
  grouping: string | null;
  classification: string | null;
  specialization: string | null;
  primary: boolean | null;
  license_state_codes: string[];
}

/** Complete Person Enrichment response. */
export interface PersonResponse {
  legion_id: string;
  full_name: string | null;
  first_name: string | null;
  middle_name: string | null;
  middle_initial: string | null;
  last_name: string | null;
  last_initial: string | null;
  suffix: string | null;
  prefix: string | null;
  sex: string | null;
  birth_date: string | null;
  birth_year: number | null;
  birth_month: number | null;
  birth_day: number | null;
  age: number | null;

  work_email: string | null;
  mobile_phone: string | null;
  linkedin_url: string | null;
  linkedin_id: string | null;

  city: string | null;
  state: string | null;
  state_code: string | null;
  country: string | null;
  country_code: string | null;

  job_title: string | null;
  company_legion_id: string | null;
  company_name: string | null;
  company_domain: string | null;
  company_linkedin_url: string | null;
  company_linkedin_id: string | null;
  company_industry: string | null;
  company_size: string | null;
  seniority_level: string | null;
  job_function: string | null;
  expense_category: string | null;
  is_decision_maker: boolean | null;
  is_platform_worker: boolean | null;
  years_of_experience: number | null;
  avg_tenure_months: number | null;
  highest_degree_level: string | null;

  linkedin_followers: number | null;
  linkedin_connections: number | null;

  npi?: string | null;
  npi_last_updated?: string | null;
  npi_primary_taxonomy_code?: string | null;
  npi_enumeration_date?: string | null;
  npi_taxonomies?: NpiTaxonomy[];
  npi_credentials?: string[];

  headline: CleanedRaw | null;
  summary: CleanedRaw | null;

  num_sources: number | null;
  current_jobs_last_updated: string | null;
  current_jobs_last_confirmed: string | null;
  current_location_last_updated: string | null;
  current_location_last_confirmed: string | null;
  last_seen: string | null;
  build_version: string | null;

  // Related Data
  phones: Phone[];
  emails: Email[];
  locations: Location[];
  experience: Experience[];
  education: Education[];
  certifications: Certification[];
  socials: Social[];
  skills: Skill[];
  languages: Language[];
}

/** Ticker entry. */
export interface Ticker {
  symbol: string | null;
  exchange: string | null;
}

/** Company social profile entry. */
export interface CompanySocial {
  network: string | null;
  url: string | null;
  username: string | null;
  id: string | null;
}

/** Company domain entry. */
export interface CompanyDomain {
  domain: string | null;
}

/**
 * Company office. `primary` marks the company's primary location (at most one, always
 * current); `current` is whether the office is still operating.
 */
export interface CompanyLocation {
  street_address: string | null;
  address_line_2: string | null;
  city: string | null;
  state: string | null;
  state_code: string | null;
  country: string | null;
  country_code: string | null;
  continent: string | null;
  continent_code: string | null;
  postal_code: string | null;
  geo: string | null;
  raw: string[];
  current: boolean | null;
  primary: boolean | null;
  num_sources: number | null;
  last_seen: string | null;
}

/** Monthly employee count data point. */
export interface EmployeeCountByMonth {
  month: string | null;
  count: number | null;
  net_change: number | null;
  growth_rate: number | null;
  hires: number | null;
  departures: number | null;
}

/** Time-bucketed integer metric (new hires, attrition). */
export interface TimeBucketInt {
  '1m': number | null;
  '3m': number | null;
  '6m': number | null;
  '12m': number | null;
}

/** Time-bucketed float metric (growth rate, turnover rate). */
export interface TimeBucketFloat {
  '1m': number | null;
  '3m': number | null;
  '6m': number | null;
  '12m': number | null;
}

/** Complete Company Enrichment response. */
export interface CompanyResponse {
  legion_id: string;

  // Base fields
  name: CleanedName | null;
  headline: CleanedRaw | null;
  description: CleanedRaw | null;
  domain: string | null;
  linkedin_url: string | null;
  linkedin_id: string | null;
  linkedin_followers: number | null;
  linkedin_employee_count: number | null;
  industry: string | null;
  type: string | null;
  size: string | null;
  founded: number | null;

  // Legion workforce analytics
  legion_employee_count: number | null;
  legion_average_tenure: number | null;

  // Time-bucketed metrics
  legion_new_hire_count: TimeBucketInt | null;
  legion_attrition_count: TimeBucketInt | null;
  legion_turnover_rate: TimeBucketFloat | null;
  legion_employee_growth_rate: TimeBucketFloat | null;

  // Distribution maps
  legion_seniority_distribution: Record<string, number> | null;
  legion_job_function_distribution: Record<string, number> | null;
  legion_expense_category_distribution: Record<string, number> | null;
  legion_tenure_distribution: Record<string, number> | null;
  legion_education_distribution: Record<string, number> | null;

  // Growth rate maps
  legion_seniority_growth_rate: Record<string, TimeBucketFloat> | null;
  legion_job_function_growth_rate: Record<string, TimeBucketFloat> | null;
  legion_expense_category_growth_rate: Record<string, TimeBucketFloat> | null;

  // Array fields
  tickers: Ticker[];
  socials: CompanySocial[];
  domains: CompanyDomain[];
  /** Company addresses, primary first. */
  locations: CompanyLocation[];
  legion_employee_count_by_month: EmployeeCountByMonth[];

  num_sources: number | null;
  last_seen: string | null;
  build_version: string | null;
}

/** Metadata about how a match was found. */
export interface MatchMetadata {
  matched_on: string[];
  match_type: string;
  match_confidence: string;
}

/** A single person match with optional match metadata. */
export interface PersonMatch {
  person: PersonResponse;
  match_metadata?: MatchMetadata;
}

/** Response wrapper for person matches (Search, Discover). */
export interface PersonMatchesResponse {
  matches: PersonMatch[];
  total: number;
  /** Send back as `cursor`, with the same query, for the next page: null on the last page. */
  next_cursor?: string | null;
}

/** One condition Discover's search applied, as it read the query. */
export interface DiscoverCondition {
  /** The record fields it reads, by their paths in the response. */
  fields: string[];
  /**
   * What it asks of them, as the search compares it: values (any of), a bound such as `{ gte: 200 }`
   * (a date as YYYY-MM or YYYY, a growth rate as a ratio), true, false, or null when it matches words in
   * the field.
   */
  value: unknown;
  /** The query leaves these values out. */
  excluded: boolean;
  /** Records with no value in the fields are kept too. */
  unknown_kept: boolean;
  /** The query's own words that asked for it. */
  asked?: string | null;
}

/** How Discover read the query: every record returned meets each condition. */
export interface DiscoverInterpretation {
  conditions: DiscoverCondition[];
}

/** A Discover page of people; `interpretation` on a page that reads the query and has records. */
export interface PersonDiscoverResponse extends PersonMatchesResponse {
  interpretation?: DiscoverInterpretation | null;
}

/** A single result from a Person Bulk Enrichment request. */
export interface BulkPersonItemResult {
  matches?: PersonMatch[] | null;
  error?: string | null;
  metadata?: Record<string, string | number | boolean> | null;
}

/** Response from a Person Bulk Enrichment request. */
export interface BulkPersonEnrichResponse {
  results: BulkPersonItemResult[];
}

/** One item's result from a Dynamic Bulk Enrichment (phones/emails only). */
export interface DynamicBulkPersonResult {
  metadata?: Record<string, string | number | boolean> | null;
  legion_id?: string | null;
  phones?: Phone[] | null;
  mobile_phone?: string | null;
  emails?: Email[] | null;
  work_email?: string | null;
  error?: string | null;
}

/** Response from a Person Dynamic Bulk Enrichment request (phones/emails only). */
export interface DynamicBulkPersonEnrichResponse {
  results: DynamicBulkPersonResult[];
}

/** A single company match with optional match metadata. */
export interface CompanyMatch {
  company: CompanyResponse;
  match_metadata?: MatchMetadata;
}

/** Response wrapper for company matches (Search, Discover). */
export interface CompanyMatchesResponse {
  matches: CompanyMatch[];
  total: number;
  /** Send back as `cursor`, with the same query, for the next page: null on the last page. */
  next_cursor?: string | null;
}

/** A Discover page of companies; `interpretation` on a page that reads the query and has records. */
export interface CompanyDiscoverResponse extends CompanyMatchesResponse {
  interpretation?: DiscoverInterpretation | null;
}

/** A single result from a Company Bulk Enrichment request. */
export interface BulkCompanyItemResult {
  matches?: CompanyMatch[] | null;
  error?: string | null;
  metadata?: Record<string, string | number | boolean> | null;
}

/** Response from a Company Bulk Enrichment request. */
export interface BulkCompanyEnrichResponse {
  results: BulkCompanyItemResult[];
}

/** Result for a single cleaned field. */
export interface FieldCleanResult {
  original: string;
  cleaned: string | Record<string, string> | null;
  normalized: boolean;
}

/** Response from the `/utility/clean` endpoint. */
export interface FieldCleanResponse {
  results: Record<string, FieldCleanResult>;
}

/** Response from the `/utility/hash/email` endpoint. */
export interface EmailHashResponse {
  email: string;
  normalized_email: string;
  hashes: Record<string, string>;
}

/** A single validation error detail. */
export interface ValidationErrorDetail {
  field: string;
  value?: string | null;
  error: string;
  suggestion?: string | null;
}

/** A single validation warning. */
export interface ValidationWarning {
  field: string;
  value?: string | null;
  warning: string;
  suggestion?: string | null;
}

/** A single validation suggestion. */
export interface ValidationSuggestion {
  field: string;
  cleaned?: string | Record<string, string> | null;
}

/** What a validated email's domain says about the address (the mailbox itself is not checked). */
export interface EmailDomainCheck {
  /** The domain checked, in ASCII (punycode) form. */
  domain: string;
  /** Whether the domain takes mail. */
  mail: 'implicit' | 'mx' | 'none' | 'null_mx' | 'unknown';
  /** Mail servers, best first (empty unless `mail` is `mx`). */
  mail_servers: string[];
  /** Throwaway inbox service. */
  disposable: boolean;
  /** Free personal mailbox provider. */
  free: boolean;
  /** Alias or relay service that forwards to a hidden inbox. */
  relay: boolean;
  /** The webmail domain this one looks like a typo of. */
  intended_domain?: string | null;
}

/** Response from the `/utility/validate` endpoint. */
export interface ValidationResponse {
  valid: boolean;
  errors: ValidationErrorDetail[];
  warnings: ValidationWarning[];
  suggestions: ValidationSuggestion[];
  /** What the email's domain says; null unless an email was sent and is well-formed. */
  email_check?: EmailDomainCheck | null;
}

/** Issue categories for data-issue reports. */
export type ReportIssueType =
  | 'incorrect'
  | 'outdated'
  | 'misattributed'
  | 'frankenstein'
  | 'not_a_real_person'
  | 'duplicate';

/** Scope of a data-issue report. */
export type ReportIssueLevel = 'record' | 'group' | 'field';

/** Confirmation returned after a data-issue report is recorded. */
export interface DataIssueReportResponse {
  report_id: number;
  status: string;
  subject_type: string;
  legion_id: string;
  issue_type: string;
  issue_level: string;
  field?: string | null;
  created_at: string;
}

/** Error body returned by the API. */
export interface ErrorResponse {
  error: string;
  message: string;
  details?: Record<string, unknown> | unknown[] | null;
}

/** Response from the `/health` endpoint. */
export interface HealthResponse {
  status: string;
  /** Optional: the API health endpoint does not currently return this field. */
  database?: string | null;
}

/** Shared response-option fields used across the Enrichment endpoints. */
interface EnrichResponseOptions {
  /** Minimum match confidence level: `'high'`, `'moderate'`, or `'low'`. */
  min_confidence?: string;
  /** If true, format text fields in title case. */
  titlecase?: boolean;
  /**
   * Comma-separated fields the match must have, else it is dropped. Use response
   * field names, a non-empty list subfield (`"emails.type"` / `"socials.network"`),
   * or a subfield value (`"emails.type:personal"`, `"phones.type:mobile"`,
   * `"type:public"`). Unknown field names or out-of-range enum values return HTTP 400.
   */
  required_fields?: string;
  /** Comma-separated list of fields to include in response. */
  include_fields?: string;
  /** Comma-separated list of fields to exclude from response. */
  exclude_fields?: string;
  /** If true, pretty-print JSON response. */
  pretty_print?: boolean;
}

/** Shared response-option fields for the Search and Discover endpoints. */
interface SearchResponseOptions {
  /** If true, format text fields in title case. */
  titlecase?: boolean;
  /** Comma-separated list of fields to include in response. */
  include_fields?: string;
  /** Comma-separated list of fields to exclude from response. */
  exclude_fields?: string;
  /** If true, pretty-print JSON response. */
  pretty_print?: boolean;
}

/** Parameters for `client.person.enrich()`. */
export interface PersonEnrichParams extends EnrichResponseOptions {
  // Primary identifiers
  email?: string;
  email_hash?: string;
  phone?: string;
  linkedin_id?: string;
  social_url?: string;
  legion_id?: string;
  npi?: string;

  // Name
  full_name?: string;
  first_name?: string;
  last_name?: string;

  address?: string;
  city?: string;
  state?: string;
  country?: string;
  postal_code?: string;

  job_title?: string;
  company?: string;
  school?: string;

  // Demographics
  birth_date?: string;
}

/** Parameters for `client.company.enrich()`. */
export interface CompanyEnrichParams extends EnrichResponseOptions {
  legion_id?: string;
  domain?: string;
  name?: string;
  linkedin_id?: string;
  social_url?: string;
  ticker_symbol?: string;
  industry?: string;
}

/**
 * What a search or count runs: send exactly one of `filters`, `sql` or `es_query` (two are refused, never merged).
 */
export interface SearchInput {
  /**
   * Filters on the record's own field names (`job_title`, `state_code`, `locations.city`): a value or a list (any
   * of them), `{ gte, lte }` for a range, `{ exists: true }`; every field given must hold. Combine sets with
   * `{ and: [...] }`, `{ or: [...] }` or `{ not: {...} }`; `keywords` takes a Boolean search string.
   */
  filters?: Record<string, unknown>;
  /** A `SELECT * FROM people|companies WHERE ...` statement (no LIMIT or OFFSET: use `limit` and `offset`). */
  sql?: string;
  /**
   * An Elasticsearch-style query object: `bool`, `term`, `terms`, `match`, `match_phrase`, `range`, `exists`,
   * `prefix`, `wildcard` and `nested`, on the response's field names.
   */
  es_query?: Record<string, unknown>;
  /** @deprecated The older form of `sql` / `es_query`; still accepted. */
  query?: string | Record<string, unknown>;
}

/** Parameters for `client.person.count()` and `client.company.count()`. */
export type CountParams = Omit<SearchInput, 'query'>;

/** How many records a search would match, rounded (search count). */
export interface CountResponse {
  /** Rounded: to the nearest 10 under 100, else to two significant figures. */
  total: number;
  /**
   * `about` (the rounded count), `at_least` (counting ran out of time or some shards refused: a lower bound) or
   * `under` (fewer than 10).
   */
  total_status: 'about' | 'at_least' | 'under';
}

/** One contract's credits. */
export interface CreditContract {
  team_contract_id?: number;
  /** What its credits pay for: `/person` or `/company` covers every endpoint of that entity. */
  endpoint: string | null;
  credits_purchased?: number;
  credits_used?: number;
  /** Null when unlimited. */
  credits_remaining: number | null;
  is_unlimited: boolean;
  expiration_date?: string | null;
}

/** The team's credits, per contract (`client.credits.balance()`). */
export interface CreditsResponse {
  team?: { team_id?: number; team_name?: string; customer_id?: number };
  contracts: CreditContract[];
}

/**
 * Parameters for `client.credits.usage()`: the last 30 days to today unless given. `'YYYY-MM-DD'` is exact; a
 * `Date` is read as its UTC day, so local midnight east of UTC is the day before.
 */
export interface UsageParams {
  start_date?: Date | string;
  end_date?: Date | string;
}

/**
 * Items and credits used over a period, in all and by endpoint and by status. `total_requests` and the two
 * breakdowns count items, under the API's older name: one per record returned, and one per call that
 * returned none (a no-match or an error); a search or Discover page that found nothing counts none.
 */
export interface UsageResponse {
  summary: {
    total_requests: number;
    total_credits_used: number;
    by_endpoint: Record<string, number>;
    by_status_code: Record<string, number>;
  };
  period: { start_date: string; end_date: string };
}

/** Parameters for `client.person.search()` and `client.company.search()`. */
export interface SearchParams extends SearchResponseOptions, SearchInput {
  /** Maximum number of results (1-100, default 1: the API returns one result when omitted). */
  limit?: number;
  /** Number of results to skip for pagination (0-10000, default 0). Not with `cursor`. */
  offset?: number;
  /**
   * The previous page's `next_cursor`, for deep paging and exports. A cursor belongs to one search on one
   * dataset build; the last page's `next_cursor` is null.
   */
  cursor?: string;
}

/** Parameters for `client.person.discover()` and `client.company.discover()`. */
export interface DiscoverParams extends SearchResponseOptions {
  /** Natural language search query. */
  query: string;
  /** Maximum number of results (1-100, default 1: the API returns one result when omitted). */
  limit?: number;
  /**
   * Number of results to skip (0-10000, default 0). Not with `cursor`. Each offset request reads the query again
   * and may word the search a little differently: page with `cursor` instead.
   */
  offset?: number;
  /**
   * The previous page's `next_cursor`, with the same `query`: the next page reruns the first page's search, past
   * 10,000 results too. A cursor belongs to one query on one dataset build; the last page's `next_cursor` is null.
   */
  cursor?: string;
}

/** Shared top-level defaults for Bulk Enrichment requests. */
interface BulkEnrichDefaults {
  /** Minimum match confidence level: `'high'`, `'moderate'`, or `'low'`. */
  min_confidence?: string;
  /** If true, format text fields in title case. */
  titlecase?: boolean;
  /**
   * Comma-separated fields the match must have, else it is dropped. Use response
   * field names, a non-empty list subfield (`"emails.type"` / `"socials.network"`),
   * or a subfield value (`"emails.type:personal"`, `"phones.type:mobile"`,
   * `"type:public"`). Unknown field names or out-of-range enum values return HTTP 400.
   */
  required_fields?: string;
  /** Comma-separated list of fields to include in response. */
  include_fields?: string;
  /** Comma-separated list of fields to exclude from response. */
  exclude_fields?: string;
  /** If true, pretty-print JSON response. */
  pretty_print?: boolean;
}

/** Parameters for `client.person.bulkEnrich()`. */
export interface PersonBulkEnrichParams extends BulkEnrichDefaults {
  /** List of enrichment items (1-50). Each item has identifier fields plus optional `metadata`. */
  items: Record<string, unknown>[];
}

/** One item in a `client.person.dynamicBulkEnrich()` request. */
export interface DynamicBulkEnrichItem {
  /** LinkedIn profile URL to resolve. */
  social_url: string;
  /** Contact groups to return: `"phones"` and/or `"emails"` — no other fields are accepted. */
  fields: string[];
  /** Optional freeform metadata echoed back in the response (max 10 keys, primitive values). */
  metadata?: Record<string, string | number | boolean>;
}

/** Parameters for `client.person.dynamicBulkEnrich()`. */
export interface DynamicBulkEnrichParams {
  /** List of items (1-50) to enrich by LinkedIn URL, returning only phones/emails. */
  items: DynamicBulkEnrichItem[];
}

/** Parameters for `client.company.bulkEnrich()`. */
export interface CompanyBulkEnrichParams extends BulkEnrichDefaults {
  /** List of enrichment items (1-50). Each item has identifier fields plus optional `metadata`. */
  items: Record<string, unknown>[];
}

/** Parameters for `client.utility.clean()`. */
export interface CleanParams {
  /** Map of field names to values to clean. */
  fields: Record<string, string>;
  /** Default region for phone normalization (ISO 3166-1 alpha-2). */
  default_region?: string;
}

/** Parameters for `client.utility.hashEmail()`. */
export interface HashEmailParams {
  /** Email address to hash. */
  email: string;
}

/** Parameters for `client.utility.validate()`. */
export interface ValidateParams {
  email?: string;
  phone?: string;
  first_name?: string;
  last_name?: string;
  full_name?: string;
  social_url?: string;
  address?: string;
  state?: string;
  country?: string;
  company?: string;
  school?: string;
  birth_date?: string;
  domain?: string;
  ticker_symbol?: string;
  linkedin_company_url?: string;
}

/** Parameters for `client.utility.reportPerson()` / `reportCompany()`. */
export interface ReportParams {
  /** The legion_id of the record being reported. */
  legion_id: string;
  /** What is wrong (`not_a_real_person` is valid for person reports only). */
  issue_type: ReportIssueType;
  /** Scope of the issue: the whole record, a field group, or a single field. */
  issue_level: ReportIssueLevel;
  /** Group or field name; required for group/field-level reports. */
  field?: string;
  /** The value currently returned that is being disputed. */
  observed_value?: string;
  /** The value that would be correct, if known. */
  correct_value?: string;
  /** Free-text detail; include at least one of correct_value or comment. */
  comment?: string;
}

/** Options for constructing a `DataLegion` client. */
export interface ClientOptions {
  /** API key (e.g. `'legion_...'`). Falls back to `DATALEGION_API_KEY` env var. */
  apiKey?: string;
  /** Base URL for the API. Defaults to `'https://api.datalegion.ai'`. */
  baseURL?: string;
  /** Default timeout in milliseconds. Defaults to `60000` (60 s). */
  timeout?: number;
  /** Default headers to include with every request. */
  defaultHeaders?: Record<string, string>;
  /**
   * Sandbox mode: Enrichment, Bulk Enrichment, Search and Discover return sample records with every field a
   * real record has, and use no credits. Utilities call the real API (they are free). Defaults to `false`.
   */
  sandbox?: boolean;
  /**
   * Times to try again after a 429 or a 503, or a connection the API refused, none of which spends credits.
   * Off (`0`) unless you set it; `2` is a good start. Each wait is the `Retry-After` the API asks for, else 1
   * then 2 seconds; one over 60 seconds, or one that would pass `timeout`, rejects at once. A 500, 502, 504
   * or a timeout is never tried again, since it may have been charged. The whole call, waits included, ends
   * within `timeout`.
   */
  maxRetries?: number;
}
