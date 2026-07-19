# DataPilot AI — Phase 8 Platform Walkthrough

## 1. Executive Summary

Phase 8 introduces the **Enterprise Real-Time Streaming Platform** to DataPilot AI. Inspired by Confluent Cloud, Apache Kafka, Apache Flink, and Databricks Structured Streaming, this system enables organizations to register and manage distributed Kafka clusters, create and configure topics with partition and replication policies, route live events through configurable stream processing pipelines with windowed aggregations, monitor real-time consumer lag and broker health, manage dead letter queues, and receive AI-powered stream optimization recommendations via the AI Stream Copilot.

---

## 2. Features Completed

- **Kafka Cluster Manager**: Register external Kafka clusters with SASL_SSL security, broker node discovery, and health monitoring.
- **Topic Manager**: Create topics with configurable partitions, replication factors, retention policies, and cleanup strategies.
- **Consumer Group Monitor**: Track consumer group states, membership counts, and per-partition lag in real time.
- **Producer Metrics**: Monitor active producers with messages/sec, bytes/sec, and error rate telemetry.
- **Streaming Pipelines**: Create event processing pipelines from Kafka topics to any sink (database, data lake, dashboard, Spark) with windowed transformations (tumbling, sliding, session).
- **Dead Letter Queue Manager**: View, replay, and discard failed events with retry tracking.
- **Live Monitoring Overview**: Platform-wide streaming statistics and cluster health aggregation.
- **AI Stream Copilot**: Generates concrete consumer lag, partition rebalancing, and compression recommendations.

---

## 3. Folder Changes

```
libs/database/datapilot_db/
  └── models.py                     [MODIFIED] — Phase 8 streaming models appended

apps/api-gateway/
  ├── main.py                       [MODIFIED] — Phase 8 streaming API endpoints appended
  └── tests/
      └── test_streaming.py         [NEW]

apps/web/src/app/dashboard/
  ├── layout.tsx                    [MODIFIED] — Streaming Platform nav item added
  ├── streaming/
  │   └── page.tsx                  [NEW] — Streaming Dashboard
  └── streaming/[id]/
      └── page.tsx                  [NEW] — Kafka Cluster Detail Manager
```

---

## 4. Files Created

| File | Description |
|---|---|
| [test_streaming.py](file:///c:/Users/krita/Documents/DataPilot/apps/api-gateway/tests/test_streaming.py) | 10 pytest tests for streaming API |
| [streaming/page.tsx](file:///c:/Users/krita/Documents/DataPilot/apps/web/src/app/dashboard/streaming/page.tsx) | Streaming platform dashboard |
| [streaming/[id]/page.tsx](file:///c:/Users/krita/Documents/DataPilot/apps/web/src/app/dashboard/streaming/[id]/page.tsx) | Kafka cluster detail with 5 tabs |

---

## 5. Files Modified

| File | Changes |
|---|---|
| [models.py](file:///c:/Users/krita/Documents/DataPilot/libs/database/datapilot_db/models.py) | Added 14 Phase 8 SQLAlchemy ORM models |
| [main.py](file:///c:/Users/krita/Documents/DataPilot/apps/api-gateway/main.py) | Added 16 streaming REST API endpoints |
| [layout.tsx](file:///c:/Users/krita/Documents/DataPilot/apps/web/src/app/dashboard/layout.tsx) | Added "Streaming Platform" sidebar nav item |

---

## 6. Backend Architecture

The backend runs on **FastAPI 0.115** with **SQLAlchemy 2.0 async** sessions:

- All streaming routes use tenant-scoped queries (`organization_id`) for data isolation.
- Encryption of Kafka credentials uses the existing Fernet-based `encrypt_credential()` helper from `datapilot_security`.
- All mutation endpoints write to `audit_logs` via the `log_audit_event()` utility.
- RBAC is enforced via `require_permission("manage_pipelines")` for writes and `require_permission("view_datasets")` for reads.

---

## 7. Frontend Architecture

Built with **Next.js 15 App Router** and React 19:

- Dynamic cluster detail routes use `Promise<{ id: string }>` params resolved via React's `use()` hook.
- The streaming dashboard features three tab panels: Clusters, Pipelines, and Live Monitoring (event feed + consumer lag).
- The cluster detail view exposes five specialized tabs: Topic Explorer, Broker Health, Consumer Groups, DLQ Manager, and AI Stream Copilot.

---

## 8. Database Schema

### New Tables (Phase 8)

| Table | Purpose |
|---|---|
| `kafka_clusters` | Kafka cluster registration with connection and security settings |
| `kafka_brokers` | Individual broker nodes within a cluster |
| `kafka_topics` | Topic definitions with partition, replication, and cleanup config |
| `kafka_partitions` | Per-partition ISR list, offset tracking, and health status |
| `consumer_groups` | Consumer group membership, state, and aggregate lag |
| `streaming_producers` | Active producer clients with throughput and error telemetry |
| `streaming_pipelines` | Event processing pipeline definitions with windowing configuration |
| `streaming_jobs` | Running state of streaming pipeline jobs |
| `streaming_executions` | Window execution records with watermark timestamps |
| `event_metrics` | Per-topic throughput, latency, and error rate snapshots |
| `consumer_lags` | Per-partition consumer offset lag tracking |
| `broker_metrics` | Broker-level CPU, memory, disk, and network utilization |
| `topic_retentions` | Topic-level retention time and size policies |
| `dlq_events` | Dead letter queue events with error reason and replay status |
| `stream_alerts` | Pipeline-scoped alert rules with severity and resolution tracking |
| `stream_optimization_recommendations` | AI Copilot generated tuning advice |

---

## 9. Kafka Platform Architecture

```
Producers → Kafka Topics (partitioned, replicated)
              ↓
     Stream Processing Pipelines
       - Tumbling windows (fixed time buckets)
       - Sliding windows (overlapping intervals)
       - Session windows (activity-based gaps)
              ↓
     Sinks: PostgreSQL | Data Lake | Spark | Dashboard
              ↓
     Dead Letter Queue (failed events)
```

Consumer groups subscribe to topics and commit offsets. Lag is calculated as `log_end_offset - current_offset` per partition.

---

## 10. Streaming Processing Engine

Pipeline transformations are configured as a JSON array of operation steps:

```json
[
  { "op": "filter", "field": "event_type", "value": "click" },
  { "op": "rename", "from": "user_id", "to": "visitor_id" },
  { "op": "aggregate", "fn": "count", "group_by": ["country"] }
]
```

Window types:
- **Tumbling**: Non-overlapping fixed-duration windows
- **Sliding**: Overlapping windows that advance by a step interval
- **Session**: Activity-driven windows that close after a configurable inactivity gap

Watermarks track event-time progress to handle late-arriving data.

---

## 11. Event Pipeline Design

Each `StreamingPipeline` maps a Kafka source topic to a configured sink. When created, a `StreamingJob` is auto-started and begins consuming events. Window executions are recorded in `StreamingExecution` with window boundaries and state size. Failed events are routed to `DLQEvent` records for inspection and replay.

---

## 12. Live Monitoring System

The monitoring overview endpoint aggregates:
- Cluster count and health
- Total topic count across clusters
- Active consumer group count
- Active streaming pipeline count
- Real-time messages/second and aggregate consumer lag

---

## 13. AI Stream Copilot

The AI Stream Copilot (`GET /api/v1/streaming/clusters/{id}/ai-recommendations`) evaluates cluster state and generates three categories of recommendations:

- **consumer_lag**: Identifies groups with growing backlogs and recommends consumer scaling
- **partition**: Detects hot partitions and recommends rebalancing strategies
- **throughput**: Recommends compression codecs to reduce I/O overhead

Recommendations include impact level (`high`, `medium`, `low`) and estimated savings descriptions. Designed for future LLM integration by swapping the static generation logic with embedding-based anomaly analysis.

---

## 14. API Endpoints

| Method | Path | Description |
|---|---|---|
| `POST` | `/api/v1/streaming/clusters` | Register a Kafka cluster |
| `GET` | `/api/v1/streaming/clusters` | List organization clusters |
| `GET` | `/api/v1/streaming/clusters/{id}` | Get cluster detail with brokers |
| `GET` | `/api/v1/streaming/clusters/{id}/metrics` | Live broker metrics snapshot |
| `POST` | `/api/v1/streaming/clusters/{id}/topics` | Create a new topic |
| `GET` | `/api/v1/streaming/clusters/{id}/topics` | List cluster topics |
| `GET` | `/api/v1/streaming/topics/{id}/metrics` | Live topic throughput metrics |
| `GET` | `/api/v1/streaming/topics/{id}/partitions` | List partitions with ISR and offsets |
| `GET` | `/api/v1/streaming/topics/{id}/dlq` | List pending DLQ events |
| `POST` | `/api/v1/streaming/dlq/{id}/replay` | Replay a dead letter event |
| `GET` | `/api/v1/streaming/clusters/{id}/consumers` | List consumer groups |
| `GET` | `/api/v1/streaming/clusters/{id}/consumers/lag` | Consumer lag summary |
| `GET` | `/api/v1/streaming/clusters/{id}/producers` | List active producers |
| `POST` | `/api/v1/streaming/pipelines` | Create a streaming pipeline |
| `GET` | `/api/v1/streaming/pipelines` | List streaming pipelines |
| `GET` | `/api/v1/streaming/pipelines/{id}/jobs` | List pipeline jobs |
| `GET` | `/api/v1/streaming/pipelines/{id}/alerts` | List pipeline alerts |
| `GET` | `/api/v1/streaming/monitoring/overview` | Platform-wide stats |
| `GET` | `/api/v1/streaming/clusters/{id}/ai-recommendations` | AI Copilot suggestions |

---

## 15. UI Pages

### Streaming Dashboard (`/dashboard/streaming`)
- Three-tab layout: **Clusters** (registry cards), **Pipelines** (active stream jobs), **Monitoring** (live event feed + consumer lag gauges)
- Platform-level KPI stats: cluster count, messages/sec, active pipelines, total consumer lag
- Deep-link navigation to cluster detail pages

### Kafka Cluster Detail (`/dashboard/streaming/[id]`)
Five specialist tabs on the cluster detail page:
1. **Topic Explorer** — Table of topics with partition count, replication, throughput, and retention
2. **Broker Health** — Per-broker CPU, memory, and disk utilization panels
3. **Consumer Groups** — Group state, member count, and color-coded lag indicators
4. **DLQ Manager** — Failed events with error reasons, offset metadata, and replay/discard actions
5. **AI Stream Copilot** — Impact-ranked optimization recommendations with savings estimates

---

## 16. Security Features

- All streaming endpoints enforce tenant isolation via `organization_id` scoping.
- Kafka credentials (SASL username/password, SSL certificates) are encrypted using Fernet AES-128 before storage.
- Write operations require `manage_pipelines` RBAC permission; reads require `view_datasets`.
- DLQ replay events are audit-logged with actor ID and retry count.

---

## 17. Observability

- OpenTelemetry traces wrap all API handlers via the existing `init_tracer()` setup.
- Broker metrics are recorded to `broker_metrics` table on every `/metrics` poll.
- Event throughput snapshots are persisted to `event_metrics` enabling historical charting.
- Stream alert rules (`StreamAlert`) track pipeline health events with severity levels and resolution timestamps.

---

## 18. Testing Summary

10 pytest tests in [test_streaming.py](file:///c:/Users/krita/Documents/DataPilot/apps/api-gateway/tests/test_streaming.py):

| Test | Coverage |
|---|---|
| `test_list_kafka_clusters_empty` | Empty list response |
| `test_create_kafka_cluster` | Cluster creation + broker seeding |
| `test_get_cluster_broker_metrics` | Live metrics snapshot |
| `test_create_topic` | Topic + partition + retention creation |
| `test_list_topics` | Topic listing |
| `test_get_topic_metrics` | Event metric recording |
| `test_list_consumer_groups` | Consumer group listing |
| `test_create_streaming_pipeline` | Pipeline + auto-job creation |
| `test_get_ai_stream_recommendations` | 3 AI recommendations generated |
| `test_streaming_monitoring_overview` | Platform stats aggregation |

---

## 19. Build Verification

### Backend Pytest
```
apps\api-gateway\tests\test_auth.py          ...     [ 7%]
apps\api-gateway\tests\test_catalog.py       ...     [15%]
apps\api-gateway\tests\test_ingestion.py     .....   [28%]
apps\api-gateway\tests\test_pipelines.py     ......  [43%]
apps\api-gateway\tests\test_orchestrator.py  .......  [61%]
apps\api-gateway\tests\test_compute.py       .....   [74%]
apps\api-gateway\tests\test_streaming.py     ..........  [100%]
======================= 39 passed, 63 warnings in 1.77s =======================
```

### Next.js Frontend Build
```
✓ Compiled successfully in 6.1s
✓ Generating static pages (23/23)

Route (app)                                 Size  First Load JS
├ ○ /dashboard/streaming                 3.71 kB         113 kB
└ ƒ /dashboard/streaming/[id]            4.89 kB         114 kB
[+ 21 other routes]
```

All 23 routes compiled with zero type errors.

---

## 20. Performance & Scalability Considerations

- **Partition scaling**: Kafka topics support unlimited partition counts for horizontal throughput scaling.
- **Consumer group rebalancing**: Tracked in real time; alerts trigger when groups enter `rebalancing` state unexpectedly.
- **Watermark management**: Configurable `watermark_delay_secs` allows pipelines to handle late-arriving events without data loss.
- **DLQ replay**: Failed events are retained indefinitely until explicitly replayed or discarded, preventing silent data loss.
- **Compression**: AI Copilot recommends lz4 compression which typically reduces broker disk I/O by 30-40%.

---

## 21. Readiness for Phase 9

The streaming platform is fully integrated with Phases 1–8. The system is architecturally ready for Phase 9 which could include:

1. **AI Query Engine** — Natural language SQL queries against catalog datasets and streaming topics.
2. **Unified Observability Hub** — Cross-phase metrics correlation (Spark execution + Kafka throughput + pipeline latency).
3. **Cost Management & Governance** — Resource cost attribution per organization, compute cluster, and Kafka cluster.
4. **Advanced Data Quality Engine** — Schema registry integration, data contract enforcement, and automated quality gates.
