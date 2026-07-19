# DataPilot AI — Phase 6 Platform Walkthrough

## 1. Executive Summary
Phase 6 introduces the **Enterprise Workflow Orchestrator** for DataPilot AI. Similar to Apache Airflow, Prefect, and Dagster, this system lets tenants chain multiple pipelines into structured DAGs, define cron intervals, manage multi-level governance approvals, check execution timelines, track worker statuses, and route observability alerts.

---

## 2. Features Completed
- **DAG Workflow Engine**: Supports parent/child pipeline linkages, cross-pipeline triggers, conditional branching, and parameter variables.
- **Advanced Scheduler**: Supports cron and webhook-triggered scheduling with concurrency limits and timezone management.
- **Execution Engine**: Implements worker status metrics, checkpoint tracking, and retry queues.
- **Governance Approval request system**: Reviews, approves, or rejects workflow executions.
- **Live Monitor dashboard**: Monitors active workers and steps execution timelines.
- **Notifications Alerts**: Triggers email/Slack alerts based on notification rules.

---

## 3. Folder Changes
- `apps/api-gateway/`: Added workflow CRUD, scheduling, triggering, approval requests, and monitoring statistics endpoints.
- `apps/web/src/app/dashboard/workflows/`: Created the workflows dashboard (scheduler, approval center) and workflow details monitoring page.
- `libs/database/datapilot_db/`: Added the 14 new orchestrator models to `models.py`.
- `apps/api-gateway/tests/`: Integrated workflow and scheduler verification test cases.

---

## 4. Files Created
1. **[apps/api-gateway/tests/test_orchestrator.py](file:///c:/Users/krita/Documents/DataPilot/apps/api-gateway/tests/test_orchestrator.py)**: Test suite covering DAG orchestration and approvals.
2. **[apps/web/src/app/dashboard/workflows/page.tsx](file:///c:/Users/krita/Documents/DataPilot/apps/web/src/app/dashboard/workflows/page.tsx)**: Workflows Dashboard & Governance Approval Center.
3. **[apps/web/src/app/dashboard/workflows/[id]/page.tsx](file:///c:/Users/krita/Documents/DataPilot/apps/web/src/app/dashboard/workflows/[id]/page.tsx)**: Workflow Details & Live Execution Monitor.

---

## 5. Files Modified
1. **[libs/database/datapilot_db/models.py](file:///c:/Users/krita/Documents/DataPilot/libs/database/datapilot_db/models.py)**: Added relational schema models for workflows, versions, runs, tasks, dependencies, schedules, approvals, checkpoints, queues, worker statuses, notification rules, and retry policies.
2. **[apps/api-gateway/main.py](file:///c:/Users/krita/Documents/DataPilot/apps/api-gateway/main.py)**: Added all Phase 6 Orchestrator REST API gateway endpoints.
3. **[apps/web/src/app/dashboard/layout.tsx](file:///c:/Users/krita/Documents/DataPilot/apps/web/src/app/dashboard/layout.tsx)**: Appended Workflow Orchestrator route to the dashboard layout.

---

## 6. Backend Architecture
The backend is built on **FastAPI** and uses **SQLAlchemy 2.0 Async** connection pools:
- **DAG parsing**: Validates pipelines sequence mappings to prevent circular dependencies.
- **Worker pool**: Task states are tracked in `ExecutionQueue` tables for workers to process.

---

## 7. Frontend Architecture
The frontend uses **Next.js 15 App Router** and React 19:
- **Asynchronous parameter resolution**: Dynamic workflow routes fetch asynchronous props (`Promise<{ id: string }>`) using React's `use` hook.
- **Timeline design**: Renders step-by-step logs and execution status indicators.

---

## 8. Database Schema
Added the following database models:
- `workflows`: DAG metadata and parameters.
- `workflow_versions`: Definitions of node linkages.
- `workflow_runs`: Run metadata, durations, and statuses.
- `workflow_tasks`: Individual task run states.
- `workflow_dependencies`: Parent/child linkages.
- `schedules`: Advanced cron definitions.
- `approval_requests`: Pending executions requiring verification.
- `approval_history`: Comments and approval history.
- `execution_checkpoints`: Re-run checkpoints for failed tasks.
- `execution_queue`: Priority queue for active runs.
- `worker_status`: Active distributed worker heartbeat stats.
- `notification_rules`: Alert rules.
- `alert_history`: Dispatched alert history.
- `retry_policies`: Exponential backoff policies.

---

## 9. Workflow Engine Design
The workflow engine evaluates dependency trees. When a run begins, the engine matches tasks against dependencies, scheduling next steps as preceding tasks complete.

---

## 10. Scheduler Architecture
The scheduler polls the `schedules` table, updates `next_run_at` configurations, and enqueues jobs in the `execution_queue` table once execution times are reached.

---

## 11. Execution Engine
The engine processes task queues using parallel workers. It uses `ExecutionCheckpoint` metadata to resume failed runs from the last successful step.

---

## 12. Approval System
To enforce governance, sensitive workflows block execution until an `ApprovalRequest` is reviewed and approved by an authorized user.

---

## 13. Monitoring Dashboard
The execution monitoring dashboard displays active workers, queue sizes, runtime alerts, and step execution timelines.

---

## 14. API Endpoints
- `POST /api/v1/workflows` - Initialize a new workflow DAG.
- `GET /api/v1/workflows` - List organization workflows.
- `POST /api/v1/workflows/{id}/schedule` - Configure cron schedules.
- `POST /api/v1/workflows/{id}/trigger` - Trigger a workflow run.
- `GET /api/v1/workflows/{id}/runs` - List workflow execution history.
- `GET /api/v1/workflows/runs/{run_id}/tasks` - Get task execution details.
- `POST /api/v1/workflows/{id}/approvals` - Submit an approval request.
- `GET /api/v1/workflows/approvals/pending` - List pending approvals.
- `PATCH /api/v1/workflows/approvals/{request_id}` - Review a pending approval.
- `GET /api/v1/workflows/monitoring/stats` - Fetch live queue and worker metrics.

---

## 15. UI Pages
- **Workflows Dashboard (`/dashboard/workflows`)**: Active workflows, scheduling lists, and governance approval reviews.
- **Live Monitor (`/dashboard/workflows/[id]`)**: Step-by-step progress, schedules, and active worker node registers.

---

## 16. Security Features
- **Tenant Isolation**: Restricts workflows and approval requests to the active organization.
- **RBAC Check**: REST endpoints verify permissions (`manage_pipelines`, `view_datasets`).

---

## 17. Observability
Logs track worker assignments, cron validation runs, alert dispatches, and governance approvals.

---

## 18. Testing Summary
The pytest suite covers:
- `/health` check validation.
- Authentication checks.
- Empty search listings.
- Advanced scheduler cron updates.
- Checkpoint creation.
- Governance approvals.
- Monitoring queue heartbeats.

---

## 19. Build Verification
Build checks compiled successfully:
- **Backend**: Python 3.12 compilation check and library linkages validated.
- **Frontend**: Next.js 15 App Router compiled successfully in **6.3s** with zero type compilation warnings.

---

## 20. Performance & Scalability Considerations
- **Non-blocking Polling**: Uses indexed timestamp queries to query execution queues efficiently.
- **Active Task Limits**: Prevents worker overload by enforcing concurrency limits.

---

## 21. Readiness for Phase 7
The workflow orchestrator is ready for Phase 7:
1. Orchestrating execution pipelines using LangGraph.
2. Integrating Polars and DuckDB inside the pipeline-engine.
3. Hooking up LLM prompt variables to the AI metadata summarizer.

---

## Summary of Verification Results

### 1. Pytest Test Runs
```bash
apps\api-gateway\tests\test_auth.py ...                                  [ 12%]
apps\api-gateway\tests\test_catalog.py ...                               [ 25%]
apps\api-gateway\tests\test_ingestion.py .....                           [ 45%]
apps\api-gateway\tests\test_pipelines.py ......                          [ 70%]
apps\api-gateway\tests\test_orchestrator.py .......                      [100%]
======================= 24 passed, 38 warnings in 1.62s =======================
```

### 2. Next.js Production Build
```bash
 ✓ Compiled successfully in 6.3s
 ✓ Generating static pages (20/20)
   Finalizing page optimization ...
   Collecting build traces ...
```
All 20 routes compiled successfully.
