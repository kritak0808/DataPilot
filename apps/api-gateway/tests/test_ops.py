import pytest
from unittest.mock import AsyncMock, MagicMock
from fastapi.testclient import TestClient
from datetime import datetime

from main import app, get_db_session
from datapilot_db.models import (
    BackupJob, BackupSnapshot, RecoveryOperation, SecurityEvent,
    SecurityPolicy, SecurityAlert, Vulnerability, CostReport,
    CostRecommendation, Incident, IncidentTimeline, SLI, SLO,
    PerformanceProfile, OptimizationTask, HealthCheck, SystemMetric,
    DeploymentRecord, PlatformConfiguration
)

@pytest.fixture
def mock_db():
    return AsyncMock()

@pytest.fixture
def client(mock_db):
    app.dependency_overrides[get_db_session] = lambda: mock_db
    
    from datapilot_auth.jwt import get_current_user
    app.dependency_overrides[get_current_user] = lambda: {
        "id": "usr-1",
        "org_id": "org-1",
        "role": "engineer",
        "permissions": ["view_datasets", "manage_pipelines"]
    }
    
    yield TestClient(app)
    app.dependency_overrides.clear()

headers = {
    "Authorization": "Bearer mock-access-token"
}

# 1. Backups & Recovery
def test_backups_schedules_runs(client, mock_db):
    mock_db.commit = AsyncMock()
    payload = {
        "name": "Daily DB Backup",
        "cron_schedule": "0 0 * * *",
        "retention_days": 30
    }
    response = client.post("/api/v1/ops/backups/jobs", json=payload, headers=headers)
    assert response.status_code == 200
    assert response.json()["success"] is True

    # Run immediate backup
    response_run = client.post("/api/v1/ops/backups/jobs/job-123/run", headers=headers)
    assert response_run.status_code == 200

# 2. Security Alerts
def test_security_alerts_resolutions(client, mock_db):
    mock_db.commit = AsyncMock()
    mock_alert = SecurityAlert(id="alt-123", organization_id="org-1", title="Anomalous access", severity="high", status="unresolved")
    mock_res = MagicMock()
    mock_res.scalars.return_value.first.return_value = mock_alert
    mock_db.execute.return_value = mock_res

    response = client.post("/api/v1/ops/security/alerts/alt-123/resolve", headers=headers)
    assert response.status_code == 200

# 3. FinOps Platform Spend
def test_finops_spending_reports(client, mock_db):
    mock_db.commit = AsyncMock()
    mock_report = CostReport(
        id="cst-123",
        organization_id="org-1",
        compute_cost=150.0,
        storage_cost=42.0,
        ai_token_cost=85.0,
        billing_month="2026-07"
    )
    mock_res = MagicMock()
    mock_res.scalars.return_value.all.return_value = [mock_report]
    mock_db.execute.return_value = mock_res

    response = client.get("/api/v1/ops/costs/reports", headers=headers)
    assert response.status_code == 200
    assert len(response.json()["data"]) == 1

# 4. Observability & Incidents
def test_observability_sli_slo_monitoring(client, mock_db):
    mock_db.commit = AsyncMock()
    payload = {
        "name": "api_latency",
        "current_value": 42.0
    }
    response = client.post("/api/v1/ops/observability/slis", json=payload, headers=headers)
    assert response.status_code == 200

def test_incident_timelines_audit(client, mock_db):
    mock_db.commit = AsyncMock()
    payload = {
        "title": "Redis Sentinel Connection timeout",
        "severity": "sev2"
    }
    response = client.post("/api/v1/ops/incidents", json=payload, headers=headers)
    assert response.status_code == 200
    assert "incident_id" in response.json()["data"]

    # Append timeline
    payload_time = {"message": "Failover leader election completed."}
    response_time = client.post("/api/v1/ops/incidents/inc-123/timeline", json=payload_time, headers=headers)
    assert response_time.status_code == 200

# 5. Readiness & Liveness Probes
def test_system_health_readiness_liveness(client, mock_db):
    mock_db.commit = AsyncMock()
    response_ready = client.get("/api/v1/ops/health/readiness", headers=headers)
    assert response_ready.status_code == 200
    assert response_ready.json()["data"]["database"] == "ready"

    response_live = client.get("/api/v1/ops/health/liveness", headers=headers)
    assert response_live.status_code == 200
    assert response_live.json()["data"]["liveness"] == "live"
