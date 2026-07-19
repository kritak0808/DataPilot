import pytest
from unittest.mock import AsyncMock, MagicMock
from fastapi.testclient import TestClient

from main import app, get_db_session
from datapilot_db.models import Pipeline, Draft, Execution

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

def test_list_pipelines_empty(client, mock_db):
    mock_result = MagicMock()
    mock_result.scalars.return_value.all.return_value = []
    mock_db.execute.return_value = mock_result

    response = client.get("/api/v1/pipelines", headers=headers)
    assert response.status_code == 200
    assert response.json()["success"] is True
    assert len(response.json()["data"]) == 0

def test_create_pipeline(client, mock_db):
    mock_db.commit = AsyncMock()
    
    payload = {
        "name": "Sync Sales Forecast Ingest",
        "description": "ETL job to sync daily forecasts to S3 bucket",
        "tags": ["sales", "forecast"]
    }

    response = client.post("/api/v1/pipelines", json=payload, headers=headers)
    assert response.status_code == 200
    assert response.json()["success"] is True
    assert "draft initialized" in response.json()["message"]

def test_save_draft(client, mock_db):
    mock_result = MagicMock()
    mock_result.scalars.return_value.first.return_value = Pipeline(id="pipe-1", name="Sync Sales")
    mock_db.execute.return_value = mock_result

    payload = {
        "definition_json": {
            "nodes": [
                {"id": "n1", "type": "s3_source", "position": {"x": 0, "y": 0}}
            ],
            "edges": []
        }
    }

    response = client.post("/api/v1/pipelines/pipe-1/draft", json=payload, headers=headers)
    assert response.status_code == 200
    assert response.json()["success"] is True
    assert "auto-saved successfully" in response.json()["message"]

def test_validate_pipeline(client, mock_db):
    mock_result = MagicMock()
    # Chain queries: return pipeline, then draft
    pipeline_mock = Pipeline(id="pipe-1", name="Sync Sales")
    draft_mock = Draft(id="draft-1", pipeline_id="pipe-1", definition_json={"nodes": []})
    mock_result.scalars.return_value.first.side_effect = [pipeline_mock, draft_mock]
    mock_db.execute.return_value = mock_result

    response = client.post("/api/v1/pipelines/pipe-1/validate", headers=headers)
    assert response.status_code == 200
    assert response.json()["success"] is True
    assert response.json()["data"]["valid"] is True # warning list issue won't fail valid check

def test_execute_pipeline(client, mock_db):
    mock_result = MagicMock()
    mock_result.scalars.return_value.first.return_value = Pipeline(id="pipe-1", name="Sync Sales")
    mock_db.execute.return_value = mock_result

    response = client.post("/api/v1/pipelines/pipe-1/execute", headers=headers)
    assert response.status_code == 200
    assert response.json()["success"] is True
    assert response.json()["data"]["status"] == "success"
    assert response.json()["data"]["records_processed"] == 142000

def test_ai_generate(client, mock_db):
    payload = {
        "prompt": "Sync logs aggregation to postgres"
    }

    response = client.post("/api/v1/pipelines/generate", json=payload, headers=headers)
    assert response.status_code == 200
    assert response.json()["success"] is True
    assert "nodes" in response.json()["data"]
    assert len(response.json()["data"]["nodes"]) == 3
