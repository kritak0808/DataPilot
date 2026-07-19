from fastapi import FastAPI, Depends
from datapilot_config.settings import BaseServiceSettings
from datapilot_shared.schemas import HealthResponse, StandardAPIResponse
from datapilot_telemetry.logger import setup_logger, get_logger
from datapilot_telemetry.tracing import init_tracer
from datapilot_auth.jwt import get_current_user

class IngestionSettings(BaseServiceSettings):
    service_name: str = "ingestion-service"
    service_port: int = 8003
    kafka_bootstrap_servers: str = "localhost:9092"

settings = IngestionSettings()
setup_logger(settings.service_name, settings.common.environment)
logger = get_logger(settings.service_name)
init_tracer(settings.service_name, settings.common.environment)

app = FastAPI(title="DataPilot Ingestion Service", version="1.0.0")

@app.get("/health", response_model=HealthResponse)
async def health():
    return HealthResponse(
        status="healthy",
        version="1.0.0",
        service=settings.service_name
    )

@app.post("/api/v1/ingest/stream", response_model=StandardAPIResponse[dict])
async def stream_ingest(payload: dict, current_user: dict = Depends(get_current_user)):
    """API endpoint to ingest records and produce to Apache Kafka stream."""
    logger.info("Received payload to stream ingest", payload_size=len(payload), user=current_user.get("id"))
    # In practice: producer.send(topic, payload)
    return StandardAPIResponse(
        success=True,
        message="Data successfully queued for streaming ingestion",
        data={
            "topic": "datapilot-events-stream",
            "records_queued": 1
        }
    )
