from fastapi import FastAPI, Depends
from datapilot_config.settings import BaseServiceSettings
from datapilot_shared.schemas import HealthResponse, StandardAPIResponse
from datapilot_telemetry.logger import setup_logger, get_logger
from datapilot_telemetry.tracing import init_tracer
from datapilot_auth.jwt import get_current_user
import duckdb
import polars as pl

class PipelineSettings(BaseServiceSettings):
    service_name: str = "pipeline-engine"
    service_port: int = 8002

settings = PipelineSettings()
setup_logger(settings.service_name, settings.common.environment)
logger = get_logger(settings.service_name)
init_tracer(settings.service_name, settings.common.environment)

app = FastAPI(title="DataPilot Pipeline Engine Service", version="1.0.0")

@app.get("/health", response_model=HealthResponse)
async def health():
    return HealthResponse(
        status="healthy",
        version="1.0.0",
        service=settings.service_name
    )

@app.post("/api/v1/pipelines/run", response_model=StandardAPIResponse[dict])
async def execute_pipeline(pipeline_id: str, current_user: dict = Depends(get_current_user)):
    """Triggers and executes a dataset transformation using DuckDB / Polars."""
    logger.info("Executing pipeline transformation", pipeline_id=pipeline_id, triggered_by=current_user.get("id"))
    
    # In-memory mock computation
    con = duckdb.connect(database=':memory:')
    con.execute("CREATE TABLE users AS SELECT 1 AS id, 'Alice' AS name UNION SELECT 2, 'Bob'")
    df = con.execute("SELECT * FROM users").pl() # Polars conversion
    
    logger.info("Transformation finished successfully", records_processed=len(df))
    return StandardAPIResponse(
        success=True,
        message=f"Pipeline {pipeline_id} run completed successfully.",
        data={
            "pipeline_id": pipeline_id,
            "records_processed": len(df),
            "engine": "duckdb-polars"
        }
    )
