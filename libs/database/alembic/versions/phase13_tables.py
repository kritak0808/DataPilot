"""Phase 13 Tables

Revision ID: phase13_tables
Revises: phase12_tables
Create Date: 2026-07-20 00:00:00.000000

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision: str = 'phase13_tables'
down_revision: Union[str, None] = 'phase12_tables'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # 1. ml_experiments
    op.create_table(
        'ml_experiments',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('name', sa.String(length=255), nullable=False),
        sa.Column('description', sa.String(length=1000), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_ml_experiments_organization_id'), 'ml_experiments', ['organization_id'], unique=False)

    # 2. ml_models
    op.create_table(
        'ml_models',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('name', sa.String(length=255), nullable=False),
        sa.Column('model_type', sa.String(length=100), nullable=False),  # classification, regression, forecasting
        sa.Column('status', sa.String(length=50), nullable=False, server_default='registered'),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # 3. ml_model_versions
    op.create_table(
        'ml_model_versions',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('model_id', sa.String(length=50), nullable=False),
        sa.Column('version', sa.Integer(), nullable=False),
        sa.Column('hyperparameters', sa.JSON(), nullable=False),
        sa.Column('metrics', sa.JSON(), nullable=False),
        sa.Column('is_champion', sa.Boolean(), nullable=False, server_default='false'),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['model_id'], ['ml_models.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # 4. ml_training_runs
    op.create_table(
        'ml_training_runs',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('experiment_id', sa.String(length=50), nullable=False),
        sa.Column('status', sa.String(length=50), nullable=False),  # running, completed, failed
        sa.Column('parameters', sa.JSON(), nullable=False),
        sa.Column('metrics', sa.JSON(), nullable=True),
        sa.Column('started_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('completed_at', sa.DateTime(timezone=True), nullable=True),
        sa.ForeignKeyConstraint(['experiment_id'], ['ml_experiments.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # 5. feature_stores
    op.create_table(
        'feature_stores',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('name', sa.String(length=255), nullable=False),
        sa.Column('entity_name', sa.String(length=255), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # 6. feature_definitions
    op.create_table(
        'feature_definitions',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('feature_store_id', sa.String(length=50), nullable=False),
        sa.Column('name', sa.String(length=255), nullable=False),
        sa.Column('data_type', sa.String(length=100), nullable=False),
        sa.Column('description', sa.String(length=1000), nullable=True),
        sa.ForeignKeyConstraint(['feature_store_id'], ['feature_stores.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # 7. prediction_jobs
    op.create_table(
        'prediction_jobs',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('model_version_id', sa.String(length=50), nullable=False),
        sa.Column('status', sa.String(length=50), nullable=False),  # pending, running, completed, failed
        sa.Column('input_dataset_ref', sa.String(length=255), nullable=False),
        sa.Column('executed_at', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['model_version_id'], ['ml_model_versions.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # 8. prediction_results
    op.create_table(
        'prediction_results',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('prediction_job_id', sa.String(length=50), nullable=False),
        sa.Column('entity_id', sa.String(length=255), nullable=False),
        sa.Column('predicted_value', sa.String(length=255), nullable=False),
        sa.Column('confidence_score', sa.Float(), nullable=False),
        sa.ForeignKeyConstraint(['prediction_job_id'], ['prediction_jobs.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # 9. forecasts
    op.create_table(
        'forecasts',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('name', sa.String(length=255), nullable=False),
        sa.Column('historical_metric_ref', sa.String(length=255), nullable=False),
        sa.Column('time_horizon', sa.String(length=100), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # 10. forecast_scenarios
    op.create_table(
        'forecast_scenarios',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('forecast_id', sa.String(length=50), nullable=False),
        sa.Column('scenario_name', sa.String(length=255), nullable=False),
        sa.Column('scalar_factor', sa.Float(), nullable=False),
        sa.Column('forecast_data', sa.JSON(), nullable=False),
        sa.ForeignKeyConstraint(['forecast_id'], ['forecasts.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # 11. decision_scenarios
    op.create_table(
        'decision_scenarios',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('title', sa.String(length=255), nullable=False),
        sa.Column('variables_config', sa.JSON(), nullable=False),
        sa.Column('sensitivity_results', sa.JSON(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # 12. decision_recommendations
    op.create_table(
        'decision_recommendations',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('scenario_id', sa.String(length=50), nullable=True),
        sa.Column('title', sa.String(length=255), nullable=False),
        sa.Column('recommendation_details', sa.String(length=2000), nullable=False),
        sa.Column('estimated_roi', sa.Float(), nullable=True),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['scenario_id'], ['decision_scenarios.id'], ondelete='SET NULL'),
        sa.PrimaryKeyConstraint('id')
    )

    # 13. business_simulations
    op.create_table(
        'business_simulations',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('name', sa.String(length=255), nullable=False),
        sa.Column('risk_score', sa.Float(), nullable=False),
        sa.Column('expected_roi', sa.Float(), nullable=False),
        sa.Column('simulation_parameters', sa.JSON(), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # 14. model_metrics
    op.create_table(
        'model_metrics',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('model_version_id', sa.String(length=50), nullable=False),
        sa.Column('metric_name', sa.String(length=100), nullable=False),
        sa.Column('metric_value', sa.Float(), nullable=False),
        sa.ForeignKeyConstraint(['model_version_id'], ['ml_model_versions.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # 15. model_registries
    op.create_table(
        'model_registries',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('name', sa.String(length=255), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # 16. model_deployments
    op.create_table(
        'model_deployments',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('model_version_id', sa.String(length=50), nullable=False),
        sa.Column('deployment_target', sa.String(length=100), nullable=False),  # production, staging
        sa.Column('status', sa.String(length=50), nullable=False),
        sa.Column('deployed_at', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['model_version_id'], ['ml_model_versions.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # 17. prediction_explanations
    op.create_table(
        'prediction_explanations',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('prediction_result_id', sa.String(length=50), nullable=False),
        sa.Column('shap_values', sa.JSON(), nullable=False),
        sa.Column('lime_summary', sa.String(length=1000), nullable=True),
        sa.ForeignKeyConstraint(['prediction_result_id'], ['prediction_results.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # 18. anomaly_predictions
    op.create_table(
        'anomaly_predictions',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('entity_id', sa.String(length=255), nullable=False),
        sa.Column('anomaly_score', sa.Float(), nullable=False),
        sa.Column('detected_at', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # 19. executive_forecasts
    op.create_table(
        'executive_forecasts',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('kpi_name', sa.String(length=255), nullable=False),
        sa.Column('forecast_value', sa.Float(), nullable=False),
        sa.Column('confidence_lower', sa.Float(), nullable=False),
        sa.Column('confidence_upper', sa.Float(), nullable=False),
        sa.Column('timeframe', sa.String(length=100), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # 20. executive_recommendations
    op.create_table(
        'executive_recommendations',
        sa.Column('id', sa.String(length=50), nullable=False),
        sa.Column('organization_id', sa.String(length=50), nullable=False),
        sa.Column('title', sa.String(length=255), nullable=False),
        sa.Column('recommendation_text', sa.String(length=2000), nullable=False),
        sa.Column('strategic_priority', sa.String(length=100), nullable=False),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )


def downgrade() -> None:
    op.drop_table('executive_recommendations')
    op.drop_table('executive_forecasts')
    op.drop_table('anomaly_predictions')
    op.drop_table('prediction_explanations')
    op.drop_table('model_deployments')
    op.drop_table('model_registries')
    op.drop_table('model_metrics')
    op.drop_table('business_simulations')
    op.drop_table('decision_recommendations')
    op.drop_table('decision_scenarios')
    op.drop_table('forecast_scenarios')
    op.drop_table('forecasts')
    op.drop_table('prediction_results')
    op.drop_table('prediction_jobs')
    op.drop_table('feature_definitions')
    op.drop_table('feature_stores')
    op.drop_table('ml_training_runs')
    op.drop_table('ml_model_versions')
    op.drop_table('ml_models')
    op.drop_table('ml_experiments')
