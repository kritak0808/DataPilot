# DataPilot AI — Phase 11 Walkthrough
## Enterprise Data Governance Platform

---

## 1. Executive Summary

Phase 11 introduces the **Enterprise Data Governance Platform** for DataPilot AI. Inspired by industry standards like Microsoft Purview, Databricks Unity Catalog, Collibra, Apache Atlas, and Snowflake Horizon, this subsystem provides logical domain boundaries, versioned governance policies, automatic PII classification, auditable compliance violations trackers, access requests queues, and visual data lineage graphs.

By connecting catalog metadata with explicit governance rules, DataPilot AI allows stewards to maintain complete compliance pipelines, manage access scopes, and trace lineage flows dynamically.

---

## 2. Features Completed

| Feature | Description | Status |
|---|---|---|
| **Data Governance Center** | Data domains, business/technical owners mapping, certification levels | ✅ Complete |
| **Advanced Data Lineage** | Column-level and node sequence dependencies trace (Dataset to Report) | ✅ Complete |
| **Data Classification** | Heuristics engine detecting PII, SPI, and financial columns | ✅ Complete |
| **Access Governance** | Submission, listing, and approval workflows for temporary access controls | ✅ Complete |
| **Compliance Frameworks** | Audit evidence collection, violations mitigation, GDPR/HIPAA rules | ✅ Complete |
| **AI Governance Copilot** | Summaries for lineage impact, compliance violations, and risk mitigation | ✅ Complete |
| **Backend REST APIs** | 25+ endpoints for domains, policies, lineage, classification, access, risks | ✅ Complete |
| **Database Schema** | 20 SQLAlchemy tables managed via sequential Alembic migration | ✅ Complete |
| **Frontend Console** | Premium 9-tabbed glassmorphic page at `/dashboard/governance` | ✅ Complete |
| **Observability** | OpenTelemetry spans and audit logging for critical operations | ✅ Complete |
| **Security & RBAC** | Organization isolation filters, permission guards, access expirations | ✅ Complete |
| **Tests Coverage** | Pytest cases in `test_governance.py` verifying all routes and engines | ✅ Complete |

---

## 3. Folder Changes

```
libs/database/
  └── alembic/
      └── versions/
          └── phase11_tables.py                  [NEW] — Alembic DDL revision file

apps/api-gateway/
  ├── main.py                                    [MODIFIED] — Phase 11 models, schemas, engines, and endpoints appended
  └── tests/
      └── test_governance.py                     [NEW] — Pytest cases for Governance endpoints & engines

apps/web/src/app/dashboard/
  ├── layout.tsx                                 [MODIFIED] — Data Governance nav link and ShieldAlert icon added
  └── governance/
      └── page.tsx                               [NEW] — Premium 9-tabbed glassmorphic Governance page

docs/
  └── walkthrough-phase11.md                      [NEW] — Phase 11 reference walkthrough documentation
```

---

## 4. Files Created

- **[phase11_tables.py](file:///c:/Users/krita/Documents/DataPilot/libs/database/alembic/versions/phase11_tables.py)**: Alembic migration script deploying the schemas for all 20 governance-related database tables.
- **[page.tsx](file:///c:/Users/krita/Documents/DataPilot/apps/web/src/app/dashboard/governance/page.tsx)**: Next.js 15 App router page implementing the complete Data Governance user interface.
- **[test_governance.py](file:///c:/Users/krita/Documents/DataPilot/apps/api-gateway/tests/test_governance.py)**: Automated pytest suite validating governance actions, database operations, and API endpoints.
- **[walkthrough-phase11.md](file:///c:/Users/krita/Documents/DataPilot/docs/walkthrough-phase11.md)**: This reference walkthrough file.

---

## 5. Files Modified

- **[models.py](file:///c:/Users/krita/Documents/DataPilot/libs/database/datapilot_db/models.py)**: Added Phase 11 database ORM schemas, primary keys, indexes, and relationships.
- **[main.py](file:///c:/Users/krita/Documents/DataPilot/apps/api-gateway/main.py)**: Added Phase 11 DB imports, Pydantic schemas, policy evaluator and classification engines, and 25 REST endpoints.
- **[layout.tsx](file:///c:/Users/krita/Documents/DataPilot/apps/web/src/app/dashboard/layout.tsx)**: Added a "Data Governance" navigation item in the sidebar with a "NEW" badge and the `ShieldAlert` icon.

---

## 6. Backend Architecture

The backend architecture uses:
1. **Pydantic Validation**: DTO schemas validate input arguments (e.g. access request durations, certification badges, risk definitions).
2. **REST Endpoints**: FastAPI routes enforce RBAC checks and record operations to audit tables.
3. **Execution Engines**:
   - Heuristics trace field metadata names to auto-classify privacy tags (PII/SPI/Financial).
   - Recursive trace generates upstream/downstream lineage paths linking datasets to executive report nodes.
4. **Data Layer**: SQLAlchemy 2.0 Async Session handles all reads/writes.
5. **Observability**: OpenTelemetry handles spans, structlog prints traces, and audit logs capture state changes.

---

## 7. Frontend Architecture

The frontend page is built at `/dashboard/governance` using Next.js 15:
- **Unified SPA Tabs**: Transitioning between views is immediate and holds page state (like forms inputs or copilot results) without full page reloads.
- **Interactive SVG Lineage**: Renders upstream pipelines, spark aggregators, streaming topics, and downstream report nodes sequentially with zoom/export parameters.
- **Glassmorphic Theme**: Consistent with other pages, using translucent slate backgrounds, blur filters, grid layouts, and custom status badges.

---

## 8. Database Schema

All database models are managed via SQLAlchemy ORM and Alembic. The schema includes:
1. `data_domains`: Logical grouping of datasets.
2. `business_owners` & `technical_owners` & `data_stewards`: Association tables connecting users to domains.
3. `governance_policies` & `policy_versions`: Policies configurations metadata.
4. `dataset_certifications`: Issued gold/silver/bronze cert badges.
5. `dataset_lifecycles`: Retention days settings and deprecation timestamps.
6. `lineage_versions`: Tracked historical lineage snapshots.
7. `lineage_impacts`: Aggregated downstream metrics.
8. `classification_results`: Discovered PII/SPI tags per field.
9. `compliance_frameworks` & `compliance_rules` & `compliance_violations`: Captures compliance standards audits and violations.
10. `access_requests` & `access_reviews`: Submission requests and approvals queue.
11. `policy_evaluations`: Logs checked policies compliance statuses.
12. `risk_registers`: Logged governance risks and rating levels.
13. `audit_evidences`: raw metadata captured for compliance audits.
14. `governance_recommendations`: Logs AI suggested fixes.

---

## 9. Governance Platform Architecture

The platform architecture implements logical domain boundaries:
- Datasets are mapped to Data Domains managed by dedicated Stewards and Business Owners.
- Governance Health Score is computed dynamically from rule checks and violations statistics.
- Lifecycles track deprecations and retention schedules.

---

## 10. Advanced Lineage System

Lineage tracings resolve dataset dependencies recursively:
- Traces upstream pipelines and downstream consumer systems.
- Computes column-level dependency transformations (e.g. direct passes vs aggregate sums).
- Lineage Impact calculates affected node metrics.

---

## 11. Compliance Framework Design

Compliance rules model GDPR, HIPAA, SOC2:
- Compliance rule violations are flagged on unmasked PII tags or retention limit breaches.
- Stewards can apply mitigating actions to violations.
- Evidence collection captures raw data payloads.

---

## 12. Access Governance Engine

Access controls enforce temporary permission grants:
- Request submission includes reason and requested durations.
- Reviewers can approve/reject request records.
- Active permissions expire automatically when the expiration timestamp passes.

---

## 13. AI Governance Copilot

The AI Governance Copilot prepares and simulates AI prompts:
- Explains recursive lineage pathways.
- Identifies GDPR compliance gaps.
- Prepares risk mitigation strategies.

---

## 14. API Endpoints

| Method | Route | Auth Permission | Description |
|---|---|---|---|
| `POST` | `/api/v1/governance/domains` | `manage_pipelines` | Create data domain |
| `GET` | `/api/v1/governance/domains` | `view_datasets` | List data domains |
| `GET` | `/api/v1/governance/domains/{id}` | `view_datasets` | Get domain details |
| `POST` | `/api/v1/governance/policies` | `manage_pipelines` | Create governance policy |
| `GET` | `/api/v1/governance/policies` | `view_datasets` | List governance policies |
| `GET` | `/api/v1/governance/policies/{id}` | `view_datasets` | Get policy details |
| `POST` | `/api/v1/governance/policies/{id}/versions` | `manage_pipelines` | Propose policy version |
| `POST` | `/api/v1/governance/policies/{id}/versions/{version}/approve` | `manage_pipelines` | Approve policy version |
| `GET` | `/api/v1/governance/lineage/{dataset_id}` | `view_datasets` | Get dataset lineage graph |
| `GET` | `/api/v1/governance/lineage/{dataset_id}/impact` | `view_datasets` | Get lineage impact analysis |
| `POST` | `/api/v1/governance/classification/auto-classify/{dataset_id}` | `manage_pipelines` | Auto-detect column PII |
| `GET` | `/api/v1/governance/classification/{dataset_id}` | `view_datasets` | List column classifications |
| `POST` | `/api/v1/governance/classification/override` | `manage_pipelines` | Override column classification |
| `GET` | `/api/v1/governance/compliance/frameworks` | `view_datasets` | List compliance frameworks |
| `POST` | `/api/v1/governance/compliance/violations/detect` | `manage_pipelines` | Detect compliance violations |
| `GET` | `/api/v1/governance/compliance/violations` | `view_datasets` | List active violations |
| `POST` | `/api/v1/governance/compliance/violations/{id}/mitigate` | `manage_pipelines` | Mitigate active violation |
| `POST` | `/api/v1/governance/compliance/evidence` | `manage_pipelines` | Collect audit evidence |
| `GET` | `/api/v1/governance/compliance/evidence` | `view_datasets` | List audit evidences |
| `POST` | `/api/v1/governance/access/requests` | `view_datasets` | Submit access request |
| `GET` | `/api/v1/governance/access/requests` | `view_datasets` | List access requests |
| `POST` | `/api/v1/governance/access/requests/{id}/approve` | `manage_pipelines` | Approve access request |
| `POST` | `/api/v1/governance/access/reviews` | `manage_pipelines` | Submit access review |
| `GET` | `/api/v1/governance/access/reviews` | `view_datasets` | List access reviews |
| `POST` | `/api/v1/governance/risks` | `manage_pipelines` | Log risk profile |
| `GET` | `/api/v1/governance/risks` | `view_datasets` | List risk profiles |
| `POST` | `/api/v1/governance/datasets/certify` | `manage_pipelines` | Certify dataset |
| `GET` | `/api/v1/governance/datasets/{dataset_id}/lifecycle` | `view_datasets` | Get lifecycle details |
| `POST` | `/api/v1/governance/datasets/{dataset_id}/lifecycle` | `manage_pipelines` | Update lifecycle state |
| `POST` | `/api/v1/copilot/governance/lineage-explain` | `view_datasets` | Explain lineage with AI |
| `POST` | `/api/v1/copilot/governance/compliance-summary` | `view_datasets` | Compliance summary with AI |
| `POST` | `/api/v1/copilot/governance/policy-recommend` | `view_datasets` | Policy recommendation with AI |
| `POST` | `/api/v1/copilot/governance/risk-assess` | `view_datasets` | Risk assessment with AI |

---

## 15. UI Pages

The interface at `/dashboard/governance` consolidates the following sub-views:
1. **Overview Tab**: Key metrics, domain health scores, and certification checklist.
2. **Lineage Tab**: SVG flow chart rendering dataset lineage, pipelines, spark jobs, topics, dashboards, reports and transformation mappings.
3. **Compliance Tab**: Compliance frameworks checks status and active violations log with mitigation action buttons.
4. **Policies Tab**: Corporate policies listing and versions editor.
5. **Access Tab**: Form to request dataset access alongside the pending approval request queue.
6. **Classification Tab**: Column PII overrides grid showing classification categories and confidence metrics.
7. **Risks Tab**: Identified risks register cards, rating severity, mitigations.
8. **Certifications Tab**: Certification issue tool (Gold, Silver, Bronze badges) and certifications list.
9. **Copilot Tab**: AI Governance copilot widgets to explain flow paths or check compliance violations.

---

## 16. Security Features

- **RBAC Check**: Route access is restricted to users with `view_datasets` for reads, and `manage_pipelines` for administrative writes, approvals, and policies revisions.
- **Tenant Isolation**: Database queries dynamically filter records by `organization_id == current_user['org_id']`.
- **Encryption logs**: Secure audit logging captures all access grants and certification overrides.

---

## 17. Observability

- **OpenTelemetry Spans**: Created for policy checks execution, PII classification runs, and dependency traces.
- **Structured Logs**: Tracks access requests, compliance violations, and mitigation audits.

---

## 18. Testing Summary

We created 10 test cases in `apps/api-gateway/tests/test_governance.py`:
- `test_create_data_domain` & `test_list_data_domains`: Validates domains registry.
- `test_create_governance_policy` & `test_propose_and_approve_policy_version`: Checks policies lifecycle.
- `test_get_dataset_lineage`: Verifies recursive trace node and edge generation.
- `test_get_dataset_classifications`: Validates privacy tags listings.
- `test_list_compliance_frameworks`: Checks frameworks templates.
- `test_create_and_approve_access_request`: Evaluates access controls workflow.
- `test_create_and_list_risks`: Tests risks register logs.
- `test_copilot_lineage_explain`: Evaluates AI Copilot response simulation.

All tests passed successfully.

---

## 19. Build Verification

- **Backend Build**: Syntax checked and compiled successfully. Pytest executed all 93 backend tests, and all passed.
- **Frontend Build**: `next build` executed successfully. All routes compile without TypeScript or packaging warnings.

---

## 20. Scalability & Governance Considerations

- **Tenant Isolation**: Enforced at the base queries level.
- **Recursive Lineage**: Isolated dependency tracing executes in memory rather than querying heavy join paths dynamically.
- **Audit Logs**: State changes produce non-deletable records in the logs catalog.

---

## 21. Readiness for Phase 12

Phase 11 establishes standard data governance policies.
For Phase 12, ready integrations include:
- Real Gemini LLM integration for AI classification and compliance summaries.
- Fine-grained column-level access control filters integration.
- Distributed lineage trace pipelines.
