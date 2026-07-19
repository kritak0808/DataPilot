from typing import Any, Dict, Optional
import httpx

class DataPilotServiceClient:
    """Base client class for inter-service HTTP communication."""
    
    def __init__(self, base_url: str, token: Optional[str] = None):
        self.base_url = base_url.rstrip('/')
        self.token = token
        
    def _get_headers(self, custom_headers: Optional[Dict[str, str]] = None) -> Dict[str, str]:
        headers = {
            "Content-Type": "application/json",
            "Accept": "application/json"
        }
        if self.token:
            headers["Authorization"] = f"Bearer {self.token}"
        if custom_headers:
            headers.update(custom_headers)
        return headers

    async def get(self, path: str, params: Optional[Dict[str, Any]] = None, headers: Optional[Dict[str, str]] = None) -> Dict[str, Any]:
        """Make async GET request."""
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.get(
                f"{self.base_url}/{path.lstrip('/')}",
                params=params,
                headers=self._get_headers(headers)
            )
            response.raise_for_status()
            return response.json()

    async def post(self, path: str, json_data: Optional[Dict[str, Any]] = None, headers: Optional[Dict[str, str]] = None) -> Dict[str, Any]:
        """Make async POST request."""
        async with httpx.AsyncClient(timeout=15.0) as client:
            response = await client.post(
                f"{self.base_url}/{path.lstrip('/')}",
                json=json_data,
                headers=self._get_headers(headers)
            )
            response.raise_for_status()
            return response.json()

    async def put(self, path: str, json_data: Optional[Dict[str, Any]] = None, headers: Optional[Dict[str, str]] = None) -> Dict[str, Any]:
        """Make async PUT request."""
        async with httpx.AsyncClient(timeout=15.0) as client:
            response = await client.put(
                f"{self.base_url}/{path.lstrip('/')}",
                json=json_data,
                headers=self._get_headers(headers)
            )
            response.raise_for_status()
            return response.json()

    async def delete(self, path: str, headers: Optional[Dict[str, str]] = None) -> Dict[str, Any]:
        """Make async DELETE request."""
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.delete(
                f"{self.base_url}/{path.lstrip('/')}",
                headers=self._get_headers(headers)
            )
            response.raise_for_status()
            return response.json()
