import pytest
from unittest.mock import AsyncMock, MagicMock
from fastapi.testclient import TestClient
from datetime import datetime

from main import app, get_db_session
from datapilot_db.models import (
    Dashboard, DashboardVersion, DashboardWidget, DashboardLayout,
    Report, ReportVersion, ReportExecution, Visualization, WidgetTemplate,
    WidgetInstance, ExecutiveKPI, BusinessMetric, BusinessGoal, OKR,
    Insight, Recommendation, AlertSubscription, DashboardPermission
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

# 1. Dashboards CRUD Tests
def test_create_dashboard(client, mock_db):
    mock_db.commit = AsyncMock()
    payload = {
        "name": "CEO Financial Overview",
        "description": "Gross ARR and CAC targets",
        "is_published": True
    }
    response = client.post("/api/v1/dashboards", json=payload, headers=headers)
    assert response.status_code == 200
    assert response.json()["success"] is True
    assert "created successfully" in response.json()["message"]

def test_list_dashboards(client, mock_db):
    mock_d = Dashboard(
        id="dash-123",
        organization_id="org-1",
        name="Chief Board",
        description="CEO targets",
        is_published=True,
        owner_id="usr-1"
    )
    mock_res = MagicMock()
    mock_res.scalars.return_value.all.return_value = [mock_d]
    mock_db.execute.return_value = mock_res

    response = client.get("/api/v1/dashboards", headers=headers)
    assert response.status_code == 200
    assert len(response.json()["data"]) == 1
    assert response.json()["data"][0]["name"] == "Chief Board"

# 2. Dashboard Versioning Tests
def test_propose_dashboard_version(client, mock_db):
    mock_ver = DashboardVersion(
        id="ver-123",
        dashboard_id="dash-123",
        version=1,
        layout_definition={},
        widgets_definition={}
    )
    mock_res = MagicMock()
    mock_res.scalars.return_value.first.return_value = mock_ver
    mock_db.execute.return_value = mock_res
    mock_db.commit = AsyncMock()

    payload = {
        "layout_definition": {"columns": 12},
        "widgets_definition": {"wdg-1": {"type": "chart"}},
        "change_log": "Proposing custom version"
    }
    response = client.post("/api/v1/dashboards/dash-123/versions", json=payload, headers=headers)
    assert response.status_code == 200
    assert response.json()["success"] is True

# 3. Widgets APIs Tests
def test_create_and_instantiate_widget(client, mock_db):
    mock_db.commit = AsyncMock()
    payload_wdg = {
        "name": "ARR Revenue Card",
        "widget_type": "kpi_card",
        "query_config": {"select": "sum(revenue)"},
        "visualization_config": {"color": "green"}
    }
    response_wdg = client.post("/api/v1/widgets", json=payload_wdg, headers=headers)
    assert response_wdg.status_code == 200

    payload_inst = {
        "dashboard_id": "dash-123",
        "widget_template_id": "tmpl-123",
        "title": "ARR Widget Instance",
        "position_x": 0,
        "position_y": 0,
        "width": 4,
        "height": 2,
        "instance_config": {}
    }
    response_inst = client.post("/api/v1/widgets/instances", json=payload_inst, headers=headers)
    assert response_inst.status_code == 200

# 4. Reports Scheduler Tests
def test_create_and_run_report(client, mock_db):
    mock_db.commit = AsyncMock()
    payload_rep = {
        "name": "ARR Monthly PDF Report",
        "description": "Scheduled ARR PDF delivery",
        "dashboard_ref_id": "dash-123",
        "schedule_cron": "0 9 * * 1"
    }
    response_rep = client.post("/api/v1/reports", json=payload_rep, headers=headers)
    assert response_rep.status_code == 200

    # Mock execute
    response_run = client.post("/api/v1/reports/rep-123/run", json={"format": "pdf"}, headers=headers)
    assert response_run.status_code == 200
    assert "output_uri" in response_run.json()["data"]

# 5. KPIs & OKRs Tests
def test_create_and_list_kpis(client, mock_db):
    mock_db.commit = AsyncMock()
    payload = {
        "name": "Customer CAC SLA limit",
        "target_value": 120.0,
        "current_value": 115.0,
        "timeframe": "Monthly"
    }
    response_create = client.post("/api/v1/analytics/kpis", json=payload, headers=headers)
    assert response_create.status_code == 200

    mock_kpi = ExecutiveKPI(
        id="kpi-123",
        organization_id="org-1",
        name="CAC",
        target_value=120.0,
        current_value=115.0,
        status="on_track",
        timeframe="Monthly"
    )
    mock_res = MagicMock()
    mock_res.scalars.return_value.all.return_value = [mock_kpi]
    mock_db.execute.return_value = mock_res

    response_list = client.get("/api/v1/analytics/kpis", headers=headers)
    assert response_list.status_code == 200
    assert len(response_list.json()["data"]) == 1

# 6. Insights & Anomaly Detection Tests
def test_insights_detection(client, mock_db):
    mock_result_metrics = MagicMock()
    mock_result_metrics.scalars.return_value.all.return_value = []
    mock_db.execute.return_value = mock_result_metrics
    mock_db.commit = AsyncMock()

    response = client.post("/api/v1/analytics/insights/detect", headers=headers)
    assert response.status_code == 200
    assert len(response.json()["data"]) >= 1
    assert "Revenue Drop Alert" in response.json()["data"][0]["title"]

# 7. AI Analytics Copilot Tests
def test_copilot_dashboard_generate(client, mock_db):
    payload = {
        "prompt": "Create layout showing CAC, ARR and signups trends"
    }
    response = client.post("/api/v1/copilot/analytics/dashboard-generate", json=payload, headers=headers)
    assert response.status_code == 200
    assert "suggested_widgets" in response.json()["data"]
