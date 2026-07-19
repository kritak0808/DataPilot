from opentelemetry import trace
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import BatchSpanProcessor, ConsoleSpanExporter
from opentelemetry.sdk.resources import Resource
from opentelemetry.trace import Tracer

def init_tracer(service_name: str, environment: str = "development") -> Tracer:
    """Initialize OpenTelemetry tracer provider."""
    resource = Resource.create(attributes={
        "service.name": service_name,
        "environment": environment
    })
    
    provider = TracerProvider(resource=resource)
    
    # In local development we can log spans to console, in production they'd go to Jaeger/OTLP
    if environment == "development":
        processor = BatchSpanProcessor(ConsoleSpanExporter())
        provider.add_span_processor(processor)
        
    trace.set_tracer_provider(provider)
    return trace.get_tracer(service_name)

def get_tracer(service_name: str) -> Tracer:
    """Get active tracer for service context."""
    return trace.get_tracer(service_name)
