import pytest
from unittest.mock import AsyncMock, MagicMock
from fastapi.testclient import TestClient

from main import app, get_db_session
from datapilot_db.models import KafkaCluster, KafkaTopic, ConsumerGroup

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
        "email": "admin@acme.com",
        "role": "admin",
        "permissions": ["view_datasets", "manage_pipelines"]
    }
    yield TestClient(app)
    app.dependency_overrides.clear()

headers = {"Authorization": "Bearer mock-access-token"}


def test_list_kafka_clusters_empty(client, mock_db):
    mock_result = MagicMock()
    mock_result.scalars.return_value.all.return_value = []
    mock_db.execute.return_value = mock_result

    response = client.get("/api/v1/streaming/clusters", headers=headers)
    assert response.status_code == 200
    assert response.json()["success"] is True
    assert response.json()["data"] == []


def test_create_kafka_cluster(client, mock_db):
    mock_db.commit = AsyncMock()

    payload = {
        "name": "Production Analytics Cluster",
        "bootstrap_servers": "broker-0.prod.kafka.internal:9092",
        "environment": "production",
        "region": "us-east-1",
        "kafka_version": "3.7.0",
        "security_protocol": "SASL_SSL"
    }

    response = client.post("/api/v1/streaming/clusters", json=payload, headers=headers)
    assert response.status_code == 200
    assert response.json()["success"] is True
    assert "successfully registered" in response.json()["message"]


def test_get_cluster_broker_metrics(client, mock_db):
    mock_result = MagicMock()
    mock_result.scalars.return_value.first.return_value = KafkaCluster(
        id="kfk-1", name="Prod Cluster", organization_id="org-1"
    )
    mock_db.execute.return_value = mock_result

    response = client.get("/api/v1/streaming/clusters/kfk-1/metrics", headers=headers)
    assert response.status_code == 200
    data = response.json()["data"]
    assert data["cpu_utilization"] == 34.8
    assert data["active_connections"] == 1248
    assert data["under_replicated_partitions"] == 0


def test_create_topic(client, mock_db):
    mock_result = MagicMock()
    mock_result.scalars.return_value.first.return_value = KafkaCluster(
        id="kfk-1", name="Prod Cluster", organization_id="org-1"
    )
    mock_db.execute.return_value = mock_result
    mock_db.commit = AsyncMock()

    payload = {
        "name": "user-events",
        "partitions_count": 12,
        "replication_factor": 3,
        "cleanup_policy": "delete",
        "retention_ms": 604800000
    }

    response = client.post("/api/v1/streaming/clusters/kfk-1/topics", json=payload, headers=headers)
    assert response.status_code == 200
    assert response.json()["success"] is True
    assert "12 partitions" in response.json()["message"]


def test_list_topics(client, mock_db):
    mock_result = MagicMock()
    mock_result.scalars.return_value.all.return_value = [
        KafkaTopic(id="t1", name="user-events", cluster_id="kfk-1", partitions_count=12, replication_factor=3, cleanup_policy="delete", status="active")
    ]
    mock_db.execute.return_value = mock_result

    response = client.get("/api/v1/streaming/clusters/kfk-1/topics", headers=headers)
    assert response.status_code == 200
    assert len(response.json()["data"]) == 1
    assert response.json()["data"][0]["name"] == "user-events"


def test_get_topic_metrics(client, mock_db):
    mock_db.commit = AsyncMock()

    response = client.get("/api/v1/streaming/topics/topic-1/metrics", headers=headers)
    assert response.status_code == 200
    data = response.json()["data"]
    assert data["messages_per_second"] == 8420.5
    assert data["avg_latency_ms"] == 2.4


def test_list_consumer_groups(client, mock_db):
    mock_result = MagicMock()
    mock_result.scalars.return_value.all.return_value = [
        ConsumerGroup(id="cg-1", cluster_id="kfk-1", group_id="analytics-processor", state="stable", members_count=4, total_lag=0)
    ]
    mock_db.execute.return_value = mock_result

    response = client.get("/api/v1/streaming/clusters/kfk-1/consumers", headers=headers)
    assert response.status_code == 200
    assert response.json()["data"][0]["group_id"] == "analytics-processor"
    assert response.json()["data"][0]["state"] == "stable"


def test_create_streaming_pipeline(client, mock_db):
    mock_result = MagicMock()
    mock_result.scalars.return_value.first.return_value = KafkaCluster(
        id="kfk-1", name="Prod Cluster", organization_id="org-1"
    )
    mock_db.execute.return_value = mock_result
    mock_db.commit = AsyncMock()

    payload = {
        "name": "User Events → Data Lake",
        "cluster_id": "kfk-1",
        "source_topic": "user-events",
        "sink_type": "datalake",
        "window_type": "tumbling",
        "window_size_secs": 60
    }

    response = client.post("/api/v1/streaming/pipelines", json=payload, headers=headers)
    assert response.status_code == 200
    assert response.json()["success"] is True
    assert "created and started" in response.json()["message"]


def test_get_ai_stream_recommendations(client, mock_db):
    mock_result = MagicMock()
    mock_result.scalars.return_value.first.return_value = KafkaCluster(
        id="kfk-1", name="Prod Cluster", organization_id="org-1"
    )
    mock_db.execute.return_value = mock_result
    mock_db.commit = AsyncMock()

    response = client.get("/api/v1/streaming/clusters/kfk-1/ai-recommendations", headers=headers)
    assert response.status_code == 200
    data = response.json()["data"]
    assert len(data) == 3
    categories = [r["category"] for r in data]
    assert "consumer_lag" in categories
    assert "partition" in categories
    assert "throughput" in categories


def test_streaming_monitoring_overview(client, mock_db):
    mock_result = MagicMock()
    mock_result.scalars.return_value.all.return_value = []
    mock_result.scalars.return_value.first.return_value = None
    mock_db.execute.return_value = mock_result

    response = client.get("/api/v1/streaming/monitoring/overview", headers=headers)
    assert response.status_code == 200
    assert response.json()["success"] is True
    assert "clusters_count" in response.json()["data"]
