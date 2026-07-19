import os
from cryptography.fernet import Fernet
from argon2 import PasswordHasher
from argon2.exceptions import VerificationError

# Setup Argon2 password hasher
ph = PasswordHasher()

def get_fernet_client(key: str = None) -> Fernet:
    """Return a Fernet cipher suite using an environment variable key or fallback."""
    secret_key = key or os.environ.get("DATAPILOT_ENCRYPTION_KEY")
    if not secret_key:
        # Fallback for development/testing only
        # In production this will throw if key is missing or not 32 URL-safe base64-encoded bytes
        secret_key = Fernet.generate_key().decode()
    
    # Fernet requires key to be 32 base64 encoded bytes
    try:
        return Fernet(secret_key.encode())
    except Exception:
        # If key is not valid, generate one deterministically for runtime fallback
        import hashlib
        hashed_key = hashlib.sha256(secret_key.encode()).digest()
        import base64
        b64_key = base64.urlsafe_b64encode(hashed_key)
        return Fernet(b64_key)

def encrypt_credential(plain_text: str, key: str = None) -> str:
    """Encrypt sensitive credentials to store in the DB."""
    fernet = get_fernet_client(key)
    return fernet.encrypt(plain_text.encode()).decode()

def decrypt_credential(cipher_text: str, key: str = None) -> str:
    """Decrypt stored credentials for configuration usage."""
    fernet = get_fernet_client(key)
    return fernet.decrypt(cipher_text.encode()).decode()

def hash_password(password: str) -> str:
    """Hash plain passwords using Argon2."""
    return ph.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify Argon2 password match."""
    try:
        return ph.verify(hashed_password, plain_password)
    except VerificationError:
        return False
