import uuid
from datetime import datetime
from typing import List, Optional, Dict, Any
from sqlalchemy import String, Boolean, ForeignKey, Table, Column, JSON, DateTime, UniqueConstraint, func, Float, Integer, BigInteger
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship

class Base(DeclarativeBase):
    """Base declarative class for all SQLAlchemy DB models."""
    pass

class TimestampMixin:
    """Timestamp mixin adding created_at and updated_at tracking."""
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), 
        default=func.now(), 
        nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), 
        default=func.now(), 
        onupdate=func.now(), 
        nullable=False
    )

# Association table for Role-Permission many-to-many relationship
role_permission_association = Table(
    "role_permissions",
    Base.metadata,
    Column("role_id", String(50), ForeignKey("roles.id", ondelete="CASCADE"), primary_key=True),
    Column("permission_id", String(50), ForeignKey("permissions.id", ondelete="CASCADE"), primary_key=True),
)

class Permission(Base, TimestampMixin):
    __tablename__ = "permissions"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    name: Mapped[str] = mapped_column(String(100), unique=True, nullable=False, index=True)
    description: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)

    roles: Mapped[List["Role"]] = relationship(
        secondary=role_permission_association, 
        back_populates="permissions"
    )

class Role(Base, TimestampMixin):
    __tablename__ = "roles"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    
    # organization_id is nullable: global roles have NULL organization
    organization_id: Mapped[Optional[str]] = mapped_column(
        String(50), 
        ForeignKey("organizations.id", ondelete="CASCADE"), 
        nullable=True
    )
    
    permissions: Mapped[List[Permission]] = relationship(
        secondary=role_permission_association, 
        back_populates="roles"
    )
    
    __table_args__ = (
        UniqueConstraint("name", "organization_id", name="uq_role_name_org"),
    )

class User(Base, TimestampMixin):
    __tablename__ = "users"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    email: Mapped[str] = mapped_column(String(255), unique=True, nullable=False, index=True)
    hashed_password: Mapped[str] = mapped_column(String(255), nullable=False)
    first_name: Mapped[str] = mapped_column(String(100), nullable=False)
    last_name: Mapped[str] = mapped_column(String(100), nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    is_verified: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    timezone: Mapped[str] = mapped_column(String(50), default="UTC", nullable=False)
    language: Mapped[str] = mapped_column(String(10), default="en", nullable=False)

    memberships: Mapped[List["Membership"]] = relationship(back_populates="user", cascade="all, delete-orphan")
    sessions: Mapped[List["UserSession"]] = relationship(back_populates="user", cascade="all, delete-orphan")
    preferences: Mapped["UserPreferences"] = relationship(back_populates="user", uselist=False, cascade="all, delete-orphan")
    api_keys: Mapped[List["ApiKey"]] = relationship(back_populates="user", cascade="all, delete-orphan")

class Organization(Base, TimestampMixin):
    __tablename__ = "organizations"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    logo_url: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    description: Mapped[Optional[str]] = mapped_column(String(1000), nullable=True)
    workspace_slug: Mapped[str] = mapped_column(String(100), unique=True, nullable=False, index=True)
    subscription_plan: Mapped[str] = mapped_column(String(50), default="free", nullable=False)
    timezone: Mapped[str] = mapped_column(String(50), default="UTC", nullable=False)
    region: Mapped[str] = mapped_column(String(50), default="us-east-1", nullable=False)
    status: Mapped[str] = mapped_column(String(50), default="active", nullable=False)
    
    branding: Mapped[Optional[Dict[str, Any]]] = mapped_column(JSON, nullable=True)
    billing_information: Mapped[Optional[Dict[str, Any]]] = mapped_column(JSON, nullable=True)
    security_settings: Mapped[Optional[Dict[str, Any]]] = mapped_column(JSON, nullable=True)

    memberships: Mapped[List["Membership"]] = relationship(back_populates="organization", cascade="all, delete-orphan")
    api_keys: Mapped[List["ApiKey"]] = relationship(back_populates="organization", cascade="all, delete-orphan")
    invitations: Mapped[List["Invitation"]] = relationship(back_populates="organization", cascade="all, delete-orphan")

class Membership(Base, TimestampMixin):
    __tablename__ = "memberships"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id: Mapped[str] = mapped_column(String(50), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    role_id: Mapped[str] = mapped_column(String(50), ForeignKey("roles.id", ondelete="RESTRICT"), nullable=False)
    
    status: Mapped[str] = mapped_column(String(50), default="active", nullable=False) # active, suspended, pending
    department: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    job_title: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)

    user: Mapped[User] = relationship(back_populates="memberships")
    organization: Mapped[Organization] = relationship(back_populates="memberships")
    role: Mapped[Role] = relationship()

    __table_args__ = (
        UniqueConstraint("user_id", "organization_id", name="uq_user_organization"),
    )

class UserSession(Base, TimestampMixin):
    __tablename__ = "user_sessions"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id: Mapped[str] = mapped_column(String(50), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    token_id: Mapped[str] = mapped_column(String(100), nullable=False, unique=True, index=True) # jti
    ip_address: Mapped[Optional[str]] = mapped_column(String(45), nullable=True)
    user_agent: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    is_remembered: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    user: Mapped[User] = relationship(back_populates="sessions")

class UserPreferences(Base, TimestampMixin):
    __tablename__ = "user_preferences"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id: Mapped[str] = mapped_column(String(50), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, unique=True)
    theme: Mapped[str] = mapped_column(String(20), default="dark", nullable=False)
    notification_settings: Mapped[Dict[str, Any]] = mapped_column(JSON, default=lambda: {"email": True, "slack": False}, nullable=False)
    layout_settings: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)

    user: Mapped[User] = relationship(back_populates="preferences")

class RefreshToken(Base, TimestampMixin):
    __tablename__ = "refresh_tokens"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id: Mapped[str] = mapped_column(String(50), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    session_id: Mapped[str] = mapped_column(String(50), ForeignKey("user_sessions.id", ondelete="CASCADE"), nullable=False)
    token_hash: Mapped[str] = mapped_column(String(255), nullable=False, unique=True, index=True)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    is_revoked: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

class Invitation(Base, TimestampMixin):
    __tablename__ = "invitations"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    email: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    role_id: Mapped[str] = mapped_column(String(50), ForeignKey("roles.id", ondelete="RESTRICT"), nullable=False)
    invited_by_id: Mapped[str] = mapped_column(String(50), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    token: Mapped[str] = mapped_column(String(100), nullable=False, unique=True, index=True)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    status: Mapped[str] = mapped_column(String(50), default="pending", nullable=False) # pending, accepted, expired

    organization: Mapped[Organization] = relationship(back_populates="invitations")
    role: Mapped[Role] = relationship()
    invited_by: Mapped[User] = relationship()

class ApiKey(Base, TimestampMixin):
    __tablename__ = "api_keys"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id: Mapped[str] = mapped_column(String(50), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    key_hash: Mapped[str] = mapped_column(String(255), nullable=False, unique=True, index=True)
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    scopes: Mapped[List[str]] = mapped_column(JSON, nullable=False) # List of permissions allowed
    expires_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    last_used_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)

    user: Mapped[User] = relationship(back_populates="api_keys")
    organization: Mapped[Organization] = relationship(back_populates="api_keys")

class AuditLog(Base):
    __tablename__ = "audit_logs"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    actor_id: Mapped[Optional[str]] = mapped_column(String(50), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    organization_id: Mapped[Optional[str]] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="SET NULL"), nullable=True)
    action: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    target_type: Mapped[str] = mapped_column(String(50), nullable=False)
    target_id: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    ip_address: Mapped[Optional[str]] = mapped_column(String(45), nullable=True)
    user_agent: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    timestamp: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)
    details: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)

    actor: Mapped[Optional[User]] = relationship()
    organization: Mapped[Optional[Organization]] = relationship()

# ==========================================
# ================= PHASE 3 =================
# ==========================================

class DataSource(Base, TimestampMixin):
    __tablename__ = "data_sources"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    type: Mapped[str] = mapped_column(String(50), nullable=False) # postgresql, s3, etc.
    description: Mapped[Optional[str]] = mapped_column(String(1000), nullable=True)
    owner_id: Mapped[str] = mapped_column(String(50), ForeignKey("users.id", ondelete="RESTRICT"), nullable=False)
    connection_status: Mapped[str] = mapped_column(String(50), default="unknown", nullable=False) # healthy, error, unknown
    last_sync: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    
    tags: Mapped[List[str]] = mapped_column(JSON, default=list, nullable=False)
    labels: Mapped[Dict[str, str]] = mapped_column(JSON, default=dict, nullable=False)
    credentials_encrypted: Mapped[str] = mapped_column(String(2000), nullable=False) # encrypted via Fernet
    region: Mapped[str] = mapped_column(String(50), default="us-east-1", nullable=False)
    environment: Mapped[str] = mapped_column(String(50), default="production", nullable=False) # dev, staging, production
    health_status: Mapped[str] = mapped_column(String(50), default="healthy", nullable=False)

    organization: Mapped[Organization] = relationship()
    owner: Mapped[User] = relationship()
    datasets: Mapped[List["Dataset"]] = relationship(back_populates="data_source", cascade="all, delete-orphan")

class Dataset(Base, TimestampMixin):
    __tablename__ = "datasets"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    data_source_id: Mapped[str] = mapped_column(String(50), ForeignKey("data_sources.id", ondelete="CASCADE"), nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    description_business: Mapped[Optional[str]] = mapped_column(String(1000), nullable=True)
    description_technical: Mapped[Optional[str]] = mapped_column(String(1000), nullable=True)
    owner_id: Mapped[str] = mapped_column(String(50), ForeignKey("users.id", ondelete="RESTRICT"), nullable=False)
    popularity_score: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    usage_metrics: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)
    current_version: Mapped[int] = mapped_column(Integer, default=1, nullable=False)

    data_source: Mapped[DataSource] = relationship(back_populates="datasets")
    owner: Mapped[User] = relationship()
    
    columns: Mapped[List["ColumnMetadata"]] = relationship(back_populates="dataset", cascade="all, delete-orphan")
    versions: Mapped[List["DatasetVersion"]] = relationship(back_populates="dataset", cascade="all, delete-orphan")
    tags: Mapped[List["DatasetTag"]] = relationship(back_populates="dataset", cascade="all, delete-orphan")
    labels: Mapped[List["DatasetLabel"]] = relationship(back_populates="dataset", cascade="all, delete-orphan")

class DatasetVersion(Base, TimestampMixin):
    __tablename__ = "dataset_versions"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    dataset_id: Mapped[str] = mapped_column(String(50), ForeignKey("datasets.id", ondelete="CASCADE"), nullable=False, index=True)
    version_num: Mapped[int] = mapped_column(Integer, nullable=False)
    schema_snapshot: Mapped[Dict[str, Any]] = mapped_column(JSON, nullable=False)
    created_by_id: Mapped[str] = mapped_column(String(50), ForeignKey("users.id", ondelete="RESTRICT"), nullable=False)

    dataset: Mapped[Dataset] = relationship(back_populates="versions")
    created_by: Mapped[User] = relationship()

class ColumnMetadata(Base, TimestampMixin):
    __tablename__ = "columns_metadata"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    dataset_id: Mapped[str] = mapped_column(String(50), ForeignKey("datasets.id", ondelete="CASCADE"), nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    data_type: Mapped[str] = mapped_column(String(100), nullable=False)
    is_primary_key: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    is_foreign_key: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    foreign_key_target: Mapped[Optional[str]] = mapped_column(String(255), nullable=True) # e.g. "other_table.other_id"
    
    null_percentage: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    unique_values_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    
    # AI summary descriptions placeholders
    ai_description: Mapped[Optional[str]] = mapped_column(String(1000), nullable=True)
    ai_summary: Mapped[Optional[str]] = mapped_column(String(1000), nullable=True)

    dataset: Mapped[Dataset] = relationship(back_populates="columns")
    statistics: Mapped[Optional["DatasetStatistics"]] = relationship(back_populates="column", uselist=False, cascade="all, delete-orphan")

class DatasetTag(Base):
    __tablename__ = "dataset_tags"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    dataset_id: Mapped[str] = mapped_column(String(50), ForeignKey("datasets.id", ondelete="CASCADE"), nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(100), nullable=False)

    dataset: Mapped[Dataset] = relationship(back_populates="tags")

class DatasetLabel(Base):
    __tablename__ = "dataset_labels"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    dataset_id: Mapped[str] = mapped_column(String(50), ForeignKey("datasets.id", ondelete="CASCADE"), nullable=False, index=True)
    key: Mapped[str] = mapped_column(String(100), nullable=False)
    value: Mapped[str] = mapped_column(String(255), nullable=False)

    dataset: Mapped[Dataset] = relationship(back_populates="labels")

class Favorite(Base, TimestampMixin):
    __tablename__ = "favorites"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id: Mapped[str] = mapped_column(String(50), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    dataset_id: Mapped[str] = mapped_column(String(50), ForeignKey("datasets.id", ondelete="CASCADE"), nullable=False)

    __table_args__ = (
        UniqueConstraint("user_id", "dataset_id", name="uq_user_favorite_dataset"),
    )

class RecentActivity(Base, TimestampMixin):
    __tablename__ = "recent_activities"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id: Mapped[str] = mapped_column(String(50), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    activity_type: Mapped[str] = mapped_column(String(50), nullable=False) # view, search, favorite
    entity_id: Mapped[str] = mapped_column(String(50), nullable=False) # references dataset_id or source_id
    metadata_json: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)

class LineageNode(Base, TimestampMixin):
    __tablename__ = "lineage_nodes"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    type: Mapped[str] = mapped_column(String(50), nullable=False) # dataset, pipeline, dashboard, report
    entity_ref_id: Mapped[Optional[str]] = mapped_column(String(50), nullable=True) # e.g. dataset.id

class LineageEdge(Base, TimestampMixin):
    __tablename__ = "lineage_edges"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    source_node_id: Mapped[str] = mapped_column(String(50), ForeignKey("lineage_nodes.id", ondelete="CASCADE"), nullable=False)
    target_node_id: Mapped[str] = mapped_column(String(50), ForeignKey("lineage_nodes.id", ondelete="CASCADE"), nullable=False)

class MetadataSnapshot(Base):
    __tablename__ = "metadata_snapshots"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    dataset_id: Mapped[str] = mapped_column(String(50), ForeignKey("datasets.id", ondelete="CASCADE"), nullable=False, index=True)
    row_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    column_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    storage_size_bytes: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    null_percentage: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    quality_score: Mapped[float] = mapped_column(Float, default=1.0, nullable=False)
    freshness_score: Mapped[float] = mapped_column(Float, default=1.0, nullable=False)
    captured_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)

class DatasetStatistics(Base, TimestampMixin):
    __tablename__ = "dataset_statistics"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    column_id: Mapped[str] = mapped_column(String(50), ForeignKey("columns_metadata.id", ondelete="CASCADE"), nullable=False, index=True, unique=True)
    min_value: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    max_value: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    mean_value: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    median_value: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    std_dev: Mapped[Optional[float]] = mapped_column(Float, nullable=True)

    column: Mapped[ColumnMetadata] = relationship(back_populates="statistics")

# ==========================================
# ================= PHASE 4 =================
# ==========================================

class Connector(Base, TimestampMixin):
    __tablename__ = "connectors"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    type: Mapped[str] = mapped_column(String(50), nullable=False) # postgresql, s3, etc.
    description: Mapped[Optional[str]] = mapped_column(String(1000), nullable=True)
    environment: Mapped[str] = mapped_column(String(50), default="production", nullable=False) # production, staging, dev
    region: Mapped[str] = mapped_column(String(50), default="us-east-1", nullable=False)
    owner_id: Mapped[str] = mapped_column(String(50), ForeignKey("users.id", ondelete="RESTRICT"), nullable=False)
    health_status: Mapped[str] = mapped_column(String(50), default="healthy", nullable=False)
    
    retry_policy: Mapped[Dict[str, Any]] = mapped_column(JSON, default=lambda: {"max_retries": 3, "backoff": "exponential"}, nullable=False)
    timeout_seconds: Mapped[int] = mapped_column(Integer, default=30, nullable=False)
    tags: Mapped[List[str]] = mapped_column(JSON, default=list, nullable=False)

    organization: Mapped[Organization] = relationship()
    owner: Mapped[User] = relationship()
    credentials: Mapped[List["ConnectionCredential"]] = relationship(back_populates="connector", cascade="all, delete-orphan")
    health_history: Mapped[List["ConnectionHealth"]] = relationship(back_populates="connector", cascade="all, delete-orphan")
    jobs: Mapped[List["IngestionJob"]] = relationship(back_populates="connector", cascade="all, delete-orphan")

class ConnectionCredential(Base, TimestampMixin):
    __tablename__ = "connection_credentials"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    connector_id: Mapped[str] = mapped_column(String(50), ForeignKey("connectors.id", ondelete="CASCADE"), nullable=False, index=True)
    credentials_encrypted: Mapped[str] = mapped_column(String(2000), nullable=False) # encrypted Fernet string

    connector: Mapped[Connector] = relationship(back_populates="credentials")

class ConnectionHealth(Base):
    __tablename__ = "connection_health"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    connector_id: Mapped[str] = mapped_column(String(50), ForeignKey("connectors.id", ondelete="CASCADE"), nullable=False, index=True)
    latency_ms: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    last_checked: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)
    status: Mapped[str] = mapped_column(String(50), default="healthy", nullable=False) # healthy, error
    error_message: Mapped[Optional[str]] = mapped_column(String(1000), nullable=True)
    ssl_validated: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    connector: Mapped[Connector] = relationship(back_populates="health_history")

class IngestionJob(Base, TimestampMixin):
    __tablename__ = "ingestion_jobs"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    connector_id: Mapped[str] = mapped_column(String(50), ForeignKey("connectors.id", ondelete="CASCADE"), nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    sync_mode: Mapped[str] = mapped_column(String(50), default="full", nullable=False) # full, incremental, cdc
    status: Mapped[str] = mapped_column(String(50), default="active", nullable=False) # active, paused
    priority: Mapped[str] = mapped_column(String(50), default="normal", nullable=False) # low, normal, high
    target_dataset_id: Mapped[Optional[str]] = mapped_column(String(50), ForeignKey("datasets.id", ondelete="SET NULL"), nullable=True)

    connector: Mapped[Connector] = relationship(back_populates="jobs")
    schedule: Mapped[Optional["JobSchedule"]] = relationship(back_populates="job", uselist=False, cascade="all, delete-orphan")
    executions: Mapped[List["IngestionExecution"]] = relationship(back_populates="job", cascade="all, delete-orphan")

class IngestionExecution(Base, TimestampMixin):
    __tablename__ = "ingestion_executions"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    job_id: Mapped[str] = mapped_column(String(50), ForeignKey("ingestion_jobs.id", ondelete="CASCADE"), nullable=False, index=True)
    status: Mapped[str] = mapped_column(String(50), default="running", nullable=False) # running, success, failed, cancelled
    started_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)
    completed_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    rows_imported: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    errors: Mapped[List[str]] = mapped_column(JSON, default=list, nullable=False)
    retries_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    worker_id: Mapped[Optional[str]] = mapped_column(String(50), ForeignKey("workers.id", ondelete="SET NULL"), nullable=True)

    job: Mapped[IngestionJob] = relationship(back_populates="executions")

class JobSchedule(Base, TimestampMixin):
    __tablename__ = "job_schedules"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    job_id: Mapped[str] = mapped_column(String(50), ForeignKey("ingestion_jobs.id", ondelete="CASCADE"), nullable=False, unique=True)
    cron_expression: Mapped[str] = mapped_column(String(100), default="0 0 * * *", nullable=False) # daily at midnight
    next_run_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)

    job: Mapped[IngestionJob] = relationship(back_populates="schedule")

class ImportHistory(Base, TimestampMixin):
    __tablename__ = "import_history"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    job_id: Mapped[str] = mapped_column(String(50), ForeignKey("ingestion_jobs.id", ondelete="CASCADE"), nullable=False)
    execution_id: Mapped[str] = mapped_column(String(50), ForeignKey("ingestion_executions.id", ondelete="CASCADE"), nullable=False)
    summary: Mapped[str] = mapped_column(String(1000), nullable=False)

class SchemaSnapshot(Base, TimestampMixin):
    __tablename__ = "schema_snapshots"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    connector_id: Mapped[str] = mapped_column(String(50), ForeignKey("connectors.id", ondelete="CASCADE"), nullable=False, index=True)
    snapshot: Mapped[Dict[str, Any]] = mapped_column(JSON, nullable=False) # list of tables, schemas, views

class TableSnapshot(Base, TimestampMixin):
    __tablename__ = "table_snapshots"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    connector_id: Mapped[str] = mapped_column(String(50), ForeignKey("connectors.id", ondelete="CASCADE"), nullable=False, index=True)
    table_name: Mapped[str] = mapped_column(String(255), nullable=False)
    schema_definition: Mapped[Dict[str, Any]] = mapped_column(JSON, nullable=False) # Column data types list

class PreviewCache(Base):
    __tablename__ = "preview_cache"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    connector_id: Mapped[str] = mapped_column(String(50), ForeignKey("connectors.id", ondelete="CASCADE"), nullable=False, index=True)
    table_name: Mapped[str] = mapped_column(String(255), nullable=False)
    preview_data: Mapped[List[Dict[str, Any]]] = mapped_column(JSON, nullable=False)
    cached_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)

class Worker(Base, TimestampMixin):
    __tablename__ = "workers"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    status: Mapped[str] = mapped_column(String(50), default="idle", nullable=False) # idle, busy, offline
    last_heartbeat: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)

class Queue(Base):
    __tablename__ = "ingestion_queue"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    job_id: Mapped[str] = mapped_column(String(50), ForeignKey("ingestion_jobs.id", ondelete="CASCADE"), nullable=False)
    priority: Mapped[str] = mapped_column(String(50), default="normal", nullable=False)
    queued_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)


# ==========================================
# ================= PHASE 5 =================
# ==========================================

class Pipeline(Base, TimestampMixin):
    __tablename__ = "pipelines"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(String(1000), nullable=True)
    status: Mapped[str] = mapped_column(String(50), default="draft", nullable=False) # draft, active, paused
    owner_id: Mapped[str] = mapped_column(String(50), ForeignKey("users.id", ondelete="RESTRICT"), nullable=False)
    current_version: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    tags: Mapped[List[str]] = mapped_column(JSON, default=list, nullable=False)

    organization: Mapped[Organization] = relationship()
    owner: Mapped[User] = relationship()
    versions: Mapped[List["PipelineVersion"]] = relationship(back_populates="pipeline", cascade="all, delete-orphan")
    nodes: Mapped[List["PipelineNode"]] = relationship(back_populates="pipeline", cascade="all, delete-orphan")
    edges: Mapped[List["PipelineEdge"]] = relationship(back_populates="pipeline", cascade="all, delete-orphan")
    executions: Mapped[List["Execution"]] = relationship(back_populates="pipeline", cascade="all, delete-orphan")
    schedule: Mapped[Optional["PipelineSchedule"]] = relationship(back_populates="pipeline", uselist=False, cascade="all, delete-orphan")
    draft: Mapped[Optional["Draft"]] = relationship(back_populates="pipeline", uselist=False, cascade="all, delete-orphan")

class PipelineVersion(Base, TimestampMixin):
    __tablename__ = "pipeline_versions"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    pipeline_id: Mapped[str] = mapped_column(String(50), ForeignKey("pipelines.id", ondelete="CASCADE"), nullable=False, index=True)
    version_num: Mapped[int] = mapped_column(Integer, nullable=False)
    definition_json: Mapped[Dict[str, Any]] = mapped_column(JSON, nullable=False) # holds full canvas arrays
    created_by_id: Mapped[str] = mapped_column(String(50), ForeignKey("users.id", ondelete="RESTRICT"), nullable=False)

    pipeline: Mapped[Pipeline] = relationship(back_populates="versions")
    created_by: Mapped[User] = relationship()

class PipelineNode(Base, TimestampMixin):
    __tablename__ = "pipeline_nodes"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    pipeline_id: Mapped[str] = mapped_column(String(50), ForeignKey("pipelines.id", ondelete="CASCADE"), nullable=False, index=True)
    node_key: Mapped[str] = mapped_column(String(100), nullable=False) # e.g. "source_1"
    type: Mapped[str] = mapped_column(String(100), nullable=False) # postgresql_source, rename_col, s3_dest, etc.
    position_x: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    position_y: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)

    pipeline: Mapped[Pipeline] = relationship(back_populates="nodes")

class PipelineEdge(Base, TimestampMixin):
    __tablename__ = "pipeline_edges"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    pipeline_id: Mapped[str] = mapped_column(String(50), ForeignKey("pipelines.id", ondelete="CASCADE"), nullable=False, index=True)
    source_node_key: Mapped[str] = mapped_column(String(100), nullable=False)
    target_node_key: Mapped[str] = mapped_column(String(100), nullable=False)

    pipeline: Mapped[Pipeline] = relationship(back_populates="edges")

class Execution(Base, TimestampMixin):
    __tablename__ = "executions"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    pipeline_id: Mapped[str] = mapped_column(String(50), ForeignKey("pipelines.id", ondelete="CASCADE"), nullable=False, index=True)
    status: Mapped[str] = mapped_column(String(50), default="running", nullable=False) # success, failed, running
    started_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)
    completed_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    trigger_type: Mapped[str] = mapped_column(String(50), default="manual", nullable=False) # manual, schedule
    initiated_by_id: Mapped[Optional[str]] = mapped_column(String(50), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)

    pipeline: Mapped[Pipeline] = relationship(back_populates="executions")
    logs: Mapped[List["ExecutionLog"]] = relationship(back_populates="execution", cascade="all, delete-orphan")
    metrics: Mapped[List["ExecutionMetric"]] = relationship(back_populates="execution", cascade="all, delete-orphan")

class ExecutionLog(Base):
    __tablename__ = "execution_logs"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    execution_id: Mapped[str] = mapped_column(String(50), ForeignKey("executions.id", ondelete="CASCADE"), nullable=False, index=True)
    log_level: Mapped[str] = mapped_column(String(20), default="INFO", nullable=False) # INFO, WARNING, ERROR
    message: Mapped[str] = mapped_column(String(2000), nullable=False)
    timestamp: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)

    execution: Mapped[Execution] = relationship(back_populates="logs")

class ExecutionMetric(Base):
    __tablename__ = "execution_metrics"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    execution_id: Mapped[str] = mapped_column(String(50), ForeignKey("executions.id", ondelete="CASCADE"), nullable=False, index=True)
    records_processed: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    bytes_processed: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    cpu_utilization: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    memory_mb: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)

    execution: Mapped[Execution] = relationship(back_populates="metrics")

class PipelineTemplate(Base, TimestampMixin):
    __tablename__ = "pipeline_templates"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str] = mapped_column(String(1000), nullable=False)
    definition_json: Mapped[Dict[str, Any]] = mapped_column(JSON, nullable=False)

class Draft(Base, TimestampMixin):
    __tablename__ = "pipeline_drafts"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    pipeline_id: Mapped[str] = mapped_column(String(50), ForeignKey("pipelines.id", ondelete="CASCADE"), nullable=False, unique=True)
    definition_json: Mapped[Dict[str, Any]] = mapped_column(JSON, nullable=False)

    pipeline: Mapped[Pipeline] = relationship(back_populates="draft")

class ValidationIssue(Base, TimestampMixin):
    __tablename__ = "validation_issues"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    pipeline_id: Mapped[str] = mapped_column(String(50), ForeignKey("pipelines.id", ondelete="CASCADE"), nullable=False, index=True)
    severity: Mapped[str] = mapped_column(String(50), default="warning", nullable=False) # error, warning
    message: Mapped[str] = mapped_column(String(1000), nullable=False)
    node_key: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)

class PipelineSchedule(Base, TimestampMixin):
    __tablename__ = "pipeline_schedules"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    pipeline_id: Mapped[str] = mapped_column(String(50), ForeignKey("pipelines.id", ondelete="CASCADE"), nullable=False, unique=True)
    cron_expression: Mapped[str] = mapped_column(String(100), default="0 0 * * *", nullable=False)
    next_run_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)

    pipeline: Mapped[Pipeline] = relationship(back_populates="schedule")

class NodeConfiguration(Base, TimestampMixin):
    __tablename__ = "node_configurations"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    pipeline_id: Mapped[str] = mapped_column(String(50), ForeignKey("pipelines.id", ondelete="CASCADE"), nullable=False, index=True)
    node_key: Mapped[str] = mapped_column(String(100), nullable=False)
    config: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)


# ==========================================
# ================= PHASE 6 =================
# ==========================================

class Workflow(Base, TimestampMixin):
    __tablename__ = "workflows"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(String(1000), nullable=True)
    status: Mapped[str] = mapped_column(String(50), default="active", nullable=False) # active, paused
    current_version: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    owner_id: Mapped[str] = mapped_column(String(50), ForeignKey("users.id", ondelete="RESTRICT"), nullable=False)
    variables: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False) # workflow variables

    organization: Mapped[Organization] = relationship()
    owner: Mapped[User] = relationship()
    versions: Mapped[List["WorkflowVersion"]] = relationship(back_populates="workflow", cascade="all, delete-orphan")
    runs: Mapped[List["WorkflowRun"]] = relationship(back_populates="workflow", cascade="all, delete-orphan")
    schedule: Mapped[Optional["Schedule"]] = relationship(back_populates="workflow", uselist=False, cascade="all, delete-orphan")
    dependencies: Mapped[List["WorkflowDependency"]] = relationship(back_populates="workflow", cascade="all, delete-orphan")
    retry_policy: Mapped[Optional["RetryPolicy"]] = relationship(back_populates="workflow", uselist=False, cascade="all, delete-orphan")

class WorkflowVersion(Base, TimestampMixin):
    __tablename__ = "workflow_versions"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    workflow_id: Mapped[str] = mapped_column(String(50), ForeignKey("workflows.id", ondelete="CASCADE"), nullable=False, index=True)
    version_num: Mapped[int] = mapped_column(Integer, nullable=False)
    definition_json: Mapped[Dict[str, Any]] = mapped_column(JSON, nullable=False) # Holds parent/child nodes arrays

    workflow: Mapped[Workflow] = relationship(back_populates="versions")

class WorkflowRun(Base, TimestampMixin):
    __tablename__ = "workflow_runs"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    workflow_id: Mapped[str] = mapped_column(String(50), ForeignKey("workflows.id", ondelete="CASCADE"), nullable=False, index=True)
    status: Mapped[str] = mapped_column(String(50), default="running", nullable=False) # running, success, failed, skipped
    started_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)
    completed_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    trigger_type: Mapped[str] = mapped_column(String(50), default="manual", nullable=False) # manual, schedule, webhook

    workflow: Mapped[Workflow] = relationship(back_populates="runs")
    tasks: Mapped[List["WorkflowTask"]] = relationship(back_populates="run", cascade="all, delete-orphan")
    checkpoints: Mapped[List["ExecutionCheckpoint"]] = relationship(back_populates="run", cascade="all, delete-orphan")
    queue_entries: Mapped[List["ExecutionQueue"]] = relationship(back_populates="run", cascade="all, delete-orphan")

class WorkflowTask(Base, TimestampMixin):
    __tablename__ = "workflow_tasks"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    run_id: Mapped[str] = mapped_column(String(50), ForeignKey("workflow_runs.id", ondelete="CASCADE"), nullable=False, index=True)
    task_key: Mapped[str] = mapped_column(String(100), nullable=False) # e.g. "task_s3_ingest"
    status: Mapped[str] = mapped_column(String(50), default="running", nullable=False) # running, success, failed
    started_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)
    completed_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)

    run: Mapped[WorkflowRun] = relationship(back_populates="tasks")

class WorkflowDependency(Base):
    __tablename__ = "workflow_dependencies"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    workflow_id: Mapped[str] = mapped_column(String(50), ForeignKey("workflows.id", ondelete="CASCADE"), nullable=False, index=True)
    parent_task_key: Mapped[str] = mapped_column(String(100), nullable=False)
    child_task_key: Mapped[str] = mapped_column(String(100), nullable=False)

    workflow: Mapped[Workflow] = relationship(back_populates="dependencies")

class Schedule(Base, TimestampMixin):
    __tablename__ = "schedules"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    workflow_id: Mapped[str] = mapped_column(String(50), ForeignKey("workflows.id", ondelete="CASCADE"), nullable=False, unique=True)
    cron_expression: Mapped[str] = mapped_column(String(100), default="0 0 * * *", nullable=False)
    next_run_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    concurrency_limit: Mapped[int] = mapped_column(Integer, default=1, nullable=False)

    workflow: Mapped[Workflow] = relationship(back_populates="schedule")

class ApprovalRequest(Base, TimestampMixin):
    __tablename__ = "approval_requests"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    workflow_id: Mapped[str] = mapped_column(String(50), ForeignKey("workflows.id", ondelete="CASCADE"), nullable=False, index=True)
    run_id: Mapped[Optional[str]] = mapped_column(String(50), ForeignKey("workflow_runs.id", ondelete="SET NULL"), nullable=True)
    status: Mapped[str] = mapped_column(String(50), default="pending", nullable=False) # pending, approved, rejected
    requested_by_id: Mapped[str] = mapped_column(String(50), ForeignKey("users.id", ondelete="RESTRICT"), nullable=False)
    reviewer_id: Mapped[Optional[str]] = mapped_column(String(50), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)

    workflow: Mapped[Workflow] = relationship()
    requested_by: Mapped[User] = relationship(foreign_keys=[requested_by_id])
    reviewer: Mapped[Optional[User]] = relationship(foreign_keys=[reviewer_id])
    history: Mapped[List["ApprovalHistory"]] = relationship(back_populates="request", cascade="all, delete-orphan")

class ApprovalHistory(Base):
    __tablename__ = "approval_history"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    request_id: Mapped[str] = mapped_column(String(50), ForeignKey("approval_requests.id", ondelete="CASCADE"), nullable=False, index=True)
    action: Mapped[str] = mapped_column(String(50), nullable=False) # approve, reject, comment
    comments: Mapped[Optional[str]] = mapped_column(String(1000), nullable=True)
    reviewed_by_id: Mapped[str] = mapped_column(String(50), ForeignKey("users.id", ondelete="RESTRICT"), nullable=False)
    timestamp: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)

    request: Mapped[ApprovalRequest] = relationship(back_populates="history")
    reviewed_by: Mapped[User] = relationship()

class ExecutionCheckpoint(Base, TimestampMixin):
    __tablename__ = "execution_checkpoints"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    run_id: Mapped[str] = mapped_column(String(50), ForeignKey("workflow_runs.id", ondelete="CASCADE"), nullable=False, index=True)
    step_name: Mapped[str] = mapped_column(String(255), nullable=False)
    checkpoint_data: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)

    run: Mapped[WorkflowRun] = relationship(back_populates="checkpoints")

class ExecutionQueue(Base):
    __tablename__ = "execution_queue"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    run_id: Mapped[str] = mapped_column(String(50), ForeignKey("workflow_runs.id", ondelete="CASCADE"), nullable=False, index=True)
    priority: Mapped[str] = mapped_column(String(50), default="normal", nullable=False)
    status: Mapped[str] = mapped_column(String(50), default="pending", nullable=False) # pending, executing
    queued_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)

    run: Mapped[WorkflowRun] = relationship(back_populates="queue_entries")

class WorkerStatus(Base, TimestampMixin):
    __tablename__ = "worker_status"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    status: Mapped[str] = mapped_column(String(50), default="idle", nullable=False) # idle, busy, offline
    active_tasks_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    last_heartbeat: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)

class NotificationRule(Base, TimestampMixin):
    __tablename__ = "notification_rules"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    event_type: Mapped[str] = mapped_column(String(100), nullable=False) # success, failure, retry
    channel: Mapped[str] = mapped_column(String(50), nullable=False) # slack, email, webhook
    destination: Mapped[str] = mapped_column(String(255), nullable=False)

class AlertHistory(Base, TimestampMixin):
    __tablename__ = "alert_history"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    rule_id: Mapped[str] = mapped_column(String(50), ForeignKey("notification_rules.id", ondelete="CASCADE"), nullable=False, index=True)
    message: Mapped[str] = mapped_column(String(1000), nullable=False)
    status: Mapped[str] = mapped_column(String(50), default="sent", nullable=False) # sent, failed

class RetryPolicy(Base, TimestampMixin):
    __tablename__ = "retry_policies"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    workflow_id: Mapped[str] = mapped_column(String(50), ForeignKey("workflows.id", ondelete="CASCADE"), nullable=False, unique=True)
    max_retries: Mapped[int] = mapped_column(Integer, default=3, nullable=False)
    backoff_seconds: Mapped[int] = mapped_column(Integer, default=5, nullable=False)
    backoff_factor: Mapped[float] = mapped_column(Float, default=2.0, nullable=False)

    workflow: Mapped[Workflow] = relationship(back_populates="retry_policy")


# ==========================================
# ================= PHASE 7 =================
# ==========================================

class SparkCluster(Base, TimestampMixin):
    __tablename__ = "spark_clusters"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    status: Mapped[str] = mapped_column(String(50), default="running", nullable=False) # running, starting, terminated
    driver_node_type: Mapped[str] = mapped_column(String(100), default="r5.xlarge", nullable=False)
    worker_node_type: Mapped[str] = mapped_column(String(100), default="r5.2xlarge", nullable=False)
    workers_count: Mapped[int] = mapped_column(Integer, default=2, nullable=False)
    auto_scaling: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    idle_timeout_mins: Mapped[int] = mapped_column(Integer, default=30, nullable=False)

    organization: Mapped[Organization] = relationship()
    executors: Mapped[List["SparkExecutor"]] = relationship(back_populates="cluster", cascade="all, delete-orphan")
    usages: Mapped[List["ResourceUsage"]] = relationship(back_populates="cluster", cascade="all, delete-orphan")
    configs: Mapped[List["ClusterConfiguration"]] = relationship(back_populates="cluster", cascade="all, delete-orphan")

class SparkJob(Base, TimestampMixin):
    __tablename__ = "spark_jobs"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    type: Mapped[str] = mapped_column(String(50), default="sql", nullable=False) # sql, python, batch
    cluster_id: Mapped[str] = mapped_column(String(50), ForeignKey("spark_clusters.id", ondelete="CASCADE"), nullable=False)

    organization: Mapped[Organization] = relationship()
    cluster: Mapped[SparkCluster] = relationship()
    runs: Mapped[List["SparkJobRun"]] = relationship(back_populates="job", cascade="all, delete-orphan")

class SparkJobRun(Base, TimestampMixin):
    __tablename__ = "spark_job_runs"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    job_id: Mapped[str] = mapped_column(String(50), ForeignKey("spark_jobs.id", ondelete="CASCADE"), nullable=False, index=True)
    status: Mapped[str] = mapped_column(String(50), default="running", nullable=False) # success, running, failed
    started_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)
    completed_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)

    job: Mapped[SparkJob] = relationship(back_populates="runs")
    stages: Mapped[List["SparkStage"]] = relationship(back_populates="run", cascade="all, delete-orphan")
    metrics: Mapped[List["SparkExecutionMetric"]] = relationship(back_populates="run", cascade="all, delete-orphan")
    snapshots: Mapped[List["PerformanceSnapshot"]] = relationship(back_populates="run", cascade="all, delete-orphan")
    recommendations: Mapped[List["OptimizationRecommendation"]] = relationship(back_populates="run", cascade="all, delete-orphan")

class SparkExecutor(Base, TimestampMixin):
    __tablename__ = "spark_executors"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    cluster_id: Mapped[str] = mapped_column(String(50), ForeignKey("spark_clusters.id", ondelete="CASCADE"), nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    status: Mapped[str] = mapped_column(String(50), default="active", nullable=False) # active, dead
    cores: Mapped[int] = mapped_column(Integer, default=4, nullable=False)
    memory_mb: Mapped[int] = mapped_column(Integer, default=16384, nullable=False)

    cluster: Mapped[SparkCluster] = relationship(back_populates="executors")

class SparkStage(Base, TimestampMixin):
    __tablename__ = "spark_stages"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    run_id: Mapped[str] = mapped_column(String(50), ForeignKey("spark_job_runs.id", ondelete="CASCADE"), nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    tasks_count: Mapped[int] = mapped_column(Integer, default=200, nullable=False)
    status: Mapped[str] = mapped_column(String(50), default="success", nullable=False)

    run: Mapped[SparkJobRun] = relationship(back_populates="stages")
    tasks: Mapped[List["SparkTask"]] = relationship(back_populates="stage", cascade="all, delete-orphan")

class SparkTask(Base, TimestampMixin):
    __tablename__ = "spark_tasks"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    stage_id: Mapped[str] = mapped_column(String(50), ForeignKey("spark_stages.id", ondelete="CASCADE"), nullable=False, index=True)
    executor_id: Mapped[str] = mapped_column(String(50), ForeignKey("spark_executors.id", ondelete="CASCADE"), nullable=False)
    status: Mapped[str] = mapped_column(String(50), default="success", nullable=False)

    stage: Mapped[SparkStage] = relationship(back_populates="tasks")

class SparkExecutionMetric(Base):
    __tablename__ = "spark_execution_metrics"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    run_id: Mapped[str] = mapped_column(String(50), ForeignKey("spark_job_runs.id", ondelete="CASCADE"), nullable=False, index=True)
    shuffle_read_bytes: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    shuffle_write_bytes: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    records_read: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    records_written: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    run: Mapped[SparkJobRun] = relationship(back_populates="metrics")

class ResourceUsage(Base):
    __tablename__ = "resource_usage"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    cluster_id: Mapped[str] = mapped_column(String(50), ForeignKey("spark_clusters.id", ondelete="CASCADE"), nullable=False, index=True)
    cpu_utilization: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    memory_utilization: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    timestamp: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)

    cluster: Mapped[SparkCluster] = relationship(back_populates="usages")

class PerformanceSnapshot(Base):
    __tablename__ = "performance_snapshots"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    run_id: Mapped[str] = mapped_column(String(50), ForeignKey("spark_job_runs.id", ondelete="CASCADE"), nullable=False, index=True)
    bottleneck_detected: Mapped[Optional[str]] = mapped_column(String(255), nullable=True) # skewed_partition, shuffle_spill
    skew_factor: Mapped[float] = mapped_column(Float, default=1.0, nullable=False)

    run: Mapped[SparkJobRun] = relationship(back_populates="snapshots")

class OptimizationRecommendation(Base, TimestampMixin):
    __tablename__ = "optimization_recommendations"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    run_id: Mapped[str] = mapped_column(String(50), ForeignKey("spark_job_runs.id", ondelete="CASCADE"), nullable=False, index=True)
    category: Mapped[str] = mapped_column(String(50), nullable=False) # cache, partition, cluster
    recommendation: Mapped[str] = mapped_column(String(1000), nullable=False)
    savings_pct: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)

    run: Mapped[SparkJobRun] = relationship(back_populates="recommendations")

class ClusterTemplate(Base, TimestampMixin):
    __tablename__ = "cluster_templates"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    configuration_json: Mapped[Dict[str, Any]] = mapped_column(JSON, nullable=False)

class ClusterConfiguration(Base, TimestampMixin):
    __tablename__ = "cluster_configurations"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    cluster_id: Mapped[str] = mapped_column(String(50), ForeignKey("spark_clusters.id", ondelete="CASCADE"), nullable=False, unique=True)
    spark_conf: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)

    cluster: Mapped[SparkCluster] = relationship(back_populates="configs")


# ==========================================
# ================= PHASE 8 =================
# ==========================================

class KafkaCluster(Base, TimestampMixin):
    __tablename__ = "kafka_clusters"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    bootstrap_servers: Mapped[str] = mapped_column(String(500), nullable=False)
    status: Mapped[str] = mapped_column(String(50), default="running", nullable=False)  # running, degraded, offline
    environment: Mapped[str] = mapped_column(String(50), default="production", nullable=False)
    region: Mapped[str] = mapped_column(String(50), default="us-east-1", nullable=False)
    kafka_version: Mapped[str] = mapped_column(String(50), default="3.7.0", nullable=False)
    security_protocol: Mapped[str] = mapped_column(String(50), default="SASL_SSL", nullable=False)
    credentials_encrypted: Mapped[Optional[str]] = mapped_column(String(2000), nullable=True)

    organization: Mapped[Organization] = relationship()
    brokers: Mapped[List["KafkaBroker"]] = relationship(back_populates="cluster", cascade="all, delete-orphan")
    topics: Mapped[List["KafkaTopic"]] = relationship(back_populates="cluster", cascade="all, delete-orphan")
    consumer_groups: Mapped[List["ConsumerGroup"]] = relationship(back_populates="cluster", cascade="all, delete-orphan")
    producers: Mapped[List["StreamingProducer"]] = relationship(back_populates="cluster", cascade="all, delete-orphan")
    broker_metrics: Mapped[List["BrokerMetric"]] = relationship(back_populates="cluster", cascade="all, delete-orphan")


class KafkaBroker(Base, TimestampMixin):
    __tablename__ = "kafka_brokers"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    cluster_id: Mapped[str] = mapped_column(String(50), ForeignKey("kafka_clusters.id", ondelete="CASCADE"), nullable=False, index=True)
    broker_id: Mapped[int] = mapped_column(Integer, nullable=False)
    host: Mapped[str] = mapped_column(String(255), nullable=False)
    port: Mapped[int] = mapped_column(Integer, default=9092, nullable=False)
    status: Mapped[str] = mapped_column(String(50), default="online", nullable=False)  # online, offline, rebalancing
    is_controller: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    rack: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)

    cluster: Mapped[KafkaCluster] = relationship(back_populates="brokers")


class KafkaTopic(Base, TimestampMixin):
    __tablename__ = "kafka_topics"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    cluster_id: Mapped[str] = mapped_column(String(50), ForeignKey("kafka_clusters.id", ondelete="CASCADE"), nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    partitions_count: Mapped[int] = mapped_column(Integer, default=3, nullable=False)
    replication_factor: Mapped[int] = mapped_column(Integer, default=3, nullable=False)
    cleanup_policy: Mapped[str] = mapped_column(String(50), default="delete", nullable=False)  # delete, compact
    status: Mapped[str] = mapped_column(String(50), default="active", nullable=False)  # active, inactive
    is_internal: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    config_overrides: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)

    cluster: Mapped[KafkaCluster] = relationship(back_populates="topics")
    partitions: Mapped[List["KafkaPartition"]] = relationship(back_populates="topic", cascade="all, delete-orphan")
    retention: Mapped[Optional["TopicRetention"]] = relationship(back_populates="topic", uselist=False, cascade="all, delete-orphan")
    event_metrics: Mapped[List["EventMetric"]] = relationship(back_populates="topic", cascade="all, delete-orphan")
    dlq_events: Mapped[List["DLQEvent"]] = relationship(back_populates="topic", cascade="all, delete-orphan")

    __table_args__ = (
        UniqueConstraint("cluster_id", "name", name="uq_topic_cluster_name"),
    )


class KafkaPartition(Base, TimestampMixin):
    __tablename__ = "kafka_partitions"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    topic_id: Mapped[str] = mapped_column(String(50), ForeignKey("kafka_topics.id", ondelete="CASCADE"), nullable=False, index=True)
    partition_id: Mapped[int] = mapped_column(Integer, nullable=False)
    leader_broker_id: Mapped[int] = mapped_column(Integer, nullable=False)
    in_sync_replicas: Mapped[List[int]] = mapped_column(JSON, default=list, nullable=False)
    earliest_offset: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    latest_offset: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    status: Mapped[str] = mapped_column(String(50), default="healthy", nullable=False)  # healthy, under-replicated, offline

    topic: Mapped[KafkaTopic] = relationship(back_populates="partitions")
    consumer_lags: Mapped[List["ConsumerLag"]] = relationship(back_populates="partition", cascade="all, delete-orphan")


class ConsumerGroup(Base, TimestampMixin):
    __tablename__ = "consumer_groups"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    cluster_id: Mapped[str] = mapped_column(String(50), ForeignKey("kafka_clusters.id", ondelete="CASCADE"), nullable=False, index=True)
    group_id: Mapped[str] = mapped_column(String(255), nullable=False)
    state: Mapped[str] = mapped_column(String(50), default="stable", nullable=False)  # stable, rebalancing, empty, dead
    protocol: Mapped[str] = mapped_column(String(100), default="range", nullable=False)
    members_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    total_lag: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    cluster: Mapped[KafkaCluster] = relationship(back_populates="consumer_groups")
    lags: Mapped[List["ConsumerLag"]] = relationship(back_populates="consumer_group", cascade="all, delete-orphan")

    __table_args__ = (
        UniqueConstraint("cluster_id", "group_id", name="uq_consumer_group_cluster"),
    )


class StreamingProducer(Base, TimestampMixin):
    __tablename__ = "streaming_producers"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    cluster_id: Mapped[str] = mapped_column(String(50), ForeignKey("kafka_clusters.id", ondelete="CASCADE"), nullable=False, index=True)
    client_id: Mapped[str] = mapped_column(String(255), nullable=False)
    topic_name: Mapped[str] = mapped_column(String(255), nullable=False)
    messages_per_second: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    bytes_per_second: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    error_rate: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    status: Mapped[str] = mapped_column(String(50), default="active", nullable=False)

    cluster: Mapped[KafkaCluster] = relationship(back_populates="producers")


class StreamingPipeline(Base, TimestampMixin):
    __tablename__ = "streaming_pipelines"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(String(1000), nullable=True)
    source_type: Mapped[str] = mapped_column(String(100), nullable=False)  # kafka, kinesis, pubsub
    sink_type: Mapped[str] = mapped_column(String(100), nullable=False)  # database, datalake, dashboard, spark
    source_topic: Mapped[str] = mapped_column(String(255), nullable=False)
    sink_config: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)
    transformations: Mapped[List[Dict[str, Any]]] = mapped_column(JSON, default=list, nullable=False)
    window_type: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)  # tumbling, sliding, session
    window_size_secs: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    watermark_delay_secs: Mapped[int] = mapped_column(Integer, default=5, nullable=False)
    status: Mapped[str] = mapped_column(String(50), default="active", nullable=False)
    owner_id: Mapped[str] = mapped_column(String(50), ForeignKey("users.id", ondelete="RESTRICT"), nullable=False)
    cluster_id: Mapped[str] = mapped_column(String(50), ForeignKey("kafka_clusters.id", ondelete="RESTRICT"), nullable=False)

    organization: Mapped[Organization] = relationship()
    owner: Mapped[User] = relationship()
    jobs: Mapped[List["StreamingJob"]] = relationship(back_populates="pipeline", cascade="all, delete-orphan")
    alerts: Mapped[List["StreamAlert"]] = relationship(back_populates="pipeline", cascade="all, delete-orphan")


class StreamingJob(Base, TimestampMixin):
    __tablename__ = "streaming_jobs"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    pipeline_id: Mapped[str] = mapped_column(String(50), ForeignKey("streaming_pipelines.id", ondelete="CASCADE"), nullable=False, index=True)
    status: Mapped[str] = mapped_column(String(50), default="running", nullable=False)  # running, stopped, failed
    started_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)
    stopped_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    records_processed: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    bytes_processed: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    error_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    avg_latency_ms: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)

    pipeline: Mapped[StreamingPipeline] = relationship(back_populates="jobs")
    executions: Mapped[List["StreamingExecution"]] = relationship(back_populates="job", cascade="all, delete-orphan")


class StreamingExecution(Base):
    __tablename__ = "streaming_executions"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    job_id: Mapped[str] = mapped_column(String(50), ForeignKey("streaming_jobs.id", ondelete="CASCADE"), nullable=False, index=True)
    window_start: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    window_end: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    records_in_window: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    watermark_ts: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    state_size_bytes: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    job: Mapped[StreamingJob] = relationship(back_populates="executions")


class EventMetric(Base):
    __tablename__ = "event_metrics"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    topic_id: Mapped[str] = mapped_column(String(50), ForeignKey("kafka_topics.id", ondelete="CASCADE"), nullable=False, index=True)
    messages_per_second: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    bytes_per_second: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    total_messages: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    error_rate: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    avg_latency_ms: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    p99_latency_ms: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    recorded_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)

    topic: Mapped[KafkaTopic] = relationship(back_populates="event_metrics")


class ConsumerLag(Base):
    __tablename__ = "consumer_lags"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    consumer_group_id: Mapped[str] = mapped_column(String(50), ForeignKey("consumer_groups.id", ondelete="CASCADE"), nullable=False, index=True)
    partition_id: Mapped[str] = mapped_column(String(50), ForeignKey("kafka_partitions.id", ondelete="CASCADE"), nullable=False, index=True)
    current_offset: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    log_end_offset: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    lag: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    recorded_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)

    consumer_group: Mapped[ConsumerGroup] = relationship(back_populates="lags")
    partition: Mapped[KafkaPartition] = relationship(back_populates="consumer_lags")


class BrokerMetric(Base):
    __tablename__ = "broker_metrics"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    cluster_id: Mapped[str] = mapped_column(String(50), ForeignKey("kafka_clusters.id", ondelete="CASCADE"), nullable=False, index=True)
    broker_id: Mapped[int] = mapped_column(Integer, nullable=False)
    cpu_utilization: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    memory_utilization: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    disk_utilization: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    network_in_mbps: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    network_out_mbps: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    active_connections: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    recorded_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)

    cluster: Mapped[KafkaCluster] = relationship(back_populates="broker_metrics")


class TopicRetention(Base, TimestampMixin):
    __tablename__ = "topic_retentions"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    topic_id: Mapped[str] = mapped_column(String(50), ForeignKey("kafka_topics.id", ondelete="CASCADE"), nullable=False, unique=True)
    retention_ms: Mapped[int] = mapped_column(Integer, default=604800000, nullable=False)  # 7 days default
    retention_bytes: Mapped[int] = mapped_column(Integer, default=-1, nullable=False)  # -1 = unlimited
    segment_ms: Mapped[int] = mapped_column(Integer, default=86400000, nullable=False)  # 1 day segments

    topic: Mapped[KafkaTopic] = relationship(back_populates="retention")


class DLQEvent(Base):
    __tablename__ = "dlq_events"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    topic_id: Mapped[str] = mapped_column(String(50), ForeignKey("kafka_topics.id", ondelete="CASCADE"), nullable=False, index=True)
    original_partition: Mapped[int] = mapped_column(Integer, nullable=False)
    original_offset: Mapped[int] = mapped_column(Integer, nullable=False)
    payload: Mapped[Dict[str, Any]] = mapped_column(JSON, nullable=False)
    error_reason: Mapped[str] = mapped_column(String(1000), nullable=False)
    failed_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)
    retry_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    status: Mapped[str] = mapped_column(String(50), default="pending", nullable=False)  # pending, replayed, discarded

    topic: Mapped[KafkaTopic] = relationship(back_populates="dlq_events")


class StreamAlert(Base, TimestampMixin):
    __tablename__ = "stream_alerts"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    pipeline_id: Mapped[str] = mapped_column(String(50), ForeignKey("streaming_pipelines.id", ondelete="CASCADE"), nullable=False, index=True)
    alert_type: Mapped[str] = mapped_column(String(100), nullable=False)  # high_lag, error_rate, throughput_drop
    severity: Mapped[str] = mapped_column(String(50), default="warning", nullable=False)  # info, warning, critical
    message: Mapped[str] = mapped_column(String(1000), nullable=False)
    resolved: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    resolved_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)

    pipeline: Mapped[StreamingPipeline] = relationship(back_populates="alerts")


class StreamOptimizationRecommendation(Base, TimestampMixin):
    __tablename__ = "stream_optimization_recommendations"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    cluster_id: Mapped[str] = mapped_column(String(50), ForeignKey("kafka_clusters.id", ondelete="CASCADE"), nullable=False, index=True)
    category: Mapped[str] = mapped_column(String(100), nullable=False)  # partition, replication, consumer_lag, throughput
    recommendation: Mapped[str] = mapped_column(String(2000), nullable=False)
    impact: Mapped[str] = mapped_column(String(50), default="medium", nullable=False)  # low, medium, high
    savings_description: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)


# ==========================================
# ================= PHASE 9 =================
# ==========================================

class LLMProviderConfig(Base, TimestampMixin):
    """Registered LLM providers with model selection and org-level overrides."""
    __tablename__ = "llm_provider_configs"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    provider: Mapped[str] = mapped_column(String(50), nullable=False)  # openai, gemini, anthropic, cohere
    model_name: Mapped[str] = mapped_column(String(100), nullable=False)  # gpt-4o, gemini-1.5-pro, claude-3-5-sonnet
    api_key_encrypted: Mapped[Optional[str]] = mapped_column(String(2000), nullable=True)
    max_tokens: Mapped[int] = mapped_column(Integer, default=4096, nullable=False)
    temperature: Mapped[float] = mapped_column(Float, default=0.1, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    is_default: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    organization: Mapped[Organization] = relationship()

    __table_args__ = (
        UniqueConstraint("organization_id", "provider", name="uq_llm_provider_org"),
    )


class PromptTemplate(Base, TimestampMixin):
    """Versioned prompt templates used by the AI SQL Copilot."""
    __tablename__ = "prompt_templates"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    template_key: Mapped[str] = mapped_column(String(100), nullable=False)  # nl_to_sql, explain_query, optimize_query
    template_body: Mapped[str] = mapped_column(String(10000), nullable=False)
    version: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    organization: Mapped[Organization] = relationship()

    __table_args__ = (
        UniqueConstraint("organization_id", "template_key", "version", name="uq_prompt_template_version"),
    )


class BusinessGlossary(Base, TimestampMixin):
    """Enterprise business glossary for enriching AI context and SQL generation."""
    __tablename__ = "business_glossary"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    term: Mapped[str] = mapped_column(String(255), nullable=False)
    definition: Mapped[str] = mapped_column(String(2000), nullable=False)
    domain: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)  # finance, marketing, operations
    synonyms: Mapped[List[str]] = mapped_column(JSON, default=list, nullable=False)
    related_tables: Mapped[List[str]] = mapped_column(JSON, default=list, nullable=False)
    related_columns: Mapped[List[str]] = mapped_column(JSON, default=list, nullable=False)
    owner_id: Mapped[Optional[str]] = mapped_column(String(50), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)

    organization: Mapped[Organization] = relationship()
    owner: Mapped[Optional[User]] = relationship()
    semantic_terms: Mapped[List["SemanticTerm"]] = relationship(back_populates="glossary_entry", cascade="all, delete-orphan")

    __table_args__ = (
        UniqueConstraint("organization_id", "term", name="uq_glossary_term_org"),
    )


class SemanticTerm(Base, TimestampMixin):
    """Semantic mappings that link business terms to physical schema elements."""
    __tablename__ = "semantic_terms"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    glossary_id: Mapped[str] = mapped_column(String(50), ForeignKey("business_glossary.id", ondelete="CASCADE"), nullable=False, index=True)
    table_reference: Mapped[str] = mapped_column(String(500), nullable=False)  # schema.table
    column_reference: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    sql_expression: Mapped[Optional[str]] = mapped_column(String(1000), nullable=True)  # computed: SUM(revenue) / COUNT(*)
    data_type: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)

    glossary_entry: Mapped[BusinessGlossary] = relationship(back_populates="semantic_terms")


class AIConversation(Base, TimestampMixin):
    """Multi-turn AI Copilot conversation session."""
    __tablename__ = "ai_conversations"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    user_id: Mapped[str] = mapped_column(String(50), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    title: Mapped[str] = mapped_column(String(255), default="New Conversation", nullable=False)
    context_datasets: Mapped[List[str]] = mapped_column(JSON, default=list, nullable=False)  # dataset IDs in scope
    context_tables: Mapped[List[str]] = mapped_column(JSON, default=list, nullable=False)  # table names in scope
    context_streaming_topics: Mapped[List[str]] = mapped_column(JSON, default=list, nullable=False)
    llm_provider: Mapped[str] = mapped_column(String(50), default="gemini", nullable=False)
    llm_model: Mapped[str] = mapped_column(String(100), default="gemini-1.5-pro", nullable=False)
    total_tokens_used: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_pinned: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    is_archived: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    organization: Mapped[Organization] = relationship()
    user: Mapped[User] = relationship()
    messages: Mapped[List["ConversationMessage"]] = relationship(back_populates="conversation", cascade="all, delete-orphan")
    generated_sqls: Mapped[List["GeneratedSQL"]] = relationship(back_populates="conversation", cascade="all, delete-orphan")


class ConversationMessage(Base, TimestampMixin):
    """Individual turn within an AI conversation."""
    __tablename__ = "conversation_messages"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    conversation_id: Mapped[str] = mapped_column(String(50), ForeignKey("ai_conversations.id", ondelete="CASCADE"), nullable=False, index=True)
    role: Mapped[str] = mapped_column(String(20), nullable=False)  # user, assistant, system
    content: Mapped[str] = mapped_column(String(50000), nullable=False)
    intent: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)  # generate_sql, explain, optimize, visualize
    sql_reference_id: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)  # FK to GeneratedSQL
    tokens_used: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    latency_ms: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    conversation: Mapped[AIConversation] = relationship(back_populates="messages")


class GeneratedSQL(Base, TimestampMixin):
    """SQL query generated by the AI from a natural language prompt."""
    __tablename__ = "generated_sqls"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    conversation_id: Mapped[str] = mapped_column(String(50), ForeignKey("ai_conversations.id", ondelete="CASCADE"), nullable=False, index=True)
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    user_id: Mapped[str] = mapped_column(String(50), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    natural_language_prompt: Mapped[str] = mapped_column(String(5000), nullable=False)
    generated_sql: Mapped[str] = mapped_column(String(20000), nullable=False)
    sql_dialect: Mapped[str] = mapped_column(String(50), default="postgresql", nullable=False)  # postgresql, sparksql, duckdb, mysql
    explanation: Mapped[str] = mapped_column(String(5000), default="", nullable=False)
    confidence_score: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)  # 0.0 - 1.0
    is_valid: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    validation_errors: Mapped[List[str]] = mapped_column(JSON, default=list, nullable=False)
    tables_referenced: Mapped[List[str]] = mapped_column(JSON, default=list, nullable=False)
    columns_referenced: Mapped[List[str]] = mapped_column(JSON, default=list, nullable=False)
    is_saved: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    tokens_used: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    conversation: Mapped[AIConversation] = relationship(back_populates="generated_sqls")
    organization: Mapped[Organization] = relationship()
    user: Mapped[User] = relationship()
    executions: Mapped[List["QueryExecution"]] = relationship(back_populates="generated_sql", cascade="all, delete-orphan")
    optimization_hints: Mapped[List["QueryOptimizationHint"]] = relationship(back_populates="generated_sql", cascade="all, delete-orphan")
    visualizations: Mapped[List["Visualization"]] = relationship(back_populates="generated_sql", cascade="all, delete-orphan")
    feedback: Mapped[List["SQLFeedback"]] = relationship(back_populates="generated_sql", cascade="all, delete-orphan")


class SavedQuery(Base, TimestampMixin):
    """User-bookmarked queries for reuse."""
    __tablename__ = "saved_queries"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    user_id: Mapped[str] = mapped_column(String(50), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    generated_sql_id: Mapped[Optional[str]] = mapped_column(String(50), ForeignKey("generated_sqls.id", ondelete="SET NULL"), nullable=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(String(1000), nullable=True)
    sql_text: Mapped[str] = mapped_column(String(20000), nullable=False)
    sql_dialect: Mapped[str] = mapped_column(String(50), default="postgresql", nullable=False)
    tags: Mapped[List[str]] = mapped_column(JSON, default=list, nullable=False)
    run_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    last_run_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)

    organization: Mapped[Organization] = relationship()
    user: Mapped[User] = relationship()


class QueryExecution(Base, TimestampMixin):
    """Record of a SQL query execution with performance telemetry."""
    __tablename__ = "query_executions"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    generated_sql_id: Mapped[str] = mapped_column(String(50), ForeignKey("generated_sqls.id", ondelete="CASCADE"), nullable=False, index=True)
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    user_id: Mapped[str] = mapped_column(String(50), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    status: Mapped[str] = mapped_column(String(50), default="pending", nullable=False)  # pending, running, success, failed
    rows_returned: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    execution_time_ms: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    bytes_scanned: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    error_message: Mapped[Optional[str]] = mapped_column(String(2000), nullable=True)
    execution_engine: Mapped[str] = mapped_column(String(50), default="duckdb", nullable=False)  # duckdb, spark, postgresql
    started_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)
    completed_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)

    generated_sql: Mapped[GeneratedSQL] = relationship(back_populates="executions")
    organization: Mapped[Organization] = relationship()
    result: Mapped[Optional["QueryResult"]] = relationship(back_populates="execution", uselist=False, cascade="all, delete-orphan")


class QueryResult(Base):
    """Paginated result set from a query execution."""
    __tablename__ = "query_results"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    execution_id: Mapped[str] = mapped_column(String(50), ForeignKey("query_executions.id", ondelete="CASCADE"), nullable=False, unique=True)
    columns: Mapped[List[Dict[str, Any]]] = mapped_column(JSON, nullable=False)  # [{name, type}, ...]
    rows: Mapped[List[List[Any]]] = mapped_column(JSON, nullable=False)  # [[val, ...], ...]
    total_rows: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    page: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    page_size: Mapped[int] = mapped_column(Integer, default=100, nullable=False)
    stored_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)

    execution: Mapped[QueryExecution] = relationship(back_populates="result")


class Visualization(Base, TimestampMixin):
    """Auto-recommended chart config for a generated SQL result set."""
    __tablename__ = "visualizations"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    generated_sql_id: Mapped[str] = mapped_column(String(50), ForeignKey("generated_sqls.id", ondelete="CASCADE"), nullable=False, index=True)
    chart_type: Mapped[str] = mapped_column(String(50), nullable=False)  # bar, line, area, scatter, pie, heatmap, table, kpi, treemap
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    x_axis_column: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    y_axis_columns: Mapped[List[str]] = mapped_column(JSON, default=list, nullable=False)
    group_by_column: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    color_scheme: Mapped[str] = mapped_column(String(100), default="indigo", nullable=False)
    chart_config: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)
    reasoning: Mapped[str] = mapped_column(String(1000), default="", nullable=False)

    generated_sql: Mapped[GeneratedSQL] = relationship(back_populates="visualizations")


class QueryOptimizationHint(Base, TimestampMixin):
    """AI-generated query optimization hints for a generated SQL."""
    __tablename__ = "query_optimization_hints"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    generated_sql_id: Mapped[str] = mapped_column(String(50), ForeignKey("generated_sqls.id", ondelete="CASCADE"), nullable=False, index=True)
    hint_type: Mapped[str] = mapped_column(String(100), nullable=False)  # index, partition, join_order, predicate_pushdown, cache, materialized_view, spark
    hint: Mapped[str] = mapped_column(String(2000), nullable=False)
    estimated_speedup: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)  # "2-3x faster"
    impact: Mapped[str] = mapped_column(String(50), default="medium", nullable=False)

    generated_sql: Mapped[GeneratedSQL] = relationship(back_populates="optimization_hints")


class AIRecommendation(Base, TimestampMixin):
    """Proactive AI suggestions surfaced in the Copilot dashboard."""
    __tablename__ = "ai_recommendations"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    user_id: Mapped[str] = mapped_column(String(50), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    recommendation_type: Mapped[str] = mapped_column(String(100), nullable=False)  # query_pattern, missing_index, stale_dataset, anomaly
    title: Mapped[str] = mapped_column(String(500), nullable=False)
    body: Mapped[str] = mapped_column(String(5000), nullable=False)
    related_dataset_id: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    action_sql: Mapped[Optional[str]] = mapped_column(String(5000), nullable=True)
    dismissed: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    organization: Mapped[Organization] = relationship()
    user: Mapped[User] = relationship()


class SQLFeedback(Base, TimestampMixin):
    """User feedback on generated SQL quality — used for RLHF-style improvements."""
    __tablename__ = "sql_feedback"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    generated_sql_id: Mapped[str] = mapped_column(String(50), ForeignKey("generated_sqls.id", ondelete="CASCADE"), nullable=False, index=True)
    user_id: Mapped[str] = mapped_column(String(50), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    rating: Mapped[int] = mapped_column(Integer, nullable=False)  # 1-5
    feedback_text: Mapped[Optional[str]] = mapped_column(String(2000), nullable=True)
    correct_sql: Mapped[Optional[str]] = mapped_column(String(20000), nullable=True)  # user-corrected version

    generated_sql: Mapped[GeneratedSQL] = relationship(back_populates="feedback")
    user: Mapped[User] = relationship()


class SQLValidationResult(Base):
    """SQL validation result with syntax and semantic checks."""
    __tablename__ = "sql_validation_results"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    sql_text: Mapped[str] = mapped_column(String(20000), nullable=False)
    is_valid: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    syntax_errors: Mapped[List[str]] = mapped_column(JSON, default=list, nullable=False)
    semantic_warnings: Mapped[List[str]] = mapped_column(JSON, default=list, nullable=False)
    detected_dialect: Mapped[str] = mapped_column(String(50), default="postgresql", nullable=False)
    estimated_cost: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    validated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)


class ConversationPin(Base, TimestampMixin):
    """Pinned conversations for quick access in the user's sidebar."""
    __tablename__ = "conversation_pins"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    conversation_id: Mapped[str] = mapped_column(String(50), ForeignKey("ai_conversations.id", ondelete="CASCADE"), nullable=False)
    user_id: Mapped[str] = mapped_column(String(50), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    pinned_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)

    __table_args__ = (
        UniqueConstraint("conversation_id", "user_id", name="uq_pin_conversation_user"),
    )


# ==========================================
# ================= PHASE 10 ================
# ==========================================

class DataContract(Base, TimestampMixin):
    """Versioned data quality contract governing a dataset's schema and constraints."""
    __tablename__ = "data_contracts"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    dataset_id: Mapped[Optional[str]] = mapped_column(String(50), ForeignKey("datasets.id", ondelete="SET NULL"), nullable=True, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(String(2000), nullable=True)
    owner_id: Mapped[str] = mapped_column(String(50), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    status: Mapped[str] = mapped_column(String(50), default="draft", nullable=False)  # draft, active, deprecated
    current_version: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    sla_freshness_hours: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)  # max allowed data staleness
    health_score: Mapped[float] = mapped_column(Float, default=100.0, nullable=False)  # 0.0-100.0

    organization: Mapped[Organization] = relationship()
    owner: Mapped[User] = relationship()
    versions: Mapped[List["ContractVersion"]] = relationship(back_populates="contract", cascade="all, delete-orphan")
    quality_profiles: Mapped[List["QualityProfile"]] = relationship(back_populates="contract", cascade="all, delete-orphan")

    __table_args__ = (
        UniqueConstraint("organization_id", "name", name="uq_data_contract_name_org"),
    )


class ContractVersion(Base, TimestampMixin):
    """Immutable snapshot of a data contract at a specific version."""
    __tablename__ = "contract_versions"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    contract_id: Mapped[str] = mapped_column(String(50), ForeignKey("data_contracts.id", ondelete="CASCADE"), nullable=False, index=True)
    version: Mapped[int] = mapped_column(Integer, nullable=False)
    schema_definition: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)
    column_constraints: Mapped[List[Dict[str, Any]]] = mapped_column(JSON, default=list, nullable=False)
    primary_keys: Mapped[List[str]] = mapped_column(JSON, default=list, nullable=False)
    foreign_keys: Mapped[List[Dict[str, Any]]] = mapped_column(JSON, default=list, nullable=False)
    unique_constraints: Mapped[List[str]] = mapped_column(JSON, default=list, nullable=False)
    null_constraints: Mapped[List[str]] = mapped_column(JSON, default=list, nullable=False)
    accepted_values: Mapped[Dict[str, List[Any]]] = mapped_column(JSON, default=dict, nullable=False)
    regex_patterns: Mapped[Dict[str, str]] = mapped_column(JSON, default=dict, nullable=False)
    range_constraints: Mapped[Dict[str, Dict[str, Any]]] = mapped_column(JSON, default=dict, nullable=False)
    change_log: Mapped[str] = mapped_column(String(2000), default="", nullable=False)
    approved_by_id: Mapped[Optional[str]] = mapped_column(String(50), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    approved_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)

    contract: Mapped[DataContract] = relationship(back_populates="versions")

    __table_args__ = (
        UniqueConstraint("contract_id", "version", name="uq_contract_version"),
    )


class RuleTemplate(Base, TimestampMixin):
    """Reusable quality rule template definitions."""
    __tablename__ = "rule_templates"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    rule_type: Mapped[str] = mapped_column(String(100), nullable=False)  # completeness, uniqueness, validity, consistency, accuracy, freshness, referential_integrity
    dimension: Mapped[str] = mapped_column(String(100), nullable=False)  # DATA_QUALITY_DIMENSION
    sql_expression_template: Mapped[Optional[str]] = mapped_column(String(5000), nullable=True)
    parameters_schema: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)
    description: Mapped[str] = mapped_column(String(1000), default="", nullable=False)
    is_builtin: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    organization: Mapped[Organization] = relationship()
    rules: Mapped[List["QualityRule"]] = relationship(back_populates="template")


class QualityRule(Base, TimestampMixin):
    """Concrete quality rule applied to a specific dataset or column."""
    __tablename__ = "quality_rules"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    contract_id: Mapped[Optional[str]] = mapped_column(String(50), ForeignKey("data_contracts.id", ondelete="SET NULL"), nullable=True, index=True)
    template_id: Mapped[Optional[str]] = mapped_column(String(50), ForeignKey("rule_templates.id", ondelete="SET NULL"), nullable=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    dimension: Mapped[str] = mapped_column(String(100), nullable=False)  # completeness, uniqueness, validity, consistency, accuracy, freshness
    rule_type: Mapped[str] = mapped_column(String(100), nullable=False)
    target_dataset: Mapped[str] = mapped_column(String(500), nullable=False)
    target_column: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    sql_expression: Mapped[Optional[str]] = mapped_column(String(5000), nullable=True)
    parameters: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)
    threshold_warning: Mapped[float] = mapped_column(Float, default=95.0, nullable=False)  # 0-100 score
    threshold_critical: Mapped[float] = mapped_column(Float, default=80.0, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    severity: Mapped[str] = mapped_column(String(50), default="warning", nullable=False)  # info, warning, critical

    organization: Mapped[Organization] = relationship()
    template: Mapped[Optional[RuleTemplate]] = relationship(back_populates="rules")
    results: Mapped[List["QualityResult"]] = relationship(back_populates="rule", cascade="all, delete-orphan")


class QualityProfile(Base, TimestampMixin):
    """Named validation profile grouping rules for a dataset or pipeline."""
    __tablename__ = "quality_profiles"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    contract_id: Mapped[Optional[str]] = mapped_column(String(50), ForeignKey("data_contracts.id", ondelete="SET NULL"), nullable=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(String(1000), nullable=True)
    schedule_cron: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)  # "0 */6 * * *"
    is_pipeline_gate: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)  # block pipeline on failure
    rule_ids: Mapped[List[str]] = mapped_column(JSON, default=list, nullable=False)
    last_executed_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    last_health_score: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)

    organization: Mapped[Organization] = relationship()
    contract: Mapped[Optional[DataContract]] = relationship(back_populates="quality_profiles")
    executions: Mapped[List["QualityExecution"]] = relationship(back_populates="profile", cascade="all, delete-orphan")


class QualityExecution(Base, TimestampMixin):
    """A single validation run of a quality profile."""
    __tablename__ = "quality_executions"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    profile_id: Mapped[str] = mapped_column(String(50), ForeignKey("quality_profiles.id", ondelete="CASCADE"), nullable=False, index=True)
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    triggered_by: Mapped[str] = mapped_column(String(50), nullable=False)  # user_id or "scheduler" or "pipeline"
    status: Mapped[str] = mapped_column(String(50), default="running", nullable=False)  # running, passed, failed, warning
    rules_total: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    rules_passed: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    rules_failed: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    rules_warning: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    health_score: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    duration_ms: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    started_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)
    completed_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)

    profile: Mapped[QualityProfile] = relationship(back_populates="executions")
    organization: Mapped[Organization] = relationship()
    results: Mapped[List["QualityResult"]] = relationship(back_populates="execution", cascade="all, delete-orphan")


class QualityResult(Base):
    """Result of a single quality rule evaluated during an execution."""
    __tablename__ = "quality_results"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    execution_id: Mapped[str] = mapped_column(String(50), ForeignKey("quality_executions.id", ondelete="CASCADE"), nullable=False, index=True)
    rule_id: Mapped[str] = mapped_column(String(50), ForeignKey("quality_rules.id", ondelete="CASCADE"), nullable=False, index=True)
    status: Mapped[str] = mapped_column(String(50), nullable=False)  # passed, failed, warning, skipped
    observed_value: Mapped[Optional[float]] = mapped_column(Float, nullable=True)  # e.g. 98.4 (completeness %)
    expected_value: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    row_count_total: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    row_count_failed: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    error_sample: Mapped[List[Dict[str, Any]]] = mapped_column(JSON, default=list, nullable=False)
    message: Mapped[str] = mapped_column(String(2000), default="", nullable=False)
    evaluated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)

    execution: Mapped[QualityExecution] = relationship(back_populates="results")
    rule: Mapped[QualityRule] = relationship(back_populates="results")


class DatasetProfile(Base, TimestampMixin):
    """Automated statistical profile of a dataset."""
    __tablename__ = "dataset_profiles"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    dataset_id: Mapped[Optional[str]] = mapped_column(String(50), ForeignKey("datasets.id", ondelete="SET NULL"), nullable=True, index=True)
    dataset_name: Mapped[str] = mapped_column(String(500), nullable=False)
    profiled_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)
    row_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    column_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    size_bytes: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    duplicate_row_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    null_row_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    health_score: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    schema_hash: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)  # SHA-256 of schema

    organization: Mapped[Organization] = relationship()
    column_profiles: Mapped[List["ColumnProfile"]] = relationship(back_populates="dataset_profile", cascade="all, delete-orphan")


class ColumnProfile(Base):
    """Statistical profile for a single column within a dataset profile."""
    __tablename__ = "column_profiles"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    dataset_profile_id: Mapped[str] = mapped_column(String(50), ForeignKey("dataset_profiles.id", ondelete="CASCADE"), nullable=False, index=True)
    column_name: Mapped[str] = mapped_column(String(255), nullable=False)
    data_type: Mapped[str] = mapped_column(String(100), nullable=False)
    null_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    null_pct: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    distinct_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    cardinality: Mapped[str] = mapped_column(String(50), default="unknown", nullable=False)  # low, medium, high, unique
    min_value: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    max_value: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    avg_value: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    std_dev: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    p25: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    p50: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    p75: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    p95: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    top_values: Mapped[List[Dict[str, Any]]] = mapped_column(JSON, default=list, nullable=False)
    value_distribution: Mapped[Dict[str, int]] = mapped_column(JSON, default=dict, nullable=False)
    missing_patterns: Mapped[List[str]] = mapped_column(JSON, default=list, nullable=False)

    dataset_profile: Mapped[DatasetProfile] = relationship(back_populates="column_profiles")


class QualityAlert(Base, TimestampMixin):
    """Alert generated when a quality execution breaches thresholds."""
    __tablename__ = "quality_alerts"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    execution_id: Mapped[str] = mapped_column(String(50), ForeignKey("quality_executions.id", ondelete="CASCADE"), nullable=False)
    rule_id: Mapped[str] = mapped_column(String(50), ForeignKey("quality_rules.id", ondelete="CASCADE"), nullable=False)
    severity: Mapped[str] = mapped_column(String(50), nullable=False)  # info, warning, critical
    title: Mapped[str] = mapped_column(String(500), nullable=False)
    message: Mapped[str] = mapped_column(String(5000), nullable=False)
    dataset_name: Mapped[str] = mapped_column(String(500), nullable=False)
    column_name: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    observed_value: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    threshold_value: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    is_resolved: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    resolved_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    resolved_by_id: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)

    organization: Mapped[Organization] = relationship()


class QualityTrend(Base):
    """Historical health score snapshots for trend tracking."""
    __tablename__ = "quality_trends"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    contract_id: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    dataset_name: Mapped[str] = mapped_column(String(500), nullable=False)
    recorded_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)
    health_score: Mapped[float] = mapped_column(Float, nullable=False)
    rules_passed: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    rules_failed: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    dimension_scores: Mapped[Dict[str, float]] = mapped_column(JSON, default=dict, nullable=False)

    organization: Mapped[Organization] = relationship()


class QualityRecommendation(Base, TimestampMixin):
    """AI-generated data quality improvement recommendations."""
    __tablename__ = "quality_recommendations"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    contract_id: Mapped[Optional[str]] = mapped_column(String(50), ForeignKey("data_contracts.id", ondelete="SET NULL"), nullable=True)
    recommendation_type: Mapped[str] = mapped_column(String(100), nullable=False)  # add_rule, fix_nulls, remove_duplicates, schema_drift, freshness_sla
    title: Mapped[str] = mapped_column(String(500), nullable=False)
    body: Mapped[str] = mapped_column(String(5000), nullable=False)
    suggested_rule_config: Mapped[Optional[Dict[str, Any]]] = mapped_column(JSON, nullable=True)
    impact: Mapped[str] = mapped_column(String(50), default="medium", nullable=False)
    dismissed: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    organization: Mapped[Organization] = relationship()


class DriftDetection(Base, TimestampMixin):
    """Schema or data distribution drift detection results."""
    __tablename__ = "drift_detections"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    dataset_name: Mapped[str] = mapped_column(String(500), nullable=False)
    drift_type: Mapped[str] = mapped_column(String(100), nullable=False)  # schema_drift, distribution_drift, volume_drift
    column_name: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    baseline_profile_id: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    current_profile_id: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    drift_score: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)  # 0.0 = no drift, 1.0 = total drift
    drift_details: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)
    is_critical: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    detected_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)
    acknowledged: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    organization: Mapped[Organization] = relationship()


class DQValidationIssue(Base, TimestampMixin):
    """Individual data issue record with row-level detail."""
    __tablename__ = "dq_validation_issues"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    execution_id: Mapped[str] = mapped_column(String(50), ForeignKey("quality_executions.id", ondelete="CASCADE"), nullable=False, index=True)
    rule_id: Mapped[str] = mapped_column(String(50), ForeignKey("quality_rules.id", ondelete="CASCADE"), nullable=False)
    dataset_name: Mapped[str] = mapped_column(String(500), nullable=False)
    column_name: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    row_identifier: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    issue_type: Mapped[str] = mapped_column(String(100), nullable=False)  # null_value, duplicate, out_of_range, regex_mismatch, type_mismatch
    observed_value: Mapped[Optional[str]] = mapped_column(String(1000), nullable=True)
    expected_value: Mapped[Optional[str]] = mapped_column(String(1000), nullable=True)
    severity: Mapped[str] = mapped_column(String(50), nullable=False)

    execution: Mapped[QualityExecution] = relationship()
    rule: Mapped[QualityRule] = relationship()


# ==============================================================================
# PHASE 11: ENTERPRISE DATA GOVERNANCE PLATFORM MODELS
# ==============================================================================

class DataDomain(Base, TimestampMixin):
    """Logical classification grouping of datasets representing corporate domain boundaries."""
    __tablename__ = "data_domains"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(String(1000), nullable=True)
    health_score: Mapped[float] = mapped_column(Float, default=100.0, nullable=False)

    organization: Mapped[Organization] = relationship()


class BusinessOwner(Base):
    """Business owner linking a domain to a platform user."""
    __tablename__ = "business_owners"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    domain_id: Mapped[str] = mapped_column(String(50), ForeignKey("data_domains.id", ondelete="CASCADE"), nullable=False, index=True)
    user_id: Mapped[str] = mapped_column(String(50), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)

    domain: Mapped[DataDomain] = relationship()
    user: Mapped[User] = relationship()


class TechnicalOwner(Base):
    """Technical owner linking a domain to a platform user."""
    __tablename__ = "technical_owners"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    domain_id: Mapped[str] = mapped_column(String(50), ForeignKey("data_domains.id", ondelete="CASCADE"), nullable=False, index=True)
    user_id: Mapped[str] = mapped_column(String(50), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)

    domain: Mapped[DataDomain] = relationship()
    user: Mapped[User] = relationship()


class DataSteward(Base):
    """Data steward linking a domain to a platform user."""
    __tablename__ = "data_stewards"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    domain_id: Mapped[str] = mapped_column(String(50), ForeignKey("data_domains.id", ondelete="CASCADE"), nullable=False, index=True)
    user_id: Mapped[str] = mapped_column(String(50), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)

    domain: Mapped[DataDomain] = relationship()
    user: Mapped[User] = relationship()


class GovernancePolicy(Base, TimestampMixin):
    """Corporate policy governing datasets schema, compliance rules, access control, and quality dimensions."""
    __tablename__ = "governance_policies"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(String(1000), nullable=True)
    policy_type: Mapped[str] = mapped_column(String(100), nullable=False)  # classification, retention, quality, access
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    severity: Mapped[str] = mapped_column(String(50), default="warning", nullable=False)
    created_by_id: Mapped[str] = mapped_column(String(50), ForeignKey("users.id", ondelete="RESTRICT"), nullable=False)

    organization: Mapped[Organization] = relationship()
    created_by: Mapped[User] = relationship()
    versions: Mapped[List["PolicyVersion"]] = relationship(back_populates="policy", cascade="all, delete-orphan")


class PolicyVersion(Base):
    """Immutable version configuration snapshot of a corporate policy."""
    __tablename__ = "policy_versions"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    policy_id: Mapped[str] = mapped_column(String(50), ForeignKey("governance_policies.id", ondelete="CASCADE"), nullable=False, index=True)
    version: Mapped[int] = mapped_column(Integer, nullable=False)
    rules_definition: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)
    change_log: Mapped[Optional[str]] = mapped_column(String(1000), nullable=True)
    approved_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    approved_by_id: Mapped[Optional[str]] = mapped_column(String(50), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)

    policy: Mapped[GovernancePolicy] = relationship(back_populates="versions")
    approved_by: Mapped[Optional[User]] = relationship()


class DatasetCertification(Base):
    """Trust endorsements and certification badges applied to datasets (e.g. Gold, Silver)."""
    __tablename__ = "dataset_certifications"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    dataset_id: Mapped[str] = mapped_column(String(50), ForeignKey("datasets.id", ondelete="CASCADE"), nullable=False, index=True)
    certification_level: Mapped[str] = mapped_column(String(50), nullable=False)  # gold, silver, bronze
    certified_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)
    certified_by_id: Mapped[str] = mapped_column(String(50), ForeignKey("users.id", ondelete="RESTRICT"), nullable=False)
    expires_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)

    organization: Mapped[Organization] = relationship()
    dataset: Mapped[Dataset] = relationship()
    certified_by: Mapped[User] = relationship()


class DatasetLifecycle(Base):
    """Tracks catalog datasets retention days limits, archives, and deprecation dates."""
    __tablename__ = "dataset_lifecycles"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    dataset_id: Mapped[str] = mapped_column(String(50), ForeignKey("datasets.id", ondelete="CASCADE"), nullable=False, index=True)
    status: Mapped[str] = mapped_column(String(50), default="active", nullable=False)  # active, deprecated, archived
    deprecation_date: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    retention_days: Mapped[int] = mapped_column(Integer, default=365, nullable=False)
    archive_location: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)

    organization: Mapped[Organization] = relationship()
    dataset: Mapped[Dataset] = relationship()


class LineageVersion(Base):
    """Historical versioning capture of lineage dependencies over time."""
    __tablename__ = "lineage_versions"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    dataset_id: Mapped[str] = mapped_column(String(50), ForeignKey("datasets.id", ondelete="CASCADE"), nullable=False, index=True)
    version: Mapped[int] = mapped_column(Integer, nullable=False)
    lineage_data: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)

    organization: Mapped[Organization] = relationship()
    dataset: Mapped[Dataset] = relationship()


class LineageImpact(Base):
    """Computed aggregate metrics quantifying downstream dependency nodes affected by a dataset."""
    __tablename__ = "lineage_impacts"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    dataset_id: Mapped[str] = mapped_column(String(50), ForeignKey("datasets.id", ondelete="CASCADE"), nullable=False, index=True)
    impacted_datasets_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    impacted_pipelines_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    impacted_dashboards_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    impact_details: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)

    organization: Mapped[Organization] = relationship()
    dataset: Mapped[Dataset] = relationship()


class ClassificationResult(Base, TimestampMixin):
    """Auto-discovered or manually assigned classification metadata tags on fields (e.g. PII, financial)."""
    __tablename__ = "classification_results"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    dataset_id: Mapped[str] = mapped_column(String(50), ForeignKey("datasets.id", ondelete="CASCADE"), nullable=False, index=True)
    column_name: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    classification: Mapped[str] = mapped_column(String(100), nullable=False)  # PII, SPI, financial, health, customer
    confidence_score: Mapped[float] = mapped_column(Float, default=1.0, nullable=False)
    classified_by: Mapped[str] = mapped_column(String(100), default="system", nullable=False)
    classification_metadata: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)

    organization: Mapped[Organization] = relationship()
    dataset: Mapped[Dataset] = relationship()


class ComplianceFramework(Base):
    """Compliance specifications standards framework records (GDPR, CCPA, HIPAA, SOC2)."""
    __tablename__ = "compliance_frameworks"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(String(1000), nullable=True)
    version: Mapped[str] = mapped_column(String(50), default="1.0", nullable=False)

    organization: Mapped[Organization] = relationship()
    rules: Mapped[List["ComplianceRule"]] = relationship(back_populates="framework", cascade="all, delete-orphan")


class ComplianceRule(Base):
    """Concrete requirements defined within a compliance standard framework."""
    __tablename__ = "compliance_rules"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    framework_id: Mapped[str] = mapped_column(String(50), ForeignKey("compliance_frameworks.id", ondelete="CASCADE"), nullable=False, index=True)
    code: Mapped[str] = mapped_column(String(100), nullable=False)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(String(1000), nullable=True)
    rule_type: Mapped[str] = mapped_column(String(100), nullable=False)

    framework: Mapped[ComplianceFramework] = relationship(back_populates="rules")


class ComplianceViolation(Base):
    """Auditable log of violations mapping datasets to compliance rules standards."""
    __tablename__ = "compliance_violations"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    framework_id: Mapped[str] = mapped_column(String(50), ForeignKey("compliance_frameworks.id", ondelete="CASCADE"), nullable=False, index=True)
    rule_id: Mapped[str] = mapped_column(String(50), ForeignKey("compliance_rules.id", ondelete="CASCADE"), nullable=False, index=True)
    dataset_id: Mapped[Optional[str]] = mapped_column(String(50), ForeignKey("datasets.id", ondelete="SET NULL"), nullable=True, index=True)
    status: Mapped[str] = mapped_column(String(50), default="open", nullable=False)  # open, resolved, mitigated
    severity: Mapped[str] = mapped_column(String(50), default="high", nullable=False)
    details: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)
    detected_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)

    organization: Mapped[Organization] = relationship()
    framework: Mapped[ComplianceFramework] = relationship()
    rule: Mapped[ComplianceRule] = relationship()
    dataset: Mapped[Optional[Dataset]] = relationship()


class AccessRequest(Base, TimestampMixin):
    """Submitted requests from users seeking temporary access to dataset resources."""
    __tablename__ = "access_requests"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    dataset_id: Mapped[str] = mapped_column(String(50), ForeignKey("datasets.id", ondelete="CASCADE"), nullable=False, index=True)
    requester_id: Mapped[str] = mapped_column(String(50), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    reason: Mapped[str] = mapped_column(String(1000), nullable=False)
    requested_access_type: Mapped[str] = mapped_column(String(50), default="read", nullable=False)  # read, write, admin
    duration_hours: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    status: Mapped[str] = mapped_column(String(50), default="pending", nullable=False)  # pending, approved, rejected, expired
    approved_by_id: Mapped[Optional[str]] = mapped_column(String(50), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    approved_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    expires_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)

    organization: Mapped[Organization] = relationship()
    dataset: Mapped[Dataset] = relationship()
    requester: Mapped[User] = relationship(foreign_keys=[requester_id])
    approved_by: Mapped[Optional[User]] = relationship(foreign_keys=[approved_by_id])


class AccessReview(Base):
    """Auditing checks verifying dataset access permissions and permissions lists."""
    __tablename__ = "access_reviews"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    dataset_id: Mapped[str] = mapped_column(String(50), ForeignKey("datasets.id", ondelete="CASCADE"), nullable=False, index=True)
    reviewer_id: Mapped[str] = mapped_column(String(50), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    reviewed_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)
    status: Mapped[str] = mapped_column(String(50), default="completed", nullable=False)
    findings: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)

    organization: Mapped[Organization] = relationship()
    dataset: Mapped[Dataset] = relationship()
    reviewer: Mapped[User] = relationship()


class PolicyEvaluation(Base):
    """Results history evaluated from checking active policies against datasets."""
    __tablename__ = "policy_evaluations"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    policy_id: Mapped[str] = mapped_column(String(50), ForeignKey("governance_policies.id", ondelete="CASCADE"), nullable=False, index=True)
    dataset_id: Mapped[str] = mapped_column(String(50), ForeignKey("datasets.id", ondelete="CASCADE"), nullable=False, index=True)
    status: Mapped[str] = mapped_column(String(50), default="compliant", nullable=False)  # compliant, non_compliant
    details: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)
    evaluated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)

    organization: Mapped[Organization] = relationship()
    policy: Mapped[GovernancePolicy] = relationship()
    dataset: Mapped[Dataset] = relationship()


class RiskRegister(Base, TimestampMixin):
    """Tracks identified governance risks, inherent risk level matrices, and mitigation planning logs."""
    __tablename__ = "risk_registers"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(String(1000), nullable=True)
    category: Mapped[str] = mapped_column(String(100), nullable=False)  # compliance, security, operational
    inherent_risk_rating: Mapped[str] = mapped_column(String(50), default="medium", nullable=False)
    residual_risk_rating: Mapped[str] = mapped_column(String(50), default="low", nullable=False)
    mitigation_plan: Mapped[Optional[str]] = mapped_column(String(1000), nullable=True)
    status: Mapped[str] = mapped_column(String(50), default="identified", nullable=False)  # identified, mitigated

    organization: Mapped[Organization] = relationship()


class AuditEvidence(Base):
    """Evidence records packages compiled for auditing and compliance frameworks (GDPR, CCPA)."""
    __tablename__ = "audit_evidences"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    compliance_framework_id: Mapped[Optional[str]] = mapped_column(String(50), ForeignKey("compliance_frameworks.id", ondelete="SET NULL"), nullable=True, index=True)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(String(1000), nullable=True)
    evidence_type: Mapped[str] = mapped_column(String(100), nullable=False)
    evidence_data: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)
    collected_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)
    collected_by_id: Mapped[str] = mapped_column(String(50), ForeignKey("users.id", ondelete="RESTRICT"), nullable=False)

    organization: Mapped[Organization] = relationship()
    framework: Mapped[Optional[ComplianceFramework]] = relationship()
    collected_by: Mapped[User] = relationship()


class GovernanceRecommendation(Base, TimestampMixin):
    """Stewardship recommendations generated for data catalog compliance and classification."""
    __tablename__ = "governance_recommendations"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    domain_id: Mapped[Optional[str]] = mapped_column(String(50), ForeignKey("data_domains.id", ondelete="SET NULL"), nullable=True, index=True)
    dataset_id: Mapped[Optional[str]] = mapped_column(String(50), ForeignKey("datasets.id", ondelete="SET NULL"), nullable=True, index=True)
    recommendation_type: Mapped[str] = mapped_column(String(100), nullable=False)  # classification, compliance, policy, risk
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(String(1000), nullable=True)
    status: Mapped[str] = mapped_column(String(50), default="pending", nullable=False)  # pending, dismissed, applied
    suggested_action: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)

    organization: Mapped[Organization] = relationship()
    domain: Mapped[Optional[DataDomain]] = relationship()
    dataset: Mapped[Optional[Dataset]] = relationship()


# ==========================================
# PHASE 12: EXECUTIVE ANALYTICS & BI MODELS
# ==========================================

class Dashboard(Base, TimestampMixin):
    """Executive analytics BI dashboards representing aggregated scorecards and departments overview."""
    __tablename__ = "dashboards"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(String(1000), nullable=True)
    is_published: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    owner_id: Mapped[str] = mapped_column(String(50), ForeignKey("users.id", ondelete="RESTRICT"), nullable=False)

    organization: Mapped[Organization] = relationship()
    owner: Mapped[User] = relationship()


class DashboardVersion(Base):
    """Configuration checkpoints storing versioned drag-and-drop widget layouts of BI dashboards."""
    __tablename__ = "dashboard_versions"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    dashboard_id: Mapped[str] = mapped_column(String(50), ForeignKey("dashboards.id", ondelete="CASCADE"), nullable=False, index=True)
    version: Mapped[int] = mapped_column(Integer, nullable=False)
    layout_definition: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)
    widgets_definition: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)
    change_log: Mapped[Optional[str]] = mapped_column(String(1000), nullable=True)
    created_by_id: Mapped[str] = mapped_column(String(50), ForeignKey("users.id", ondelete="RESTRICT"), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)

    dashboard: Mapped[Dashboard] = relationship()
    created_by: Mapped[User] = relationship()


class DashboardPermission(Base):
    """Granular user permissions defining read, write, or admin authorization access on BI dashboards."""
    __tablename__ = "dashboard_permissions"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    dashboard_id: Mapped[str] = mapped_column(String(50), ForeignKey("dashboards.id", ondelete="CASCADE"), nullable=False, index=True)
    user_id: Mapped[str] = mapped_column(String(50), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    permission_type: Mapped[str] = mapped_column(String(50), default="read", nullable=False)  # read, write, admin

    dashboard: Mapped[Dashboard] = relationship()
    user: Mapped[User] = relationship()


class DashboardWidget(Base):
    """Custom dashboard widgets templates referencing specific analytical queries and rendering controls."""
    __tablename__ = "dashboard_widgets"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    widget_type: Mapped[str] = mapped_column(String(100), nullable=False)  # kpi_card, chart, table, map
    query_config: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)
    visualization_config: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)

    organization: Mapped[Organization] = relationship()


class DashboardLayout(Base):
    """Grid or absolute placement coordinate structures defined for widgets configurations."""
    __tablename__ = "dashboard_layouts"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    dashboard_id: Mapped[str] = mapped_column(String(50), ForeignKey("dashboards.id", ondelete="CASCADE"), nullable=False)
    layout_type: Mapped[str] = mapped_column(String(100), default="grid", nullable=False)
    grid_config: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)

    dashboard: Mapped[Dashboard] = relationship()


class DashboardTheme(Base):
    """Visual theme properties mapping colors, borders, and styles applicable to BI components."""
    __tablename__ = "dashboard_themes"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    theme_config: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)

    organization: Mapped[Organization] = relationship()


class DashboardSnapshot(Base):
    """Aggregated freeze-frames storing absolute state values of a dashboard at a precise execution point."""
    __tablename__ = "dashboard_snapshots"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    dashboard_id: Mapped[str] = mapped_column(String(50), ForeignKey("dashboards.id", ondelete="CASCADE"), nullable=False)
    snapshot_data: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)
    captured_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)

    dashboard: Mapped[Dashboard] = relationship()


class Report(Base, TimestampMixin):
    """Configured scheduling definitions delivering analytical document outputs automatically."""
    __tablename__ = "reports"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(String(1000), nullable=True)
    dashboard_ref_id: Mapped[Optional[str]] = mapped_column(String(50), ForeignKey("dashboards.id", ondelete="SET NULL"), nullable=True)
    schedule_cron: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    owner_id: Mapped[str] = mapped_column(String(50), ForeignKey("users.id", ondelete="RESTRICT"), nullable=False)

    organization: Mapped[Organization] = relationship()
    dashboard: Mapped[Optional[Dashboard]] = relationship()
    owner: Mapped[User] = relationship()


class ReportVersion(Base):
    """Snapshot configuration drafts for scheduled executive reports layouts."""
    __tablename__ = "report_versions"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    report_id: Mapped[str] = mapped_column(String(50), ForeignKey("reports.id", ondelete="CASCADE"), nullable=False)
    version: Mapped[int] = mapped_column(Integer, nullable=False)
    configuration: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)
    change_log: Mapped[Optional[str]] = mapped_column(String(1000), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)

    report: Mapped[Report] = relationship()


class ReportExecution(Base):
    """Traces individual scheduler run outputs, execution duration, output URI, and failures."""
    __tablename__ = "report_executions"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    report_id: Mapped[str] = mapped_column(String(50), ForeignKey("reports.id", ondelete="CASCADE"), nullable=False)
    status: Mapped[str] = mapped_column(String(50), nullable=False)  # pending, running, completed, failed
    format: Mapped[str] = mapped_column(String(50), nullable=False)  # pdf, excel, csv, pptx
    output_uri: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    error_message: Mapped[Optional[str]] = mapped_column(String(2000), nullable=True)
    executed_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)

    report: Mapped[Report] = relationship()


class WidgetTemplate(Base):
    """Reusable marketplace widgets containing base configurations templates."""
    __tablename__ = "widget_templates"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    widget_type: Mapped[str] = mapped_column(String(100), nullable=False)
    default_config: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)

    organization: Mapped[Organization] = relationship()


class WidgetInstance(Base):
    """Specific instantiated dashboard widget positioning coordinates mapping to layout structures."""
    __tablename__ = "widget_instances"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    dashboard_id: Mapped[str] = mapped_column(String(50), ForeignKey("dashboards.id", ondelete="CASCADE"), nullable=False)
    widget_template_id: Mapped[str] = mapped_column(String(50), ForeignKey("widget_templates.id", ondelete="CASCADE"), nullable=False)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    position_x: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    position_y: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    width: Mapped[int] = mapped_column(Integer, default=4, nullable=False)
    height: Mapped[int] = mapped_column(Integer, default=3, nullable=False)
    instance_config: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)

    dashboard: Mapped[Dashboard] = relationship()
    widget_template: Mapped[WidgetTemplate] = relationship()


class ExecutiveKPI(Base):
    """Enterprise performance indicator targets versus actual current values tracking status."""
    __tablename__ = "executive_kpis"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    target_value: Mapped[float] = mapped_column(Float, nullable=False)
    current_value: Mapped[float] = mapped_column(Float, nullable=False)
    status: Mapped[str] = mapped_column(String(50), default="on_track", nullable=False)  # on_track, warning, off_track
    timeframe: Mapped[str] = mapped_column(String(100), nullable=False)  # Q3, FY26, Monthly

    organization: Mapped[Organization] = relationship()


class BusinessMetric(Base):
    """Historical timeseries records capturing specific corporate outputs parameters (revenue, costs)."""
    __tablename__ = "business_metrics"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    metric_type: Mapped[str] = mapped_column(String(100), nullable=False)  # revenue, cost, customer_conversion
    value: Mapped[float] = mapped_column(Float, nullable=False)
    recorded_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)

    organization: Mapped[Organization] = relationship()


class BusinessGoal(Base):
    """Strategic objectives target deadliness mapping."""
    __tablename__ = "business_goals"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    target_value: Mapped[float] = mapped_column(Float, nullable=False)
    current_value: Mapped[float] = mapped_column(Float, nullable=False)
    deadline: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)

    organization: Mapped[Organization] = relationship()


class OKR(Base):
    """Enterprise Objectives and Key Results quarterly progress milestones mapping."""
    __tablename__ = "okrs"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    objective: Mapped[str] = mapped_column(String(500), nullable=False)
    key_results: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)
    progress: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    quarter: Mapped[str] = mapped_column(String(10), nullable=False)

    organization: Mapped[Organization] = relationship()


class Insight(Base):
    """Anomalies or trends discovered across key indicators databases datasets."""
    __tablename__ = "insights"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    kpi_id: Mapped[Optional[str]] = mapped_column(String(50), ForeignKey("executive_kpis.id", ondelete="SET NULL"), nullable=True)
    insight_type: Mapped[str] = mapped_column(String(100), nullable=False)  # anomaly, trend, correlation
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str] = mapped_column(String(2000), nullable=False)
    detected_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)

    organization: Mapped[Organization] = relationship()
    kpi: Mapped[Optional[ExecutiveKPI]] = relationship()


class Recommendation(Base):
    """Remedial actions or optimization opportunities suggesting fixes to business owners."""
    __tablename__ = "recommendations"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    insight_id: Mapped[Optional[str]] = mapped_column(String(50), ForeignKey("insights.id", ondelete="SET NULL"), nullable=True)
    action_type: Mapped[str] = mapped_column(String(100), nullable=False)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str] = mapped_column(String(2000), nullable=False)
    status: Mapped[str] = mapped_column(String(50), default="pending", nullable=False)  # pending, applied, dismissed

    organization: Mapped[Organization] = relationship()
    insight: Mapped[Optional[Insight]] = relationship()


class AlertSubscription(Base):
    """Triggers configuration alert routing rules to target team members."""
    __tablename__ = "alert_subscriptions"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    kpi_id: Mapped[str] = mapped_column(String(50), ForeignKey("executive_kpis.id", ondelete="CASCADE"), nullable=False)
    user_id: Mapped[str] = mapped_column(String(50), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    alert_condition: Mapped[str] = mapped_column(String(100), nullable=False)  # breaches_target, falls_below_warning
    channel: Mapped[str] = mapped_column(String(50), nullable=False)  # email, slack

    organization: Mapped[Organization] = relationship()
    kpi: Mapped[ExecutiveKPI] = relationship()
    user: Mapped[User] = relationship()


# ==========================================
# PHASE 13: AI DECISION INTELLIGENCE MODELS
# ==========================================

class MLExperiment(Base):
    """AutoML training experiments tracking parameter registries and metrics checkpoints."""
    __tablename__ = "ml_experiments"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(String(1000), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)

    organization: Mapped[Organization] = relationship()


class MLModel(Base):
    """Enterprise AI predictive model schemas (Forecasting, Classification, Regression)."""
    __tablename__ = "ml_models"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    model_type: Mapped[str] = mapped_column(String(100), nullable=False)  # classification, regression, forecasting
    status: Mapped[str] = mapped_column(String(50), default="registered", nullable=False)  # registered, active, retired
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)

    organization: Mapped[Organization] = relationship()


class MLModelVersion(Base):
    """Individual checkpoint version storing hyperparameters weights and accuracy scores (RMSE/MAE)."""
    __tablename__ = "ml_model_versions"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    model_id: Mapped[str] = mapped_column(String(50), ForeignKey("ml_models.id", ondelete="CASCADE"), nullable=False)
    version: Mapped[int] = mapped_column(Integer, nullable=False)
    hyperparameters: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)
    metrics: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)
    is_champion: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)

    model: Mapped[MLModel] = relationship()


class MLTrainingRun(Base):
    """Execution traces logging starting times, folds splits evaluation and exit status of AutoML iterations."""
    __tablename__ = "ml_training_runs"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    experiment_id: Mapped[str] = mapped_column(String(50), ForeignKey("ml_experiments.id", ondelete="CASCADE"), nullable=False)
    status: Mapped[str] = mapped_column(String(50), nullable=False)  # running, completed, failed
    parameters: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)
    metrics: Mapped[Optional[Dict[str, Any]]] = mapped_column(JSON, nullable=True)
    started_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)
    completed_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)

    experiment: Mapped[MLExperiment] = relationship()


class FeatureStore(Base):
    """Enterprise Feature Store mapping logical entities to aggregated features databases."""
    __tablename__ = "feature_stores"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    entity_name: Mapped[str] = mapped_column(String(255), nullable=False)

    organization: Mapped[Organization] = relationship()


class FeatureDefinition(Base):
    """Logical feature configurations (data types, aggregations boundaries)."""
    __tablename__ = "feature_definitions"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    feature_store_id: Mapped[str] = mapped_column(String(50), ForeignKey("feature_stores.id", ondelete="CASCADE"), nullable=False)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    data_type: Mapped[str] = mapped_column(String(100), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(String(1000), nullable=True)

    feature_store: Mapped[FeatureStore] = relationship()


class PredictionJob(Base):
    """Batch inference executions schedules mapping inputs catalogs datasets to models versions."""
    __tablename__ = "prediction_jobs"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    model_version_id: Mapped[str] = mapped_column(String(50), ForeignKey("ml_model_versions.id", ondelete="CASCADE"), nullable=False)
    status: Mapped[str] = mapped_column(String(50), nullable=False)  # pending, running, completed, failed
    input_dataset_ref: Mapped[str] = mapped_column(String(255), nullable=False)
    executed_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)

    organization: Mapped[Organization] = relationship()
    model_version: Mapped[MLModelVersion] = relationship()


class PredictionResult(Base):
    """Individual entity inference outputs containing confidence score matrices."""
    __tablename__ = "prediction_results"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    prediction_job_id: Mapped[str] = mapped_column(String(50), ForeignKey("prediction_jobs.id", ondelete="CASCADE"), nullable=False)
    entity_id: Mapped[str] = mapped_column(String(255), nullable=False)
    predicted_value: Mapped[str] = mapped_column(String(255), nullable=False)
    confidence_score: Mapped[float] = mapped_column(Float, nullable=False)

    prediction_job: Mapped[PredictionJob] = relationship()


class Forecast(Base):
    """Time-series forecasts tracking capacity limits and demands projections."""
    __tablename__ = "forecasts"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    historical_metric_ref: Mapped[str] = mapped_column(String(255), nullable=False)
    time_horizon: Mapped[str] = mapped_column(String(100), nullable=False)

    organization: Mapped[Organization] = relationship()


class ForecastScenario(Base):
    """Alternative timeseries forecast configurations applying scale factors to projections."""
    __tablename__ = "forecast_scenarios"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    forecast_id: Mapped[str] = mapped_column(String(50), ForeignKey("forecasts.id", ondelete="CASCADE"), nullable=False)
    scenario_name: Mapped[str] = mapped_column(String(255), nullable=False)
    scalar_factor: Mapped[float] = mapped_column(Float, nullable=False)
    forecast_data: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)

    forecast: Mapped[Forecast] = relationship()


class DecisionScenario(Base):
    """What-if business simulations logs comparing variables and sensitivity analysis outcomes."""
    __tablename__ = "decision_scenarios"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    variables_config: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)
    sensitivity_results: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)

    organization: Mapped[Organization] = relationship()


class DecisionRecommendation(Base):
    """Recommended actions associated with decision scenario parameters."""
    __tablename__ = "decision_recommendations"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    scenario_id: Mapped[Optional[str]] = mapped_column(String(50), ForeignKey("decision_scenarios.id", ondelete="SET NULL"), nullable=True)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    recommendation_details: Mapped[str] = mapped_column(String(2000), nullable=False)
    estimated_roi: Mapped[Optional[float]] = mapped_column(Float, nullable=True)

    organization: Mapped[Organization] = relationship()
    scenario: Mapped[Optional[DecisionScenario]] = relationship()


class BusinessSimulation(Base):
    """Monte Carlo ROI simulations mapping parameters inputs to risk margins."""
    __tablename__ = "business_simulations"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    risk_score: Mapped[float] = mapped_column(Float, nullable=False)
    expected_roi: Mapped[float] = mapped_column(Float, nullable=False)
    simulation_parameters: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)

    organization: Mapped[Organization] = relationship()


class ModelMetric(Base):
    """Standalone accuracy and loss logs tracks."""
    __tablename__ = "model_metrics"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    model_version_id: Mapped[str] = mapped_column(String(50), ForeignKey("ml_model_versions.id", ondelete="CASCADE"), nullable=False)
    metric_name: Mapped[str] = mapped_column(String(100), nullable=False)
    metric_value: Mapped[float] = mapped_column(Float, nullable=False)

    model_version: Mapped[MLModelVersion] = relationship()


class ModelRegistry(Base):
    """Logical model registry configuration boundaries."""
    __tablename__ = "model_registries"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    name: Mapped[str] = mapped_column(String(255), nullable=False)

    organization: Mapped[Organization] = relationship()


class ModelDeployment(Base):
    """Model staging or production environment promotion controls."""
    __tablename__ = "model_deployments"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    model_version_id: Mapped[str] = mapped_column(String(50), ForeignKey("ml_model_versions.id", ondelete="CASCADE"), nullable=False)
    deployment_target: Mapped[str] = mapped_column(String(100), nullable=False)  # production, staging
    status: Mapped[str] = mapped_column(String(50), nullable=False)  # active, retired
    deployed_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)

    organization: Mapped[Organization] = relationship()
    model_version: Mapped[MLModelVersion] = relationship()


class PredictionExplanation(Base):
    """SHAP values or narrative prediction explanations (features importances)."""
    __tablename__ = "prediction_explanations"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    prediction_result_id: Mapped[str] = mapped_column(String(50), ForeignKey("prediction_results.id", ondelete="CASCADE"), nullable=False)
    shap_values: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)
    lime_summary: Mapped[Optional[str]] = mapped_column(String(1000), nullable=True)

    prediction_result: Mapped[PredictionResult] = relationship()


class AnomalyPrediction(Base):
    """Predicted outliers flagged cross-pipeline telemetry datasets."""
    __tablename__ = "anomaly_predictions"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    entity_id: Mapped[str] = mapped_column(String(255), nullable=False)
    anomaly_score: Mapped[float] = mapped_column(Float, nullable=False)
    detected_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)

    organization: Mapped[Organization] = relationship()


class ExecutiveForecast(Base):
    """Aggregated capacity forecast views displayed in strategic dashboard tabs."""
    __tablename__ = "executive_forecasts"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    kpi_name: Mapped[str] = mapped_column(String(255), nullable=False)
    forecast_value: Mapped[float] = mapped_column(Float, nullable=False)
    confidence_lower: Mapped[float] = mapped_column(Float, nullable=False)
    confidence_upper: Mapped[float] = mapped_column(Float, nullable=False)
    timeframe: Mapped[str] = mapped_column(String(100), nullable=False)

    organization: Mapped[Organization] = relationship()


class ExecutiveRecommendation(Base):
    """Executive recommended strategy alignments based on forecasting inputs."""
    __tablename__ = "executive_recommendations"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    recommendation_text: Mapped[str] = mapped_column(String(2000), nullable=False)
    strategic_priority: Mapped[str] = mapped_column(String(100), nullable=False)  # high, medium, low

    organization: Mapped[Organization] = relationship()


# ==========================================
# PHASE 14: ENTERPRISE SAAS PLATFORM MODELS
# ==========================================

class OrganizationPlan(Base):
    """SaaS subscription plans catalog defining pricing and resource parameters limits."""
    __tablename__ = "organization_plans"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    name: Mapped[str] = mapped_column(String(255), nullable=False)  # free, professional, enterprise
    base_price: Mapped[float] = mapped_column(Float, nullable=False)
    limits_config: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)


class Subscription(Base):
    """Active organization subscriptions maps."""
    __tablename__ = "subscriptions"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    plan_id: Mapped[str] = mapped_column(String(50), ForeignKey("organization_plans.id", ondelete="RESTRICT"), nullable=False)
    status: Mapped[str] = mapped_column(String(50), default="active", nullable=False)  # active, past_due, canceled
    billing_cycle: Mapped[str] = mapped_column(String(50), default="monthly", nullable=False)  # monthly, annual
    started_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)
    expires_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)

    organization: Mapped[Organization] = relationship()
    plan: Mapped[OrganizationPlan] = relationship()


class Invoice(Base):
    """Invoice history log registering payments transactions receipts."""
    __tablename__ = "invoices"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    subscription_id: Mapped[str] = mapped_column(String(50), ForeignKey("subscriptions.id", ondelete="RESTRICT"), nullable=False)
    amount: Mapped[float] = mapped_column(Float, nullable=False)
    status: Mapped[str] = mapped_column(String(50), nullable=False)  # paid, pending, failed
    billing_period_start: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    billing_period_end: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    issued_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)

    organization: Mapped[Organization] = relationship()
    subscription: Mapped[Subscription] = relationship()


class UsageRecord(Base):
    """Dynamic resource allocations tracking (storage, compute, API metrics)."""
    __tablename__ = "usage_records"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    resource_type: Mapped[str] = mapped_column(String(100), nullable=False)  # compute_hours, api_calls, storage_bytes
    quantity: Mapped[float] = mapped_column(Float, nullable=False)
    recorded_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)

    organization: Mapped[Organization] = relationship()


class Quota(Base):
    """Organization limits configuration allocations."""
    __tablename__ = "quotas"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    resource_type: Mapped[str] = mapped_column(String(100), nullable=False)
    max_limit: Mapped[float] = mapped_column(Float, nullable=False)
    current_usage: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)

    organization: Mapped[Organization] = relationship()


class APIKey(Base):
    """Developer API Key access tokens stored as hashed keys."""
    __tablename__ = "saas_api_keys"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    user_id: Mapped[str] = mapped_column(String(50), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    hashed_key: Mapped[str] = mapped_column(String(255), unique=True, nullable=False, index=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    expires_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)

    organization: Mapped[Organization] = relationship()
    user: Mapped[User] = relationship()


class OAuthApplication(Base):
    """OAuth configuration models for client credential authentications."""
    __tablename__ = "oauth_applications"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    client_id: Mapped[str] = mapped_column(String(100), unique=True, nullable=False, index=True)
    client_secret_hashed: Mapped[str] = mapped_column(String(255), nullable=False)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    redirect_uri: Mapped[str] = mapped_column(String(500), nullable=False)

    organization: Mapped[Organization] = relationship()


class Webhook(Base):
    """Webhook endpoints registered by developers to ingest outgoing system event triggers."""
    __tablename__ = "webhooks"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    url: Mapped[str] = mapped_column(String(500), nullable=False)
    secret_token: Mapped[str] = mapped_column(String(255), nullable=False)
    events: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    organization: Mapped[Organization] = relationship()


class WebhookDelivery(Base):
    """Webhook deliveries receipts logging payloads and status codes returns."""
    __tablename__ = "webhook_deliveries"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    webhook_id: Mapped[str] = mapped_column(String(50), ForeignKey("webhooks.id", ondelete="CASCADE"), nullable=False)
    event_type: Mapped[str] = mapped_column(String(100), nullable=False)
    payload: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)
    response_status: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    response_body: Mapped[Optional[str]] = mapped_column(String(2000), nullable=True)
    delivered_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)

    webhook: Mapped[Webhook] = relationship()


class MarketplaceItem(Base):
    """Catalog of dashboard layouts, ETL templates or rules packages publishers submit."""
    __tablename__ = "marketplace_items"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    category: Mapped[str] = mapped_column(String(100), nullable=False)  # connector, dashboard_template, pipeline_template
    description: Mapped[Optional[str]] = mapped_column(String(1000), nullable=True)
    publisher: Mapped[str] = mapped_column(String(255), nullable=False)
    rating: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    configuration_template: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)


class MarketplaceInstallation(Base):
    """Mappings registering custom marketplace assets installed on organizations workspaces."""
    __tablename__ = "marketplace_installations"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    item_id: Mapped[str] = mapped_column(String(50), ForeignKey("marketplace_items.id", ondelete="CASCADE"), nullable=False)
    installed_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)

    organization: Mapped[Organization] = relationship()
    item: Mapped[MarketplaceItem] = relationship()


class Plugin(Base):
    """Custom code plugins extending pipeline ingestion layers capabilities."""
    __tablename__ = "plugins"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(String(1000), nullable=True)
    is_enabled: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    organization: Mapped[Organization] = relationship()


class PluginVersion(Base):
    """Deployable plugin release version configurations."""
    __tablename__ = "plugin_versions"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    plugin_id: Mapped[str] = mapped_column(String(50), ForeignKey("plugins.id", ondelete="CASCADE"), nullable=False)
    version: Mapped[str] = mapped_column(String(50), nullable=False)
    code_uri: Mapped[str] = mapped_column(String(500), nullable=False)
    manifest_config: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)

    plugin: Mapped[Plugin] = relationship()


class FeatureFlag(Base):
    """Feature toggle constraints targeting active organizations subscriptions namespaces."""
    __tablename__ = "feature_flags"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    flag_key: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    is_enabled: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    organization: Mapped[Organization] = relationship()


class SupportTicket(Base):
    """Customer support center ticket tracking logs."""
    __tablename__ = "support_tickets"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    user_id: Mapped[str] = mapped_column(String(50), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    subject: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str] = mapped_column(String(2000), nullable=False)
    status: Mapped[str] = mapped_column(String(50), default="open", nullable=False)  # open, resolved, closed

    organization: Mapped[Organization] = relationship()
    user: Mapped[User] = relationship()


class AuditEvent(Base):
    """Global organization audit log trails recording platform actions."""
    __tablename__ = "saas_audit_events"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    user_id: Mapped[str] = mapped_column(String(50), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    action: Mapped[str] = mapped_column(String(255), nullable=False)
    entity_ref: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    ip_address: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    timestamp: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)

    organization: Mapped[Organization] = relationship()
    user: Mapped[User] = relationship()


class OrganizationSetting(Base):
    """Domain settings and branding details customization tables."""
    __tablename__ = "organization_settings"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    custom_domain: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    branding_color: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    logo_uri: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)

    organization: Mapped[Organization] = relationship()


class OrganizationUsage(Base):
    """Consolidated usage metrics aggregates per billing month cycles."""
    __tablename__ = "organization_usages"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    compute_hours_used: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    api_calls_used: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    storage_bytes_used: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)

    organization: Mapped[Organization] = relationship()


class BillingAlert(Base):
    """Budget alert threshold trigger rules configurations."""
    __tablename__ = "billing_alerts"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    budget_limit: Mapped[float] = mapped_column(Float, nullable=False)
    threshold_percentage: Mapped[float] = mapped_column(Float, nullable=False)
    is_triggered: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    organization: Mapped[Organization] = relationship()


class DeveloperApplication(Base):
    """Developer portal registered API client applications configurations."""
    __tablename__ = "developer_applications"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(String(1000), nullable=True)
    app_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)

    organization: Mapped[Organization] = relationship()


# ==========================================
# PHASE 15: Platform Hardening MODELS
# ==========================================

class BackupJob(Base):
    """Disaster recovery backup jobs configuring cron schedules."""
    __tablename__ = "backup_jobs"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    cron_schedule: Mapped[str] = mapped_column(String(100), nullable=False)
    retention_days: Mapped[int] = mapped_column(Integer, nullable=False)
    status: Mapped[str] = mapped_column(String(50), default="active", nullable=False)  # active, paused

    organization: Mapped[Organization] = relationship()


class BackupSnapshot(Base):
    """Database point-in-time recovery backup snapshots."""
    __tablename__ = "backup_snapshots"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    backup_job_id: Mapped[str] = mapped_column(String(50), ForeignKey("backup_jobs.id", ondelete="CASCADE"), nullable=False)
    snapshot_uri: Mapped[str] = mapped_column(String(500), nullable=False)
    size_bytes: Mapped[int] = mapped_column(BigInteger, nullable=False)
    status: Mapped[str] = mapped_column(String(50), nullable=False)  # completed, failed
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)

    backup_job: Mapped[BackupJob] = relationship()


class RecoveryOperation(Base):
    """Disaster recovery restore task tracking audits."""
    __tablename__ = "recovery_operations"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    snapshot_id: Mapped[str] = mapped_column(String(50), ForeignKey("backup_snapshots.id", ondelete="RESTRICT"), nullable=False)
    status: Mapped[str] = mapped_column(String(50), nullable=False)  # in_progress, completed, failed
    started_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)
    completed_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)

    organization: Mapped[Organization] = relationship()
    snapshot: Mapped[BackupSnapshot] = relationship()


class SecurityEvent(Base):
    """Security events trail registering login audits or anomalous data access patterns."""
    __tablename__ = "security_events"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    event_type: Mapped[str] = mapped_column(String(100), nullable=False)  # login_failure, anomalous_access
    severity: Mapped[str] = mapped_column(String(50), nullable=False)  # low, medium, high, critical
    details: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)
    detected_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)

    organization: Mapped[Organization] = relationship()


class SecurityPolicy(Base):
    """Enterprise security policies controls (e.g. password limits, IP rules)."""
    __tablename__ = "security_policies"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    policy_config: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)

    organization: Mapped[Organization] = relationship()


class SecurityAlert(Base):
    """Active security alerts flagged in the dashboard console."""
    __tablename__ = "security_alerts"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    status: Mapped[str] = mapped_column(String(50), default="unresolved", nullable=False)  # unresolved, resolved
    severity: Mapped[str] = mapped_column(String(50), nullable=False)

    organization: Mapped[Organization] = relationship()


class Vulnerability(Base):
    """Vulnerability registry logs auditing system dependencies CVE checks."""
    __tablename__ = "vulnerabilities"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    component_name: Mapped[str] = mapped_column(String(255), nullable=False)
    cve_id: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    severity: Mapped[str] = mapped_column(String(50), nullable=False)
    status: Mapped[str] = mapped_column(String(50), nullable=False)  # open, mitigated

    organization: Mapped[Organization] = relationship()


class CostReport(Base):
    """FinOps billing allocations reports attribute compute, storage and token parameters cost."""
    __tablename__ = "cost_reports"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    compute_cost: Mapped[float] = mapped_column(Float, nullable=False)
    storage_cost: Mapped[float] = mapped_column(Float, nullable=False)
    ai_token_cost: Mapped[float] = mapped_column(Float, nullable=False)
    billing_month: Mapped[str] = mapped_column(String(50), nullable=False)  # YYYY-MM

    organization: Mapped[Organization] = relationship()


class CostRecommendation(Base):
    """FinOps optimization recommendations flagging idle clusters resources."""
    __tablename__ = "cost_recommendations"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    recommendation_text: Mapped[str] = mapped_column(String(1000), nullable=False)
    estimated_monthly_savings: Mapped[float] = mapped_column(Float, nullable=False)

    organization: Mapped[Organization] = relationship()


class Incident(Base):
    """System incident timeline tracking active alerts."""
    __tablename__ = "incidents"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    severity: Mapped[str] = mapped_column(String(50), nullable=False)  # sev1, sev2, sev3
    status: Mapped[str] = mapped_column(String(50), nullable=False)  # active, mitigated, resolved
    started_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)
    resolved_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)

    organization: Mapped[Organization] = relationship()


class IncidentTimeline(Base):
    """Incident audits trails messages log."""
    __tablename__ = "incident_timelines"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    incident_id: Mapped[str] = mapped_column(String(50), ForeignKey("incidents.id", ondelete="CASCADE"), nullable=False)
    message: Mapped[str] = mapped_column(String(1000), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)

    incident: Mapped[Incident] = relationship()


class SLI(Base):
    """Service Level Indicator metrics monitoring (e.g. latencies)."""
    __tablename__ = "slis"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    name: Mapped[str] = mapped_column(String(255), nullable=False)  # api_latency, error_rate
    current_value: Mapped[float] = mapped_column(Float, nullable=False)
    recorded_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)

    organization: Mapped[Organization] = relationship()


class SLO(Base):
    """Service Level Objective settings tracking monthly error budgets."""
    __tablename__ = "slos"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    target_value: Mapped[float] = mapped_column(Float, nullable=False)
    error_budget_percent: Mapped[float] = mapped_column(Float, nullable=False)

    organization: Mapped[Organization] = relationship()


class PerformanceProfile(Base):
    """Database execution patterns profile times tracker."""
    __tablename__ = "performance_profiles"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    query_pattern: Mapped[str] = mapped_column(String(1000), nullable=False)
    execution_time_ms: Mapped[float] = mapped_column(Float, nullable=False)
    analyzed_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)

    organization: Mapped[Organization] = relationship()


class OptimizationTask(Base):
    """Database query index or Spark configuration optimization tasks."""
    __tablename__ = "optimization_tasks"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    status: Mapped[str] = mapped_column(String(50), nullable=False)  # pending, completed
    estimated_improvement_percent: Mapped[float] = mapped_column(Float, nullable=False)

    organization: Mapped[Organization] = relationship()


class HealthCheck(Base):
    """Component liveness and readiness health logs checks."""
    __tablename__ = "health_checks"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    component_name: Mapped[str] = mapped_column(String(255), nullable=False)
    status: Mapped[str] = mapped_column(String(50), nullable=False)  # healthy, degraded, unhealthy
    latency_ms: Mapped[float] = mapped_column(Float, nullable=False)
    checked_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)


class SystemMetric(Base):
    """System resource metrics telemetry logs."""
    __tablename__ = "system_metrics"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    metric_name: Mapped[str] = mapped_column(String(100), nullable=False)
    metric_value: Mapped[float] = mapped_column(Float, nullable=False)
    recorded_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)


class DeploymentRecord(Base):
    """Platform deployment audits records tracks."""
    __tablename__ = "deployment_records"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    version: Mapped[str] = mapped_column(String(50), nullable=False)
    status: Mapped[str] = mapped_column(String(50), nullable=False)  # successful, rolled_back
    deployed_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)


class AuditArchive(Base):
    """Archived global database logs trails configurations."""
    __tablename__ = "audit_archives"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(50), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    archive_uri: Mapped[str] = mapped_column(String(500), nullable=False)
    row_count: Mapped[int] = mapped_column(Integer, nullable=False)
    archived_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), nullable=False)

    organization: Mapped[Organization] = relationship()


class PlatformConfiguration(Base):
    """Global system toggles variables configurations."""
    __tablename__ = "platform_configurations"

    id: Mapped[str] = mapped_column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    config_key: Mapped[str] = mapped_column(String(100), unique=True, nullable=False, index=True)
    config_value: Mapped[str] = mapped_column(String(1000), nullable=False)
