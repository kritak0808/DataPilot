# DataPilot AI

> **Enterprise AI Data Engineering & Analytics Operating System**
>
> *"Build, Transform, Analyze, and Govern Enterprise Data with AI."*

---

## 1. Project Vision

DataPilot AI is an enterprise-grade AI-powered Data Engineering Platform designed to ingest, transform, orchestrate, monitor, analyze, and govern enterprise data from a single unified workspace. Combining an AI SQL Assistant, streaming analytics pipeline builders, and automated data governance, DataPilot AI is modular, cloud-native, and built to handle petabyte-scale data flows with high performance and deep observability.

---

## 2. Architecture & Folder Hierarchy

DataPilot AI uses a unified monorepo structure separating applications, microservices, shareable backend/frontend packages, and configuration code:

```
datapilot-ai/
├── apps/
│   ├── web/                    # Next.js 15 App Router client application
│   └── api-gateway/            # FastAPI edge reverse proxy and authentication gateway
├── services/
│   ├── ai-engine/              # LangGraph reasoning engine for LLM task management
│   ├── pipeline-engine/        # Workflow coordinator using Celery, DuckDB, and Polars
│   ├── ingestion-service/      # Streaming connector (Kafka) and batch ingester
│   ├── analytics-engine/       # Query analytics compiler (Apache Spark & DuckDB)
│   ├── notification-service/   # Webhook, Slack, and email alert dispatcher
│   └── scheduler/              # Cron schedule triggers and execution manager
├── libs/
│   ├── auth/                   # PyJWT verification and role-based access controller
│   ├── database/               # SQLAlchemy 2.0 Async connection pool manager
│   ├── telemetry/              # OpenTelemetry tracers and structlog loggers
│   ├── shared/                 # Common Python API schemas and exceptions
│   ├── security/               # Fernet credentials encryption and Bcrypt hashing
│   ├── config/                 # Pydantic Settings environment configuration loaders
│   ├── sdk/                    # Inter-service Python HTTP Client SDK
│   └── ui/                     # Shared React components (TailwindCSS & Framer Motion)
├── packages/
│   ├── types/                  # Global TypeScript API and entity interfaces
│   ├── constants/              # System-wide enum states and system limits
│   └── utils/                  # Shared JS/TS utility helpers (formatting, math)
├── infrastructure/
│   ├── docker/                 # Production multi-stage Dockerfiles
│   ├── kubernetes/             # Declarative Namespace, StatefulSet, and HPA configs
│   └── terraform/              # IaC configurations (AWS VPC, EKS, RDS stubs)
├── Makefile                    # Core monorepo task automation runner
├── pnpm-workspace.yaml         # Node.js workspace boundary configuration
├── package.json                # Node.js workspace scripts and tooling
├── requirements.txt            # Python global service dependencies manifest
└── docker-compose.yml          # Local containerized infrastructure orchestrator
```

---

## 3. Component Responsibilities

### Applications (`apps/`)
- **[web](file:///c:/Users/krita/Documents/DataPilot/apps/web)**: Next.js 15 application utilizing dynamic glassmorphic card grids, responsive state visualizations, and Zustand stores. Exposes the interactive AI Copilot console.
- **[api-gateway](file:///c:/Users/krita/Documents/DataPilot/apps/api-gateway)**: Central gateway that acts as the ingress interface. Authenticates JWT headers and handles `/health` heartbeats.

### Microservices (`services/`)
- **[ai-engine](file:///c:/Users/krita/Documents/DataPilot/services/ai-engine)**: Hosts LangGraph workflows using OpenAI, Gemini, and Claude to execute natural-language queries.
- **[pipeline-engine](file:///c:/Users/krita/Documents/DataPilot/services/pipeline-engine)**: Orchestrates local dataset transformations using high-performance libraries like Polars and DuckDB.
- **[ingestion-service](file:///c:/Users/krita/Documents/DataPilot/services/ingestion-service)**: Handles event validation and routes payloads to Kafka brokers.
- **[analytics-engine](file:///c:/Users/krita/Documents/DataPilot/services/analytics-engine)**: Translates user filters to analytical SQL queries on Apache Spark clusters.
- **[notification-service](file:///c:/Users/krita/Documents/DataPilot/services/notification-service)**: Formats and dispatches critical alerts when pipeline exceptions occur.
- **[scheduler](file:///c:/Users/krita/Documents/DataPilot/services/scheduler)**: Monitors time-based pipeline execution using background scheduler threads.

### Shareable Libraries (`libs/` & `packages/`)
- **[libs/config](file:///c:/Users/krita/Documents/DataPilot/libs/config)**: Instantiates environment settings with Pydantic validating type constraints.
- **[libs/database](file:///c:/Users/krita/Documents/DataPilot/libs/database)**: Implements async connection pools using SQLAlchemy 2.0 to prevent I/O blocking.
- **[libs/auth](file:///c:/Users/krita/Documents/DataPilot/libs/auth)**: Houses JSON Web Token decoding and RBAC route protectors.
- **[libs/telemetry](file:///c:/Users/krita/Documents/DataPilot/libs/telemetry)**: Feeds execution spans to OpenTelemetry collectors.
- **[libs/ui](file:///c:/Users/krita/Documents/DataPilot/libs/ui)**: The visual design system (Card, Button, Badge) conforming to Stripe-like aesthetics.
- **[packages/types](file:///c:/Users/krita/Documents/DataPilot/packages/types)**: Defines the TS interfaces for API responses and pipeline schemas.

---

## 4. Technology Stack & Scaling Strategy

```mermaid
graph TD
  User(Client Web App) -->|HTTPS / WSS| Gateway[API Gateway]
  Gateway -->|Auth / Routing| AIEngine[AI Engine]
  Gateway -->|Trigger Pipeline| PipeEngine[Pipeline Engine]
  Gateway -->|Execute Analysis| Analytics[Analytics Engine]
  
  PipeEngine -->|Query / Cache| Redis[Redis Queue]
  PipeEngine -->|Write/Read Metadata| DB[(PostgreSQL DB)]
  Ingest[Ingestion Service] -->|Produce Events| Kafka((Apache Kafka))
  Kafka -->|Consume Streams| PipeEngine
  
  Telemetry[Telemetry Library] -->|Exporter| OTEL[OpenTelemetry Collector]
  OTEL --> Prometheus[Prometheus / Grafana]
```

### Scale Design
- **High Concurrency Database Connection:** Implements SQLAlchemy asyncio engine pool bounds (`pool_size=20`, `max_overflow=10`) resolving database bottleneck concerns.
- **Stateful Failover:** Kubernetes StatefulSet manifests for Postgres enforce persistent volume configurations.
- **Auto-Scaling:** Gateway deployment includes Horizontal Pod Autoscalers (HPA) targeting CPU utilization.

---

## 5. Development & Workspace Workflow

### Local Development Setup

1. **Clone repository and configure workspace:**
   ```bash
   git clone <repo-url>
   cd DataPilot
   ```

2. **Initialize Environment Variables:**
   Create a `.env` configuration file in the project root:
   ```env
   ENVIRONMENT=development
   DB_HOST=localhost
   DB_PORT=5432
   DB_USER=postgres
   DB_PASSWORD=postgres
   DB_NAME=datapilot
   REDIS_HOST=localhost
   REDIS_PORT=6379
   JWT_SECRET=super-secret-key-datapilot-ai-production-grade
   ```

3. **Install dependencies using the root Makefile:**
   ```bash
   # Setup typescript workspaces & python packages (using editable symlinks)
   make install
   ```

4. **Spin up local containerized dependencies:**
   ```bash
   make docker-up
   ```

5. **Start frontend applications:**
   ```bash
   pnpm run dev:web
   ```

6. **Validate the configuration:**
   Verify code linting and execute validation tests:
   ```bash
   make test
   ```

---

## 6. Coding Conventions & Best Practices

1. **Explicit Return Types:** Always define types for TypeScript variables and API payloads.
2. **FastAPI Dependencies:** Inject configurations and authentication states utilizing FastAPI's `Depends` injection to ensure high testability.
3. **Structured Telemetry:** Never use plain `print()` statements. Injected structlog bound loggers format events as JSON.
4. **Editable Local Installations:** Python libraries use `pyproject.toml` configuration limits. This allows microservices to install libraries using `pip install -e` which immediately reflects runtime modifications without publishing packages.
