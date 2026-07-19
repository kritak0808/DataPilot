import pytest
from unittest.mock import AsyncMock, MagicMock
from fastapi.testclient import TestClient

from main import app, get_db_session
from datapilot_db.models import Workflow, ApprovalRequest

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
        "email": "engineer@datapilot.ai",
        "permissions": ["view_datasets", "manage_pipelines"]
    }
    
    yield TestClient(app)
    app.dependency_overrides.clear()

headers = {
    "Authorization": "Bearer mock-access-token"
}

def test_list_workflows_empty(client, mock_db):
    mock_result = MagicMock()
    mock_result.scalars.return_value.all.return_value = []
    mock_db.execute.return_value = mock_result

    response = client.get("/api/v1/workflows", headers=headers)
    assert response.status_code == 200
    assert response.json()["success"] is True
    assert len(response.json()["data"]) == 0

def test_create_workflow(client, mock_db):
    mock_db.commit = AsyncMock()

    payload = {
        "name": "Acme Orders Log Pipeline Workflow",
        "description": "Orchestrates orders loading and analytics summaries",
        "variables": {"env": "production", "max_threads": 4}
    }

    response = client.post("/api/v1/workflows", json=payload, headers=headers)
    assert response.status_code == 200
    assert response.json()["success"] is True
    assert "successfully created" in response.json()["message"]

def test_configure_schedule(client, mock_db):
    mock_result = MagicMock()
    mock_result.scalars.return_value.first.return_value = Workflow(id="w-1", name="Acme Workflow")
    mock_db.execute.return_value = mock_result

    payload = {
        "cron_expression": "*/15 * * * *",
        "concurrency_limit": 2
    }

    response = client.post("/api/v1/workflows/w-1/schedule", json=payload, headers=headers)
    assert response.status_code == 200
    assert response.json()["success"] is True
    assert "Next run at" in response.json()["message"]

def test_trigger_workflow(client, mock_db):
    mock_result = MagicMock()
    # Mock workflow, then empty notification rules list
    workflow_mock = Workflow(id="w-1", name="Acme Workflow")
    mock_result.scalars.return_value.first.return_value = workflow_mock
    mock_result.scalars.return_value.all.return_value = []
    mock_db.execute.return_value = mock_result

    response = client.post("/api/v1/workflows/w-1/trigger", headers=headers)
    assert response.status_code == 200
    assert response.json()["success"] is True
    assert "run triggered" in response.json()["message"]
    assert response.json()["data"]["status"] == "success"

def test_submit_approval(client, mock_db):
    mock_result = MagicMock()
    mock_result.scalars.return_value.first.return_value = Workflow(id="w-1", name="Acme Workflow")
    mock_db.execute.return_value = mock_result

    payload = {
        "reviewer_id": "usr-reviewer-1"
    }

    response = client.post("/api/v1/workflows/w-1/approvals", json=payload, headers=headers)
    assert response.status_code == 200
    assert response.json()["success"] is True
    assert "successfully submitted" in response.json()["message"]

def test_update_approval(client, mock_db):
    mock_result = MagicMock()
    mock_result.scalars.return_value.first.return_value = ApprovalRequest(id="req-1", status="pending")
    mock_db.execute.return_value = mock_result

    payload = {
        "action": "approve",
        "comments": "Audited and verified logic."
    }

    response = client.patch("/api/v1/workflows/approvals/req-1", json=payload, headers=headers)
    assert response.status_code == 200
    assert response.json()["success"] is True
    assert "updated to status: 'approved'" in response.json()["message"]

def test_get_monitoring_stats(client, mock_db):
    response = client.get("/api/v1/workflows/monitoring/stats", headers=headers)
    assert response.status_code == 200
    assert response.json()["success"] is True
    assert response.json()["data"]["queued_runs_count"] == 2
    assert response.json()["data"]["active_workers_count"] == 4
