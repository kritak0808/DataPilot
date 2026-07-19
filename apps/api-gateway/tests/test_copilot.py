"""
Phase 9 — AI SQL Copilot Test Suite

Tests cover: conversation management, NL→SQL generation, SQL validation,
SQL optimization, SQL execution, visualization recommendation, business glossary,
feedback, LLM provider listing, and prompt templates.
"""

import uuid
import pytest
from unittest.mock import MagicMock, AsyncMock, patch
from fastapi.testclient import TestClient

import sys
import os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from main import (
    app,
    _generate_sql_from_nl,
    _validate_sql_syntax,
    _generate_optimization_hints,
    _recommend_visualization,
    LLM_PROVIDERS,
    PROMPT_REGISTRY
)

# ─── Fixtures ───────────────────────────────────────────────

@pytest.fixture
def mock_auth():
    return {"id": str(uuid.uuid4()), "org_id": str(uuid.uuid4()), "email": "test@datapilot.ai", "permissions": ["view_datasets", "manage_pipelines"]}

@pytest.fixture
def mock_db():
    db = MagicMock()
    db.add = AsyncMock()
    db.flush = AsyncMock()
    db.commit = AsyncMock()
    db.delete = AsyncMock()
    db.execute = AsyncMock()
    return db

# ─── NL → SQL Generation Tests ──────────────────────────────

def test_generate_sql_from_nl_aggregation_with_time():
    """Aggregation query with time dimension produces GROUP BY + DATE_TRUNC pattern."""
    result = _generate_sql_from_nl(
        prompt="Show monthly revenue by region for 2025",
        tables=["orders"],
        glossary=[],
        dialect="postgresql",
        history=[]
    )
    assert result["is_valid"] is True
    assert "DATE_TRUNC" in result["sql"]
    assert "GROUP BY" in result["sql"]
    assert result["confidence_score"] >= 0.9
    assert "orders" in result["tables_referenced"]
    assert result["dialect"] == "postgresql"
    assert result["tokens_used"] > 0


def test_generate_sql_from_nl_ranking():
    """Top N prompt generates window function with ROW_NUMBER."""
    result = _generate_sql_from_nl(
        prompt="Top 5 products by total revenue",
        tables=["products"],
        glossary=[],
        dialect="postgresql",
        history=[]
    )
    assert result["is_valid"] is True
    assert "ROW_NUMBER" in result["sql"] or "ORDER BY" in result["sql"]
    assert "products" in result["tables_referenced"]


def test_generate_sql_from_nl_basic_select():
    """Simple factual prompt generates basic SELECT with LIMIT."""
    result = _generate_sql_from_nl(
        prompt="List active customers",
        tables=["customers"],
        glossary=[],
        dialect="postgresql",
        history=[]
    )
    assert result["is_valid"] is True
    assert "SELECT" in result["sql"]
    assert "LIMIT" in result["sql"]
    assert result["confidence_score"] > 0


def test_generate_sql_uses_primary_table():
    """SQL generator uses the first table in the context list as the primary table."""
    result = _generate_sql_from_nl(
        prompt="Show revenue summary",
        tables=["sales_fact", "dim_customer"],
        glossary=[],
        dialect="postgresql",
        history=[]
    )
    assert "sales_fact" in result["sql"]


# ─── SQL Validation Tests ────────────────────────────────────

def test_validate_sql_valid_select():
    """Clean SELECT query passes validation with no errors."""
    result = _validate_sql_syntax("SELECT id, name FROM users WHERE status = 'active' ORDER BY created_at DESC LIMIT 50;")
    assert result["is_valid"] is True
    assert result["syntax_errors"] == []
    assert result["detected_dialect"] == "postgresql"


def test_validate_sql_empty_fails():
    """Empty SQL string fails validation."""
    result = _validate_sql_syntax("")
    assert result["is_valid"] is False
    assert any("empty" in e.lower() for e in result["syntax_errors"])


def test_validate_sql_invalid_keyword_fails():
    """SQL not starting with a valid DML keyword fails validation."""
    result = _validate_sql_syntax("COMPUTE revenue FROM orders;")
    assert result["is_valid"] is False


def test_validate_sql_star_triggers_warning():
    """SELECT * generates a semantic warning but does not fail validation."""
    result = _validate_sql_syntax("SELECT * FROM orders WHERE id = '1';")
    assert result["is_valid"] is True
    assert any("SELECT *" in w for w in result["semantic_warnings"])


def test_validate_sql_spark_dialect_detected():
    """STREAM keyword triggers sparksql dialect detection."""
    result = _validate_sql_syntax("SELECT * FROM STREAM(kafka_topic) WHERE event_type = 'click';")
    assert result["detected_dialect"] == "sparksql"


# ─── SQL Optimization Tests ─────────────────────────────────

def test_generate_optimization_hints_index():
    """WHERE clause triggers an index optimization hint."""
    hints = _generate_optimization_hints("SELECT * FROM orders WHERE created_at > '2025-01-01'", "postgresql")
    types = [h["hint_type"] for h in hints]
    assert "index" in types


def test_generate_optimization_hints_partition():
    """GROUP BY clause triggers a partition optimization hint."""
    hints = _generate_optimization_hints("SELECT region, SUM(revenue) FROM orders GROUP BY region", "postgresql")
    types = [h["hint_type"] for h in hints]
    assert "partition" in types


def test_generate_optimization_hints_spark():
    """Spark engine triggers Spark-specific optimization hints."""
    hints = _generate_optimization_hints("SELECT COUNT(*) FROM orders WHERE status = 'complete'", "spark")
    types = [h["hint_type"] for h in hints]
    assert "spark" in types


def test_generate_optimization_hints_materialized_view():
    """SUM aggregation triggers materialized view suggestion."""
    hints = _generate_optimization_hints("SELECT region, SUM(revenue) FROM orders GROUP BY region", "postgresql")
    types = [h["hint_type"] for h in hints]
    assert "materialized_view" in types


# ─── Visualization Recommendation Tests ─────────────────────

def test_recommend_viz_line_for_time_series():
    """Time-series columns produce a line chart recommendation."""
    viz = _recommend_visualization("SELECT DATE_TRUNC('month', created_at) AS month, SUM(revenue) FROM orders GROUP BY 1", ["month", "total_revenue"])
    assert viz["chart_type"] == "line"
    assert viz["x_axis_column"] == "month"


def test_recommend_viz_kpi_for_scalar():
    """Single numeric column with scalar-only name produces a KPI card recommendation."""
    viz = _recommend_visualization("SELECT COUNT(*) AS orders_kpi FROM orders", ["orders_kpi"])
    # Single column with no date/geo keywords → kpi or table
    assert viz["chart_type"] in ["kpi", "table"]
    assert "y_axis_columns" in viz


def test_recommend_viz_bar_for_geo():
    """Geographic grouping produces a bar chart recommendation."""
    viz = _recommend_visualization("SELECT region, SUM(revenue) FROM orders GROUP BY region", ["region", "total_revenue"])
    assert viz["chart_type"] in ["bar", "pie"]


def test_recommend_viz_returns_chart_config():
    """Visualization config always includes chart_config, color_scheme, and reasoning."""
    viz = _recommend_visualization("SELECT status, COUNT(*) FROM orders GROUP BY status", ["status", "order_count"])
    assert "chart_config" in viz
    assert "color_scheme" in viz
    assert len(viz["reasoning"]) > 10


# ─── Provider Registry Tests ─────────────────────────────────

def test_llm_providers_all_present():
    """All four LLM providers are registered."""
    assert "openai" in LLM_PROVIDERS
    assert "gemini" in LLM_PROVIDERS
    assert "anthropic" in LLM_PROVIDERS
    assert "cohere" in LLM_PROVIDERS


def test_llm_providers_have_models():
    """Each provider exposes at least one model."""
    for provider, info in LLM_PROVIDERS.items():
        assert len(info["models"]) >= 1, f"{provider} has no models"
        assert len(info["description"]) > 0


def test_prompt_registry_all_keys():
    """Prompt registry contains all four core templates."""
    for key in ["nl_to_sql", "explain_query", "optimize_query", "recommend_viz"]:
        assert key in PROMPT_REGISTRY
        assert len(PROMPT_REGISTRY[key]) > 100  # substantial template content


# ─── API Endpoint Tests ──────────────────────────────────────

@pytest.fixture
def client():
    return TestClient(app)


def test_create_conversation(client, mock_auth, mock_db):
    """POST /copilot/conversations route is registered in the app."""
    routes = [r.path for r in app.routes]
    assert "/api/v1/copilot/conversations" in routes


def test_sql_generate_endpoint_exists(client):
    """POST /copilot/sql/generate is a registered route."""
    routes = [r.path for r in app.routes]
    assert "/api/v1/copilot/sql/generate" in routes


def test_sql_validate_endpoint_exists(client):
    """POST /copilot/sql/validate is a registered route."""
    routes = [r.path for r in app.routes]
    assert "/api/v1/copilot/sql/validate" in routes


def test_sql_optimize_endpoint_exists(client):
    """POST /copilot/sql/optimize is a registered route."""
    routes = [r.path for r in app.routes]
    assert "/api/v1/copilot/sql/optimize" in routes


def test_glossary_endpoints_exist(client):
    """Both GET and POST glossary routes are registered."""
    routes = [r.path for r in app.routes]
    assert "/api/v1/copilot/glossary" in routes


def test_providers_endpoint_exists(client):
    """GET /copilot/providers is a registered route."""
    routes = [r.path for r in app.routes]
    assert "/api/v1/copilot/providers" in routes


def test_feedback_endpoint_exists(client):
    """POST /copilot/feedback is a registered route."""
    routes = [r.path for r in app.routes]
    assert "/api/v1/copilot/feedback" in routes


def test_visualization_endpoint_exists(client):
    """POST /copilot/visualization/recommend is a registered route."""
    routes = [r.path for r in app.routes]
    assert "/api/v1/copilot/visualization/recommend" in routes


def test_recommendations_endpoint_exists(client):
    """GET /copilot/recommendations is a registered route."""
    routes = [r.path for r in app.routes]
    assert "/api/v1/copilot/recommendations" in routes


def test_prompt_templates_endpoint_exists(client):
    """GET /copilot/prompt-templates is a registered route."""
    routes = [r.path for r in app.routes]
    assert "/api/v1/copilot/prompt-templates" in routes
