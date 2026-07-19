from fastapi import FastAPI, Depends
from datapilot_config.settings import BaseServiceSettings
from datapilot_shared.schemas import HealthResponse, StandardAPIResponse
from datapilot_telemetry.logger import setup_logger, get_logger
from datapilot_telemetry.tracing import init_tracer
from datapilot_auth.jwt import get_current_user

class AIServiceSettings(BaseServiceSettings):
    service_name: str = "ai-engine"
    service_port: int = 8001
    openai_api_key: str = "mock-key"

settings = AIServiceSettings()
setup_logger(settings.service_name, settings.common.environment)
logger = get_logger(settings.service_name)
init_tracer(settings.service_name, settings.common.environment)

app = FastAPI(title="DataPilot AI Engine Service", version="1.0.0")

@app.get("/health", response_model=HealthResponse)
async def health():
    return HealthResponse(
        status="healthy",
        version="1.0.0",
        service=settings.service_name
    )

@app.post("/api/v1/ai/chat", response_model=StandardAPIResponse[dict])
async def chat_copilot(payload: dict, current_user: dict = Depends(get_current_user)):
    """AI Copilot LangGraph execution endpoint skeleton."""
    prompt = payload.get("prompt", "")
    logger.info("Executing copilot query", user_id=current_user.get("id"), prompt=prompt)
    
    # Placeholder for LangGraph agent workflow execution
    response_content = f"Copilot processed message: '{prompt}' using LLM."
    return StandardAPIResponse(
        success=True,
        message="Copilot successfully executed query",
        data={
            "response": response_content,
            "provider": "gemini"
        }
    )
