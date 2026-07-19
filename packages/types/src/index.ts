// DataPilot AI - Global TypeScript Types

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'admin' | 'engineer' | 'analyst' | 'viewer';
  createdAt: string;
}

export type DataSourceType = 'postgresql' | 'snowflake' | 'clickhouse' | 's3' | 'kafka' | 'redshift';

export interface DataSource {
  id: string;
  name: string;
  type: DataSourceType;
  config: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export type PipelineStatus = 'idle' | 'running' | 'success' | 'failed' | 'paused';

export interface Pipeline {
  id: string;
  name: string;
  description?: string;
  status: PipelineStatus;
  scheduleCron?: string;
  sources: string[]; // DataSource IDs
  targets: string[]; // DataSource IDs
  createdAt: string;
  updatedAt: string;
}

export interface PipelineRun {
  id: string;
  pipelineId: string;
  status: 'success' | 'failed' | 'running';
  startedAt: string;
  completedAt?: string;
  durationMs?: number;
  recordsProcessed?: number;
  errorMessage?: string;
}

export interface MetricDataPoint {
  timestamp: string;
  value: number;
  metricName: string;
  labels: Record<string, string>;
}

export interface QueryRequest {
  sql: string;
  dataSourceId: string;
  limit?: number;
}

export interface QueryResponse {
  columns: string[];
  rows: any[][];
  executionTimeMs: number;
  queryId: string;
}

export interface AICopilotMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  suggestions?: string[];
  context?: Record<string, any>;
}
