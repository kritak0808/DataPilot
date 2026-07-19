import pytest
from unittest.mock import AsyncMock, MagicMock
from fastapi.testclient import TestClient

from main import app, get_db_session
from datapilot_db.models import User

@pytest.fixture
def mock_db():
    return AsyncMock()

@pytest.fixture
def client(mock_db):
    app.dependency_overrides[get_db_session] = lambda: mock_db
    yield TestClient(app)
    app.dependency_overrides.clear()

def test_health_endpoint(client):
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"

def test_register_already_exists(client, mock_db):
    # Mocking database execute chain
    mock_result = MagicMock()
    mock_result.scalars.return_value.first.return_value = User()
    mock_db.execute.return_value = mock_result
    
    payload = {
        "email": "test@datapilot.ai",
        "password": "securepassword123",
        "first_name": "John",
        "last_name": "Doe",
        "organization_name": "Datapilot Dev",
        "workspace_slug": "datapilot-dev"
    }
    response = client.post("/api/v1/auth/register", json=payload)
    assert response.status_code == 400
    assert "already registered" in response.json()["detail"]

def test_login_invalid_credentials(client, mock_db):
    # Mocking database execute chain
    mock_result = MagicMock()
    mock_result.scalars.return_value.first.return_value = None
    mock_db.execute.return_value = mock_result
    
    payload = {
        "email": "wrong@datapilot.ai",
        "password": "wrongpassword"
    }
    response = client.post("/api/v1/auth/login", json=payload)
    assert response.status_code == 401
    assert "Invalid email" in response.json()["detail"]
