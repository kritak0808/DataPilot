"""Phase 12 Tables

Revision ID: phase12_tables
Revises: phase11_tables
Create Date: 2026-07-20 00:00:00.000000

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision: str = 'phase12_tables'
down_revision: Union[str, None] = 'phase11_tables'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # 1. dashboards
    op.create_table(
        'dashboards',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('name', sa.String(length=255), nullable=False),
        sa.Column('description', sa.String(length=1000), nullable=True),
        sa.Column('is_published', sa.Boolean(), nullable=False, server_default='false'),
        sa.Column('owner_id', sa.String(length=50), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['owner_id'], ['users.id'], ondelete='RESTRICT'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_dashboards_organization_id'), 'dashboards', ['organization_id'], unique=False)

    # 2. dashboard_versions
    op.create_table(
        'dashboard_versions',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('dashboard_id', sa.String(length=50), nullable=False),
        sa.Column('version', sa.Integer(), nullable=False),
        sa.Column('layout_definition', sa.JSON(), nullable=False),
        sa.Column('widgets_definition', sa.JSON(), nullable=False),
        sa.Column('change_log', sa.String(length=1000), nullable=True),
        sa.Column('created_by_id', sa.String(length=50), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['dashboard_id'], ['dashboards.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['created_by_id'], ['users.id'], ondelete='RESTRICT'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_dashboard_versions_dashboard_id'), 'dashboard_versions', ['dashboard_id'], unique=False)

    # 3. dashboard_permissions
    op.create_table(
        'dashboard_permissions',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('dashboard_id', sa.String(length=50), nullable=False),
        sa.Column('user_id', sa.String(length=50), nullable=False),
        sa.Column('permission_type', sa.String(length=50), nullable=False, server_default='read'),
        sa.ForeignKeyConstraint(['dashboard_id'], ['dashboards.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_dashboard_permissions_dashboard_id'), 'dashboard_permissions', ['dashboard_id'], unique=False)

    # 4. dashboard_widgets
    op.create_table(
        'dashboard_widgets',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('name', sa.String(length=255), nullable=False),
        sa.Column('widget_type', sa.String(length=100), nullable=False),
        sa.Column('query_config', sa.JSON(), nullable=False),
        sa.Column('visualization_config', sa.JSON(), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # 5. dashboard_layouts
    op.create_table(
        'dashboard_layouts',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('dashboard_id', sa.String(length=50), nullable=False),
        sa.Column('layout_type', sa.String(length=100), nullable=False, server_default='grid'),
        sa.Column('grid_config', sa.JSON(), nullable=False),
        sa.ForeignKeyConstraint(['dashboard_id'], ['dashboards.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # 6. dashboard_themes
    op.create_table(
        'dashboard_themes',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('name', sa.String(length=255), nullable=False),
        sa.Column('theme_config', sa.JSON(), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # 7. dashboard_snapshots
    op.create_table(
        'dashboard_snapshots',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('dashboard_id', sa.String(length=50), nullable=False),
        sa.Column('snapshot_data', sa.JSON(), nullable=False),
        sa.Column('captured_at', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['dashboard_id'], ['dashboards.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # 8. reports
    op.create_table(
        'reports',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('name', sa.String(length=255), nullable=False),
        sa.Column('description', sa.String(length=1000), nullable=True),
        sa.Column('dashboard_ref_id', sa.String(length=50), nullable=True),
        sa.Column('schedule_cron', sa.String(length=100), nullable=True),
        sa.Column('owner_id', sa.String(length=50), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['dashboard_ref_id'], ['dashboards.id'], ondelete='SET NULL'),
        sa.ForeignKeyConstraint(['owner_id'], ['users.id'], ondelete='RESTRICT'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_reports_organization_id'), 'reports', ['organization_id'], unique=False)

    # 9. report_versions
    op.create_table(
        'report_versions',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('report_id', sa.String(length=50), nullable=False),
        sa.Column('version', sa.Integer(), nullable=False),
        sa.Column('configuration', sa.JSON(), nullable=False),
        sa.Column('change_log', sa.String(length=1000), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['report_id'], ['reports.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # 10. report_executions
    op.create_table(
        'report_executions',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('report_id', sa.String(length=50), nullable=False),
        sa.Column('status', sa.String(length=50), nullable=False),
        sa.Column('format', sa.String(length=50), nullable=False),
        sa.Column('output_uri', sa.String(length=500), nullable=True),
        sa.Column('error_message', sa.String(length=2000), nullable=True),
        sa.Column('executed_at', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['report_id'], ['reports.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )



    # 12. widget_templates
    op.create_table(
        'widget_templates',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('name', sa.String(length=255), nullable=False),
        sa.Column('widget_type', sa.String(length=100), nullable=False),
        sa.Column('default_config', sa.JSON(), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # 13. widget_instances
    op.create_table(
        'widget_instances',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('dashboard_id', sa.String(length=50), nullable=False),
        sa.Column('widget_template_id', sa.String(length=50), nullable=False),
        sa.Column('title', sa.String(length=255), nullable=False),
        sa.Column('position_x', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('position_y', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('width', sa.Integer(), nullable=False, server_default='4'),
        sa.Column('height', sa.Integer(), nullable=False, server_default='3'),
        sa.Column('instance_config', sa.JSON(), nullable=False),
        sa.ForeignKeyConstraint(['dashboard_id'], ['dashboards.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['widget_template_id'], ['widget_templates.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # 14. executive_kpis
    op.create_table(
        'executive_kpis',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('name', sa.String(length=255), nullable=False),
        sa.Column('target_value', sa.Float(), nullable=False),
        sa.Column('current_value', sa.Float(), nullable=False),
        sa.Column('status', sa.String(length=50), nullable=False, server_default='on_track'),
        sa.Column('timeframe', sa.String(length=100), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_executive_kpis_organization_id'), 'executive_kpis', ['organization_id'], unique=False)

    # 15. business_metrics
    op.create_table(
        'business_metrics',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('name', sa.String(length=255), nullable=False),
        sa.Column('metric_type', sa.String(length=100), nullable=False),
        sa.Column('value', sa.Float(), nullable=False),
        sa.Column('recorded_at', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # 16. business_goals
    op.create_table(
        'business_goals',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('title', sa.String(length=255), nullable=False),
        sa.Column('target_value', sa.Float(), nullable=False),
        sa.Column('current_value', sa.Float(), nullable=False),
        sa.Column('deadline', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # 17. okrs
    op.create_table(
        'okrs',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('objective', sa.String(length=500), nullable=False),
        sa.Column('key_results', sa.JSON(), nullable=False),
        sa.Column('progress', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('quarter', sa.String(length=10), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # 18. insights
    op.create_table(
        'insights',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('kpi_id', sa.String(length=50), nullable=True),
        sa.Column('insight_type', sa.String(length=100), nullable=False),
        sa.Column('title', sa.String(length=255), nullable=False),
        sa.Column('description', sa.String(length=2000), nullable=False),
        sa.Column('detected_at', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['kpi_id'], ['executive_kpis.id'], ondelete='SET NULL'),
        sa.PrimaryKeyConstraint('id')
    )

    # 19. recommendations
    op.create_table(
        'recommendations',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('insight_id', sa.String(length=50), nullable=True),
        sa.Column('action_type', sa.String(length=100), nullable=False),
        sa.Column('title', sa.String(length=255), nullable=False),
        sa.Column('description', sa.String(length=2000), nullable=False),
        sa.Column('status', sa.String(length=50), nullable=False, server_default='pending'),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['insight_id'], ['insights.id'], ondelete='SET NULL'),
        sa.PrimaryKeyConstraint('id')
    )

    # 20. alert_subscriptions
    op.create_table(
        'alert_subscriptions',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('kpi_id', sa.String(length=50), nullable=False),
        sa.Column('user_id', sa.String(length=50), nullable=False),
        sa.Column('alert_condition', sa.String(length=100), nullable=False),
        sa.Column('channel', sa.String(length=50), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['kpi_id'], ['executive_kpis.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )


def downgrade() -> None:
    op.drop_table('alert_subscriptions')
    op.drop_table('recommendations')
    op.drop_table('insights')
    op.drop_table('okrs')
    op.drop_table('business_goals')
    op.drop_table('business_metrics')
    op.drop_table('executive_kpis')
    op.drop_table('widget_instances')
    op.drop_table('widget_templates')
    op.drop_table('report_executions')
    op.drop_table('report_versions')
    op.drop_table('reports')
    op.drop_table('dashboard_snapshots')
    op.drop_table('dashboard_themes')
    op.drop_table('dashboard_layouts')
    op.drop_table('dashboard_widgets')
    op.drop_table('dashboard_permissions')
    op.drop_table('dashboard_versions')
    op.drop_table('dashboards')
