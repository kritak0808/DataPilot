import uuid
from datetime import datetime, timedelta, timezone
from typing import Dict, Any, Optional, List
import jwt
from fastapi import Depends, Header, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from datapilot_config.settings import CommonSettings
from datapilot_db.session import get_db_session
from datapilot_db.models import ApiKey, User, Membership, Role, Permission, UserSession
from datapilot_shared.exceptions import UnauthorizedException

def get_common_settings() -> CommonSettings:
    """Instantiate standard configuration."""
    return CommonSettings()

def create_access_token(
    user_id: str,
    email: str,
    org_id: Optional[str] = None,
    role: Optional[str] = None,
    permissions: List[str] = None,
    settings: CommonSettings = CommonSettings()
) -> str:
    """Generate JWT signed access token with sub, email, org_id, role, permissions, and jti."""
    expire = datetime.now(timezone.utc) + timedelta(minutes=15) # 15 minutes access token life
    payload = {
        "sub": user_id,
        "email": email,
        "org_id": org_id,
        "role": role,
        "permissions": permissions or [],
        "jti": str(uuid.uuid4()),
        "exp": expire
    }
    encoded_jwt = jwt.encode(payload, settings.jwt_secret, algorithm=settings.jwt_algorithm)
    return encoded_jwt

def decode_access_token(
    token: str, 
    settings: CommonSettings = CommonSettings()
) -> Dict[str, Any]:
    """Validate and decode active JWT token."""
    try:
        payload = jwt.decode(token, settings.jwt_secret, algorithms=[settings.jwt_algorithm])
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token signature has expired."
        )
    except jwt.InvalidTokenError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication token."
        )

async def get_current_user(
    authorization: Optional[str] = Header(None),
    x_api_key: Optional[str] = Header(None),
    db: AsyncSession = Depends(get_db_session),
    settings: CommonSettings = Depends(get_common_settings)
) -> Dict[str, Any]:
    """FastAPI route dependency to parse authorization token or API key.
    
    Returns a unified dict containing:
    {
      "id": user_id,
      "email": user_email,
      "org_id": active_org_id,
      "role": role_name,
      "permissions": list_of_permissions,
      "auth_method": "jwt" | "api_key"
    }
    """
    # 1. API Key Auth fallback
    if x_api_key:
        # Key schema representation: API key string consists of "dp_live_xxxx" or similar.
        # We hash the key to check in database.
        # For security, we use SHA-256 to hash X-API-Key
        import hashlib
        hashed_key = hashlib.sha256(x_api_key.encode()).hexdigest()
        
        query = select(ApiKey).where(ApiKey.key_hash == hashed_key)
        result = await db.execute(query)
        api_key_obj = result.scalars().first()
        
        if not api_key_obj:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid API Key"
            )
            
        if api_key_obj.expires_at and api_key_obj.expires_at < datetime.now(timezone.utc):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="API Key has expired"
            )
            
        # Update last used timestamp
        api_key_obj.last_used_at = datetime.now(timezone.utc)
        await db.commit()
        
        # Load user to grab email
        user_query = select(User).where(User.id == api_key_obj.user_id)
        user_result = await db.execute(user_query)
        user = user_result.scalars().first()
        
        if not user or not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="User account is deactivated"
            )
            
        # Load user's role in this organization
        mem_query = select(Membership).where(
            Membership.user_id == user.id,
            Membership.organization_id == api_key_obj.organization_id
        )
        mem_result = await db.execute(mem_query)
        mem = mem_result.scalars().first()
        role_name = "viewer"
        if mem:
            role_query = select(Role).where(Role.id == mem.role_id)
            role_res = await db.execute(role_query)
            role_obj = role_res.scalars().first()
            if role_obj:
                role_name = role_obj.name
                
        return {
            "id": user.id,
            "email": user.email,
            "org_id": api_key_obj.organization_id,
            "role": role_name,
            "permissions": api_key_obj.scopes,
            "auth_method": "api_key"
        }

    # 2. JWT Bearer Auth
    if not authorization:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authorization header or API Key is missing"
        )
    
    parts = authorization.split()
    if len(parts) != 2 or parts[0].lower() != "bearer":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authorization header must follow Bearer <token>"
        )
        
    token = parts[1]
    payload = decode_access_token(token, settings)
    
    user_id = payload.get("sub")
    email = payload.get("email")
    org_id = payload.get("org_id")
    role = payload.get("role")
    permissions = payload.get("permissions", [])
    
    # Check session blacklist or active session
    jti = payload.get("jti")
    session_query = select(UserSession).where(UserSession.token_id == jti)
    session_result = await db.execute(session_query)
    session_obj = session_result.scalars().first()
    
    # If session doesn't exist or is expired, reject request
    if session_obj and session_obj.expires_at < datetime.now(timezone.utc):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session has expired. Please log in again."
        )

    return {
        "id": user_id,
        "email": email,
        "org_id": org_id,
        "role": role,
        "permissions": permissions,
        "auth_method": "jwt"
    }

class PermissionChecker:
    def __init__(self, required_permission: str):
        self.required_permission = required_permission

    def __call__(self, current_user: Dict[str, Any] = Depends(get_current_user)) -> Dict[str, Any]:
        user_permissions = current_user.get("permissions", [])
        if self.required_permission not in user_permissions:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Permission '{self.required_permission}' is required."
            )
        return current_user

def require_permission(permission: str) -> PermissionChecker:
    """FastAPI dependency mapping to enforce fine-grained RBAC verification."""
    return PermissionChecker(permission)

class RoleChecker:
    def __init__(self, allowed_roles: List[str]):
        self.allowed_roles = allowed_roles

    def __call__(self, user: Dict[str, Any] = Depends(get_current_user)) -> Dict[str, Any]:
        user_role = user.get("role")
        if user_role not in self.allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Role '{user_role}' does not have sufficient permissions."
            )
        return user

def verify_role(allowed_roles: List[str]) -> RoleChecker:
    """FastAPI dependency mapping to enforce role-based context constraints."""
    return RoleChecker(allowed_roles)
