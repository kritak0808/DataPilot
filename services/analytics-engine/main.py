from fastapi import FastAPI, Depends
from datapilot_config.settings import BaseServiceSettings
from datapilot_shared.schemas import HealthResponse, StandardAPIResponse
from datapilot_telemetry.logger import setup_logger, get_logger
from datapilot_telemetry.tracing import init_tracer
from datapilot_auth.jwt import get_current_user

class AnalyticsSettings(BaseServiceSettings):
    service_name: str = "analytics-engine"
    service_port: int = 8004
    spark_master: str = "local[*]"

settings = AnalyticsSettings()
setup_logger(settings.service_name, settings.common.environment)
logger = get_logger(settings.service_name)
init_tracer(settings.service_name, settings.common.environment)

app = FastAPI(title="DataPilot Analytics Engine Service", version="1.0.0")

@app.get("/health", response_model=HealthResponse)
async def health():
    return HealthResponse(
        status="healthy",
        version="1.0.0",
        service=settings.service_name
    )

@app.post("/api/v1/analytics/query", response_model=StandardAPIResponse[dict])
async def execute_analytics_query(payload: dict, current_user: dict = Depends(get_current_user)):
    """Run analytical aggregation queries using SQL."""
    sql = payload.get("sql", "")
    logger.info("Executing analytical query", sql=sql, user=current_user.get("id"))
    
    # Mock aggregation results
    return StandardAPIResponse(
        success=True,
        message="Analytics query executed successfully",
        data={
            "columns": ["timestamp", "active_users", "cpu_utilization"],
            "rows": [
                ["2026-07-16T00:00:00", 124, 45.2],
                ["2026-07-16T01:00:00", 156, 51.7],
            ],
            "execution_time_ms": 12.5
        }
    )
