"""Phase 15 Tables

Revision ID: phase15_tables
Revises: phase14_tables
Create Date: 2026-07-20 00:00:00.000000

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision: str = 'phase15_tables'
down_revision: Union[str, None] = 'phase14_tables'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # 1. backup_jobs
    op.create_table(
        'backup_jobs',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('name', sa.String(length=255), nullable=False),
        sa.Column('cron_schedule', sa.String(length=100), nullable=False),
        sa.Column('retention_days', sa.Integer(), nullable=False),
        sa.Column('status', sa.String(length=50), nullable=False, server_default='active'),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_backup_jobs_organization_id'), 'backup_jobs', ['organization_id'], unique=False)

    # 2. backup_snapshots
    op.create_table(
        'backup_snapshots',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('backup_job_id', sa.String(length=50), nullable=False),
        sa.Column('snapshot_uri', sa.String(length=500), nullable=False),
        sa.Column('size_bytes', sa.BigInteger(), nullable=False),
        sa.Column('status', sa.String(length=50), nullable=False),  # completed, failed
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['backup_job_id'], ['backup_jobs.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # 3. recovery_operations
    op.create_table(
        'recovery_operations',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('snapshot_id', sa.String(length=50), nullable=False),
        sa.Column('status', sa.String(length=50), nullable=False),  # in_progress, completed, failed
        sa.Column('started_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('completed_at', sa.DateTime(timezone=True), nullable=True),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['snapshot_id'], ['backup_snapshots.id'], ondelete='RESTRICT'),
        sa.PrimaryKeyConstraint('id')
    )

    # 4. security_events
    op.create_table(
        'security_events',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('event_type', sa.String(length=100), nullable=False),  # login_failure, anomalous_access
        sa.Column('severity', sa.String(length=50), nullable=False),  # low, medium, high, critical
        sa.Column('details', sa.JSON(), nullable=False),
        sa.Column('detected_at', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # 5. security_policies
    op.create_table(
        'security_policies',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('name', sa.String(length=255), nullable=False),
        sa.Column('policy_config', sa.JSON(), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # 6. security_alerts
    op.create_table(
        'security_alerts',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('title', sa.String(length=255), nullable=False),
        sa.Column('status', sa.String(length=50), nullable=False, server_default='unresolved'),
        sa.Column('severity', sa.String(length=50), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # 7. vulnerabilities
    op.create_table(
        'vulnerabilities',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('component_name', sa.String(length=255), nullable=False),
        sa.Column('cve_id', sa.String(length=100), nullable=True),
        sa.Column('severity', sa.String(length=50), nullable=False),
        sa.Column('status', sa.String(length=50), nullable=False),  # open, mitigated
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # 8. cost_reports
    op.create_table(
        'cost_reports',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('compute_cost', sa.Float(), nullable=False),
        sa.Column('storage_cost', sa.Float(), nullable=False),
        sa.Column('ai_token_cost', sa.Float(), nullable=False),
        sa.Column('billing_month', sa.String(length=50), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # 9. cost_recommendations
    op.create_table(
        'cost_recommendations',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('title', sa.String(length=255), nullable=False),
        sa.Column('recommendation_text', sa.String(length=1000), nullable=False),
        sa.Column('estimated_monthly_savings', sa.Float(), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # 10. incidents
    op.create_table(
        'incidents',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('title', sa.String(length=255), nullable=False),
        sa.Column('severity', sa.String(length=50), nullable=False),  # sev1, sev2, sev3
        sa.Column('status', sa.String(length=50), nullable=False),  # active, mitigated, resolved
        sa.Column('started_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('resolved_at', sa.DateTime(timezone=True), nullable=True),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # 11. incident_timelines
    op.create_table(
        'incident_timelines',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('incident_id', sa.String(length=50), nullable=False),
        sa.Column('message', sa.String(length=1000), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['incident_id'], ['incidents.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # 12. slis
    op.create_table(
        'slis',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('name', sa.String(length=255), nullable=False),  # api_latency, error_rate
        sa.Column('current_value', sa.Float(), nullable=False),
        sa.Column('recorded_at', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # 13. slos
    op.create_table(
        'slos',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('name', sa.String(length=255), nullable=False),
        sa.Column('target_value', sa.Float(), nullable=False),
        sa.Column('error_budget_percent', sa.Float(), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # 14. performance_profiles
    op.create_table(
        'performance_profiles',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('query_pattern', sa.String(length=1000), nullable=False),
        sa.Column('execution_time_ms', sa.Float(), nullable=False),
        sa.Column('analyzed_at', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # 15. optimization_tasks
    op.create_table(
        'optimization_tasks',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('name', sa.String(length=255), nullable=False),
        sa.Column('status', sa.String(length=50), nullable=False),  # pending, completed
        sa.Column('estimated_improvement_percent', sa.Float(), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # 16. health_checks
    op.create_table(
        'health_checks',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('component_name', sa.String(length=255), nullable=False),
        sa.Column('status', sa.String(length=50), nullable=False),  # healthy, degraded, unhealthy
        sa.Column('latency_ms', sa.Float(), nullable=False),
        sa.Column('checked_at', sa.DateTime(timezone=True), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )

    # 17. system_metrics
    op.create_table(
        'system_metrics',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('metric_name', sa.String(length=100), nullable=False),
        sa.Column('metric_value', sa.Float(), nullable=False),
        sa.Column('recorded_at', sa.DateTime(timezone=True), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )

    # 18. deployment_records
    op.create_table(
        'deployment_records',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('version', sa.String(length=50), nullable=False),
        sa.Column('status', sa.String(length=50), nullable=False),  # successful, rolled_back
        sa.Column('deployed_at', sa.DateTime(timezone=True), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )

    # 19. audit_archives
    op.create_table(
        'audit_archives',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('archive_uri', sa.String(length=500), nullable=False),
        sa.Column('row_count', sa.Integer(), nullable=False),
        sa.Column('archived_at', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # 20. platform_configurations
    op.create_table(
        'platform_configurations',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('config_key', sa.String(length=100), nullable=False),
        sa.Column('config_value', sa.String(length=1000), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_platform_configurations_config_key'), 'platform_configurations', ['config_key'], unique=True)


def downgrade() -> None:
    op.drop_table('platform_configurations')
    op.drop_table('audit_archives')
    op.drop_table('deployment_records')
    op.drop_table('system_metrics')
    op.drop_table('health_checks')
    op.drop_table('optimization_tasks')
    op.drop_table('performance_profiles')
    op.drop_table('slos')
    op.drop_table('slis')
    op.drop_table('incident_timelines')
    op.drop_table('incidents')
    op.drop_table('cost_recommendations')
    op.drop_table('cost_reports')
    op.drop_table('vulnerabilities')
    op.drop_table('security_alerts')
    op.drop_table('security_policies')
    op.drop_table('security_events')
    op.drop_table('recovery_operations')
    op.drop_table('backup_snapshots')
    op.drop_table('backup_jobs')
