import pytest
from unittest.mock import AsyncMock, MagicMock
from fastapi.testclient import TestClient
from datetime import datetime

from main import app, get_db_session
from datapilot_db.models import (
    OrganizationPlan, Subscription, Invoice, UsageRecord, Quota,
    APIKey, OAuthApplication, Webhook, WebhookDelivery, MarketplaceItem,
    MarketplaceInstallation, Plugin, PluginVersion, FeatureFlag,
    SupportTicket, AuditEvent, OrganizationSetting, OrganizationUsage,
    BillingAlert, DeveloperApplication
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

# 1. Billing & Subscriptions
def test_billing_budget_alerts(client, mock_db):
    mock_db.commit = AsyncMock()
    payload = {
        "budget_limit": 500.0,
        "threshold_percentage": 80.0
    }
    response = client.post("/api/v1/saas/billing/alerts", json=payload, headers=headers)
    assert response.status_code == 200
    assert response.json()["success"] is True

    # List alerts
    mock_alt = BillingAlert(id="alt-123", budget_limit=500.0, threshold_percentage=80.0)
    mock_res = MagicMock()
    mock_res.scalars.return_value.all.return_value = [mock_alt]
    mock_db.execute.return_value = mock_res

    response_list = client.get("/api/v1/saas/billing/alerts", headers=headers)
    assert response_list.status_code == 200
    assert len(response_list.json()["data"]) == 1

def test_subscriptions_transitions(client, mock_db):
    mock_db.commit = AsyncMock()
    payload = {
        "plan_id": "plan-pro",
        "billing_cycle": "monthly"
    }
    response = client.post("/api/v1/saas/subscriptions", json=payload, headers=headers)
    assert response.status_code == 200

# 2. Developer portal API Keys & Webhooks
def test_generate_and_revoke_keys(client, mock_db):
    mock_db.commit = AsyncMock()
    payload = {"name": "Prod Ingest Token"}
    response = client.post("/api/v1/saas/keys", json=payload, headers=headers)
    assert response.status_code == 200
    assert "raw_key" in response.json()["data"]

    # Revoke key
    mock_key = APIKey(id="key-123", name="Prod Ingest Token", is_active=True, hashed_key="abc", created_at=datetime.utcnow())
    mock_res = MagicMock()
    mock_res.scalars.return_value.first.return_value = mock_key
    mock_db.execute.return_value = mock_res

    response_rev = client.delete("/api/v1/saas/keys/key-123", headers=headers)
    assert response_rev.status_code == 200

def test_webhooks_registrations(client, mock_db):
    mock_db.commit = AsyncMock()
    payload = {
        "url": "https://api.acme.com/webhook",
        "events": ["pipeline.failed"]
    }
    response = client.post("/api/v1/saas/webhooks", json=payload, headers=headers)
    assert response.status_code == 200

# 3. Connector Marketplace
def test_marketplace_installation_flow(client, mock_db):
    mock_db.commit = AsyncMock()
    payload = {
        "name": "AWS CloudWatch Connector",
        "category": "connector",
        "description": "Aggregates pipeline errors",
        "publisher": "Acme",
        "configuration_template": {}
    }
    response = client.post("/api/v1/saas/marketplace/items", json=payload, headers=headers)
    assert response.status_code == 200

    # Install
    payload_install = {"item_id": "item-123"}
    response_install = client.post("/api/v1/saas/marketplace/install", json=payload_install, headers=headers)
    assert response_install.status_code == 200

# 4. Plugins
def test_plugin_registrations(client, mock_db):
    mock_db.commit = AsyncMock()
    payload = {
        "name": "Custom Anomaly Filters",
        "description": "Calculates standard deviation aggregates"
    }
    response = client.post("/api/v1/saas/plugins", json=payload, headers=headers)
    assert response.status_code == 200

# 5. Organizations Administration settings
def test_organization_settings_and_domain(client, mock_db):
    mock_db.commit = AsyncMock()
    mock_res = MagicMock()
    mock_res.scalars.return_value.first.return_value = None
    mock_db.execute.return_value = mock_res
    payload = {
        "custom_domain": "datapilot.acme.com",
        "branding_color": "#10B981"
    }
    response = client.post("/api/v1/saas/organizations/settings", json=payload, headers=headers)
    assert response.status_code == 200

def test_monthly_billing_usages(client, mock_db):
    mock_db.commit = AsyncMock()
    mock_usage = OrganizationUsage(
        id="usg-123",
        organization_id="org-1",
        compute_hours_used=12.0,
        api_calls_used=3000.0,
        storage_bytes_used=5.0 * 1024 * 1024 * 1024
    )
    mock_res = MagicMock()
    mock_res.scalars.return_value.first.return_value = mock_usage
    mock_db.execute.return_value = mock_res

    response = client.get("/api/v1/saas/organizations/usage", headers=headers)
    assert response.status_code == 200
    assert "total_bill_amount" in response.json()["data"]

# 6. Support Tickets
def test_submit_support_ticket(client, mock_db):
    mock_db.commit = AsyncMock()
    payload = {
        "subject": "Upgrade sandbox storage allocations",
        "description": "Need additional 50GB space"
    }
    response = client.post("/api/v1/saas/support/tickets", json=payload, headers=headers)
    assert response.status_code == 200
