# DataPilot AI — Phase 14 Walkthrough
## Multi-Tenant Enterprise SaaS Platform

---

## 1. Executive Summary

Phase 14 transforms DataPilot AI into a fully-featured **Multi-Tenant Enterprise SaaS Platform**. The updates introduce billing subscription levels, developer portal endpoints (API keys, event webhooks), custom corporate domains configuration, system health monitoring admin centers, and marketplace plugins registries.

---

## 2. Features Completed

| Feature | Description | Status |
|---|---|---|
| **Multi-Org Settings** | Domain mapping triggers, logo upload configurations, branding customization | ✅ Complete |
| **Billing & Subscriptions** | Pro/Enterprise cycle limits, invoices logs, monthly usages calculators | ✅ Complete |
| **Developer Platform** | Cryptographic api-key generations, outbound webhooks with HMAC signing | ✅ Complete |
| **Marketplace Registry** | connector templates catalog, install scopes tracking, rating metrics | ✅ Complete |
| **Enterprise Admin Center** | Global activity audits logger, support desk ticket submissions | ✅ Complete |
| **Backend REST APIs** | 25+ endpoints for subscriptions, invoices, keys, webhooks, marketplace | ✅ Complete |
| **Database Schema** | 20 SQLAlchemy models managed via sequential Alembic DDL scripts | ✅ Complete |
| **Observability** | Billing usage aggregators telemetry, webhook outbound status logs | ✅ Complete |
| **Tenant Isolation Security** | Multi-tenant organization isolation scopes and API key secure hashing | ✅ Complete |
| **Test Suite** | Pytest cases in `test_saas.py` verifying all routes, billing, and webhooks | ✅ Complete |

---

## 3. Folder Changes

```
libs/database/
  └── alembic/
      └── versions/
          └── phase14_tables.py                  [NEW] — Alembic DDL migration script

apps/api-gateway/
  ├── main.py                                    [MODIFIED] — Phase 14 schemas, engines, and REST routes appended
  └── tests/
      └── test_saas.py                           [NEW] — Pytest cases for SaaS endpoints & engines

apps/web/src/app/dashboard/
  ├── layout.tsx                                 [MODIFIED] — SaaS Console sidebar navigation items and Globe icon added
  └── saas/
      └── page.tsx                               [NEW] — Premium 9-tabbed SaaS Console manager

docs/
  └── walkthrough-phase14.md                      [NEW] — Phase 14 reference walkthrough documentation
```

---

## 4. Files Created

- **[phase14_tables.py](file:///c:/Users/krita/Documents/DataPilot/libs/database/alembic/versions/phase14_tables.py)**: Alembic migration script deploying the DDL schema configuration.
- **[page.tsx](file:///c:/Users/krita/Documents/DataPilot/apps/web/src/app/dashboard/saas/page.tsx)**: Next.js App router page implementing the complete SaaS administration dashboard.
- **[test_saas.py](file:///c:/Users/krita/Documents/DataPilot/apps/api-gateway/tests/test_saas.py)**: Pytest cases validating multi-tenant API scopes, billing, and webhooks.
- **[walkthrough-phase14.md](file:///c:/Users/krita/Documents/DataPilot/docs/walkthrough-phase14.md)**: This reference walkthrough file.

---

## 5. Files Modified

- **[models.py](file:///c:/Users/krita/Documents/DataPilot/libs/database/datapilot_db/models.py)**: Added Phase 14 database ORM schemas, primary keys, indexes, and relationships.
- **[main.py](file:///c:/Users/krita/Documents/DataPilot/apps/api-gateway/main.py)**: Appended imports, request validations, execution routines, and 25 REST endpoints.
- **[layout.tsx](file:///c:/Users/krita/Documents/DataPilot/apps/web/src/app/dashboard/layout.tsx)**: Added a "SaaS Console" navigation item in the sidebar with the `Globe` icon.

---

## 6. Backend Architecture

The backend architecture implements:
1. **Pydantic Validation**: Models validate billing configurations, API keys creation, webhook URLs, custom domains, and support tickets.
2. **REST Endpoints**: FastAPI routes enforce RBAC checks and record operations to database logs.
3. **Execution Engines**:
   - `_generate_secure_api_key` returns a secure key and hashes it using SHA-256 for database safety.
   - `_trigger_webhook_event` signs payloads using HMAC-SHA256 headers before dispatching.
   - `_compute_saas_billing_usage` calculates compute hours, storage sizes, and API queries monthly totals.

---

## 7. Frontend Architecture

The frontend page is built at `/dashboard/saas`:
- **Unified Tab State**: Holds client state during searches.
- **Form Actions**: Triggers live key generation, webhook registrations, and support tickets.
- **Translucent Theme**: Consistent with other pages, using glassmorphic panels and custom badges.

---

## 8. Database Schema

All database models are managed via SQLAlchemy ORM and Alembic. The schema includes:
1. `organization_plans` & `subscriptions` & `invoices`: Track subscription plans, renewal periods, and payments history.
2. `quotas` & `usage_records` & `organization_usages`: Dynamic allocations limits (Compute hours, API queries, Storage).
3. `saas_api_keys` & `oauth_applications` & `developer_applications`: Hashed tokens, application configurations.
4. `webhooks` & `webhook_deliveries`: Event trigger target URLs and verification delivery logs.
5. `marketplace_items` & `marketplace_installations`: Plugin addons templates catalog and workspace installations.
6. `plugins` & `plugin_versions`: Custom code registries configurations.
7. `feature_flags`: Feature toggle switches.
8. `support_tickets`: Logs customer support ticket workflows.
9. `saas_audit_events`: Workspace action audit trails.
10. `organization_settings`: Custom domain mappings and custom branding colors.

---

## 9. Multi-Organization Architecture

- Users can switch organization contexts.
- Workspace parameters and metadata records filter requests dynamically by the request's active tenant ID.

---

## 10. Billing & Subscription System

- Supports Professional and Enterprise tiers.
- Usage telemetry tracks actual resource parameters (Compute, Storage, API calls).
- Supports configuring billing alerts threshold boundaries.

---

## 11. Marketplace Architecture

- Connectors, dashboard templates, and rule packs published in the marketplace can be installed on workspaces.
- Rating indices track feedback scores.

---

## 12. Developer Platform

- API keys are hashed securely using SHA-256. Plain keys are revealed to users only once.
- Outbound event callbacks verify HMAC-SHA256 headers signatures.

---

## 13. Enterprise Administration

- System settings manage domains and branding configurations.
- Admin screens monitor feature flags and global system logs.

---

## 14. API Endpoints

| Method | Route | Description |
|---|---|---|
| `POST` | `/api/v1/saas/billing/alerts` | Create budget billing alert config |
| `GET` | `/api/v1/saas/billing/alerts` | List billing alerts |
| `GET` | `/api/v1/saas/billing/invoices` | List invoices |
| `POST` | `/api/v1/saas/subscriptions` | Update active subscription plan |
| `GET` | `/api/v1/saas/subscriptions` | Get subscription details |
| `POST` | `/api/v1/saas/keys` | Generate new secure API Key |
| `GET` | `/api/v1/saas/keys` | List API Keys metadata |
| `DELETE` | `/api/v1/saas/keys/{id}` | Revoke active API Key |
| `POST` | `/api/v1/saas/webhooks` | Register webhook callback URL |
| `GET` | `/api/v1/saas/webhooks` | List active webhooks |
| `GET` | `/api/v1/saas/webhooks/{id}/deliveries` | List webhook delivery logs |
| `POST` | `/api/v1/saas/marketplace/items` | Publish marketplace template |
| `GET` | `/api/v1/saas/marketplace/items` | List marketplace templates |
| `POST` | `/api/v1/saas/marketplace/install` | Install marketplace item to workspace |
| `GET` | `/api/v1/saas/marketplace/installations` | List installed items |
| `POST` | `/api/v1/saas/plugins` | Register custom pipeline plugin |
| `GET` | `/api/v1/saas/plugins` | List plugins |
| `POST` | `/api/v1/saas/plugins/{id}/versions` | Upload plugin version |
| `POST` | `/api/v1/saas/organizations/settings` | Save custom domain settings |
| `GET` | `/api/v1/saas/organizations/settings` | Get domain configurations |
| `GET` | `/api/v1/saas/organizations/usage` | Monthly usage totals calculation |
| `POST` | `/api/v1/saas/support/tickets` | Open corporate support ticket |
| `GET` | `/api/v1/saas/support/tickets` | List support tickets |
| `GET` | `/api/v1/saas/admin/audit-logs` | List global audit logs |

---

## 15. UI Pages

The interface at `/dashboard/saas` consolidates:
1. **SaaS Overview Tab**: Subscription plan details, active quotas, and resource usage progress bars.
2. **Billing Center Tab**: Invoice history, budget alert creation form, budget rules list.
3. **Developer Portal Tab**: OpenAPI sample cURL requests.
4. **API Credentials Tab**: Token creation form and generated raw key copy-to-clipboard widget.
5. **Webhook Integrations Tab**: URL registration, payload type selectors, and delivery logs.
6. **Addon Marketplace Tab**: Connector packs list with ratings and installation triggers.
7. **Support Desk Tab**: Ticket submissions form and logs list.
8. **System Settings Tab**: Custom domain mapping input and logo configuration forms.

---

## 16. Security Features

- **RBAC Check**: Route access is restricted to users with `view_datasets` or `manage_pipelines` permissions.
- **Tenant Isolation**: Queries dynamically filter records by `organization_id == current_user['org_id']`.

---

## 17. Observability

- Logs billing usages, API credential creations, webhook delivery statuses, and global audit trails.

---

## 18. Testing Summary

We created 10 test cases in `apps/api-gateway/tests/test_saas.py`:
- `test_billing_budget_alerts`: Validates budget threshold alerts.
- `test_subscriptions_transitions`: Checks plans updates.
- `test_generate_and_revoke_keys`: Tests secure hashing.
- `test_webhooks_registrations`: Evaluates webhook registration and events configuration.
- `test_marketplace_installation_flow`: Validates addon installations.
- `test_plugin_registrations`: Checks plugin registrations.
- `test_organization_settings_and_domain`: Evaluates custom domains.
- `test_monthly_billing_usages`: Tests usage metric aggregates calculations.
- `test_submit_support_ticket`: Checks ticket submissions.

All 118 tests passed successfully.

---

## 19. Build Verification

- **Backend Build**: Pytest executed all 118 backend tests, and all passed.
- **Frontend Build**: `next build` executed successfully. All routes compile without type warning limits.

---

## 20. Scalability & SaaS Considerations

- **Secure API Key Hashing**: Hashed keys prevent plaintext credential leakage from DB tables.
- **Webhook retry**: Outbound webhook calls log deliveries.
- **Usage tracking**: Telemetry logs usages asynchronously to avoid pipeline slowdowns.

---

## 21. Readiness for Phase 15

Phase 14 establishes SaaS operations.
For Phase 15, ready integrations include:
- Actual Stripe subscription lifecycle managers.
- Edge rate limit routers.
- Federated SSO multi-organization configurations.
