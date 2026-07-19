import pytest
from unittest.mock import AsyncMock, MagicMock
from fastapi.testclient import TestClient

from main import app, get_db_session
from datapilot_db.models import Connector, IngestionJob, IngestionExecution

@pytest.fixture
def mock_db():
    return AsyncMock()

@pytest.fixture
def client(mock_db):
    app.dependency_overrides[get_db_session] = lambda: mock_db
    
    # Override get_current_user payload mock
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

def test_list_connectors_empty(client, mock_db):
    mock_result = MagicMock()
    mock_result.scalars.return_value.all.return_value = []
    mock_db.execute.return_value = mock_result

    response = client.get("/api/v1/connectors", headers=headers)
    assert response.status_code == 200
    assert response.json()["success"] is True
    assert len(response.json()["data"]) == 0

def test_create_connector(client, mock_db):
    mock_db.commit = AsyncMock()
    
    payload = {
        "name": "Warehouse Analytics S3 Bucket",
        "type": "s3",
        "description": "Lake storage connection",
        "environment": "production",
        "region": "us-east-1",
        "credentials": {
            "aws_access_key_id": "AKIAEXAMPLE",
            "aws_secret_access_key": "secretkeyexample"
        },
        "timeout_seconds": 30,
        "tags": ["lake", "raw"]
    }

    response = client.post("/api/v1/connectors", json=payload, headers=headers)
    assert response.status_code == 200
    assert response.json()["success"] is True
    assert "successfully connected" in response.json()["message"]

def test_validate_connector(client, mock_db):
    mock_result = MagicMock()
    mock_result.scalars.return_value.first.return_value = Connector(id="conn-1", name="S3 Storage")
    mock_db.execute.return_value = mock_result

    response = client.post("/api/v1/connectors/conn-1/validate", headers=headers)
    assert response.status_code == 200
    assert response.json()["success"] is True
    assert response.json()["data"]["status"] == "healthy"

def test_discover_schema(client, mock_db):
    mock_result = MagicMock()
    mock_result.scalars.return_value.first.return_value = Connector(id="conn-1", name="S3 Storage")
    mock_db.execute.return_value = mock_result

    response = client.post("/api/v1/connectors/conn-1/discover", headers=headers)
    assert response.status_code == 200
    assert response.json()["success"] is True
    assert "tables" in response.json()["data"]
    assert len(response.json()["data"]["tables"]) == 3

def test_trigger_job(client, mock_db):
    mock_result = MagicMock()
    mock_result.scalars.return_value.first.return_value = IngestionJob(id="job-1", name="Agg Orders Ingest")
    mock_db.execute.return_value = mock_result

    response = client.post("/api/v1/ingestion/jobs/job-1/trigger", headers=headers)
    assert response.status_code == 200
    assert response.json()["success"] is True
    assert response.json()["data"]["status"] == "success"
    assert response.json()["data"]["rows_imported"] == 12400
