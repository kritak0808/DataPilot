// DataPilot AI - Global Constants

export const API_VERSION = 'v1';

export const SYSTEM_ROLES = {
  ADMIN: 'admin',
  ENGINEER: 'engineer',
  ANALYST: 'analyst',
  VIEWER: 'viewer',
} as const;

export const PIPELINE_STATUSES = {
  IDLE: 'idle',
  RUNNING: 'running',
  SUCCESS: 'success',
  FAILED: 'failed',
  PAUSED: 'paused',
} as const;

export const DATA_SOURCE_TYPES = {
  POSTGRESQL: 'postgresql',
  SNOWFLAKE: 'snowflake',
  CLICKHOUSE: 'clickhouse',
  S3: 's3',
  KAFKA: 'kafka',
  REDSHIFT: 'redshift',
} as const;

export const COGNITIVE_PROVIDERS = {
  OPENAI: 'openai',
  GEMINI: 'gemini',
  CLAUDE: 'claude',
  COHERE: 'cohere',
} as const;

export const LIMITS = {
  MAX_QUERY_LIMIT: 10000,
  DEFAULT_QUERY_LIMIT: 100,
  MAX_PIPELINE_SOURCES: 20,
} as const;

export const THEME = {
  DARK: 'dark',
  LIGHT: 'light',
  SYSTEM: 'system',
} as const;
