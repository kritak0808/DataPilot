import logging
import sys
import structlog
from typing import Any

def setup_logger(service_name: str, environment: str = "development") -> None:
    """Setup structlog structured logger."""
    
    processors: list[Any] = [
        structlog.contextvars.merge_contextvars,
        structlog.processors.add_log_level,
        structlog.processors.TimeStamper(fmt="iso"),
        structlog.processors.StackInfoRenderer(),
        structlog.processors.format_exc_info,
    ]
    
    if environment == "production":
        # JSON logs in production
        processors.append(structlog.processors.JSONRenderer())
    else:
        # Pretty printable logs in local dev
        processors.append(structlog.dev.ConsoleRenderer())

    structlog.configure(
        processors=processors,
        logger_factory=structlog.PrintLoggerFactory(),
        wrapper_class=structlog.make_filtering_bound_logger(logging.INFO),
        cache_logger_on_first_use=True,
    )
    
    # Configure root standard logger to forward to structlog or stderr nicely
    logging.basicConfig(
        format="%(message)s",
        stream=sys.stderr,
        level=logging.INFO,
    )

def get_logger(name: str) -> structlog.BoundLogger:
    """Return a configured boundary logger."""
    return structlog.get_logger(name)
