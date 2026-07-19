# DataPilot AI — Phase 3 Platform Walkthrough

## 1. Executive Summary
Phase 3 introduces the **Enterprise Data Catalog** for the DataPilot AI operating system. Following patterns from Databricks Unity Catalog, Snowflake Horizon, and Microsoft Purview, the Data Catalog acts as the single source of truth for all data sources, datasets, columns, schema metadata snapshots, favorites, activities, and lineage mapping flows across the isolated multi-tenant organization boundaries.

---

## 2. Features Completed
- **Data Source Connectors**: Registers Postgres, MySQL, Oracle, DuckDB, SQLite, S3, Azure Blob, GCS, and Apache Kafka nodes.
- **Credential Encryption**: Symmetrically encrypts access passwords and security keys before database persistence.
- **Dataset Registry & Versioning**: Tracks tabular dataset schema layouts and historical schema snapshots.
- **Search & Filters Engine**: Enables querying of tables, files, columns, formats, and environment levels.
- **Visual Lineage Foundation**: Models dependencies between datasets, pipelines, and downstream reports.
- **Metadata Snapshots**: Automatically profiles row counts, sizes, null percentages, and quality indices.
- **AI-Ready Stubs**: Columns mapped to receive automatic business glossary definitions in subsequent phases.

---

## 3. Folder Changes
- `apps/api-gateway/`: Added data source registration, dataset search query, versioning, lineage mapping, and favorites REST routers.
- `apps/web/src/app/dashboard/catalog/`: Created the Catalog landing dashboard, advanced filters explorer, database credentials connector wizard, and dataset details portal.
- `libs/database/datapilot_db/`: Updated schema declarations with new models.
- `apps/api-gateway/tests/`: Added unit and mock integration test suites for catalog routes.

---

## 4. Files Created
1. **[apps/api-gateway/tests/test_catalog.py](file:///c:/Users/krita/Documents/DataPilot/apps/api-gateway/tests/test_catalog.py)**: Catalog endpoints test suite.
2. **[apps/web/src/app/dashboard/catalog/page.tsx](file:///c:/Users/krita/Documents/DataPilot/apps/web/src/app/dashboard/catalog/page.tsx)**: Catalog Landing Dashboard.
3. **[apps/web/src/app/dashboard/catalog/explore/page.tsx](file:///c:/Users/krita/Documents/DataPilot/apps/web/src/app/dashboard/catalog/explore/page.tsx)**: Advanced Search Explorer.
4. **[apps/web/src/app/dashboard/catalog/register/page.tsx](file:///c:/Users/krita/Documents/DataPilot/apps/web/src/app/dashboard/catalog/register/page.tsx)**: Connection Wizard.
5. **[apps/web/src/app/dashboard/catalog/datasets/[id]/page.tsx](file:///c:/Users/krita/Documents/DataPilot/apps/web/src/app/dashboard/catalog/datasets/[id]/page.tsx)**: Dataset Details Portal.

---

## 5. Files Modified
1. **[libs/database/datapilot_db/models.py](file:///c:/Users/krita/Documents/DataPilot/libs/database/datapilot_db/models.py)**: Added catalog schemas.
2. **[apps/api-gateway/main.py](file:///c:/Users/krita/Documents/DataPilot/apps/api-gateway/main.py)**: Added catalog REST API gateway endpoints.
3. **[apps/api-gateway/tests/test_auth.py](file:///c:/Users/krita/Documents/DataPilot/apps/api-gateway/tests/test_auth.py)**: Refactored auth test suite to use isolated pytest fixtures.
4. **[apps/web/src/app/dashboard/layout.tsx](file:///c:/Users/krita/Documents/DataPilot/apps/web/src/app/dashboard/layout.tsx)**: Appended Data Catalog route to sidebar panel.

---

## 6. Backend Architecture
The Catalog Service backend uses **FastAPI** dependency injection and SQLAlchemy async connection pools:
- **Encryption middleware**: Encrypts connection configs symmetrically using Fernet keys before database storage.
- **Audit Logging middleware**: Captures changes, registering actor IDs, actions, IPs, and payload objects.

---

## 7. Frontend Architecture
The frontend uses **Next.js 15 App Router** and React 19:
- **Asynchronous parameter resolution**: Dynamic dataset ID routes fetch asynchronous props (`Promise<{ id: string }>`) using React's `use` hook.
- **Interactive States**: Handles search filters and connection tests dynamically.

---

## 8. Database Schema
The updated schema includes the following new tables:
- `data_sources`: Name, type, encrypted credentials, region, environment.
- `datasets`: Mapped source pointer, descriptions, owner, current version.
- `dataset_versions`: Schema JSON snapshots and version numbers.
- `columns_metadata`: Data types, key flags, null percentage, and AI summary stubs.
- `dataset_tags` & `dataset_labels`: Tag and label key-value mappings.
- `favorites`: Maps users to favorited datasets.
- `recent_activities`: View logs.
- `lineage_nodes` & `lineage_edges`: Dependency graphs.
- `metadata_snapshots`: Historical profiling snapshots.
- `dataset_statistics`: Detailed column metrics.

---

## 9. Entity Relationship Diagram
```
[DataSource] 1 <----> * [Dataset] 1 <----> * [ColumnMetadata] 1 <----> 0..1 [DatasetStatistics]
                   |             |
                   +-> [Version] +-> [MetadataSnapshot]
                   +-> [Tag]     +-> [Favorite]
                   +-> [Label]
                   
[LineageNode] * <----> * [LineageEdge] (Graph layout representing Pipeline flows)
```

---

## 10. Catalog Architecture
Tenants access isolated namespaces. Datasets map to a parent `DataSource` which maps to the tenant's `Organization`. Database queries are constrained to matching `organization_id` values.

---

## 11. Metadata Engine
Calculates and captures statistics (records counts, column sizes, null percentages, std-devs). Schema changes update the version and write JSON snapshots to the database.

---

## 12. Search Architecture
Queries the datasets database using advanced parameters, filtering by type, environment, and tags. AI semantic search capabilities are prepared with `ai_description` and `ai_summary` column stubs.

---

## 13. Dataset Lineage Foundation
 line flows are represented as a directed graph structure (`LineageNode` and `LineageEdge`). This models upstream/downstream maps, linking inputs to pipeline engines and reports.

---

## 14. API Endpoints
- `POST /api/v1/catalog/sources` - Connect data source (encrypts credentials).
- `GET /api/v1/catalog/sources` - List active sources.
- `POST /api/v1/catalog/datasets` - Register dataset and schema.
- `GET /api/v1/catalog/datasets` - Search datasets with filtering.
- `GET /api/v1/catalog/datasets/{id}` - Fetch dataset schema columns.
- `POST /api/v1/catalog/datasets/{id}/favorite` - Toggle favorited status.
- `GET /api/v1/catalog/favorites` - List pinned datasets.
- `GET /api/v1/catalog/lineage` - Fetch pipeline lineage graph.

---

## 15. UI Pages
- **Catalog Dashboard (`/dashboard/catalog`)**: Display stats, connections, and quick actions.
- **Search Explorer (`/dashboard/catalog/explore`)**: Search datasets with filters.
- **Connection Wizard (`/dashboard/catalog/register`)**: Configure connections.
- **Details Portal (`/dashboard/catalog/datasets/[id]`)**: Schema, lineage, and profile details.

---

## 16. Security Model
- **Tenant Isolation**: Database queries enforce `organization_id` constraints.
- **RBAC**: REST API routers verify permissions (`view_datasets`, `manage_pipelines`).
- **Encrypted Credentials**: Credentials encrypted using AES Fernet.

---

## 17. Observability
Structured logs capture catalog operations, database pool transactions, and lineage node definitions.

---

## 18. Testing Summary
The pytest suite covers:
1. `/health` gateway monitoring checks.
2. Registration email conflict verification.
3. Login credentials check.
4. Empty catalog search listings.
5. Symmetrical credentials encryption for Postgres sources.
6. Lineage dependency mapping validation.

---

## 19. Build Verification
All build checks compile successfully:
- **Backend**: Python 3.12 compilation check and library linkages validated.
- **Frontend**: Next.js 15 App Router compiled successfully in **3.6s** with zero type compilation warnings.

---

## 20. Readiness for Phase 4
The system is ready for Phase 4:
1. Integrating LLM nodes inside LangGraph.
2. Binding DuckDB and Polars processes to execute queries.
3. Rendering graphical lineage flowcharts on the frontend.

---

## Summary of Verification Results

### 1. Pytest Test Runs
```bash
apps\api-gateway\tests\test_auth.py ...                                  [ 50%]
apps\api-gateway\tests\test_catalog.py ...                               [100%]
======================== 6 passed, 7 warnings in 1.17s ========================
```

### 2. Next.js Production Build
```bash
 ✓ Compiled successfully in 3.6s
 ✓ Generating static pages (16/16)
   Finalizing page optimization ...
   Collecting build traces ...
```
All 16 routes compiled successfully.
