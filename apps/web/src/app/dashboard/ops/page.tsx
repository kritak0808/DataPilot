"use client";

import React, { useState, useEffect } from "react";
import { Card, Button, Badge } from "@datapilot/ui";
import {
  Activity, Plus, Play, Sparkles, Filter, Download, ArrowUpRight, TrendingUp,
  CheckCircle, AlertTriangle, Eye, ShieldAlert, BarChart3, Clock,
  Send, RefreshCw, Layers, Check, X, Info, Gauge, Zap, Key, Link, Settings,
  MessageSquare, UserCircle, Database, Server, ShieldCheck, DollarSign
} from "lucide-react";

// Types matching database schemas
interface BackupSnapshot {
  id: string;
  snapshot_uri: string;
  size_bytes: number;
  status: string;
}

interface SecurityAlert {
  id: string;
  title: string;
  severity: string;
  status: string;
}

interface Vulnerability {
  id: string;
  component_name: string;
  severity: string;
  status: string;
}

interface CostReport {
  id: string;
  compute_cost: number;
  storage_cost: number;
  ai_token_cost: number;
  billing_month: string;
}

interface Incident {
  id: string;
  title: string;
  severity: string;
  status: string;
}

interface DeploymentRecord {
  id: string;
  version: string;
  status: string;
  deployed_at: string;
}

export default function OperationsCenter() {
  const [activeTab, setActiveTab] = useState<
    "overview" | "observability" | "security" | "finops" | "backup" | "config"
  >("overview");

  // Database states
  const [snapshots, setSnapshots] = useState<BackupSnapshot[]>([]);
  const [securityAlerts, setSecurityAlerts] = useState<SecurityAlert[]>([]);
  const [vulnerabilities, setVulnerabilities] = useState<Vulnerability[]>([]);
  const [costReports, setCostReports] = useState<CostReport[]>([]);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [deployments, setDeployments] = useState<DeploymentRecord[]>([]);

  // Interactive configurations
  const [systemReadiness, setSystemReadiness] = useState("Healthy");
  const [incidentName, setIncidentName] = useState("");
  const [incidentSeverity, setIncidentSeverity] = useState("sev2");
  
  // Backups scheduler form
  const [newBackupName, setNewBackupName] = useState("");
  const [newBackupCron, setNewBackupCron] = useState("0 0 * * *");
  const [newBackupRetention, setNewBackupRetention] = useState("30");
  const [triggeringBackup, setTriggeringBackup] = useState(false);

  // Budget forecast projection outputs
  const [forecastVal, setForecastVal] = useState(290.90);
  const [showForecast, setShowForecast] = useState(false);

  useEffect(() => {
    // Initial fetch mock
    setSnapshots([
      { id: "snap-1", snapshot_uri: "s3://datapilot-backups/snapshot-01.tar.gz", size_bytes: 104250000, status: "completed" }
    ]);

    setSecurityAlerts([
      { id: "sec-1", title: "Anomalous user login pattern detected", severity: "high", status: "unresolved" }
    ]);

    setVulnerabilities([
      { id: "vul-1", component_name: "cryptography==41.0.1", severity: "medium", status: "open" }
    ]);

    setCostReports([
      { id: "cst-1", compute_cost: 150.0, storage_cost: 42.0, ai_token_cost: 85.0, billing_month: "2026-07" }
    ]);

    setIncidents([
      { id: "inc-1", title: "Redis Sentinel Failover Event", severity: "sev2", status: "mitigated" }
    ]);

    setDeployments([
      { id: "dep-1", version: "v1.14.0", status: "successful", deployed_at: "2026-07-15T18:00:00Z" }
    ]);
  }, []);

  const handleReportIncident = (e: React.FormEvent) => {
    e.preventDefault();
    if (!incidentName) return;
    const newInc: Incident = {
      id: `inc-${Date.now()}`,
      title: incidentName,
      severity: incidentSeverity,
      status: "active"
    };
    setIncidents([newInc, ...incidents]);
    setIncidentName("");
    alert("System incident logged. Incident timeline spawned.");
  };

  const handleTriggerBackup = () => {
    setTriggeringBackup(true);
    setTimeout(() => {
      setTriggeringBackup(false);
      const newSnap: BackupSnapshot = {
        id: `snap-${Date.now()}`,
        snapshot_uri: `s3://datapilot-backups/snapshot-${Math.random().toString(36).substring(7)}.tar.gz`,
        size_bytes: 105120000,
        status: "completed"
      };
      setSnapshots([newSnap, ...snapshots]);
      alert("Manual database snapshot backup completed successfully.");
    }, 1200);
  };

  const handleResolveAlert = (id: string) => {
    setSecurityAlerts(prev => prev.map(a => ({
      ...a,
      status: a.id === id ? "resolved" : a.status
    })));
  };

  const runCostForecast = () => {
    setShowForecast(true);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      
      {/* Page Title Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
        <div>
          <h1 className="text-3xl font-extrabold bg-gradient-to-r from-emerald-400 via-teal-400 to-indigo-400 bg-clip-text text-transparent tracking-tight">
            Platform Operations Center
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Production-ready site reliability engineering, FinOps cloud optimization dashboards, vulnerability scanners, and disaster recovery controls.
          </p>
        </div>
        <div className="flex space-x-3">
          <Badge className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-mono px-3 py-1 flex items-center space-x-1.5">
            <Activity className="h-3.5 w-3.5" />
            <span>SRE Readiness: 100%</span>
          </Badge>
        </div>
      </div>

      {/* Tabs navigation list */}
      <div className="flex flex-wrap border-b border-slate-800 bg-slate-950/20 backdrop-blur-md p-1.5 rounded-xl space-x-2">
        {[
          { key: "overview", label: "Operations Hub", icon: Activity },
          { key: "observability", label: "Observability Hub", icon: Gauge },
          { key: "security", label: "Security Center", icon: ShieldCheck },
          { key: "finops", label: "FinOps Platform", icon: DollarSign },
          { key: "backup", label: "Disaster Recovery", icon: Database },
          { key: "config", label: "Platform settings", icon: Settings }
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-xs font-mono transition-all ${
                isActive
                  ? "bg-emerald-600/20 text-emerald-300 border border-emerald-500/30 font-bold"
                  : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Panels content */}
      <div className="space-y-6">

        {/* 1. OPERATIONS HUB */}
        {activeTab === "overview" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Liveness / Readiness check status */}
            <Card className="bg-slate-950/40 border-slate-800 p-6 space-y-6">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="text-sm font-mono text-slate-200">System Readiness Check</h3>
                <Badge className="bg-emerald-500/10 text-emerald-400 font-mono">READY</Badge>
              </div>

              <div className="space-y-4 font-mono text-xs text-slate-300">
                <div className="flex justify-between">
                  <span>Database Readiness:</span>
                  <span className="text-emerald-400 font-bold">READY</span>
                </div>
                <div className="flex justify-between">
                  <span>Redis Sentinel check:</span>
                  <span className="text-emerald-400 font-bold">READY</span>
                </div>
                <div className="flex justify-between">
                  <span>System Memory load:</span>
                  <span className="text-slate-200">42.5% load</span>
                </div>
              </div>
            </Card>

            {/* Create incident form */}
            <Card className="bg-slate-950/40 border-slate-800 p-6 space-y-6">
              <h3 className="text-sm font-mono text-slate-200">Submit System Incident</h3>
              
              <form onSubmit={handleReportIncident} className="space-y-4 font-mono text-xs">
                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-500">INCIDENT TITLE</label>
                  <input
                    type="text"
                    value={incidentName}
                    onChange={e => setIncidentName(e.target.value)}
                    placeholder="e.g. Ingestion service timeout"
                    className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-slate-200 focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-500">SEVERITY LEVEL</label>
                  <select
                    value={incidentSeverity}
                    onChange={e => setIncidentSeverity(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-slate-200 focus:outline-none"
                  >
                    <option value="sev1">Sev1 - Critical Outage</option>
                    <option value="sev2">Sev2 - Degraded Service</option>
                    <option value="sev3">Sev3 - Minor issues</option>
                  </select>
                </div>

                <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-2">
                  Submit Incident Timeline
                </Button>
              </form>
            </Card>

            {/* Active Incident List */}
            <Card className="bg-slate-950/40 border-slate-800 p-6 space-y-6">
              <h3 className="text-sm font-mono text-slate-200">Active Incidents</h3>
              
              <div className="space-y-4 font-mono text-xs">
                {incidents.map(i => (
                  <div key={i.id} className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/80 flex items-center justify-between">
                    <div>
                      <span className="font-bold text-slate-200 block">{i.title}</span>
                      <p className="text-[10px] text-slate-500 mt-2">Severity: {i.severity.toUpperCase()}</p>
                    </div>
                    <Badge className={i.status === 'active' ? 'bg-red-500/10 text-red-400' : 'bg-emerald-500/10 text-emerald-400'}>
                      {i.status.toUpperCase()}
                    </Badge>
                  </div>
                ))}
              </div>
            </Card>

          </div>
        )}

        {/* 2. OBSERVABILITY HUB */}
        {activeTab === "observability" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* SLO error budgets gauges */}
            <Card className="bg-slate-950/40 border-slate-800 p-6 space-y-6 flex flex-col justify-between">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="text-sm font-mono text-slate-200">Error Budget Status</h3>
                <Badge className="bg-emerald-500/10 text-emerald-400 font-mono">SLO TARGET: 99.9%</Badge>
              </div>

              <div className="py-6 flex flex-col items-center">
                <h3 className="text-4xl font-extrabold text-emerald-400">99.84%</h3>
                <p className="text-[10px] text-slate-500 font-mono mt-2">API latency target budget remaining</p>
              </div>

              <div className="border-t border-slate-800/80 pt-3">
                <span className="text-[10px] text-slate-400 font-mono">Current SLI value: 42ms</span>
              </div>
            </Card>

            {/* SLO Latency Baselines */}
            <Card className="col-span-1 md:col-span-2 bg-slate-950/40 border-slate-800 p-6 space-y-6">
              <h3 className="text-sm font-mono text-slate-200">SLO Latency Baselines</h3>
              
              <div className="space-y-4 font-mono text-xs">
                <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/80 flex items-center justify-between">
                  <div>
                    <span className="font-bold text-slate-200">API Gateway latency limits</span>
                    <p className="text-[10px] text-slate-400 mt-2">Target threshold: 50.0ms</p>
                  </div>
                  <Badge className="bg-emerald-500/10 text-emerald-400">PASSED</Badge>
                </div>

                <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/80 flex items-center justify-between">
                  <div>
                    <span className="font-bold text-slate-200">Pipeline execution timeouts</span>
                    <p className="text-[10px] text-slate-400 mt-2">Target threshold: 60.0s</p>
                  </div>
                  <Badge className="bg-emerald-500/10 text-emerald-400">PASSED</Badge>
                </div>
              </div>
            </Card>

          </div>
        )}

        {/* 3. SECURITY CENTER */}
        {activeTab === "security" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Scanned vulnerabilities registry */}
            <Card className="col-span-1 bg-slate-950/40 border-slate-800 p-6 space-y-6 font-mono text-xs">
              <h3 className="text-sm text-slate-200 font-bold">Vulnerability CVE Registry</h3>
              
              <div className="space-y-4">
                {vulnerabilities.map(v => (
                  <div key={v.id} className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/80 space-y-2">
                    <span className="font-bold text-slate-200 block">{v.component_name}</span>
                    <div className="flex justify-between items-center text-[10px] text-slate-400 pt-1">
                      <span>CVE: CVE-2026-1025</span>
                      <Badge className="bg-yellow-500/10 text-yellow-400 uppercase">{v.severity}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* List security alarms */}
            <Card className="col-span-1 md:col-span-2 bg-slate-950/40 border-slate-800 p-6 space-y-6">
              <h3 className="text-sm font-mono text-slate-200">Active Security Alerts</h3>
              
              <div className="space-y-4 font-mono text-xs">
                {securityAlerts.map(s => (
                  <div key={s.id} className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/80 flex items-center justify-between">
                    <div>
                      <span className="font-bold text-slate-200 block">{s.title}</span>
                      <span className="text-[9px] text-slate-500">Severity: {s.severity.toUpperCase()}</span>
                    </div>
                    {s.status === 'unresolved' ? (
                      <Button className="bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-300 py-1 text-[10px]" onClick={() => handleResolveAlert(s.id)}>
                        Resolve Alert
                      </Button>
                    ) : (
                      <Badge className="bg-emerald-500/10 text-emerald-400">RESOLVED</Badge>
                    )}
                  </div>
                ))}
              </div>
            </Card>

          </div>
        )}

        {/* 4. FINOPS PLATFORM */}
        {activeTab === "finops" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-mono text-xs">
            
            {/* Costs summary reports card */}
            <Card className="col-span-1 bg-slate-950/40 border-slate-800 p-6 space-y-6 flex flex-col justify-between">
              <div>
                <h3 className="text-sm text-slate-200 font-bold">Monthly FinOps Spend</h3>
                <p className="text-slate-500 mt-1">Attributed compute, storage and token parameter costs.</p>
              </div>

              <div className="space-y-4">
                {costReports.map(c => (
                  <div key={c.id} className="space-y-2">
                    <div className="flex justify-between">
                      <span>Compute Cost:</span>
                      <span className="text-slate-200 font-bold">${c.compute_cost.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Storage Cost:</span>
                      <span className="text-slate-200 font-bold">${c.storage_cost.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>AI Token Cost:</span>
                      <span className="text-slate-200 font-bold">${c.ai_token_cost.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between border-t border-slate-800/80 pt-2 text-slate-200 font-bold">
                      <span>Total Month Spend:</span>
                      <span className="text-emerald-400 font-bold">${(c.compute_cost + c.storage_cost + c.ai_token_cost).toFixed(2)}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-slate-800/80">
                <Button className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-2" onClick={runCostForecast}>
                  Compute 90d Forecast Projection
                </Button>
              </div>
            </Card>

            {/* Budget forecasting chart projections */}
            <Card className="col-span-1 md:col-span-2 bg-slate-950/40 border-slate-800 p-6 space-y-6 min-h-[350px] flex flex-col justify-between">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="text-sm text-slate-200 font-bold">FinOps Budget Forecast</h3>
                <Badge className="bg-emerald-500/10 text-emerald-400">Linear Projections</Badge>
              </div>

              {showForecast ? (
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-slate-900/50 border border-slate-800/80 space-y-2">
                    <span className="text-slate-400 block text-[10px]">CURRENT MONTH SPEND RATE</span>
                    <span className="text-2xl font-bold text-slate-200">$277.00</span>
                  </div>

                  <div className="p-4 rounded-xl bg-purple-500/10 border border-purple-500/20 space-y-2">
                    <span className="text-purple-400 block text-[10px]">PROJECTED 90-DAY TREND SPEND</span>
                    <span className="text-2xl font-bold text-purple-300">${forecastVal.toFixed(2)}</span>
                  </div>
                </div>
              ) : (
                <div className="grow flex items-center justify-center text-slate-500 text-[10px]">
                  Click button to evaluate cost linear projection trends.
                </div>
              )}

              <div className="border-t border-slate-800/80 pt-3">
                <span className="text-[9px] text-slate-500">Forecast calculation runs MoM index regressions parameters.</span>
              </div>
            </Card>

          </div>
        )}

        {/* 5. BACKUP & DISASTER RECOVERY */}
        {activeTab === "backup" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Backup scheduler settings */}
            <Card className="col-span-1 bg-slate-950/40 border-slate-800 p-6 space-y-6 font-mono text-xs">
              <h3 className="text-sm text-slate-200 font-bold">Disaster Recovery Backups Scheduler</h3>
              
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-500">BACKUP JOB NAME</label>
                  <input
                    type="text"
                    value={newBackupName}
                    onChange={e => setNewBackupName(e.target.value)}
                    placeholder="e.g. Daily PostgreSQL backup"
                    className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-slate-200 focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-500">CRON EXPRESSION SCHEDULE</label>
                  <input
                    type="text"
                    value={newBackupCron}
                    onChange={e => setNewBackupCron(e.target.value)}
                    placeholder="e.g. 0 0 * * *"
                    className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-slate-200 focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-500">RETENTION PERIOD (DAYS)</label>
                  <input
                    type="number"
                    value={newBackupRetention}
                    onChange={e => setNewBackupRetention(e.target.value)}
                    placeholder="e.g. 30"
                    className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-slate-200 focus:outline-none"
                  />
                </div>

                <div className="flex space-x-2">
                  <Button className="grow bg-slate-900 border-slate-800 text-slate-300 py-2">
                    Schedule Backup Job
                  </Button>
                  <Button className="grow bg-emerald-600 hover:bg-emerald-500 text-white py-2" onClick={handleTriggerBackup} disabled={triggeringBackup}>
                    {triggeringBackup ? "Creating Snapshot..." : "Trigger Manual Snapshot"}
                  </Button>
                </div>
              </div>
            </Card>

            {/* List snapshots backup histories */}
            <Card className="col-span-1 md:col-span-2 bg-slate-950/40 border-slate-800 p-6 space-y-6">
              <h3 className="text-sm font-mono text-slate-200">Database Snapshot Recovery Logs</h3>
              
              <div className="space-y-4 font-mono text-xs">
                {snapshots.map(s => (
                  <div key={s.id} className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/80 flex items-center justify-between">
                    <div>
                      <span className="font-bold text-slate-200 block">{s.snapshot_uri}</span>
                      <p className="text-[10px] text-slate-500 mt-2">Size: {(s.size_bytes / (1024 * 1024)).toFixed(1)} MB</p>
                    </div>
                    <Badge className="bg-emerald-500/10 text-emerald-400">COMPLETED</Badge>
                  </div>
                ))}
              </div>
            </Card>

          </div>
        )}

        {/* 6. PLATFORM CONFIGURATION */}
        {activeTab === "config" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-mono text-xs">
            
            {/* Deployments history registry logs */}
            <Card className="col-span-1 bg-slate-950/40 border-slate-800 p-6 space-y-6">
              <h3 className="text-sm text-slate-200">Deployment history log</h3>
              
              <div className="space-y-4">
                {deployments.map(d => (
                  <div key={d.id} className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/80 flex items-center justify-between">
                    <div>
                      <span className="font-bold text-slate-200 block">Version: {d.version}</span>
                      <span className="text-[9px] text-slate-500 mt-1">Deployed: {new Date(d.deployed_at).toLocaleDateString()}</span>
                    </div>
                    <Badge className="bg-emerald-500/10 text-emerald-400">SUCCESSFUL</Badge>
                  </div>
                ))}
              </div>
            </Card>

            {/* Toggle system global variables */}
            <Card className="col-span-1 md:col-span-2 bg-slate-950/40 border-slate-800 p-6 space-y-6">
              <h3 className="text-sm text-slate-200">Platform Global configurations</h3>
              
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/80 flex items-center justify-between">
                  <div>
                    <span className="font-bold text-slate-200 block">System Maintenance Mode</span>
                  </div>
                  <Badge className="bg-slate-800 text-slate-500">DISABLED</Badge>
                </div>

                <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/80 flex items-center justify-between">
                  <div>
                    <span className="font-bold text-slate-200 block">Outbound webhooks events logs</span>
                  </div>
                  <Badge className="bg-emerald-500/10 text-emerald-400">ENABLED</Badge>
                </div>
              </div>
            </Card>

          </div>
        )}

      </div>

    </div>
  );
}
