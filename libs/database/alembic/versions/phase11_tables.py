"""Phase 11 Tables

Revision ID: phase11_tables
Revises: phase10_tables
Create Date: 2026-07-20 00:00:00.000000

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision: str = 'phase11_tables'
down_revision: Union[str, None] = 'phase10_tables'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # 1. data_domains
    op.create_table(
        'data_domains',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('name', sa.String(length=255), nullable=False),
        sa.Column('description', sa.String(length=1000), nullable=True),
        sa.Column('health_score', sa.Float(), nullable=False, server_default='100.0'),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_data_domains_organization_id'), 'data_domains', ['organization_id'], unique=False)

    # 2. business_owners
    op.create_table(
        'business_owners',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('domain_id', sa.String(length=50), nullable=False),
        sa.Column('user_id', sa.String(length=50), nullable=False),
        sa.ForeignKeyConstraint(['domain_id'], ['data_domains.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_business_owners_domain_id'), 'business_owners', ['domain_id'], unique=False)
    op.create_index(op.f('ix_business_owners_user_id'), 'business_owners', ['user_id'], unique=False)

    # 3. technical_owners
    op.create_table(
        'technical_owners',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('domain_id', sa.String(length=50), nullable=False),
        sa.Column('user_id', sa.String(length=50), nullable=False),
        sa.ForeignKeyConstraint(['domain_id'], ['data_domains.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_technical_owners_domain_id'), 'technical_owners', ['domain_id'], unique=False)
    op.create_index(op.f('ix_technical_owners_user_id'), 'technical_owners', ['user_id'], unique=False)

    # 4. data_stewards
    op.create_table(
        'data_stewards',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('domain_id', sa.String(length=50), nullable=False),
        sa.Column('user_id', sa.String(length=50), nullable=False),
        sa.ForeignKeyConstraint(['domain_id'], ['data_domains.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_data_stewards_domain_id'), 'data_stewards', ['domain_id'], unique=False)
    op.create_index(op.f('ix_data_stewards_user_id'), 'data_stewards', ['user_id'], unique=False)

    # 5. governance_policies
    op.create_table(
        'governance_policies',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('name', sa.String(length=255), nullable=False),
        sa.Column('description', sa.String(length=1000), nullable=True),
        sa.Column('policy_type', sa.String(length=100), nullable=False),
        sa.Column('is_active', sa.Boolean(), nullable=False, server_default='true'),
        sa.Column('severity', sa.String(length=50), nullable=False, server_default='warning'),
        sa.Column('created_by_id', sa.String(length=50), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['created_by_id'], ['users.id'], ondelete='RESTRICT'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_governance_policies_organization_id'), 'governance_policies', ['organization_id'], unique=False)

    # 6. policy_versions
    op.create_table(
        'policy_versions',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('policy_id', sa.String(length=50), nullable=False),
        sa.Column('version', sa.Integer(), nullable=False),
        sa.Column('rules_definition', sa.JSON(), nullable=False),
        sa.Column('change_log', sa.String(length=1000), nullable=True),
        sa.Column('approved_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('approved_by_id', sa.String(length=50), nullable=True),
        sa.ForeignKeyConstraint(['policy_id'], ['governance_policies.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['approved_by_id'], ['users.id'], ondelete='SET NULL'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_policy_versions_policy_id'), 'policy_versions', ['policy_id'], unique=False)

    # 7. dataset_certifications
    op.create_table(
        'dataset_certifications',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('dataset_id', sa.String(length=50), nullable=False),
        sa.Column('certification_level', sa.String(length=50), nullable=False),
        sa.Column('certified_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('certified_by_id', sa.String(length=50), nullable=False),
        sa.Column('expires_at', sa.DateTime(timezone=True), nullable=True),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['dataset_id'], ['datasets.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['certified_by_id'], ['users.id'], ondelete='RESTRICT'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_dataset_certifications_organization_id'), 'dataset_certifications', ['organization_id'], unique=False)
    op.create_index(op.f('ix_dataset_certifications_dataset_id'), 'dataset_certifications', ['dataset_id'], unique=False)

    # 8. dataset_lifecycles
    op.create_table(
        'dataset_lifecycles',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('dataset_id', sa.String(length=50), nullable=False),
        sa.Column('status', sa.String(length=50), nullable=False, server_default='active'),
        sa.Column('deprecation_date', sa.DateTime(timezone=True), nullable=True),
        sa.Column('retention_days', sa.Integer(), nullable=False, server_default='365'),
        sa.Column('archive_location', sa.String(length=500), nullable=True),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['dataset_id'], ['datasets.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_dataset_lifecycles_organization_id'), 'dataset_lifecycles', ['organization_id'], unique=False)
    op.create_index(op.f('ix_dataset_lifecycles_dataset_id'), 'dataset_lifecycles', ['dataset_id'], unique=False)

    # 9. lineage_versions
    op.create_table(
        'lineage_versions',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('dataset_id', sa.String(length=50), nullable=False),
        sa.Column('version', sa.Integer(), nullable=False),
        sa.Column('lineage_data', sa.JSON(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['dataset_id'], ['datasets.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_lineage_versions_organization_id'), 'lineage_versions', ['organization_id'], unique=False)
    op.create_index(op.f('ix_lineage_versions_dataset_id'), 'lineage_versions', ['dataset_id'], unique=False)

    # 10. lineage_impacts
    op.create_table(
        'lineage_impacts',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('dataset_id', sa.String(length=50), nullable=False),
        sa.Column('impacted_datasets_count', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('impacted_pipelines_count', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('impacted_dashboards_count', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('impact_details', sa.JSON(), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['dataset_id'], ['datasets.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_lineage_impacts_organization_id'), 'lineage_impacts', ['organization_id'], unique=False)
    op.create_index(op.f('ix_lineage_impacts_dataset_id'), 'lineage_impacts', ['dataset_id'], unique=False)

    # 11. classification_results
    op.create_table(
        'classification_results',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('dataset_id', sa.String(length=50), nullable=False),
        sa.Column('column_name', sa.String(length=255), nullable=True),
        sa.Column('classification', sa.String(length=100), nullable=False),
        sa.Column('confidence_score', sa.Float(), nullable=False, server_default='1.0'),
        sa.Column('classified_by', sa.String(length=100), nullable=False, server_default='system'),
        sa.Column('classification_metadata', sa.JSON(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['dataset_id'], ['datasets.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_classification_results_organization_id'), 'classification_results', ['organization_id'], unique=False)
    op.create_index(op.f('ix_classification_results_dataset_id'), 'classification_results', ['dataset_id'], unique=False)

    # 12. compliance_frameworks
    op.create_table(
        'compliance_frameworks',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('name', sa.String(length=100), nullable=False),
        sa.Column('description', sa.String(length=1000), nullable=True),
        sa.Column('version', sa.String(length=50), nullable=False, server_default='1.0'),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_compliance_frameworks_organization_id'), 'compliance_frameworks', ['organization_id'], unique=False)

    # 13. compliance_rules
    op.create_table(
        'compliance_rules',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('framework_id', sa.String(length=50), nullable=False),
        sa.Column('code', sa.String(length=100), nullable=False),
        sa.Column('name', sa.String(length=255), nullable=False),
        sa.Column('description', sa.String(length=1000), nullable=True),
        sa.Column('rule_type', sa.String(length=100), nullable=False),
        sa.ForeignKeyConstraint(['framework_id'], ['compliance_frameworks.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_compliance_rules_framework_id'), 'compliance_rules', ['framework_id'], unique=False)

    # 14. compliance_violations
    op.create_table(
        'compliance_violations',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('framework_id', sa.String(length=50), nullable=False),
        sa.Column('rule_id', sa.String(length=50), nullable=False),
        sa.Column('dataset_id', sa.String(length=50), nullable=True),
        sa.Column('status', sa.String(length=50), nullable=False, server_default='open'),
        sa.Column('severity', sa.String(length=50), nullable=False, server_default='high'),
        sa.Column('details', sa.JSON(), nullable=False),
        sa.Column('detected_at', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['framework_id'], ['compliance_frameworks.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['rule_id'], ['compliance_rules.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['dataset_id'], ['datasets.id'], ondelete='SET NULL'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_compliance_violations_organization_id'), 'compliance_violations', ['organization_id'], unique=False)
    op.create_index(op.f('ix_compliance_violations_dataset_id'), 'compliance_violations', ['dataset_id'], unique=False)

    # 15. access_requests
    op.create_table(
        'access_requests',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('dataset_id', sa.String(length=50), nullable=False),
        sa.Column('requester_id', sa.String(length=50), nullable=False),
        sa.Column('reason', sa.String(length=1000), nullable=False),
        sa.Column('requested_access_type', sa.String(length=50), nullable=False, server_default='read'),
        sa.Column('duration_hours', sa.Integer(), nullable=True),
        sa.Column('status', sa.String(length=50), nullable=False, server_default='pending'),
        sa.Column('approved_by_id', sa.String(length=50), nullable=True),
        sa.Column('approved_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('expires_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['dataset_id'], ['datasets.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['requester_id'], ['users.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['approved_by_id'], ['users.id'], ondelete='SET NULL'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_access_requests_organization_id'), 'access_requests', ['organization_id'], unique=False)
    op.create_index(op.f('ix_access_requests_dataset_id'), 'access_requests', ['dataset_id'], unique=False)

    # 16. access_reviews
    op.create_table(
        'access_reviews',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('dataset_id', sa.String(length=50), nullable=False),
        sa.Column('reviewer_id', sa.String(length=50), nullable=False),
        sa.Column('reviewed_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('status', sa.String(length=50), nullable=False, server_default='completed'),
        sa.Column('findings', sa.JSON(), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['dataset_id'], ['datasets.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['reviewer_id'], ['users.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_access_reviews_organization_id'), 'access_reviews', ['organization_id'], unique=False)
    op.create_index(op.f('ix_access_reviews_dataset_id'), 'access_reviews', ['dataset_id'], unique=False)

    # 17. policy_evaluations
    op.create_table(
        'policy_evaluations',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('policy_id', sa.String(length=50), nullable=False),
        sa.Column('dataset_id', sa.String(length=50), nullable=False),
        sa.Column('status', sa.String(length=50), nullable=False, server_default='compliant'),
        sa.Column('details', sa.JSON(), nullable=False),
        sa.Column('evaluated_at', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['policy_id'], ['governance_policies.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['dataset_id'], ['datasets.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_policy_evaluations_organization_id'), 'policy_evaluations', ['organization_id'], unique=False)
    op.create_index(op.f('ix_policy_evaluations_dataset_id'), 'policy_evaluations', ['dataset_id'], unique=False)

    # 18. risk_registers
    op.create_table(
        'risk_registers',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('title', sa.String(length=255), nullable=False),
        sa.Column('description', sa.String(length=1000), nullable=True),
        sa.Column('category', sa.String(length=100), nullable=False),
        sa.Column('inherent_risk_rating', sa.String(length=50), nullable=False, server_default='medium'),
        sa.Column('residual_risk_rating', sa.String(length=50), nullable=False, server_default='low'),
        sa.Column('mitigation_plan', sa.String(length=1000), nullable=True),
        sa.Column('status', sa.String(length=50), nullable=False, server_default='identified'),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_risk_registers_organization_id'), 'risk_registers', ['organization_id'], unique=False)

    # 19. audit_evidences
    op.create_table(
        'audit_evidences',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('compliance_framework_id', sa.String(length=50), nullable=True),
        sa.Column('title', sa.String(length=255), nullable=False),
        sa.Column('description', sa.String(length=1000), nullable=True),
        sa.Column('evidence_type', sa.String(length=100), nullable=False),
        sa.Column('evidence_data', sa.JSON(), nullable=False),
        sa.Column('collected_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('collected_by_id', sa.String(length=50), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['compliance_framework_id'], ['compliance_frameworks.id'], ondelete='SET NULL'),
        sa.ForeignKeyConstraint(['collected_by_id'], ['users.id'], ondelete='RESTRICT'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_audit_evidences_organization_id'), 'audit_evidences', ['organization_id'], unique=False)

    # 20. governance_recommendations
    op.create_table(
        'governance_recommendations',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('domain_id', sa.String(length=50), nullable=True),
        sa.Column('dataset_id', sa.String(length=50), nullable=True),
        sa.Column('recommendation_type', sa.String(length=100), nullable=False),
        sa.Column('title', sa.String(length=255), nullable=False),
        sa.Column('description', sa.String(length=1000), nullable=True),
        sa.Column('status', sa.String(length=50), nullable=False, server_default='pending'),
        sa.Column('suggested_action', sa.JSON(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['domain_id'], ['data_domains.id'], ondelete='SET NULL'),
        sa.ForeignKeyConstraint(['dataset_id'], ['datasets.id'], ondelete='SET NULL'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_governance_recommendations_organization_id'), 'governance_recommendations', ['organization_id'], unique=False)


def downgrade() -> None:
    op.drop_table('governance_recommendations')
    op.drop_table('audit_evidences')
    op.drop_table('risk_registers')
    op.drop_table('policy_evaluations')
    op.drop_table('access_reviews')
    op.drop_table('access_requests')
    op.drop_table('compliance_violations')
    op.drop_table('compliance_rules')
    op.drop_table('compliance_frameworks')
    op.drop_table('classification_results')
    op.drop_table('lineage_impacts')
    op.drop_table('lineage_versions')
    op.drop_table('dataset_lifecycles')
    op.drop_table('dataset_certifications')
    op.drop_table('policy_versions')
    op.drop_table('governance_policies')
    op.drop_table('data_stewards')
    op.drop_table('technical_owners')
    op.drop_table('business_owners')
    op.drop_table('data_domains')
