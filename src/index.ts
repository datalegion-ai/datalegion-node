import { DataLegion } from './client.js';

export { CompanyResource, CreditsResource, DataLegion, PersonResource, UtilityResource } from './client.js';
export { AuthenticationError, BadRequestError, DataLegionError, InsufficientCreditsError, NotFoundError, PermissionDeniedError, RateLimitError, RequestTimeoutError, ServerError, ValidationError } from './error.js';
export type {
  BulkCompanyEnrichResponse,

  BulkCompanyItemResult,
  BulkPersonEnrichResponse,

  BulkPersonItemResult,
  Certification,
  CleanedName,
  CleanedRaw,

  CleanParams,
  ClientOptions,
  CompanyBulkEnrichParams,
  CompanyDomain,
  CompanyEnrichParams,
  CompanyLocation,
  CompanyMatch,
  CompanyMatchesResponse,
  CompanyResponse,
  CompanySocial,
  CountParams,
  CountResponse,
  CreditContract,
  CreditsResponse,
  DataIssueReportResponse,
  DiscoverParams,
  DynamicBulkEnrichItem,

  DynamicBulkEnrichParams,
  DynamicBulkPersonEnrichResponse,
  DynamicBulkPersonResult,
  Education,
  EducationOrganization,

  Email,
  EmailDomainCheck,

  EmailHashResponse,
  EmployeeCountByMonth,
  ErrorResponse,
  Experience,
  ExperienceOrganization,
  FieldCleanResponse,
  FieldCleanResult,
  HashEmailParams,
  HealthResponse,
  Language,
  Location,
  MatchMetadata,
  PersonBulkEnrichParams,
  PersonEnrichParams,
  PersonMatch,
  PersonMatchesResponse,
  PersonResponse,
  Phone,
  ReportIssueLevel,
  ReportIssueType,
  ReportParams,
  SearchInput,
  SearchParams,
  Skill,
  Social,
  Ticker,
  TimeBucketFloat,
  TimeBucketInt,
  ValidateParams,

  ValidationErrorDetail,
  ValidationResponse,
  ValidationSuggestion,
  ValidationWarning,
} from './types.js';

// Default export for convenient usage:
//   import DataLegion from 'datalegion';
export default DataLegion;
