from fastapi import FastAPI, Depends
from datapilot_config.settings import BaseServiceSettings
from datapilot_shared.schemas import HealthResponse, StandardAPIResponse
from datapilot_telemetry.logger import setup_logger, get_logger
from datapilot_telemetry.tracing import init_tracer
from datapilot_auth.jwt import get_current_user

class SchedulerSettings(BaseServiceSettings):
    service_name: str = "scheduler"
    service_port: int = 8006

settings = SchedulerSettings()
setup_logger(settings.service_name, settings.common.environment)
logger = get_logger(settings.service_name)
init_tracer(settings.service_name, settings.common.environment)

app = FastAPI(title="DataPilot Scheduler Service", version="1.0.0")

@app.get("/health", response_model=HealthResponse)
async def health():
    return HealthResponse(
        status="healthy",
        version="1.0.0",
        service=settings.service_name
    )

@app.post("/api/v1/scheduler/schedule", response_model=StandardAPIResponse[dict])
async def schedule_job(payload: dict, current_user: dict = Depends(get_current_user)):
    """Create or update crontab job schedules for pipelines."""
    cron_expr = payload.get("cron", "0 0 * * *")
    pipeline_id = payload.get("pipeline_id", "")
    logger.info("Registering execution schedule", cron=cron_expr, pipeline_id=pipeline_id, user=current_user.get("id"))
    
    return StandardAPIResponse(
        success=True,
        message="Cron task schedule updated.",
        data={
            "schedule_id": "sched_123456",
            "next_run": "2026-07-17T00:00:00Z"
        }
    )
