import pytest
from unittest.mock import AsyncMock, MagicMock
from fastapi.testclient import TestClient
from datetime import datetime

from main import app, get_db_session
from datapilot_db.models import (
    QualityRule, QualityProfile, QualityExecution, QualityResult,
    DataContract, ContractVersion, DatasetProfile, ColumnProfile,
    QualityAlert, QualityTrend, QualityRecommendation, DriftDetection, DQValidationIssue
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

# 1. Quality Rules Tests
def test_create_quality_rule(client, mock_db):
    mock_db.commit = AsyncMock()
    payload = {
        "name": "Check order amount positive",
        "dimension": "validity",
        "rule_type": "validity",
        "target_dataset": "orders",
        "target_column": "amount",
        "threshold_warning": 98.0,
        "threshold_critical": 95.0,
        "severity": "critical"
    }
    response = client.post("/api/v1/quality/rules", json=payload, headers=headers)
    assert response.status_code == 200
    assert response.json()["success"] is True
    assert "created successfully" in response.json()["message"]

def test_list_quality_rules(client, mock_db):
    mock_rule = QualityRule(
        id="rule-123",
        organization_id="org-1",
        name="Mock Rule",
        dimension="completeness",
        rule_type="completeness",
        target_dataset="orders",
        target_column="user_id",
        threshold_warning=99.0,
        threshold_critical=95.0,
        severity="warning",
        is_active=True
    )
    mock_result = MagicMock()
    mock_result.scalars.return_value.all.return_value = [mock_rule]
    mock_db.execute.return_value = mock_result

    response = client.get("/api/v1/quality/rules", headers=headers)
    assert response.status_code == 200
    assert len(response.json()["data"]) == 1
    assert response.json()["data"][0]["name"] == "Mock Rule"

def test_list_rule_templates(client, mock_db):
    mock_result = MagicMock()
    mock_result.scalars.return_value.all.return_value = []
    mock_db.execute.return_value = mock_result

    response = client.get("/api/v1/quality/rules/templates", headers=headers)
    assert response.status_code == 200
    assert len(response.json()["data"]) >= 3 # pre-populated built-ins
    assert response.json()["data"][0]["name"] == "Completeness Check"

# 2. Quality Profiles & Execution Tests
def test_create_quality_profile(client, mock_db):
    mock_db.commit = AsyncMock()
    payload = {
        "name": "E-commerce Guard",
        "description": "Validates core check requirements",
        "schedule_cron": "0 */12 * * *",
        "is_pipeline_gate": True,
        "rule_ids": ["rule-1", "rule-2"]
    }
    response = client.post("/api/v1/quality/profiles", json=payload, headers=headers)
    assert response.status_code == 200
    assert response.json()["success"] is True
    assert "created successfully" in response.json()["message"]

def test_list_quality_profiles(client, mock_db):
    mock_profile = QualityProfile(
        id="prof-123",
        organization_id="org-1",
        name="Test Profile",
        description="Profile for testing",
        schedule_cron="0 0 * * *",
        is_pipeline_gate=False,
        rule_ids=[],
        last_health_score=100.0
    )
    mock_result = MagicMock()
    mock_result.scalars.return_value.all.return_value = [mock_profile]
    mock_db.execute.return_value = mock_result

    response = client.get("/api/v1/quality/profiles", headers=headers)
    assert response.status_code == 200
    assert len(response.json()["data"]) == 1
    assert response.json()["data"][0]["name"] == "Test Profile"

def test_execute_quality_profile(client, mock_db):
    mock_profile = QualityProfile(
        id="prof-123",
        organization_id="org-1",
        name="Test Profile",
        description="Profile for testing",
        rule_ids=["rule-1"]
    )
    mock_rule = QualityRule(
        id="rule-1",
        organization_id="org-1",
        name="Completeness Rule",
        dimension="completeness",
        rule_type="completeness",
        target_dataset="orders",
        target_column="user_id",
        threshold_warning=95.0,
        threshold_critical=90.0,
        severity="warning",
        is_active=True
    )
    
    mock_result_profile = MagicMock()
    mock_result_profile.scalars.return_value.first.return_value = mock_profile
    
    mock_result_rules = MagicMock()
    mock_result_rules.scalars.return_value.all.return_value = [mock_rule]

    # Mock DB executions
    mock_db.execute.side_effect = [mock_result_profile, mock_result_rules, MagicMock(), MagicMock(), MagicMock(), MagicMock()]
    mock_db.commit = AsyncMock()

    response = client.post("/api/v1/quality/profiles/prof-123/execute", headers=headers)
    assert response.status_code == 200
    assert response.json()["success"] is True
    assert "health_score" in response.json()["data"]

# 3. Data Contracts Tests
def test_propose_data_contract(client, mock_db):
    mock_db.commit = AsyncMock()
    payload = {
        "name": "orders_contract",
        "description": "Validation boundaries for orders",
        "sla_freshness_hours": 12,
        "schema_definition": {"id": "VARCHAR", "amount": "DOUBLE"}
    }
    response = client.post("/api/v1/contracts", json=payload, headers=headers)
    assert response.status_code == 200
    assert response.json()["success"] is True
    assert "proposed as Version 1 draft" in response.json()["message"]

def test_approve_contract_version(client, mock_db):
    mock_contract = DataContract(
        id="contract-123",
        organization_id="org-1",
        name="orders_contract",
        status="draft",
        current_version=1
    )
    mock_version = ContractVersion(
        id="ver-123",
        contract_id="contract-123",
        version=1,
        schema_definition={}
    )
    
    mock_res_contract = MagicMock()
    mock_res_contract.scalars.return_value.first.return_value = mock_contract
    
    mock_res_version = MagicMock()
    mock_res_version.scalars.return_value.first.return_value = mock_version

    mock_db.execute.side_effect = [mock_res_contract, mock_res_version]
    mock_db.commit = AsyncMock()

    response = client.post("/api/v1/contracts/contract-123/versions/1/approve", headers=headers)
    assert response.status_code == 200
    assert response.json()["success"] is True
    assert "approved" in response.json()["message"]

# 4. Profiling & Drift Tests
def test_profile_dataset(client, mock_db):
    mock_db.commit = AsyncMock()
    mock_result_prev = MagicMock()
    mock_result_prev.scalars.return_value.first.return_value = None
    mock_db.execute.return_value = mock_result_prev

    payload = {
        "dataset_name": "orders"
    }
    response = client.post("/api/v1/profiling/profile", json=payload, headers=headers)
    assert response.status_code == 200
    assert response.json()["success"] is True
    assert "row_count" in response.json()["data"]

def test_list_drift_detections(client, mock_db):
    mock_drift = DriftDetection(
        id="drift-123",
        organization_id="org-1",
        dataset_name="orders",
        drift_type="schema_drift",
        drift_score=1.0,
        drift_details={},
        is_critical=True,
        acknowledged=False
    )
    mock_result = MagicMock()
    mock_result.scalars.return_value.all.return_value = [mock_drift]
    mock_db.execute.return_value = mock_result

    response = client.get("/api/v1/profiling/drift", headers=headers)
    assert response.status_code == 200
    assert len(response.json()["data"]) == 1
    assert response.json()["data"][0]["drift_type"] == "schema_drift"

# 5. Monitoring & Alerts Tests
def test_list_quality_alerts(client, mock_db):
    mock_alert = QualityAlert(
        id="alert-123",
        organization_id="org-1",
        execution_id="exec-123",
        rule_id="rule-123",
        severity="critical",
        title="Check alert",
        message="Alert breach message",
        dataset_name="orders",
        is_resolved=False
    )
    mock_result = MagicMock()
    mock_result.scalars.return_value.all.return_value = [mock_alert]
    mock_db.execute.return_value = mock_result

    response = client.get("/api/v1/quality/alerts", headers=headers)
    assert response.status_code == 200
    assert len(response.json()["data"]) == 1

def test_resolve_alert(client, mock_db):
    mock_alert = QualityAlert(
        id="alert-123",
        organization_id="org-1",
        execution_id="exec-123",
        rule_id="rule-123",
        severity="critical",
        title="Check alert",
        message="Alert breach message",
        dataset_name="orders",
        is_resolved=False
    )
    mock_result = MagicMock()
    mock_result.scalars.return_value.first.return_value = mock_alert
    mock_db.execute.return_value = mock_result
    mock_db.commit = AsyncMock()

    payload = {
        "resolution_comment": "Backfilled missing records."
    }
    response = client.post("/api/v1/quality/alerts/alert-123/resolve", json=payload, headers=headers)
    assert response.status_code == 200
    assert response.json()["success"] is True

# 6. AI Quality Copilot Tests
def test_copilot_suggest_rules(client, mock_db):
    payload = {
        "dataset_profile_id": "profile-123"
    }
    response = client.post("/api/v1/copilot/quality/suggest-rules", json=payload, headers=headers)
    assert response.status_code == 200
    assert len(response.json()["data"]["suggested_rules"]) >= 1

def test_copilot_generate_contract(client, mock_db):
    payload = {
        "dataset_profile_id": "profile-123"
    }
    response = client.post("/api/v1/copilot/quality/generate-contract", json=payload, headers=headers)
    assert response.status_code == 200
    assert "contract_yaml" in response.json()["data"]
