"""Phase 10 Tables

Revision ID: phase10_tables
Revises: None
Create Date: 2026-07-20 00:00:00.000000

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision: str = 'phase10_tables'
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # 1. rule_templates
    op.create_table(
        'rule_templates',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('name', sa.String(length=255), nullable=False),
        sa.Column('rule_type', sa.String(length=100), nullable=False),
        sa.Column('dimension', sa.String(length=100), nullable=False),
        sa.Column('sql_expression_template', sa.String(length=5000), nullable=True),
        sa.Column('parameters_schema', sa.JSON(), nullable=False),
        sa.Column('description', sa.String(length=1000), nullable=False),
        sa.Column('is_builtin', sa.Boolean(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_rule_templates_organization_id'), 'rule_templates', ['organization_id'], unique=False)

    # 2. data_contracts
    op.create_table(
        'data_contracts',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('dataset_id', sa.String(length=50), nullable=True),
        sa.Column('name', sa.String(length=255), nullable=False),
        sa.Column('description', sa.String(length=2000), nullable=True),
        sa.Column('owner_id', sa.String(length=50), nullable=False),
        sa.Column('status', sa.String(length=50), nullable=False),
        sa.Column('current_version', sa.Integer(), nullable=False),
        sa.Column('sla_freshness_hours', sa.Integer(), nullable=True),
        sa.Column('health_score', sa.Float(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['owner_id'], ['users.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['dataset_id'], ['datasets.id'], ondelete='SET NULL'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('organization_id', 'name', name='uq_data_contract_name_org')
    )
    op.create_index(op.f('ix_data_contracts_organization_id'), 'data_contracts', ['organization_id'], unique=False)
    op.create_index(op.f('ix_data_contracts_dataset_id'), 'data_contracts', ['dataset_id'], unique=False)

    # 3. contract_versions
    op.create_table(
        'contract_versions',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('contract_id', sa.String(length=50), nullable=False),
        sa.Column('version', sa.Integer(), nullable=False),
        sa.Column('schema_definition', sa.JSON(), nullable=False),
        sa.Column('column_constraints', sa.JSON(), nullable=False),
        sa.Column('primary_keys', sa.JSON(), nullable=False),
        sa.Column('foreign_keys', sa.JSON(), nullable=False),
        sa.Column('unique_constraints', sa.JSON(), nullable=False),
        sa.Column('null_constraints', sa.JSON(), nullable=False),
        sa.Column('accepted_values', sa.JSON(), nullable=False),
        sa.Column('regex_patterns', sa.JSON(), nullable=False),
        sa.Column('range_constraints', sa.JSON(), nullable=False),
        sa.Column('change_log', sa.String(length=2000), nullable=False),
        sa.Column('approved_by_id', sa.String(length=50), nullable=True),
        sa.Column('approved_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['contract_id'], ['data_contracts.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['approved_by_id'], ['users.id'], ondelete='SET NULL'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('contract_id', 'version', name='uq_contract_version')
    )
    op.create_index(op.f('ix_contract_versions_contract_id'), 'contract_versions', ['contract_id'], unique=False)

    # 4. quality_rules
    op.create_table(
        'quality_rules',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('contract_id', sa.String(length=50), nullable=True),
        sa.Column('template_id', sa.String(length=50), nullable=True),
        sa.Column('name', sa.String(length=255), nullable=False),
        sa.Column('dimension', sa.String(length=100), nullable=False),
        sa.Column('rule_type', sa.String(length=100), nullable=False),
        sa.Column('target_dataset', sa.String(length=500), nullable=False),
        sa.Column('target_column', sa.String(length=255), nullable=True),
        sa.Column('sql_expression', sa.String(length=5000), nullable=True),
        sa.Column('parameters', sa.JSON(), nullable=False),
        sa.Column('threshold_warning', sa.Float(), nullable=False),
        sa.Column('threshold_critical', sa.Float(), nullable=False),
        sa.Column('is_active', sa.Boolean(), nullable=False),
        sa.Column('severity', sa.String(length=50), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['contract_id'], ['data_contracts.id'], ondelete='SET NULL'),
        sa.ForeignKeyConstraint(['template_id'], ['rule_templates.id'], ondelete='SET NULL'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_quality_rules_organization_id'), 'quality_rules', ['organization_id'], unique=False)
    op.create_index(op.f('ix_quality_rules_contract_id'), 'quality_rules', ['contract_id'], unique=False)

    # 5. quality_profiles
    op.create_table(
        'quality_profiles',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('contract_id', sa.String(length=50), nullable=True),
        sa.Column('name', sa.String(length=255), nullable=False),
        sa.Column('description', sa.String(length=1000), nullable=True),
        sa.Column('schedule_cron', sa.String(length=100), nullable=True),
        sa.Column('is_pipeline_gate', sa.Boolean(), nullable=False),
        sa.Column('rule_ids', sa.JSON(), nullable=False),
        sa.Column('last_executed_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('last_health_score', sa.Float(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['contract_id'], ['data_contracts.id'], ondelete='SET NULL'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_quality_profiles_organization_id'), 'quality_profiles', ['organization_id'], unique=False)

    # 6. quality_executions
    op.create_table(
        'quality_executions',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('profile_id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('triggered_by', sa.String(length=50), nullable=False),
        sa.Column('status', sa.String(length=50), nullable=False),
        sa.Column('rules_total', sa.Integer(), nullable=False),
        sa.Column('rules_passed', sa.Integer(), nullable=False),
        sa.Column('rules_failed', sa.Integer(), nullable=False),
        sa.Column('rules_warning', sa.Integer(), nullable=False),
        sa.Column('health_score', sa.Float(), nullable=False),
        sa.Column('duration_ms', sa.Integer(), nullable=False),
        sa.Column('started_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('completed_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['profile_id'], ['quality_profiles.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_quality_executions_organization_id'), 'quality_executions', ['organization_id'], unique=False)
    op.create_index(op.f('ix_quality_executions_profile_id'), 'quality_executions', ['profile_id'], unique=False)

    # 7. quality_results
    op.create_table(
        'quality_results',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('execution_id', sa.String(length=50), nullable=False),
        sa.Column('rule_id', sa.String(length=50), nullable=False),
        sa.Column('status', sa.String(length=50), nullable=False),
        sa.Column('observed_value', sa.Float(), nullable=True),
        sa.Column('expected_value', sa.Float(), nullable=True),
        sa.Column('row_count_total', sa.Integer(), nullable=False),
        sa.Column('row_count_failed', sa.Integer(), nullable=False),
        sa.Column('error_sample', sa.JSON(), nullable=False),
        sa.Column('message', sa.String(length=2000), nullable=False),
        sa.Column('evaluated_at', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['execution_id'], ['quality_executions.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['rule_id'], ['quality_rules.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_quality_results_execution_id'), 'quality_results', ['execution_id'], unique=False)
    op.create_index(op.f('ix_quality_results_rule_id'), 'quality_results', ['rule_id'], unique=False)

    # 8. dataset_profiles
    op.create_table(
        'dataset_profiles',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('dataset_id', sa.String(length=50), nullable=True),
        sa.Column('dataset_name', sa.String(length=500), nullable=False),
        sa.Column('profiled_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('row_count', sa.Integer(), nullable=False),
        sa.Column('column_count', sa.Integer(), nullable=False),
        sa.Column('size_bytes', sa.Integer(), nullable=False),
        sa.Column('duplicate_row_count', sa.Integer(), nullable=False),
        sa.Column('null_row_count', sa.Integer(), nullable=False),
        sa.Column('health_score', sa.Float(), nullable=False),
        sa.Column('schema_hash', sa.String(length=64), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['dataset_id'], ['datasets.id'], ondelete='SET NULL'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_dataset_profiles_organization_id'), 'dataset_profiles', ['organization_id'], unique=False)
    op.create_index(op.f('ix_dataset_profiles_dataset_id'), 'dataset_profiles', ['dataset_id'], unique=False)

    # 9. column_profiles
    op.create_table(
        'column_profiles',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('dataset_profile_id', sa.String(length=50), nullable=False),
        sa.Column('column_name', sa.String(length=255), nullable=False),
        sa.Column('data_type', sa.String(length=100), nullable=False),
        sa.Column('null_count', sa.Integer(), nullable=False),
        sa.Column('null_pct', sa.Float(), nullable=False),
        sa.Column('distinct_count', sa.Integer(), nullable=False),
        sa.Column('cardinality', sa.String(length=50), nullable=False),
        sa.Column('min_value', sa.String(length=500), nullable=True),
        sa.Column('max_value', sa.String(length=500), nullable=True),
        sa.Column('avg_value', sa.Float(), nullable=True),
        sa.Column('std_dev', sa.Float(), nullable=True),
        sa.Column('p25', sa.Float(), nullable=True),
        sa.Column('p50', sa.Float(), nullable=True),
        sa.Column('p75', sa.Float(), nullable=True),
        sa.Column('p95', sa.Float(), nullable=True),
        sa.Column('top_values', sa.JSON(), nullable=False),
        sa.Column('value_distribution', sa.JSON(), nullable=False),
        sa.Column('missing_patterns', sa.JSON(), nullable=False),
        sa.ForeignKeyConstraint(['dataset_profile_id'], ['dataset_profiles.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_column_profiles_dataset_profile_id'), 'column_profiles', ['dataset_profile_id'], unique=False)

    # 10. quality_alerts
    op.create_table(
        'quality_alerts',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('execution_id', sa.String(length=50), nullable=False),
        sa.Column('rule_id', sa.String(length=50), nullable=False),
        sa.Column('severity', sa.String(length=50), nullable=False),
        sa.Column('title', sa.String(length=500), nullable=False),
        sa.Column('message', sa.String(length=5000), nullable=False),
        sa.Column('dataset_name', sa.String(length=500), nullable=False),
        sa.Column('column_name', sa.String(length=255), nullable=True),
        sa.Column('observed_value', sa.Float(), nullable=True),
        sa.Column('threshold_value', sa.Float(), nullable=True),
        sa.Column('is_resolved', sa.Boolean(), nullable=False),
        sa.Column('resolved_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('resolved_by_id', sa.String(length=50), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['execution_id'], ['quality_executions.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['rule_id'], ['quality_rules.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_quality_alerts_organization_id'), 'quality_alerts', ['organization_id'], unique=False)

    # 11. quality_trends
    op.create_table(
        'quality_trends',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('contract_id', sa.String(length=50), nullable=True),
        sa.Column('dataset_name', sa.String(length=500), nullable=False),
        sa.Column('recorded_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('health_score', sa.Float(), nullable=False),
        sa.Column('rules_passed', sa.Integer(), nullable=False),
        sa.Column('rules_failed', sa.Integer(), nullable=False),
        sa.Column('dimension_scores', sa.JSON(), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_quality_trends_organization_id'), 'quality_trends', ['organization_id'], unique=False)

    # 12. quality_recommendations
    op.create_table(
        'quality_recommendations',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('contract_id', sa.String(length=50), nullable=True),
        sa.Column('recommendation_type', sa.String(length=100), nullable=False),
        sa.Column('title', sa.String(length=500), nullable=False),
        sa.Column('body', sa.String(length=5000), nullable=False),
        sa.Column('suggested_rule_config', sa.JSON(), nullable=True),
        sa.Column('impact', sa.String(length=50), nullable=False),
        sa.Column('dismissed', sa.Boolean(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['contract_id'], ['data_contracts.id'], ondelete='SET NULL'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_quality_recommendations_organization_id'), 'quality_recommendations', ['organization_id'], unique=False)

    # 13. drift_detections
    op.create_table(
        'drift_detections',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('dataset_name', sa.String(length=500), nullable=False),
        sa.Column('drift_type', sa.String(length=100), nullable=False),
        sa.Column('column_name', sa.String(length=255), nullable=True),
        sa.Column('baseline_profile_id', sa.String(length=50), nullable=True),
        sa.Column('current_profile_id', sa.String(length=50), nullable=True),
        sa.Column('drift_score', sa.Float(), nullable=False),
        sa.Column('drift_details', sa.JSON(), nullable=False),
        sa.Column('is_critical', sa.Boolean(), nullable=False),
        sa.Column('detected_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('acknowledged', sa.Boolean(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_drift_detections_organization_id'), 'drift_detections', ['organization_id'], unique=False)

    # 14. dq_validation_issues
    op.create_table(
        'dq_validation_issues',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('execution_id', sa.String(length=50), nullable=False),
        sa.Column('rule_id', sa.String(length=50), nullable=False),
        sa.Column('dataset_name', sa.String(length=500), nullable=False),
        sa.Column('column_name', sa.String(length=255), nullable=True),
        sa.Column('row_identifier', sa.String(length=500), nullable=True),
        sa.Column('issue_type', sa.String(length=100), nullable=False),
        sa.Column('observed_value', sa.String(length=1000), nullable=True),
        sa.Column('expected_value', sa.String(length=1000), nullable=True),
        sa.Column('severity', sa.String(length=50), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['execution_id'], ['quality_executions.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['rule_id'], ['quality_rules.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_dq_validation_issues_execution_id'), 'dq_validation_issues', ['execution_id'], unique=False)


def downgrade() -> None:
    op.drop_table('dq_validation_issues')
    op.drop_table('drift_detections')
    op.drop_table('quality_recommendations')
    op.drop_table('quality_trends')
    op.drop_table('quality_alerts')
    op.drop_table('column_profiles')
    op.drop_table('dataset_profiles')
    op.drop_table('quality_results')
    op.drop_table('quality_executions')
    op.drop_table('quality_profiles')
    op.drop_table('quality_rules')
    op.drop_table('contract_versions')
    op.drop_table('data_contracts')
    op.drop_table('rule_templates')
