import pytest
from unittest.mock import AsyncMock, MagicMock
from fastapi.testclient import TestClient

from main import app, get_db_session
from datapilot_db.models import DataSource, Dataset, LineageNode, LineageEdge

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

# Helper token context header
headers = {
    "Authorization": "Bearer mock-access-token"
}

def test_list_data_sources_empty(client, mock_db):
    mock_result = MagicMock()
    mock_result.scalars.return_value.all.return_value = []
    mock_db.execute.return_value = mock_result

    response = client.get("/api/v1/catalog/sources", headers=headers)
    assert response.status_code == 200
    assert response.json()["success"] is True
    assert len(response.json()["data"]) == 0

def test_register_data_source(client, mock_db):
    mock_db.commit = AsyncMock()
    
    payload = {
        "name": "Acme PostgreSQL Production",
        "type": "postgresql",
        "description": "Acme tenant transaction schema",
        "credentials": {
            "host": "localhost",
            "port": 5432,
            "username": "admin",
            "password": "secretpassword"
        },
        "region": "us-east-1",
        "environment": "production"
    }

    response = client.post("/api/v1/catalog/sources", json=payload, headers=headers)
    assert response.status_code == 200
    assert response.json()["success"] is True
    assert "successfully registered" in response.json()["message"]

def test_get_lineage(client, mock_db):
    mock_result_nodes = MagicMock()
    mock_result_nodes.scalars.return_value.all.return_value = [
        LineageNode(id="node-1", name="raw_logs", type="dataset"),
        LineageNode(id="node-2", name="log_parser_pipe", type="pipeline")
    ]
    
    mock_result_edges = MagicMock()
    mock_result_edges.scalars.return_value.all.return_value = [
        LineageEdge(id="edge-1", source_node_id="node-1", target_node_id="node-2")
    ]

    # Assign side_effect for consecutive database queries
    mock_db.execute.side_effect = [mock_result_nodes, mock_result_edges]

    response = client.get("/api/v1/catalog/lineage", headers=headers)
    assert response.status_code == 200
    assert response.json()["success"] is True
    
    data = response.json()["data"]
    assert "nodes" in data
    assert "edges" in data
    assert len(data["nodes"]) == 2
    assert len(data["edges"]) == 1
    assert data["edges"][0]["source"] == "node-1"
