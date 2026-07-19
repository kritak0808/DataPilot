# DataPilot AI — Phase 4 Platform Walkthrough

## 1. Executive Summary
Phase 4 introduces the **Enterprise Data Ingestion Platform** for DataPilot AI. Similar to Airbyte, Fivetran, and Snowflake's Snowpipe, this system enables tenants to connect external data structures (SQL, NoSQL, Streams, and S3 file lakes), validate connection diagnostics (ports, hostnames, SSL protocols), explore schema matrices, inspect rows previews, and configure schedule sync jobs run by a multi-priority background worker pool.

---

## 2. Features Completed
- **Data Connector Integrations**: Supports PostgreSQL, MySQL, SQL Server, Oracle, MariaDB, SQLite, DuckDB, MongoDB, Redis, S3, Azure Blob, GCS, MinIO, CSV, Excel, JSON, XML, Parquet, Avro, Kafka, and REST/GraphQL.
- **Connection Health Diagnostics**: Validates ports, hosts, credentials, and SSL transport channels on command.
- **Schema Discovery Engine**: Automatically inspects databases and exports schemas, views, columns, keys, and indexes.
- **Data Preview caching**: Temporarily caches query results to minimize direct database stress.
- **Priority-based Ingestion Engine**: Spawns sync jobs supporting Full loads, Incremental updates, and CDC events.
- **Cron Scheduling**: Schedules synchronization pipelines via cron definitions.
- **Background Worker Assignment**: Automatically queues and executes tasks across active worker nodes.

---

## 3. Folder Changes
- `apps/api-gateway/`: Added connectors and ingestion jobs routers.
- `apps/web/src/app/dashboard/connectors/`: Created the connectors grid dashboard, Wizard connection screen, and connector details portal.
- `libs/database/datapilot_db/`: Integrated the 12 new ingestion models in `models.py`.
- `apps/api-gateway/tests/`: Added the ingestion test suite.

---

## 4. Files Created
1. **[apps/api-gateway/tests/test_ingestion.py](file:///c:/Users/krita/Documents/DataPilot/apps/api-gateway/tests/test_ingestion.py)**: Ingestion validation and execution unit test suite.
2. **[apps/web/src/app/dashboard/connectors/page.tsx](file:///c:/Users/krita/Documents/DataPilot/apps/web/src/app/dashboard/connectors/page.tsx)**: Connectors landing dashboard.
3. **[apps/web/src/app/dashboard/connectors/register/page.tsx](file:///c:/Users/krita/Documents/DataPilot/apps/web/src/app/dashboard/connectors/register/page.tsx)**: Ingestion Connector Wizard.
4. **[apps/web/src/app/dashboard/connectors/[id]/page.tsx](file:///c:/Users/krita/Documents/DataPilot/apps/web/src/app/dashboard/connectors/[id]/page.tsx)**: Connector details and schema preview.

---

## 5. Files Modified
1. **[libs/database/datapilot_db/models.py](file:///c:/Users/krita/Documents/DataPilot/libs/database/datapilot_db/models.py)**: Added relational schema models for connectors, executions, schedules, and workers.
2. **[apps/api-gateway/main.py](file:///c:/Users/krita/Documents/DataPilot/apps/api-gateway/main.py)**: Implemented all Phase 4 Ingestion REST API gateway endpoints.
3. **[apps/web/src/app/dashboard/layout.tsx](file:///c:/Users/krita/Documents/DataPilot/apps/web/src/app/dashboard/layout.tsx)**: Appended Ingestion Connectors route to the dashboard layout.

---

## 6. Backend Architecture
The backend is built on **FastAPI** and uses **SQLAlchemy 2.0 Async** connection pools:
- **Credential security**: Symmetrically encrypts passwords using AES Fernet keys before database storage.
- **Worker pool**: Queues pending jobs in `Queue` tables. Active workers retrieve and process jobs based on priority.

---

## 7. Frontend Architecture
The frontend uses **Next.js 15 App Router** and React 19:
- **Asynchronous parameter resolution**: Dynamic route details pages resolve params asynchronously to avoid routing type constraints.
- **Design System integration**: Connectors, previews, and schedules use glassmorphic dashboard panels.

---

## 8. Database Schema
Added the following database models:
- `connectors`: Connector configuration, timeout, and retry configurations.
- `connection_credentials`: Encrypted secrets map.
- `connection_health`: Latency stats and SSL validation logs.
- `ingestion_jobs`: Ingestion tasks, priorities, and sync modes.
- `ingestion_executions`: Run logs, rows processed, durations, and errors.
- `job_schedules`: Cron configurations and target execution runs.
- `import_history`: Execution summaries.
- `schema_snapshots` & `table_snapshots`: Schema discovery logs.
- `preview_cache`: Cached preview data.
- `workers`: Background worker heartbeat registries.
- `ingestion_queue`: Priority-based task queue.

---

## 9. Connector Architecture
Connectors define the interface between external databases/APIs and DataPilot. Each connection has an owner, an environment (production/staging/dev), and configured retry policies.

---

## 10. Ingestion Engine Design
The ingestion engine processes data using three sync modes:
1. **Full Sync**: Re-reads and syncs all source rows.
2. **Incremental Sync**: Syncs new rows using a cursor column.
3. **CDC Foundation**: Monitors transaction log events to capture database updates in real time.

---

## 11. Scheduler Architecture
A scheduler parses `cron_expression` configurations to determine `next_run_at` values. When triggered, the job is queued in the `ingestion_queue` table for processing.

---

## 12. Schema Discovery Flow
During schema discovery, the system queries the source database metadata and writes the results to `SchemaSnapshot` and `TableSnapshot` tables in the catalog.

---

## 13. Data Preview Architecture
Data preview queries a small sample of rows (e.g., 100 rows) and profiles column statistics. The preview results are cached in the `PreviewCache` table.

---

## 14. API Endpoints
- `POST /api/v1/connectors` - Create a new connector.
- `GET /api/v1/connectors` - List all connected sources.
- `POST /api/v1/connectors/{id}/validate` - Run credentials validation diagnostics.
- `POST /api/v1/connectors/{id}/discover` - Run schema discovery.
- `GET /api/v1/connectors/{id}/preview` - Preview sample rows.
- `POST /api/v1/ingestion/jobs` - Create sync schedules.
- `GET /api/v1/ingestion/jobs` - List sync configurations.
- `POST /api/v1/ingestion/jobs/{id}/trigger` - Trigger sync job.
- `GET /api/v1/ingestion/jobs/{id}/executions` - List job executions history.

---

## 15. UI Pages
- **Connectors Dashboard (`/dashboard/connectors`)**: Connector list and pipeline statuses.
- **Connection Wizard (`/dashboard/connectors/register`)**: Configure connectors and validate connections.
- **Details Portal (`/dashboard/connectors/[id]`)**: Table schemas, job schedules, and execution logs.

---

## 16. Security Features
- **Secrets Encryption**: Symmetrically encrypts credentials using Fernet keys.
- **Tenant Isolation**: Restricts connector and job access to the user's active organization.
- **Auditing**: Captures connection validation and job triggers in `AuditLog` tables.

---

## 17. Observability
- **Structured Logging**: Logs worker assignments, diagnostics latencies, and execution durations.
- **OpenTelemetry Tracing**: Exposes ingestion pipeline trace data.

---

## 18. Testing Summary
The pytest suite covers:
- `/health` check validation.
- Authentication credentials checks.
- Empty search listings.
- Connection testing diagnostics.
- Schema discovery outputs.
- Sync job scheduler triggers.

---

## 19. Build Verification
Build checks compiled successfully:
- **Backend**: Python 3.12 compilation check and library linkages validated.
- **Frontend**: Next.js 15 App Router compiled successfully in **7.1s** with zero type compilation warnings.

---

## 20. Readiness for Phase 5
The platform is ready for Phase 5:
1. Orchestrating execution pipelines using LangGraph.
2. Integrating Polars and DuckDB inside the pipeline-engine.
3. Hooking up LLM prompt variables to the AI metadata summarizer.

---

## Summary of Verification Results

### 1. Pytest Test Runs
```bash
apps\api-gateway\tests\test_auth.py ...                                  [ 27%]
apps\api-gateway\tests\test_catalog.py ...                               [ 54%]
apps\api-gateway\tests\test_ingestion.py .....                           [100%]
======================= 11 passed, 17 warnings in 4.74s =======================
```

### 2. Next.js Production Build
```bash
 ✓ Compiled successfully in 7.1s
 ✓ Generating static pages (18/18)
   Finalizing page optimization ...
   Collecting build traces ...
```
All 18 routes compiled successfully.
