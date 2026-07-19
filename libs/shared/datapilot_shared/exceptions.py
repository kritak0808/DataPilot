class DataPilotException(Exception):
    """Base exception for all DataPilot AI service exceptions."""
    def __init__(self, message: str, status_code: int = 500):
        self.message = message
        self.status_code = status_code
        super().__init__(message)

class NotFoundException(DataPilotException):
    def __init__(self, message: str = "Resource not found"):
        super().__init__(message, 404)

class UnauthorizedException(DataPilotException):
    def __init__(self, message: str = "Unauthorized access"):
        super().__init__(message, 401)

class BadRequestException(DataPilotException):
    def __init__(self, message: str = "Bad request"):
        super().__init__(message, 400)
