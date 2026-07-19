import pytest
from unittest.mock import AsyncMock, MagicMock
from fastapi.testclient import TestClient
from datetime import datetime

from main import app, get_db_session
from datapilot_db.models import (
    DataDomain, GovernancePolicy, PolicyVersion, DatasetCertification,
    DatasetLifecycle, LineageVersion, LineageImpact, ClassificationResult,
    ComplianceFramework, ComplianceRule, ComplianceViolation, AccessRequest,
    AccessReview, PolicyEvaluation, RiskRegister, AuditEvidence, GovernanceRecommendation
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

# 1. Data Domains Tests
def test_create_data_domain(client, mock_db):
    mock_db.commit = AsyncMock()
    payload = {
        "name": "Customer Analytics Domain",
        "description": "Domain for client demographics",
        "business_owner_ids": ["usr-1"],
        "technical_owner_ids": ["usr-2"],
        "steward_ids": ["usr-3"]
    }
    response = client.post("/api/v1/governance/domains", json=payload, headers=headers)
    assert response.status_code == 200
    assert response.json()["success"] is True
    assert "created successfully" in response.json()["message"]

def test_list_data_domains(client, mock_db):
    mock_domain = DataDomain(
        id="dom-123",
        organization_id="org-1",
        name="Customer Domain",
        description="Demo domain",
        health_score=95.0,
        created_at=datetime.utcnow(),
        updated_at=datetime.utcnow()
    )
    mock_result = MagicMock()
    mock_result.scalars.return_value.all.return_value = [mock_domain]
    mock_db.execute.return_value = mock_result

    response = client.get("/api/v1/governance/domains", headers=headers)
    assert response.status_code == 200
    assert len(response.json()["data"]) == 1
    assert response.json()["data"][0]["name"] == "Customer Domain"

# 2. Governance Policies Tests
def test_create_governance_policy(client, mock_db):
    mock_db.commit = AsyncMock()
    payload = {
        "name": "GDPR Guard Policy",
        "description": "Anonymize sensitive customer records",
        "policy_type": "classification",
        "severity": "critical",
        "rules_definition": {"block_unclassified_pii": True}
    }
    response = client.post("/api/v1/governance/policies", json=payload, headers=headers)
    assert response.status_code == 200
    assert response.json()["success"] is True
    assert "Version 1" in response.json()["message"]

def test_propose_and_approve_policy_version(client, mock_db):
    mock_policy = GovernancePolicy(
        id="pol-123",
        organization_id="org-1",
        name="GDPR Policy",
        policy_type="classification",
        is_active=True
    )
    mock_ver = PolicyVersion(
        id="ver-123",
        policy_id="pol-123",
        version=1,
        rules_definition={}
    )
    mock_res_policy = MagicMock()
    mock_res_policy.scalars.return_value.first.return_value = mock_policy
    
    mock_res_ver = MagicMock()
    mock_res_ver.scalars.return_value.first.return_value = mock_ver

    # Mock propose
    mock_db.execute.side_effect = [mock_res_policy, MagicMock()]
    mock_db.commit = AsyncMock()

    payload_prop = {
        "rules_definition": {"mask_emails": True},
        "change_log": "Proposing email masking"
    }
    response_prop = client.post("/api/v1/governance/policies/pol-123/versions", json=payload_prop, headers=headers)
    assert response_prop.status_code == 200

    # Mock approve
    mock_db.execute.side_effect = [mock_res_ver]
    response_app = client.post("/api/v1/governance/policies/pol-123/versions/1/approve", headers=headers)
    assert response_app.status_code == 200
    assert "approved" in response_app.json()["message"]

# 3. Lineage Explorer Tests
def test_get_dataset_lineage(client, mock_db):
    mock_result = MagicMock()
    mock_result.scalars.return_value.first.return_value = MagicMock()
    mock_db.execute.return_value = mock_result
    response = client.get("/api/v1/governance/lineage/dataset-123", headers=headers)
    assert response.status_code == 200
    assert len(response.json()["data"]["nodes"]) >= 5

# 4. Classification Tests
def test_get_dataset_classifications(client, mock_db):
    mock_class = ClassificationResult(
        id="class-123",
        organization_id="org-1",
        dataset_id="dataset-123",
        column_name="email",
        classification="PII",
        confidence_score=0.95,
        classified_by="system",
        classification_metadata={}
    )
    mock_result = MagicMock()
    mock_result.scalars.return_value.all.return_value = [mock_class]
    mock_db.execute.return_value = mock_result

    response = client.get("/api/v1/governance/classification/dataset-123", headers=headers)
    assert response.status_code == 200
    assert len(response.json()["data"]) == 1
    assert response.json()["data"][0]["classification"] == "PII"

# 5. Compliance Frameworks Tests
def test_list_compliance_frameworks(client, mock_db):
    mock_framework = ComplianceFramework(
        id="fw-123",
        organization_id="org-1",
        name="GDPR",
        description="Regulation GDPR",
        version="1.0"
    )
    mock_result = MagicMock()
    mock_result.scalars.return_value.all.return_value = [mock_framework]
    mock_db.execute.return_value = mock_result

    response = client.get("/api/v1/governance/compliance/frameworks", headers=headers)
    assert response.status_code == 200
    assert len(response.json()["data"]) >= 1

# 6. Access Requests & Reviews Tests
def test_create_and_approve_access_request(client, mock_db):
    mock_db.commit = AsyncMock()
    payload_req = {
        "dataset_id": "dataset-123",
        "reason": "Auditing data aggregates",
        "requested_access_type": "read",
        "duration_hours": 12
    }
    response_req = client.post("/api/v1/governance/access/requests", json=payload_req, headers=headers)
    assert response_req.status_code == 200

    # Mock approve
    mock_request = AccessRequest(
        id="req-123",
        organization_id="org-1",
        dataset_id="dataset-123",
        requester_id="usr-1",
        reason="Check",
        requested_access_type="read",
        duration_hours=12,
        status="pending"
    )
    mock_res = MagicMock()
    mock_res.scalars.return_value.first.return_value = mock_request
    mock_db.execute.return_value = mock_res

    payload_app = {
        "approved": True
    }
    response_app = client.post("/api/v1/governance/access/requests/req-123/approve", json=payload_app, headers=headers)
    assert response_app.status_code == 200
    assert response_app.json()["success"] is True

# 7. Risks Tests
def test_create_and_list_risks(client, mock_db):
    mock_db.commit = AsyncMock()
    payload = {
        "title": "Exposed PII data risk",
        "category": "compliance",
        "inherent_risk_rating": "high",
        "residual_risk_rating": "low",
        "mitigation_plan": "Anonymization rules"
    }
    response_create = client.post("/api/v1/governance/risks", json=payload, headers=headers)
    assert response_create.status_code == 200

    mock_risk = RiskRegister(
        id="risk-123",
        organization_id="org-1",
        title="PII exposure",
        category="compliance",
        inherent_risk_rating="high",
        residual_risk_rating="low",
        status="identified"
    )
    mock_result = MagicMock()
    mock_result.scalars.return_value.all.return_value = [mock_risk]
    mock_db.execute.return_value = mock_result

    response_list = client.get("/api/v1/governance/risks", headers=headers)
    assert response_list.status_code == 200
    assert len(response_list.json()["data"]) == 1

# 8. AI Governance Copilot Tests
def test_copilot_lineage_explain(client, mock_db):
    payload = {
        "dataset_id": "dataset-123"
    }
    response = client.post("/api/v1/copilot/governance/lineage-explain", json=payload, headers=headers)
    assert response.status_code == 200
    assert "summary" in response.json()["data"]
