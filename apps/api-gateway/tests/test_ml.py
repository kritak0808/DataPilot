import pytest
from unittest.mock import AsyncMock, MagicMock
from fastapi.testclient import TestClient
from datetime import datetime

from main import app, get_db_session
from datapilot_db.models import (
    MLExperiment, MLModel, MLModelVersion, MLTrainingRun, FeatureStore,
    FeatureDefinition, PredictionJob, PredictionResult, Forecast,
    ForecastScenario, DecisionScenario, DecisionRecommendation,
    BusinessSimulation, ModelMetric, ModelRegistry, ModelDeployment,
    PredictionExplanation, AnomalyPrediction, ExecutiveForecast,
    ExecutiveRecommendation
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

# 1. Predictions APIs
def test_create_prediction_job(client, mock_db):
    mock_db.commit = AsyncMock()
    payload = {
        "model_version_id": "ver-123",
        "input_dataset_ref": "users_profile_clean"
    }
    response = client.post("/api/v1/ml/predictions/jobs", json=payload, headers=headers)
    assert response.status_code == 200
    assert response.json()["success"] is True
    assert "job_id" in response.json()["data"]

def test_list_prediction_jobs(client, mock_db):
    mock_job = PredictionJob(
        id="job-123",
        organization_id="org-1",
        model_version_id="ver-123",
        status="completed",
        input_dataset_ref="clean",
        executed_at=datetime.utcnow()
    )
    mock_res = MagicMock()
    mock_res.scalars.return_value.all.return_value = [mock_job]
    mock_db.execute.return_value = mock_res

    response = client.get("/api/v1/ml/predictions/jobs", headers=headers)
    assert response.status_code == 200
    assert len(response.json()["data"]) == 1

# 2. Time-series Forecasts APIs
def test_create_and_run_forecast(client, mock_db):
    mock_db.commit = AsyncMock()
    payload = {
        "name": "ARR Projections FY26",
        "historical_metric_ref": "arr_metric",
        "time_horizon": "180 Days"
    }
    response = client.post("/api/v1/ml/forecasts", json=payload, headers=headers)
    assert response.status_code == 200

    payload_scen = {
        "scenario_name": "Optimistic Target",
        "scalar_factor": 1.15
    }
    response_scen = client.post("/api/v1/ml/forecasts/fc-123/scenarios", json=payload_scen, headers=headers)
    assert response_scen.status_code == 200

# 3. Model Registry & Deployments
def test_register_and_promote_model(client, mock_db):
    mock_db.commit = AsyncMock()
    payload = {
        "name": "CAC Classifier xgboost",
        "model_type": "classification"
    }
    response = client.post("/api/v1/ml/models", json=payload, headers=headers)
    assert response.status_code == 200

    # Promote version
    mock_ver = MLModelVersion(
        id="ver-123",
        model_id="mod-123",
        version=1,
        hyperparameters={},
        metrics={},
        is_champion=False
    )
    mock_res = MagicMock()
    mock_res.scalars.return_value.all.return_value = [mock_ver]
    mock_db.execute.return_value = mock_res

    response_promo = client.post("/api/v1/ml/models/mod-123/versions/ver-123/promote", headers=headers)
    assert response_promo.status_code == 200

# 4. AutoML & Experiments
def test_create_experiment_and_run_automl(client, mock_db):
    mock_db.commit = AsyncMock()
    payload = {
        "name": "AutoML churn metrics search",
        "description": "Hyperparameter optimization folds"
    }
    response = client.post("/api/v1/ml/experiments", json=payload, headers=headers)
    assert response.status_code == 200

    # AutoML trigger
    response_automl = client.post("/api/v1/ml/experiments/exp-123/automl", headers=headers)
    assert response_automl.status_code == 200
    assert "champion_version_id" in response_automl.json()["data"]

# 5. Scenarios, ROI Simulations & Recommendations
def test_decision_sensitivity_scenarios(client, mock_db):
    mock_db.commit = AsyncMock()
    payload = {
        "title": "Revenue Price Escalation Plan",
        "variables_config": {"price_scalar": 1.1, "conversion_rate": 0.02}
    }
    response = client.post("/api/v1/ml/scenarios/decision", json=payload, headers=headers)
    assert response.status_code == 200
    assert "roi_estimation" in response.json()["data"]

def test_roi_simulations_runs(client, mock_db):
    mock_db.commit = AsyncMock()
    payload = {
        "name": "Price sensitivity Monte Carlo",
        "simulation_parameters": {"runs": 1000, "volatility": 0.05}
    }
    response = client.post("/api/v1/ml/scenarios/simulate", json=payload, headers=headers)
    assert response.status_code == 200
    assert "risk_score" in response.json()["data"]

# 6. Explainability APIs
def test_explain_prediction_features(client, mock_db):
    mock_db.commit = AsyncMock()
    response = client.get("/api/v1/ml/explainability/result-123", headers=headers)
    assert response.status_code == 200
    assert "shap_values" in response.json()["data"]
