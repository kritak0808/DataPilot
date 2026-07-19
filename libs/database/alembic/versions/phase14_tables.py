"""Phase 14 Tables

Revision ID: phase14_tables
Revises: phase13_tables
Create Date: 2026-07-20 00:00:00.000000

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision: str = 'phase14_tables'
down_revision: Union[str, None] = 'phase13_tables'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # 1. organization_plans
    op.create_table(
        'organization_plans',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('name', sa.String(length=255), nullable=False),  # free, professional, enterprise
        sa.Column('base_price', sa.Float(), nullable=False),
        sa.Column('limits_config', sa.JSON(), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )

    # 2. subscriptions
    op.create_table(
        'subscriptions',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('plan_id', sa.String(length=50), nullable=False),
        sa.Column('status', sa.String(length=50), nullable=False, server_default='active'),
        sa.Column('billing_cycle', sa.String(length=50), nullable=False, server_default='monthly'),
        sa.Column('started_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('expires_at', sa.DateTime(timezone=True), nullable=True),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['plan_id'], ['organization_plans.id'], ondelete='RESTRICT'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_subscriptions_organization_id'), 'subscriptions', ['organization_id'], unique=False)

    # 3. invoices
    op.create_table(
        'invoices',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('subscription_id', sa.String(length=50), nullable=False),
        sa.Column('amount', sa.Float(), nullable=False),
        sa.Column('status', sa.String(length=50), nullable=False),  # paid, pending, failed
        sa.Column('billing_period_start', sa.DateTime(timezone=True), nullable=False),
        sa.Column('billing_period_end', sa.DateTime(timezone=True), nullable=False),
        sa.Column('issued_at', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['subscription_id'], ['subscriptions.id'], ondelete='RESTRICT'),
        sa.PrimaryKeyConstraint('id')
    )

    # 4. usage_records
    op.create_table(
        'usage_records',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('resource_type', sa.String(length=100), nullable=False),  # compute_hours, api_calls, storage_bytes
        sa.Column('quantity', sa.Float(), nullable=False),
        sa.Column('recorded_at', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # 5. quotas
    op.create_table(
        'quotas',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('resource_type', sa.String(length=100), nullable=False),
        sa.Column('max_limit', sa.Float(), nullable=False),
        sa.Column('current_usage', sa.Float(), nullable=False, server_default='0.0'),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # 6. saas_api_keys
    op.create_table(
        'saas_api_keys',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('user_id', sa.String(length=50), nullable=False),
        sa.Column('name', sa.String(length=255), nullable=False),
        sa.Column('hashed_key', sa.String(length=255), nullable=False),
        sa.Column('is_active', sa.Boolean(), nullable=False, server_default='true'),
        sa.Column('expires_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_saas_api_keys_hashed_key'), 'saas_api_keys', ['hashed_key'], unique=True)

    # 7. oauth_applications
    op.create_table(
        'oauth_applications',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('client_id', sa.String(length=100), nullable=False),
        sa.Column('client_secret_hashed', sa.String(length=255), nullable=False),
        sa.Column('name', sa.String(length=255), nullable=False),
        sa.Column('redirect_uri', sa.String(length=500), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_oauth_applications_client_id'), 'oauth_applications', ['client_id'], unique=True)

    # 8. webhooks
    op.create_table(
        'webhooks',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('url', sa.String(length=500), nullable=False),
        sa.Column('secret_token', sa.String(length=255), nullable=False),
        sa.Column('events', sa.JSON(), nullable=False),
        sa.Column('is_active', sa.Boolean(), nullable=False, server_default='true'),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # 9. webhook_deliveries
    op.create_table(
        'webhook_deliveries',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('webhook_id', sa.String(length=50), nullable=False),
        sa.Column('event_type', sa.String(length=100), nullable=False),
        sa.Column('payload', sa.JSON(), nullable=False),
        sa.Column('response_status', sa.Integer(), nullable=True),
        sa.Column('response_body', sa.String(length=2000), nullable=True),
        sa.Column('delivered_at', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['webhook_id'], ['webhooks.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # 10. marketplace_items
    op.create_table(
        'marketplace_items',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('name', sa.String(length=255), nullable=False),
        sa.Column('category', sa.String(length=100), nullable=False),  # connector, dashboard_template, pipeline_template
        sa.Column('description', sa.String(length=1000), nullable=True),
        sa.Column('publisher', sa.String(length=255), nullable=False),
        sa.Column('rating', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('configuration_template', sa.JSON(), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )

    # 11. marketplace_installations
    op.create_table(
        'marketplace_installations',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('item_id', sa.String(length=50), nullable=False),
        sa.Column('installed_at', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['item_id'], ['marketplace_items.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # 12. plugins
    op.create_table(
        'plugins',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('name', sa.String(length=255), nullable=False),
        sa.Column('description', sa.String(length=1000), nullable=True),
        sa.Column('is_enabled', sa.Boolean(), nullable=False, server_default='true'),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # 13. plugin_versions
    op.create_table(
        'plugin_versions',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('plugin_id', sa.String(length=50), nullable=False),
        sa.Column('version', sa.String(length=50), nullable=False),
        sa.Column('code_uri', sa.String(length=500), nullable=False),
        sa.Column('manifest_config', sa.JSON(), nullable=False),
        sa.ForeignKeyConstraint(['plugin_id'], ['plugins.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # 14. feature_flags
    op.create_table(
        'feature_flags',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('flag_key', sa.String(length=100), nullable=False),
        sa.Column('is_enabled', sa.Boolean(), nullable=False, server_default='false'),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_feature_flags_flag_key'), 'feature_flags', ['flag_key'], unique=False)

    # 15. support_tickets
    op.create_table(
        'support_tickets',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('user_id', sa.String(length=50), nullable=False),
        sa.Column('subject', sa.String(length=255), nullable=False),
        sa.Column('description', sa.String(length=2000), nullable=False),
        sa.Column('status', sa.String(length=50), nullable=False, server_default='open'),  # open, closed
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # 16. saas_audit_events
    op.create_table(
        'saas_audit_events',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('user_id', sa.String(length=50), nullable=False),
        sa.Column('action', sa.String(length=255), nullable=False),
        sa.Column('entity_ref', sa.String(length=255), nullable=True),
        sa.Column('ip_address', sa.String(length=100), nullable=True),
        sa.Column('timestamp', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # 17. organization_settings
    op.create_table(
        'organization_settings',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('custom_domain', sa.String(length=255), nullable=True),
        sa.Column('branding_color', sa.String(length=50), nullable=True),
        sa.Column('logo_uri', sa.String(length=500), nullable=True),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # 18. organization_usages
    op.create_table(
        'organization_usages',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('compute_hours_used', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('api_calls_used', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('storage_bytes_used', sa.Float(), nullable=False, server_default='0.0'),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # 19. billing_alerts
    op.create_table(
        'billing_alerts',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('budget_limit', sa.Float(), nullable=False),
        sa.Column('threshold_percentage', sa.Float(), nullable=False),
        sa.Column('is_triggered', sa.Boolean(), nullable=False, server_default='false'),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # 20. developer_applications
    op.create_table(
        'developer_applications',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('name', sa.String(length=255), nullable=False),
        sa.Column('description', sa.String(length=1000), nullable=True),
        sa.Column('app_url', sa.String(length=500), nullable=True),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )


def downgrade() -> None:
    op.drop_table('developer_applications')
    op.drop_table('billing_alerts')
    op.drop_table('organization_usages')
    op.drop_table('organization_settings')
    op.drop_table('saas_audit_events')
    op.drop_table('support_tickets')
    op.drop_table('feature_flags')
    op.drop_table('plugin_versions')
    op.drop_table('plugins')
    op.drop_table('marketplace_installations')
    op.drop_table('marketplace_items')
    op.drop_table('webhook_deliveries')
    op.drop_table('webhooks')
    op.drop_table('oauth_applications')
    op.drop_table('saas_api_keys')
    op.drop_table('quotas')
    op.drop_table('usage_records')
    op.drop_table('invoices')
    op.drop_table('subscriptions')
    op.drop_table('organization_plans')
