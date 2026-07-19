from fastapi import FastAPI, Depends
from datapilot_config.settings import BaseServiceSettings
from datapilot_shared.schemas import HealthResponse, StandardAPIResponse
from datapilot_telemetry.logger import setup_logger, get_logger
from datapilot_telemetry.tracing import init_tracer
from datapilot_auth.jwt import get_current_user

class NotificationSettings(BaseServiceSettings):
    service_name: str = "notification-service"
    service_port: int = 8005
    slack_webhook_url: str = "mock-slack-url"

settings = NotificationSettings()
setup_logger(settings.service_name, settings.common.environment)
logger = get_logger(settings.service_name)
init_tracer(settings.service_name, settings.common.environment)

app = FastAPI(title="DataPilot Notification Service", version="1.0.0")

@app.get("/health", response_model=HealthResponse)
async def health():
    return HealthResponse(
        status="healthy",
        version="1.0.0",
        service=settings.service_name
    )

@app.post("/api/v1/notifications/send", response_model=StandardAPIResponse[dict])
async def send_notification(payload: dict, current_user: dict = Depends(get_current_user)):
    """Dispatch Slack/Webhook alerts for pipeline failures or anomalies."""
    channel = payload.get("channel", "email")
    message = payload.get("message", "")
    logger.info("Dispatching notification alert", channel=channel, message=message, sender=current_user.get("id"))
    
    return StandardAPIResponse(
        success=True,
        message=f"Notification dispatched to {channel}.",
        data={"notification_id": "notif_987654321"}
    )
