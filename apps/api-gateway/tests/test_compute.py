import pytest
from unittest.mock import AsyncMock, MagicMock
from fastapi.testclient import TestClient

from main import app, get_db_session
from datapilot_db.models import SparkCluster, SparkJob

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

def test_list_clusters_empty(client, mock_db):
    mock_result = MagicMock()
    mock_result.scalars.return_value.all.return_value = []
    mock_db.execute.return_value = mock_result

    response = client.get("/api/v1/compute/clusters", headers=headers)
    assert response.status_code == 200
    assert response.json()["success"] is True
    assert len(response.json()["data"]) == 0

def test_create_cluster(client, mock_db):
    mock_db.commit = AsyncMock()

    payload = {
        "name": "Acme Spark Analytics Cluster",
        "driver_node_type": "r5.xlarge",
        "worker_node_type": "r5.2xlarge",
        "workers_count": 4,
        "auto_scaling": True
    }

    response = client.post("/api/v1/compute/clusters", json=payload, headers=headers)
    assert response.status_code == 200
    assert response.json()["success"] is True
    assert "successfully provisioned" in response.json()["message"]

def test_get_cluster_metrics(client, mock_db):
    mock_result = MagicMock()
    mock_result.scalars.return_value.first.return_value = SparkCluster(id="c-1", workers_count=4)
    mock_db.execute.return_value = mock_result

    response = client.get("/api/v1/compute/clusters/c-1/metrics", headers=headers)
    assert response.status_code == 200
    assert response.json()["success"] is True
    assert response.json()["data"]["cpu_utilization"] == 48.2
    assert response.json()["data"]["active_executors_count"] == 4

def test_submit_spark_job(client, mock_db):
    mock_result = MagicMock()
    # Mock cluster fetch
    mock_result.scalars.return_value.first.return_value = SparkCluster(id="c-1", name="Spark Cluster")
    mock_db.execute.return_value = mock_result

    payload = {
        "cluster_id": "c-1",
        "name": "Sync Aggregate Revenues SQL",
        "type": "sql",
        "script_or_query": "SELECT SUM(amount) FROM raw_sales GROUP BY date"
    }

    response = client.post("/api/v1/compute/jobs", json=payload, headers=headers)
    assert response.status_code == 200
    assert response.json()["success"] is True
    assert response.json()["data"]["status"] == "success"

def test_get_optimizer_recs(client, mock_db):
    mock_db.commit = AsyncMock()

    response = client.get("/api/v1/compute/jobs/runs/run-1/optimize", headers=headers)
    assert response.status_code == 200
    assert response.json()["success"] is True
    assert len(response.json()["data"]) == 2
    assert response.json()["data"][0]["category"] == "partition"
