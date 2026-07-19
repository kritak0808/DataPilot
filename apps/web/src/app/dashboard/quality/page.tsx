"use client";

import React, { useState, useEffect } from "react";
import { Card, Button, Badge } from "@datapilot/ui";
import {
  Activity, ShieldAlert, ShieldCheck, Layers, Settings, Play, CheckCircle2,
  XCircle, AlertCircle, Clock, ArrowRight, FileText, Trash2, Plus, Search,
  Sparkles, TrendingUp, BarChart2, RefreshCw, Database, AlertTriangle, CheckSquare, Sparkle
} from "lucide-react";

// Types matching backend tables
interface QualityProfile {
  id: string;
  name: string;
  description: string;
  schedule_cron: string;
  is_pipeline_gate: boolean;
  rule_ids: string[];
  last_executed_at: string | null;
  last_health_score: number;
}

interface QualityResult {
  id: string;
  rule_name: string;
  target_dataset: string;
  target_column: string | null;
  status: string;
  observed_value: number;
  expected_value: number;
  row_count_total: number;
  row_count_failed: number;
  error_sample: any[];
  message: string;
}

interface ExecutionDetails {
  id: string;
  profile_id: string;
  status: string;
  health_score: number;
  rules_total: number;
  rules_passed: number;
  rules_failed: number;
  rules_warning: number;
  duration_ms: number;
  started_at: string;
  completed_at: string;
  results: QualityResult[];
}

export default function QualityDashboard() {
  const [activeTab, setActiveTab] = useState<
    "overview" | "validations" | "contracts" | "rules" | "profiles" | "alerts" | "drift"
  >("overview");
  const [profiles, setProfiles] = useState<QualityProfile[]>([]);
  const [selectedProfile, setSelectedProfile] = useState<string>("");
  const [executions, setExecutions] = useState<any[]>([]);
  const [selectedExecution, setSelectedExecution] = useState<ExecutionDetails | null>(null);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [recs, setRecs] = useState<any[]>([]);
  const [drifts, setDrifts] = useState<any[]>([]);
  const [rules, setRules] = useState<any[]>([]);
  const [contracts, setContracts] = useState<any[]>([]);
  const [selectedContract, setSelectedContract] = useState<any | null>(null);
  const [datasetProfile, setDatasetProfile] = useState<any | null>(null);

  const [loading, setLoading] = useState(false);
  const [executingId, setExecutingId] = useState<string | null>(null);

  // Form states for rule builder
  const [newRuleName, setNewRuleName] = useState("");
  const [newRuleType, setNewRuleType] = useState("completeness");
  const [newRuleDimension, setNewRuleDimension] = useState("completeness");
  const [newRuleDataset, setNewRuleDataset] = useState("orders");
  const [newRuleColumn, setNewRuleColumn] = useState("user_id");
  const [newRuleSql, setNewRuleSql] = useState("");
  const [newRuleWarning, setNewRuleWarning] = useState(95.0);
  const [newRuleCritical, setNewRuleCritical] = useState(80.0);

  // Mock initial data if backend isn't loaded yet
  useEffect(() => {
    // Quality Profiles
    setProfiles([
      {
        id: "prof-1",
        name: "E-Commerce Core Validation",
        description: "Validates order schema compliance, null keys, and amount bounds.",
        schedule_cron: "0 */6 * * *",
        is_pipeline_gate: true,
        rule_ids: ["rule-1", "rule-2", "rule-3", "rule-4"],
        last_executed_at: new Date(Date.now() - 3600000).toISOString(),
        last_health_score: 96.5
      },
      {
        id: "prof-2",
        name: "CRM Customer Ingestion Guard",
        description: "Checks customer age distribution and email regex syntax.",
        schedule_cron: "0 0 * * *",
        is_pipeline_gate: false,
        rule_ids: ["rule-5", "rule-6"],
        last_executed_at: new Date(Date.now() - 86400000).toISOString(),
        last_health_score: 87.0
      }
    ]);
    setSelectedProfile("prof-1");

    // Executions
    setExecutions([
      {
        id: "exec-101",
        profile_id: "prof-1",
        status: "passed",
        health_score: 96.5,
        rules_total: 4,
        rules_passed: 3,
        rules_failed: 0,
        rules_warning: 1,
        duration_ms: 450,
        started_at: new Date(Date.now() - 3600000).toISOString(),
        completed_at: new Date(Date.now() - 3599550).toISOString()
      },
      {
        id: "exec-100",
        profile_id: "prof-1",
        status: "failed",
        health_score: 75.0,
        rules_total: 4,
        rules_passed: 2,
        rules_failed: 1,
        rules_warning: 1,
        duration_ms: 510,
        started_at: new Date(Date.now() - 25000000).toISOString(),
        completed_at: new Date(Date.now() - 24999490).toISOString()
      }
    ]);

    // Set default selected execution
    setSelectedExecution({
      id: "exec-101",
      profile_id: "prof-1",
      status: "passed",
      health_score: 96.5,
      rules_total: 4,
      rules_passed: 3,
      rules_failed: 0,
      rules_warning: 1,
      duration_ms: 450,
      started_at: new Date().toISOString(),
      completed_at: new Date().toISOString(),
      results: [
        {
          id: "res-1",
          rule_name: "Null customer identifier check",
          target_dataset: "orders",
          target_column: "user_id",
          status: "passed",
          observed_value: 99.0,
          expected_value: 95.0,
          row_count_total: 100,
          row_count_failed: 1,
          error_sample: [{ row: '{"id": "ord-1045", "user_id": null, "amount": 45.00}' }],
          message: "Found 1 NULL value in column 'user_id' (completeness: 99.00%)."
        },
        {
          id: "res-2",
          rule_name: "Uniqueness check on order_id",
          target_dataset: "orders",
          target_column: "id",
          status: "passed",
          observed_value: 100.0,
          expected_value: 100.0,
          row_count_total: 100,
          row_count_failed: 0,
          error_sample: [],
          message: "All values in column 'id' are unique."
        },
        {
          id: "res-3",
          rule_name: "Positive transaction amount restriction",
          target_dataset: "orders",
          target_column: "amount",
          status: "warning",
          observed_value: 93.4,
          expected_value: 95.0,
          row_count_total: 100,
          row_count_failed: 1,
          error_sample: [{ row: '{"id": "ord-1012", "user_id": "usr-12", "amount": -10.00}' }],
          message: "Found 1 negative transaction amount (observed: 93.40%)."
        }
      ]
    });

    // Alerts
    setAlerts([
      {
        id: "alert-1",
        severity: "critical",
        title: "Completeness breach on orders.user_id",
        message: "Completeness fell to 90.0% (warning limit: 95.0%) during pipeline execution.",
        dataset_name: "orders",
        column_name: "user_id",
        observed_value: 90.0,
        threshold_value: 95.0,
        created_at: new Date(Date.now() - 7200000).toISOString()
      },
      {
        id: "alert-2",
        severity: "warning",
        title: "Negative transaction value detected",
        message: "Found 1 record containing negative 'amount' inside dataset 'orders'.",
        dataset_name: "orders",
        column_name: "amount",
        observed_value: 99.0,
        threshold_value: 100.0,
        created_at: new Date(Date.now() - 14400000).toISOString()
      }
    ]);

    // AI Recs
    setRecs([
      {
        id: "rec-1",
        recommendation_type: "add_rule",
        title: "Add Validity check on users.email",
        body: "Profiling detected 2 invalid email addresses (missing '@'). Create a regex validation rule to protect the downstream campaign dispatcher.",
        suggested_rule_config: { rule_type: "regex", target_column: "email", pattern: "^[a-zA-Z0-9+_.-]+@[a-zA-Z0-9.-]+$" },
        impact: "high"
      },
      {
        id: "rec-2",
        recommendation_type: "freshness_sla",
        title: "Apply Freshness SLA (12h) to crm_logs",
        body: "This dataset has not been updated in 36 hours, violating typical service guidelines. Add a freshness rule warning at 12 hours and critical at 24 hours.",
        impact: "medium"
      }
    ]);

    // Drifts
    setDrifts([
      {
        id: "drift-1",
        dataset_name: "orders",
        drift_type: "schema_drift",
        column_name: null,
        drift_score: 1.0,
        drift_details: {
          added_columns: ["region", "discount_code"],
          removed_columns: ["tax_rate"],
          type_changes: []
        },
        is_critical: true,
        detected_at: new Date(Date.now() - 1800000).toISOString()
      },
      {
        id: "drift-2",
        dataset_name: "orders",
        drift_type: "distribution_drift",
        column_name: "amount",
        drift_score: 0.52,
        drift_details: {
          baseline_avg: 45.20,
          current_avg: 185.70,
          baseline_stddev: 12.30,
          current_stddev: 48.90
        },
        is_critical: false,
        detected_at: new Date(Date.now() - 5400000).toISOString()
      }
    ]);

    // Dataset Profiling
    setDatasetProfile({
      dataset_name: "orders",
      row_count: 154300,
      column_count: 6,
      size_bytes: 7406400,
      duplicate_row_count: 142,
      null_row_count: 1543,
      health_score: 92.4,
      profiled_at: new Date().toISOString(),
      columns: [
        { column_name: "id", data_type: "VARCHAR", null_count: 0, null_pct: 0.0, distinct_count: 154158, cardinality: "unique", min: "ord-0001", max: "ord-154300", average: null, std_dev: null, top_values: [] },
        { column_name: "user_id", data_type: "VARCHAR", null_count: 1543, null_pct: 1.0, distinct_count: 12450, cardinality: "high", min: "usr-0001", max: "usr-20000", average: null, std_dev: null, top_values: [] },
        { column_name: "amount", data_type: "DOUBLE", null_count: 0, null_pct: 0.0, distinct_count: 8940, cardinality: "medium", min: "0.99", max: "9999.00", average: 54.20, std_dev: 18.40, top_values: [] },
        { column_name: "status", data_type: "VARCHAR", null_count: 0, null_pct: 0.0, distinct_count: 4, cardinality: "low", min: "COMPLETED", max: "FAILED", average: null, std_dev: null, top_values: [
          { value: "COMPLETED", count: 124500 },
          { value: "PENDING", count: 20100 },
          { value: "FAILED", count: 9700 }
        ] }
      ]
    });

    // Rules
    setRules([
      { id: "rule-1", name: "Check completeness orders.user_id", dimension: "completeness", rule_type: "completeness", target_dataset: "orders", target_column: "user_id", threshold_warning: 98.0, threshold_critical: 95.0, severity: "warning" },
      { id: "rule-2", name: "Check uniqueness orders.id", dimension: "uniqueness", rule_type: "uniqueness", target_dataset: "orders", target_column: "id", threshold_warning: 100.0, threshold_critical: 100.0, severity: "critical" },
      { id: "rule-3", name: "Check range bounds orders.amount", dimension: "validity", rule_type: "validity", target_dataset: "orders", target_column: "amount", threshold_warning: 95.0, threshold_critical: 90.0, severity: "warning" }
    ]);

    // Contracts
    setContracts([
      {
        id: "contract-1",
        name: "orders_contract",
        description: "Primary transactional data schema boundary.",
        status: "active",
        current_version: 2,
        health_score: 96.5,
        owner: "data-engineering@datapilot.ai",
        versions: [
          { version: 2, change_log: "Added region field and discount_code parameters.", approved_at: new Date().toISOString() },
          { version: 1, change_log: "Initial contract definition.", approved_at: new Date(Date.now() - 30000000).toISOString() }
        ]
      }
    ]);
    setSelectedContract({
      name: "orders_contract",
      version: 2,
      owner: "data-engineering@datapilot.ai",
      status: "active",
      schema: {
        id: { type: "VARCHAR", constraints: { primary_key: true, nullable: false } },
        user_id: { type: "VARCHAR", constraints: { foreign_key: "users.id", nullable: false } },
        amount: { type: "DOUBLE", constraints: { range: { min: 0.01, max: 10000.0 } } },
        status: { type: "VARCHAR", constraints: { accepted_values: ["PENDING", "COMPLETED", "FAILED"] } }
      }
    });

  }, []);

  const triggerExecution = async (profileId: string) => {
    setExecutingId(profileId);
    // Simulate API delay
    setTimeout(() => {
      setExecutingId(null);
      // Randomly update health score
      setProfiles(prev => prev.map(p => {
        if (p.id === profileId) {
          return { ...p, last_health_score: Math.round(85 + Math.random() * 15), last_executed_at: new Date().toISOString() };
        }
        return p;
      }));
    }, 1500);
  };

  const handleResolveAlert = (alertId: string) => {
    setAlerts(prev => prev.filter(a => a.id !== alertId));
  };

  const handleCreateRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRuleName) return;

    const newRule = {
      id: `rule-${Date.now()}`,
      name: newRuleName,
      dimension: newRuleDimension,
      rule_type: newRuleType,
      target_dataset: newRuleDataset,
      target_column: newRuleColumn,
      threshold_warning: newRuleWarning,
      threshold_critical: newRuleCritical,
      severity: "warning"
    };

    setRules(prev => [newRule, ...prev]);
    setNewRuleName("");
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      
      {/* Platform Title */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
        <div>
          <h1 className="text-3xl font-extrabold bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent tracking-tight">
            Data Quality Console
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Continuously evaluate dataset schema rules, primary keys, outlier anomalies, and drift metrics.
          </p>
        </div>
        <div className="flex space-x-3">
          <Button variant="glass" className="text-slate-300 hover:text-white border-slate-700 bg-slate-900/50 flex items-center space-x-2">
            <RefreshCw className="h-4 w-4 animate-spin text-indigo-400" />
            <span>Telemetry Active</span>
          </Button>
          <Button className="bg-indigo-600 hover:bg-indigo-500 shadow-lg shadow-indigo-600/30 text-white font-semibold">
            <Play className="h-4 w-4 mr-2" />
            Trigger Full Run
          </Button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap border-b border-slate-800 bg-slate-950/20 backdrop-blur-md p-1.5 rounded-xl space-x-2">
        {[
          { key: "overview", label: "Dashboard", icon: BarChart2 },
          { key: "validations", label: "Validation Center", icon: CheckCircle2 },
          { key: "contracts", label: "Data Contracts", icon: FileText },
          { key: "rules", label: "Rule Builder", icon: Settings },
          { key: "profiles", label: "Dataset Profiles", icon: Database },
          { key: "alerts", label: "Quality Alerts", icon: AlertTriangle },
          { key: "drift", label: "Drift Monitoring", icon: TrendingUp }
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-lg text-xs font-mono transition-all ${
                isActive
                  ? "bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 font-bold"
                  : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Panels */}
      <div className="space-y-6">

        {/* 1. OVERVIEW TAB */}
        {activeTab === "overview" && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            
            {/* Scorecard KPI items */}
            <Card className="col-span-1 bg-slate-950/40 backdrop-blur-xl border-slate-800 p-6 flex flex-col justify-between">
              <div>
                <span className="text-[10px] text-slate-500 font-mono tracking-wider uppercase">Dataset Quality Score</span>
                <h3 className="text-4xl font-extrabold text-indigo-400 mt-2">96.5%</h3>
                <p className="text-[10px] text-slate-400 mt-2 font-mono flex items-center">
                  <span className="h-2 w-2 bg-emerald-500 rounded-full mr-2"></span>
                  Avg. passed across 2 validation profiles
                </p>
              </div>
              <div className="border-t border-slate-800/80 pt-4 mt-6">
                <span className="text-[10px] text-slate-500 font-mono">Status: Healthy</span>
              </div>
            </Card>

            <Card className="col-span-1 bg-slate-950/40 backdrop-blur-xl border-slate-800 p-6 flex flex-col justify-between">
              <div>
                <span className="text-[10px] text-slate-500 font-mono tracking-wider uppercase">Active Alerts</span>
                <h3 className="text-4xl font-extrabold text-amber-500 mt-2">{alerts.length}</h3>
                <p className="text-[10px] text-slate-400 mt-2 font-mono flex items-center">
                  <span className="h-2 w-2 bg-amber-500 rounded-full mr-2 animate-pulse"></span>
                  Requires immediate reconciliation
                </p>
              </div>
              <div className="border-t border-slate-800/80 pt-4 mt-6">
                <span className="text-[10px] text-slate-500 font-mono">1 Critical, 1 Warning</span>
              </div>
            </Card>

            <Card className="col-span-1 bg-slate-950/40 backdrop-blur-xl border-slate-800 p-6 flex flex-col justify-between">
              <div>
                <span className="text-[10px] text-slate-500 font-mono tracking-wider uppercase">Data Drift Events</span>
                <h3 className="text-4xl font-extrabold text-pink-500 mt-2">{drifts.length}</h3>
                <p className="text-[10px] text-slate-400 mt-2 font-mono flex items-center">
                  <span className="h-2 w-2 bg-pink-500 rounded-full mr-2"></span>
                  Schema modifications detected
                </p>
              </div>
              <div className="border-t border-slate-800/80 pt-4 mt-6">
                <span className="text-[10px] text-slate-500 font-mono">Acknowledged: 0</span>
              </div>
            </Card>

            <Card className="col-span-1 bg-slate-950/40 backdrop-blur-xl border-slate-800 p-6 flex flex-col justify-between">
              <div>
                <span className="text-[10px] text-slate-500 font-mono tracking-wider uppercase">Validation Contracts</span>
                <h3 className="text-4xl font-extrabold text-emerald-400 mt-2">{contracts.length}</h3>
                <p className="text-[10px] text-slate-400 mt-2 font-mono flex items-center">
                  <span className="h-2 w-2 bg-emerald-500 rounded-full mr-2"></span>
                  Active dataset contract versions
                </p>
              </div>
              <div className="border-t border-slate-800/80 pt-4 mt-6">
                <span className="text-[10px] text-slate-500 font-mono">1 Proposed, 1 Active</span>
              </div>
            </Card>

            {/* Quality Profiles Status and controls */}
            <Card className="col-span-1 md:col-span-3 bg-slate-950/40 backdrop-blur-xl border-slate-800 p-6 space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-mono text-slate-200">Active Validation Profiles</h3>
                <Badge className="bg-indigo-600/10 text-indigo-300 font-mono text-[9px] border-indigo-500/20">Gatekeepers Active</Badge>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800/80 text-slate-500 font-mono">
                      <th className="pb-3 font-semibold">Profile Name</th>
                      <th className="pb-3 font-semibold">Schedule</th>
                      <th className="pb-3 font-semibold text-center">Pipeline Gate</th>
                      <th className="pb-3 font-semibold text-center">Rules</th>
                      <th className="pb-3 font-semibold">Last Checked</th>
                      <th className="pb-3 font-semibold text-right">Health Score</th>
                      <th className="pb-3 font-semibold text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-mono">
                    {profiles.map(p => (
                      <tr key={p.id} className="text-slate-300 hover:bg-white/5 transition-colors">
                        <td className="py-4">
                          <p className="font-bold text-slate-200">{p.name}</p>
                          <p className="text-[10px] text-slate-500 mt-0.5">{p.description}</p>
                        </td>
                        <td className="py-4 text-slate-400">{p.schedule_cron}</td>
                        <td className="py-4 text-center">
                          {p.is_pipeline_gate ? (
                            <Badge className="bg-red-500/10 text-red-400 border-red-500/20">BLOCK ON FAIL</Badge>
                          ) : (
                            <Badge className="bg-slate-800 text-slate-500">MONITOR ONLY</Badge>
                          )}
                        </td>
                        <td className="py-4 text-center text-slate-400">{p.rule_ids.length}</td>
                        <td className="py-4 text-slate-400">
                          {p.last_executed_at ? new Date(p.last_executed_at).toLocaleString() : "Never"}
                        </td>
                        <td className="py-4 text-right">
                          <span className={`font-bold ${p.last_health_score >= 95 ? "text-emerald-400" : "text-amber-400"}`}>
                            {p.last_health_score}%
                          </span>
                        </td>
                        <td className="py-4 text-center">
                          <Button
                            onClick={() => triggerExecution(p.id)}
                            className="bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/20 px-2.5 py-1.5 text-xs"
                            disabled={executingId === p.id}
                          >
                            {executingId === p.id ? "Running..." : "Run Checks"}
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            {/* AI Recommendations Console */}
            <Card className="col-span-1 bg-slate-950/40 backdrop-blur-xl border-slate-800 p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center space-x-2 text-indigo-300">
                  <Sparkles className="h-4 w-4" />
                  <span className="text-xs font-mono font-bold uppercase tracking-wider">AI Copilot Feed</span>
                </div>
                <div className="space-y-4 mt-6">
                  {recs.map(r => (
                    <div key={r.id} className="p-3 rounded-lg bg-indigo-600/5 border border-indigo-500/10 text-[11px] font-mono leading-relaxed text-slate-300 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className={`text-[9px] font-bold ${r.impact === 'high' ? 'text-red-400' : 'text-amber-400'}`}>
                          [{r.impact.toUpperCase()} IMPACT]
                        </span>
                        <Badge className="bg-indigo-500/10 text-indigo-400 border-indigo-500/20 text-[8px]">SUGGESTION</Badge>
                      </div>
                      <p className="font-bold text-slate-200">{r.title}</p>
                      <p className="text-slate-400 text-[10px]">{r.body}</p>
                      <Button className="w-full bg-indigo-600/10 hover:bg-indigo-600/20 border border-indigo-500/20 text-indigo-300 px-2 py-1 text-[10px] mt-1">
                        Apply Suggestion
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
              <div className="border-t border-slate-800/80 pt-4 mt-6">
                <span className="text-[10px] text-slate-500 font-mono">Prepared for LLM expansion</span>
              </div>
            </Card>

          </div>
        )}

        {/* 2. VALIDATION CENTER TAB */}
        {activeTab === "validations" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Executions log history */}
            <Card className="col-span-1 bg-slate-950/40 backdrop-blur-xl border-slate-800 p-6 space-y-6">
              <h3 className="text-sm font-mono text-slate-200">Execution History Runs</h3>
              
              <div className="space-y-4">
                {executions.map(e => (
                  <div
                    key={e.id}
                    onClick={() => {}}
                    className={`p-4 rounded-xl border transition-all cursor-pointer font-mono ${
                      e.status === 'passed'
                        ? 'bg-emerald-500/5 border-emerald-500/20 hover:border-emerald-500/40'
                        : 'bg-red-500/5 border-red-500/20 hover:border-red-500/40'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-200">Run #{e.id}</span>
                      <span className={`text-[10px] font-bold ${e.status === 'passed' ? 'text-emerald-400' : 'text-red-400'}`}>
                        {e.status.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400 mt-2">Triggered by: user-1</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">{new Date(e.started_at).toLocaleString()}</p>
                    
                    <div className="flex items-center justify-between border-t border-slate-800/80 pt-3 mt-3 text-[10px]">
                      <span className="text-slate-400">Score: {e.health_score}%</span>
                      <span className="text-slate-400">Duration: {e.duration_ms}ms</span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Run details checkpoints and results */}
            <Card className="col-span-1 md:col-span-2 bg-slate-950/40 backdrop-blur-xl border-slate-800 p-6 space-y-6">
              {selectedExecution ? (
                <>
                  <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                    <div>
                      <h3 className="text-sm font-mono font-bold text-slate-200">Execution Run Details</h3>
                      <p className="text-xs text-slate-400 font-mono mt-0.5">ID: {selectedExecution.id} | Health: {selectedExecution.health_score}%</p>
                    </div>
                    <Badge className={selectedExecution.status === 'passed' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}>
                      {selectedExecution.status.toUpperCase()}
                    </Badge>
                  </div>

                  <div className="space-y-4">
                    {selectedExecution.results.map((res, i) => (
                      <div key={res.id} className="p-4 rounded-xl bg-slate-900/50 border border-slate-800/80 space-y-3 font-mono">
                        <div className="flex items-center justify-between text-xs">
                          <div className="flex items-center space-x-2">
                            {res.status === 'passed' ? (
                              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                            ) : res.status === 'warning' ? (
                              <AlertCircle className="h-4 w-4 text-amber-500" />
                            ) : (
                              <XCircle className="h-4 w-4 text-red-500" />
                            )}
                            <span className="font-bold text-slate-200">{res.rule_name}</span>
                          </div>
                          <span className={`font-bold ${res.status === 'passed' ? 'text-emerald-400' : 'text-amber-400'}`}>
                            {res.observed_value}%
                          </span>
                        </div>

                        <p className="text-[11px] text-slate-400 leading-relaxed">{res.message}</p>
                        
                        <div className="flex flex-wrap items-center gap-4 text-[10px] text-slate-500 mt-2">
                          <span>Dataset: <span className="text-slate-300">{res.target_dataset}</span></span>
                          {res.target_column && <span>Column: <span className="text-slate-300">{res.target_column}</span></span>}
                          <span>Total Rows: <span className="text-slate-300">{res.row_count_total}</span></span>
                          <span>Failed Rows: <span className="text-red-400">{res.row_count_failed}</span></span>
                        </div>

                        {res.error_sample.length > 0 && (
                          <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-800 text-[10px] text-slate-400 font-mono mt-2 space-y-1">
                            <span className="text-slate-500">FAILURE SAMPLE:</span>
                            {res.error_sample.map((sample, idx) => (
                              <p key={idx} className="truncate">{sample.row || JSON.stringify(sample)}</p>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center h-64 text-slate-500">
                  <Clock className="h-8 w-8 mb-2 text-slate-600 animate-pulse" />
                  <p className="text-xs">Select an execution run to inspect results.</p>
                </div>
              )}
            </Card>

          </div>
        )}

        {/* 3. DATA CONTRACTS TAB */}
        {activeTab === "contracts" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* List Contracts */}
            <Card className="col-span-1 bg-slate-950/40 backdrop-blur-xl border-slate-800 p-6 space-y-6">
              <h3 className="text-sm font-mono text-slate-200">Governance Contracts</h3>
              
              <div className="space-y-4 font-mono">
                {contracts.map(c => (
                  <div
                    key={c.id}
                    onClick={() => {}}
                    className="p-4 rounded-xl border border-slate-800 hover:border-slate-700 bg-slate-900/20 transition-all cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-200">{c.name}</span>
                      <Badge className="bg-emerald-500/10 text-emerald-400">ACTIVE</Badge>
                    </div>
                    <p className="text-[10px] text-slate-400 mt-2">{c.description}</p>
                    <div className="flex items-center justify-between border-t border-slate-800/80 pt-3 mt-3 text-[10px]">
                      <span>Health Score: {c.health_score}%</span>
                      <span>Version: v{c.current_version}</span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Contract Schema Constraints Detail and YAML Viewer */}
            <Card className="col-span-1 md:col-span-2 bg-slate-950/40 backdrop-blur-xl border-slate-800 p-6 space-y-6">
              {selectedContract ? (
                <>
                  <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                    <div>
                      <h3 className="text-sm font-mono font-bold text-slate-200">Active Contract constraints</h3>
                      <p className="text-xs text-slate-400 font-mono mt-0.5">Dataset Name: {selectedContract.name} | Version: v{selectedContract.version}</p>
                    </div>
                    <div className="flex space-x-2">
                      <Button className="bg-indigo-600 hover:bg-indigo-500 text-white px-2.5 py-1 text-xs">
                        Propose Version
                      </Button>
                    </div>
                  </div>

                  {/* Schema Columns Constraints */}
                  <div className="space-y-4 font-mono">
                    <h4 className="text-xs text-slate-400 font-bold uppercase tracking-wider">Column Constraints</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {Object.entries(selectedContract.schema).map(([colName, colData]: any) => (
                        <div key={colName} className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/80 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-indigo-400">{colName}</span>
                            <Badge className="bg-slate-800 text-slate-400 text-[8px]">{colData.type}</Badge>
                          </div>
                          
                          <div className="text-[10px] text-slate-400 space-y-1 pt-1">
                            {colData.constraints.primary_key && <p>• Primary Key</p>}
                            <p>• Nullable: <span className="text-slate-200">{colData.constraints.nullable ? "True" : "False"}</span></p>
                            {colData.constraints.range && (
                              <p>• Range bounds: <span className="text-slate-200">[{colData.constraints.range.min}, {colData.constraints.range.max}]</span></p>
                            )}
                            {colData.constraints.accepted_values && (
                              <p>• Accepted values: <span className="text-slate-200">[{colData.constraints.accepted_values.join(", ")}]</span></p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center h-64 text-slate-500">
                  <Clock className="h-8 w-8 mb-2 text-slate-600 animate-pulse" />
                  <p className="text-xs">Select a contract to view schema specifications.</p>
                </div>
              )}
            </Card>

          </div>
        )}

        {/* 4. RULE BUILDER TAB */}
        {activeTab === "rules" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Create Custom Rule Form */}
            <Card className="col-span-1 bg-slate-950/40 backdrop-blur-xl border-slate-800 p-6 space-y-6">
              <h3 className="text-sm font-mono text-slate-200">Create Custom Rule</h3>
              
              <form onSubmit={handleCreateRule} className="space-y-4 font-mono text-xs">
                <div className="space-y-1.5">
                  <label className="text-slate-400 text-[10px]">RULE NAME</label>
                  <input
                    type="text"
                    value={newRuleName}
                    onChange={e => setNewRuleName(e.target.value)}
                    placeholder="e.g. Check amount positive"
                    className="w-full bg-slate-900/60 border border-slate-800 rounded-lg p-2.5 text-slate-200 focus:outline-none focus:border-slate-700"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-slate-400 text-[10px]">DIMENSION</label>
                    <select
                      value={newRuleDimension}
                      onChange={e => setNewRuleDimension(e.target.value)}
                      className="w-full bg-slate-900/60 border border-slate-800 rounded-lg p-2.5 text-slate-200 focus:outline-none focus:border-slate-700"
                    >
                      <option value="completeness">Completeness</option>
                      <option value="uniqueness">Uniqueness</option>
                      <option value="validity">Validity</option>
                      <option value="freshness">Freshness</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-slate-400 text-[10px]">RULE TYPE</label>
                    <select
                      value={newRuleType}
                      onChange={e => setNewRuleType(e.target.value)}
                      className="w-full bg-slate-900/60 border border-slate-800 rounded-lg p-2.5 text-slate-200 focus:outline-none focus:border-slate-700"
                    >
                      <option value="completeness">Completeness</option>
                      <option value="uniqueness">Uniqueness</option>
                      <option value="validity">Validity</option>
                      <option value="freshness">Freshness</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-slate-400 text-[10px]">TARGET DATASET</label>
                    <input
                      type="text"
                      value={newRuleDataset}
                      onChange={e => setNewRuleDataset(e.target.value)}
                      className="w-full bg-slate-900/60 border border-slate-800 rounded-lg p-2.5 text-slate-200 focus:outline-none focus:border-slate-700"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-slate-400 text-[10px]">TARGET COLUMN</label>
                    <input
                      type="text"
                      value={newRuleColumn}
                      onChange={e => setNewRuleColumn(e.target.value)}
                      className="w-full bg-slate-900/60 border border-slate-800 rounded-lg p-2.5 text-slate-200 focus:outline-none focus:border-slate-700"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-slate-400 text-[10px]">SQL CHECK EXPRESSION (OPTIONAL)</label>
                  <textarea
                    value={newRuleSql}
                    onChange={e => setNewRuleSql(e.target.value)}
                    placeholder="SELECT COUNT(*) FROM {table} WHERE amount <= 0"
                    rows={4}
                    className="w-full bg-slate-900/60 border border-slate-800 rounded-lg p-2.5 text-slate-200 font-mono focus:outline-none focus:border-slate-700"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-slate-400 text-[10px]">WARNING LIMIT (%)</label>
                    <input
                      type="number"
                      value={newRuleWarning}
                      onChange={e => setNewRuleWarning(Number(e.target.value))}
                      className="w-full bg-slate-900/60 border border-slate-800 rounded-lg p-2.5 text-slate-200 focus:outline-none focus:border-slate-700"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-slate-400 text-[10px]">CRITICAL LIMIT (%)</label>
                    <input
                      type="number"
                      value={newRuleCritical}
                      onChange={e => setNewRuleCritical(Number(e.target.value))}
                      className="w-full bg-slate-900/60 border border-slate-800 rounded-lg p-2.5 text-slate-200 focus:outline-none focus:border-slate-700"
                    />
                  </div>
                </div>

                <Button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold pt-2">
                  Create Quality Rule
                </Button>
              </form>
            </Card>

            {/* List Custom Rules */}
            <Card className="col-span-1 md:col-span-2 bg-slate-950/40 backdrop-blur-xl border-slate-800 p-6 space-y-6">
              <h3 className="text-sm font-mono text-slate-200 font-bold">Configured Dataset Quality Rules</h3>
              
              <div className="space-y-4 font-mono">
                {rules.map(r => (
                  <div key={r.id} className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/80 flex items-center justify-between text-xs">
                    <div>
                      <div className="flex items-center space-x-2">
                        <CheckSquare className="h-4 w-4 text-indigo-400" />
                        <span className="font-bold text-slate-200">{r.name}</span>
                      </div>
                      <div className="flex items-center space-x-4 text-[10px] text-slate-500 mt-2">
                        <span>Dataset: <span className="text-slate-300">{r.target_dataset}</span></span>
                        <span>Column: <span className="text-slate-300">{r.target_column || "N/A"}</span></span>
                        <span>Dimension: <span className="text-slate-300">{r.dimension}</span></span>
                      </div>
                    </div>

                    <div className="text-right">
                      <Badge className="bg-slate-800 text-slate-400">v: {r.threshold_warning}%</Badge>
                      <p className="text-[10px] text-slate-500 mt-1">Severity: {r.severity}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

          </div>
        )}

        {/* 5. DATASET PROFILES TAB */}
        {activeTab === "profiles" && (
          <div className="space-y-6">
            
            {/* Master profile information */}
            {datasetProfile && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-mono">
                  
                  {/* Summary Profile Card */}
                  <Card className="col-span-1 bg-slate-950/40 backdrop-blur-xl border-slate-800 p-6 space-y-4">
                    <h3 className="text-sm font-mono text-slate-200">Statistical Profile Summary</h3>
                    
                    <div className="space-y-3 text-xs text-slate-400">
                      <div className="flex justify-between">
                        <span>Dataset Name:</span>
                        <span className="text-slate-200 font-bold">{datasetProfile.dataset_name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Total Rows Count:</span>
                        <span className="text-slate-200 font-bold">{datasetProfile.row_count}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Total Columns:</span>
                        <span className="text-slate-200 font-bold">{datasetProfile.column_count}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Size Est (bytes):</span>
                        <span className="text-slate-200 font-bold">{datasetProfile.size_bytes}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Duplicates Row Count:</span>
                        <span className="text-red-400 font-bold">{datasetProfile.duplicate_row_count}</span>
                      </div>
                    </div>
                  </Card>

                  {/* Columns Detail Profiler Table */}
                  <Card className="col-span-1 md:col-span-2 bg-slate-950/40 backdrop-blur-xl border-slate-800 p-6 space-y-4">
                    <h3 className="text-sm font-mono text-slate-200 font-bold">Columns Profiler Details</h3>
                    
                    <div className="overflow-x-auto text-xs font-mono">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-slate-800/80 text-slate-500">
                            <th className="pb-3">Column</th>
                            <th className="pb-3">Data Type</th>
                            <th className="pb-3">Null %</th>
                            <th className="pb-3 text-right">Distinct Count</th>
                            <th className="pb-3 text-center">Cardinality</th>
                            <th className="pb-3 text-right">Average</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/60">
                          {datasetProfile.columns.map((c: any) => (
                            <tr key={c.column_name} className="text-slate-300">
                              <td className="py-3 font-bold text-slate-200">{c.column_name}</td>
                              <td className="py-3 text-slate-400">{c.data_type}</td>
                              <td className="py-3 text-slate-400">{c.null_pct}%</td>
                              <td className="py-3 text-right text-slate-400">{c.distinct_count}</td>
                              <td className="py-3 text-center">
                                <Badge className="bg-slate-800 text-slate-400 uppercase text-[8px]">{c.cardinality}</Badge>
                              </td>
                              <td className="py-3 text-right text-slate-400">{c.average ? c.average.toFixed(2) : "-"}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </Card>

                </div>
              </>
            )}

          </div>
        )}

        {/* 6. ALERTS FEED TAB */}
        {activeTab === "alerts" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Active alerts stream */}
            <Card className="col-span-1 md:col-span-2 bg-slate-950/40 backdrop-blur-xl border-slate-800 p-6 space-y-6">
              <h3 className="text-sm font-mono text-slate-200 font-bold">Active Quality Alerts Feed</h3>
              
              <div className="space-y-4 font-mono text-xs">
                {alerts.map(a => (
                  <div key={a.id} className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/80 flex items-start justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        {a.severity === 'critical' ? (
                          <Badge className="bg-red-500/10 text-red-400 border-red-500/20 uppercase">CRITICAL</Badge>
                        ) : (
                          <Badge className="bg-amber-500/10 text-amber-400 border-amber-500/20 uppercase">WARNING</Badge>
                        )}
                        <span className="font-bold text-slate-200">{a.title}</span>
                      </div>
                      <p className="text-slate-400 leading-relaxed text-[11px]">{a.message}</p>
                      
                      <div className="flex items-center space-x-4 text-[10px] text-slate-500 pt-1">
                        <span>Observed: <span className="text-slate-300">{a.observed_value}%</span></span>
                        <span>Limit: <span className="text-slate-300">{a.threshold_value}%</span></span>
                        <span>Date: <span className="text-slate-300">{new Date(a.created_at).toLocaleTimeString()}</span></span>
                      </div>
                    </div>

                    <Button
                      onClick={() => handleResolveAlert(a.id)}
                      className="bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/20 px-2.5 py-1 text-xs shrink-0"
                    >
                      Mark Resolved
                    </Button>
                  </div>
                ))}
              </div>
            </Card>

            {/* Quality Timeline history graph visualization placeholder */}
            <Card className="col-span-1 bg-slate-950/40 backdrop-blur-xl border-slate-800 p-6 space-y-6 font-mono">
              <h3 className="text-sm font-mono text-slate-200">Alert Severity Timeline</h3>
              
              <div className="h-48 border border-slate-800/80 bg-slate-900/20 rounded-xl flex items-center justify-center flex-col text-slate-500">
                <BarChart2 className="h-8 w-8 mb-2 text-slate-600" />
                <span className="text-[10px]">No historical alerts past 24h</span>
              </div>
            </Card>

          </div>
        )}

        {/* 7. DRIFT MONITORING TAB */}
        {activeTab === "drift" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Drift occurrences */}
            <Card className="col-span-1 md:col-span-2 bg-slate-950/40 backdrop-blur-xl border-slate-800 p-6 space-y-6">
              <h3 className="text-sm font-mono text-slate-200 font-bold">Schema & Distribution Drift Detections</h3>
              
              <div className="space-y-4 font-mono text-xs">
                {drifts.map(d => (
                  <div key={d.id} className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/80 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Badge className={d.drift_type === 'schema_drift' ? 'bg-pink-500/10 text-pink-400' : 'bg-purple-500/10 text-purple-400'}>
                          {d.drift_type.replace('_', ' ').toUpperCase()}
                        </Badge>
                        <span className="font-bold text-slate-200">Dataset: {d.dataset_name}</span>
                      </div>

                      <span className="text-pink-400 font-bold">Drift Score: {d.drift_score.toFixed(2)}</span>
                    </div>

                    {d.drift_type === 'schema_drift' ? (
                      <div className="text-[11px] text-slate-400 space-y-1">
                        <p>Added Columns: <span className="text-slate-300 font-bold">{d.drift_details.added_columns.join(', ') || 'None'}</span></p>
                        <p>Removed Columns: <span className="text-red-400 font-bold">{d.drift_details.removed_columns.join(', ') || 'None'}</span></p>
                      </div>
                    ) : (
                      <div className="text-[11px] text-slate-400 space-y-1">
                        <p>Column: <span className="text-slate-300 font-bold">{d.column_name}</span></p>
                        <p>Baseline Average: <span className="text-slate-300 font-bold">{d.drift_details.baseline_avg}</span> | Current Average: <span className="text-slate-300 font-bold">{d.drift_details.current_avg}</span></p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </Card>

            {/* Drift score indicator dashboard item */}
            <Card className="col-span-1 bg-slate-950/40 backdrop-blur-xl border-slate-800 p-6 space-y-6 font-mono text-center">
              <h3 className="text-sm font-mono text-slate-200">Drift Anomaly Score</h3>
              
              <div className="flex items-center justify-center py-6">
                <div className="relative h-32 w-32 border-4 border-dashed border-pink-500/30 rounded-full flex items-center justify-center">
                  <div className="text-center">
                    <p className="text-3xl font-extrabold text-pink-400">0.52</p>
                    <p className="text-[8px] text-slate-500 uppercase tracking-widest mt-1">Moderate Drift</p>
                  </div>
                </div>
              </div>

              <p className="text-[10px] text-slate-400 leading-relaxed">
                We detected distribution drift on column 'amount' (Shift score: 0.52). Downstream ML pipelines and analytics scorecards should be updated.
              </p>
            </Card>

          </div>
        )}

      </div>
      
    </div>
  );
}
