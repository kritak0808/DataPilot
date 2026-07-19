"use client";

import React, { useState, useEffect } from "react";
import { Card, Button, Badge } from "@datapilot/ui";
import {
  Shield, Activity, Settings, Users, ShieldAlert, Key, Globe, Eye,
  Clock, Plus, CheckCircle2, AlertTriangle, AlertCircle, Sparkles,
  Search, Filter, ZoomIn, ZoomOut, Maximize, FileText, ChevronRight,
  TrendingUp, Send, Check, X, ShieldOff, HeartPulse
} from "lucide-react";

// Types matching database schemas
interface DataDomain {
  id: string;
  name: string;
  description: string;
  health_score: number;
}

interface GovernancePolicy {
  id: string;
  name: string;
  description: string;
  policy_type: string;
  is_active: boolean;
  severity: string;
}

interface AccessRequest {
  id: string;
  dataset: string;
  requester: string;
  reason: string;
  status: string;
  expires_at: string | null;
}

interface ClassificationResult {
  id: string;
  column_name: string;
  classification: string;
  confidence_score: number;
  classified_by: string;
}

interface ComplianceViolation {
  id: string;
  framework: string;
  rule: string;
  status: string;
  severity: string;
  detected_at: string;
}

interface RiskEntry {
  id: string;
  title: string;
  category: string;
  inherent: string;
  residual: string;
  status: string;
}

export default function GovernanceDashboard() {
  const [activeTab, setActiveTab] = useState<
    "overview" | "lineage" | "compliance" | "policies" | "access" | "classification" | "risks" | "certifications" | "copilot"
  >("overview");

  const [domains, setDomains] = useState<DataDomain[]>([]);
  const [policies, setPolicies] = useState<GovernancePolicy[]>([]);
  const [accessRequests, setAccessRequests] = useState<AccessRequest[]>([]);
  const [classifications, setClassifications] = useState<ClassificationResult[]>([]);
  const [violations, setViolations] = useState<ComplianceViolation[]>([]);
  const [risks, setRisks] = useState<RiskEntry[]>([]);
  const [certifications, setCertifications] = useState<any[]>([]);

  // Form states
  const [reqDataset, setReqDataset] = useState("users_core");
  const [reqReason, setReqReason] = useState("");
  const [reqAccessType, setReqAccessType] = useState("read");
  const [reqDuration, setReqDuration] = useState(24);

  const [certDataset, setCertDataset] = useState("users_core");
  const [certLevel, setCertLevel] = useState("gold");
  const [certDuration, setCertDuration] = useState(365);

  const [policyName, setPolicyName] = useState("");
  const [policyType, setPolicyType] = useState("classification");
  const [policySeverity, setPolicySeverity] = useState("warning");

  const [copilotResponse, setCopilotResponse] = useState<any>(null);
  const [copilotLoading, setCopilotLoading] = useState(false);

  // Lineage Graph State
  const [zoomLevel, setZoomLevel] = useState(1.0);
  const [lineageSearch, setLineageSearch] = useState("");

  useEffect(() => {
    // Domains
    setDomains([
      { id: "dom-1", name: "Customer Analytics Domain", description: "All telemetry, metrics, and profiles regarding client accounts.", health_score: 96.4 },
      { id: "dom-2", name: "Financial Invoicing Domain", description: "Transactional sales, logs, ledger records and currency rates.", health_score: 88.0 }
    ]);

    // Policies
    setPolicies([
      { id: "pol-1", name: "PII Security Safeguard Policy", description: "Blocks raw access to customer identification records without encryption keys.", policy_type: "classification", is_active: true, severity: "critical" },
      { id: "pol-2", name: "Analytical Retention SLA", description: "Deletes temporary logging files after 90 days maximum.", policy_type: "retention", is_active: true, severity: "warning" }
    ]);

    // Access Requests
    setAccessRequests([
      { id: "req-101", dataset: "users_core", requester: "analyst-1@datapilot.ai", reason: "Querying demographic patterns for the Q3 campaign dispatch.", status: "pending", expires_at: null },
      { id: "req-100", dataset: "invoices_ledgers", requester: "engineer-2@datapilot.ai", reason: "Investigating credit discrepancies on aggregate totals.", status: "approved", expires_at: new Date(Date.now() + 86400000).toISOString() }
    ]);

    // Classifications
    setClassifications([
      { id: "cls-1", column_name: "email", classification: "PII", confidence_score: 0.95, classified_by: "system" },
      { id: "cls-2", column_name: "password", classification: "SPI", confidence_score: 0.99, classified_by: "system" },
      { id: "cls-3", column_name: "credit_card", classification: "Financial", confidence_score: 0.90, classified_by: "system" },
      { id: "cls-4", column_name: "user_id", classification: "Operational", confidence_score: 1.0, classified_by: "manual" }
    ]);

    // Violations
    setViolations([
      { id: "viol-1", framework: "GDPR", rule: "Security of processing (Art 32)", status: "open", severity: "critical", detected_at: new Date(Date.now() - 3600000).toISOString() },
      { id: "viol-2", framework: "SOC2", rule: "Access control systems", status: "mitigated", severity: "high", detected_at: new Date(Date.now() - 86400000).toISOString() }
    ]);

    // Risks
    setRisks([
      { id: "risk-1", title: "Unencrypted customer emails exposed", category: "compliance", inherent: "high", residual: "medium", status: "identified" },
      { id: "risk-2", title: "Database credentials stored in plain logs", category: "security", inherent: "critical", residual: "low", status: "mitigated" }
    ]);

    // Certifications
    setCertifications([
      { id: "cert-1", dataset: "users_core", level: "gold", certified_by: "admin@datapilot.ai", expires_at: new Date(Date.now() + 31536000000).toISOString() },
      { id: "cert-2", dataset: "orders_clean", level: "silver", certified_by: "lead-steward@datapilot.ai", expires_at: new Date(Date.now() + 15552000000).toISOString() }
    ]);
  }, []);

  const handleCreatePolicy = (e: React.FormEvent) => {
    e.preventDefault();
    if (!policyName) return;

    const newPol: GovernancePolicy = {
      id: `pol-${Date.now()}`,
      name: policyName,
      description: "Policy created via Governance Manager Console.",
      policy_type: policyType,
      is_active: true,
      severity: policySeverity
    };

    setPolicies([newPol, ...policies]);
    setPolicyName("");
  };

  const handleRequestAccess = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reqReason) return;

    const newReq: AccessRequest = {
      id: `req-${Date.now()}`,
      dataset: reqDataset,
      requester: "admin@datapilot.ai",
      reason: reqReason,
      status: "pending",
      expires_at: null
    };

    setAccessRequests([newReq, ...accessRequests]);
    setReqReason("");
  };

  const handleApproveRequest = (id: string, approved: boolean) => {
    setAccessRequests(prev => prev.map(r => {
      if (r.id === id) {
        return {
          ...r,
          status: approved ? "approved" : "rejected",
          expires_at: approved ? new Date(Date.now() + 3600000 * 24).toISOString() : null
        };
      }
      return r;
    }));
  };

  const handleClassOverride = (id: string, newClass: string) => {
    setClassifications(prev => prev.map(c => {
      if (c.id === id) {
        return { ...c, classification: newClass, confidence_score: 1.0, classified_by: "manual_override" };
      }
      return c;
    }));
  };

  const handleAddCert = (e: React.FormEvent) => {
    e.preventDefault();
    const newCert = {
      id: `cert-${Date.now()}`,
      dataset: certDataset,
      level: certLevel,
      certified_by: "admin@datapilot.ai",
      expires_at: new Date(Date.now() + 86400000 * certDuration).toISOString()
    };
    setCertifications([newCert, ...certifications]);
  };

  const callCopilot = async (action: string) => {
    setCopilotLoading(true);
    // Simulate API delay
    setTimeout(() => {
      setCopilotLoading(false);
      if (action === "lineage") {
        setCopilotResponse({
          title: "Lineage Analysis Summary",
          explanation: "Dataset 'users_core' functions as the upstream source. Modifying the schema of column 'email' will trigger field exceptions in downstream spark job 'agg_users_spark' and invalidate reports on 'KPI Dashboard'."
        });
      } else if (action === "compliance") {
        setCopilotResponse({
          title: "GDPR Compliance Evaluation",
          explanation: "The dataset contains unmasked column 'email' classified as PII. Article 32 requires technical safeguards. Suggest applying masking policy 'pol-1' to anonymize values."
        });
      } else {
        setCopilotResponse({
          title: "Risk Profile Assessment",
          explanation: "Inherent risk is Critical due to credit-card classifications. By enforcing policies (pol-1) and reviews, the residual risk score decreases to Low."
        });
      }
    }, 1000);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      
      {/* Page Title */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
        <div>
          <h1 className="text-3xl font-extrabold bg-gradient-to-r from-teal-400 via-emerald-400 to-indigo-400 bg-clip-text text-transparent tracking-tight">
            Data Governance Center
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Manage data domains, business policies, compliance frameworks, access requests, and lineage visualization.
          </p>
        </div>
        <div className="flex space-x-3">
          <Badge className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-mono flex items-center space-x-1.5 px-3 py-1">
            <HeartPulse className="h-3 w-3 animate-pulse" />
            <span>Governance Health: 92.4%</span>
          </Badge>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap border-b border-slate-800 bg-slate-950/20 backdrop-blur-md p-1.5 rounded-xl space-x-2">
        {[
          { key: "overview", label: "Dashboard", icon: Shield },
          { key: "lineage", label: "Lineage Explorer", icon: Activity },
          { key: "compliance", label: "Compliance frameworks", icon: Globe },
          { key: "policies", label: "Policy Manager", icon: Settings },
          { key: "access", label: "Access Requests", icon: Key },
          { key: "classification", label: "PII Classification", icon: Eye },
          { key: "risks", label: "Risk Register", icon: ShieldAlert },
          { key: "certifications", label: "Dataset Certification", icon: CheckCircle2 },
          { key: "copilot", label: "AI Governance Copilot", icon: Sparkles }
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => {
                setActiveTab(tab.key as any);
                setCopilotResponse(null);
              }}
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

      {/* Tabs panels */}
      <div className="space-y-6">

        {/* 1. DASHBOARD OVERVIEW */}
        {activeTab === "overview" && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            
            {/* KPI Metrics */}
            <Card className="bg-slate-950/40 border-slate-800 p-6 flex flex-col justify-between">
              <div>
                <span className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">Governance Health</span>
                <h3 className="text-4xl font-extrabold text-emerald-400 mt-2">92.4%</h3>
                <p className="text-[10px] text-slate-400 mt-2 font-mono">
                  Average score across 2 data domains
                </p>
              </div>
              <div className="border-t border-slate-800/80 pt-4 mt-6">
                <span className="text-[10px] text-slate-500 font-mono">Status: Excellent</span>
              </div>
            </Card>

            <Card className="bg-slate-950/40 border-slate-800 p-6 flex flex-col justify-between">
              <div>
                <span className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">Compliance Violations</span>
                <h3 className="text-4xl font-extrabold text-red-400 mt-2">
                  {violations.filter(v => v.status === 'open').length}
                </h3>
                <p className="text-[10px] text-slate-400 mt-2 font-mono">
                  1 GDPR violation requires mitigation
                </p>
              </div>
              <div className="border-t border-slate-800/80 pt-4 mt-6">
                <span className="text-[10px] text-slate-500 font-mono">Critical priority</span>
              </div>
            </Card>

            <Card className="bg-slate-950/40 border-slate-800 p-6 flex flex-col justify-between">
              <div>
                <span className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">Pending Access Requests</span>
                <h3 className="text-4xl font-extrabold text-amber-400 mt-2">
                  {accessRequests.filter(r => r.status === 'pending').length}
                </h3>
                <p className="text-[10px] text-slate-400 mt-2 font-mono">
                  Requests seeking database credentials
                </p>
              </div>
              <div className="border-t border-slate-800/80 pt-4 mt-6">
                <span className="text-[10px] text-slate-500 font-mono">Awaiting reviewer action</span>
              </div>
            </Card>

            <Card className="bg-slate-950/40 border-slate-800 p-6 flex flex-col justify-between">
              <div>
                <span className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">Certified Datasets</span>
                <h3 className="text-4xl font-extrabold text-indigo-400 mt-2">{certifications.length}</h3>
                <p className="text-[10px] text-slate-400 mt-2 font-mono">
                  Endorsed gold/silver clean schemas
                </p>
              </div>
              <div className="border-t border-slate-800/80 pt-4 mt-6">
                <span className="text-[10px] text-slate-500 font-mono">1 Gold, 1 Silver badge</span>
              </div>
            </Card>

            {/* Domains Table */}
            <Card className="col-span-1 md:col-span-3 bg-slate-950/40 border-slate-800 p-6 space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-mono text-slate-200">Data Domains Status</h3>
                <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 text-[9px] font-mono">Active Boundaries</Badge>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800/80 text-slate-500 font-mono">
                      <th className="pb-3">Domain Name</th>
                      <th className="pb-3">Description</th>
                      <th className="pb-3 text-right">Health Score</th>
                      <th className="pb-3 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-mono">
                    {domains.map(d => (
                      <tr key={d.id} className="text-slate-300 hover:bg-white/5 transition-colors">
                        <td className="py-4 font-bold text-slate-200">{d.name}</td>
                        <td className="py-4 text-slate-400 max-w-xs truncate">{d.description}</td>
                        <td className="py-4 text-right">
                          <span className={`font-bold ${d.health_score >= 95 ? "text-emerald-400" : "text-amber-400"}`}>
                            {d.health_score}%
                          </span>
                        </td>
                        <td className="py-4 text-center">
                          {d.health_score >= 95 ? (
                            <Badge className="bg-emerald-500/10 text-emerald-400">HEALTHY</Badge>
                          ) : (
                            <Badge className="bg-amber-500/10 text-amber-400">GAP DETECTED</Badge>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            {/* Certification Checklist */}
            <Card className="col-span-1 bg-slate-950/40 border-slate-800 p-6 space-y-4">
              <h3 className="text-sm font-mono text-slate-200">Governance Checklist</h3>
              <div className="space-y-3 font-mono text-xs">
                <div className="flex items-center space-x-2 text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Roles permissions set</span>
                </div>
                <div className="flex items-center space-x-2 text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>PII classification active</span>
                </div>
                <div className="flex items-center space-x-2 text-amber-500">
                  <AlertTriangle className="h-4 w-4" />
                  <span>1 Pending GDPR audit</span>
                </div>
                <div className="flex items-center space-x-2 text-slate-500">
                  <Clock className="h-4 w-4" />
                  <span>90-day review timeline</span>
                </div>
              </div>
            </Card>

          </div>
        )}

        {/* 2. ADVANCED DATA LINEAGE */}
        {activeTab === "lineage" && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            
            {/* Dependency Graph Area */}
            <Card className="col-span-1 md:col-span-3 bg-slate-950/40 border-slate-800 p-6 space-y-4 flex flex-col justify-between min-h-[450px]">
              
              {/* Controls */}
              <div className="flex flex-wrap items-center justify-between border-b border-slate-800 pb-3 gap-2">
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-mono text-slate-300">Dataset:</span>
                  <select className="bg-slate-900 border border-slate-800 text-xs font-mono rounded px-2 py-1 text-slate-200">
                    <option value="users_core">users_core</option>
                    <option value="orders_raw">orders_raw</option>
                  </select>
                </div>

                <div className="flex items-center space-x-2">
                  <Button className="bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-300 px-2.5 py-1 text-xs" onClick={() => setZoomLevel(z => Math.max(0.5, z - 0.1))}>
                    <ZoomOut className="h-3.5 w-3.5" />
                  </Button>
                  <span className="text-xs font-mono text-slate-400">{Math.round(zoomLevel * 100)}%</span>
                  <Button className="bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-300 px-2.5 py-1 text-xs" onClick={() => setZoomLevel(z => Math.min(1.5, z + 0.1))}>
                    <ZoomIn className="h-3.5 w-3.5" />
                  </Button>
                  <Button className="bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-300 px-2.5 py-1 text-xs" onClick={() => setZoomLevel(1.0)}>
                    <Maximize className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>

              {/* Graphic Flow Layout */}
              <div className="relative flex items-center justify-center grow overflow-auto p-4" style={{ transform: `scale(${zoomLevel})`, transformOrigin: 'center center', transition: 'transform 0.15s ease' }}>
                <div className="flex items-center space-x-8 font-mono text-xs">
                  
                  {/* Node 1 */}
                  <div className="p-3 bg-indigo-950/30 border border-indigo-500/30 rounded-xl text-center min-w-[120px]">
                    <Badge className="bg-indigo-500/10 text-indigo-400 mb-1">DATASET</Badge>
                    <p className="font-bold text-slate-200">users_core</p>
                  </div>
                  
                  <ChevronRight className="h-4 w-4 text-slate-600 shrink-0" />

                  {/* Node 2 */}
                  <div className="p-3 bg-teal-950/30 border border-teal-500/30 rounded-xl text-center min-w-[120px]">
                    <Badge className="bg-teal-500/10 text-teal-400 mb-1">PIPELINE</Badge>
                    <p className="font-bold text-slate-200">ingest_users</p>
                  </div>

                  <ChevronRight className="h-4 w-4 text-slate-600 shrink-0" />

                  {/* Node 3 */}
                  <div className="p-3 bg-purple-950/30 border border-purple-500/30 rounded-xl text-center min-w-[120px]">
                    <Badge className="bg-purple-500/10 text-purple-400 mb-1">SPARK_JOB</Badge>
                    <p className="font-bold text-slate-200">agg_spark_run</p>
                  </div>

                  <ChevronRight className="h-4 w-4 text-slate-600 shrink-0" />

                  {/* Node 4 */}
                  <div className="p-3 bg-emerald-950/30 border border-emerald-500/30 rounded-xl text-center min-w-[120px]">
                    <Badge className="bg-emerald-500/10 text-emerald-400 mb-1">REPORT</Badge>
                    <p className="font-bold text-slate-200">monthly_kpi</p>
                  </div>

                </div>
              </div>

              {/* Minimap Placeholder */}
              <div className="flex justify-between items-center border-t border-slate-800/80 pt-3">
                <span className="text-[10px] text-slate-500 font-mono">Minimap Enabled</span>
                <Button className="bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1 text-xs">
                  Export Graph Image
                </Button>
              </div>

            </Card>

            {/* Impact Analysis Panel */}
            <Card className="col-span-1 bg-slate-950/40 border-slate-800 p-6 space-y-4 font-mono text-xs">
              <h3 className="text-sm text-slate-200 font-bold">Downstream Impact Analysis</h3>
              
              <div className="space-y-4 pt-2">
                <div className="p-3 rounded-lg bg-red-950/10 border border-red-500/20 text-red-400">
                  <p className="font-bold uppercase tracking-wider text-[9px]">[High Risk Dependency]</p>
                  <p className="text-[11px] text-slate-300 mt-1">
                    Modifying columns on <b>users_core</b> affects 3 downstream nodes directly.
                  </p>
                </div>

                <div className="space-y-2">
                  <span className="text-[10px] text-slate-500">AFFECTED NODES:</span>
                  <div className="p-2 rounded bg-slate-900/60 border border-slate-800 text-[10px] text-slate-400">
                    • Ingestion Pipeline: <span className="text-slate-300">ingest_users</span>
                  </div>
                  <div className="p-2 rounded bg-slate-900/60 border border-slate-800 text-[10px] text-slate-400">
                    • Compute Job: <span className="text-slate-300">agg_spark_run</span>
                  </div>
                  <div className="p-2 rounded bg-slate-900/60 border border-slate-800 text-[10px] text-slate-400">
                    • Report View: <span className="text-slate-300">monthly_kpi</span>
                  </div>
                </div>

                <Button className="w-full bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-300 px-3 py-1.5 text-xs" onClick={() => callCopilot("lineage")}>
                  Explain with AI Copilot
                </Button>
              </div>
            </Card>

          </div>
        )}

        {/* 3. COMPLIANCE FRAMEWORKS */}
        {activeTab === "compliance" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Frameworks cards */}
            <Card className="col-span-1 bg-slate-950/40 border-slate-800 p-6 space-y-6">
              <h3 className="text-sm font-mono text-slate-200">Compliance Frameworks</h3>
              
              <div className="space-y-4 font-mono text-xs">
                <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/20 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-200">GDPR Framework</span>
                    <Badge className="bg-red-500/10 text-red-400">1 violation</Badge>
                  </div>
                  <p className="text-[10px] text-slate-400">General Data Protection Regulation EU standard compliance.</p>
                </div>

                <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/20 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-200">HIPAA Framework</span>
                    <Badge className="bg-emerald-500/10 text-emerald-400">Compliant</Badge>
                  </div>
                  <p className="text-[10px] text-slate-400">Health Insurance Portability and Accountability Act guidelines.</p>
                </div>

                <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/20 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-200">SOC-2 Framework</span>
                    <Badge className="bg-emerald-500/10 text-emerald-400">Compliant</Badge>
                  </div>
                  <p className="text-[10px] text-slate-400">Service Organization Control type audit frameworks.</p>
                </div>
              </div>
            </Card>

            {/* Compliance violations lists */}
            <Card className="col-span-1 md:col-span-2 bg-slate-950/40 border-slate-800 p-6 space-y-6">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="text-sm font-mono text-slate-200">Active Violations Log</h3>
                <Button className="bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-300 px-2.5 py-1 text-xs">
                  Generate Evidence Package
                </Button>
              </div>

              <div className="space-y-4 font-mono text-xs">
                {violations.map(v => (
                  <div key={v.id} className="p-4 rounded-xl bg-slate-900/50 border border-slate-800/80 flex items-start justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        {v.status === 'open' ? (
                          <Badge className="bg-red-500/10 text-red-400">OPEN VIOLATION</Badge>
                        ) : (
                          <Badge className="bg-slate-800 text-slate-500">MITIGATED</Badge>
                        )}
                        <span className="font-bold text-slate-200">{v.framework} - {v.rule}</span>
                      </div>
                      <p className="text-[10px] text-slate-500">Detected at: {new Date(v.detected_at).toLocaleString()}</p>
                    </div>

                    {v.status === 'open' && (
                      <Button
                        className="bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/20 px-2 py-1 text-xs"
                        onClick={() => {
                          setViolations(prev => prev.map(item => item.id === v.id ? { ...item, status: 'mitigated' } : item));
                        }}
                      >
                        Apply Mitigation
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </Card>

          </div>
        )}

        {/* 4. POLICY MANAGER */}
        {activeTab === "policies" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Create Policy Form */}
            <Card className="col-span-1 bg-slate-950/40 border-slate-800 p-6 space-y-6">
              <h3 className="text-sm font-mono text-slate-200">Create Governance Policy</h3>
              
              <form onSubmit={handleCreatePolicy} className="space-y-4 font-mono text-xs">
                <div className="space-y-1.5">
                  <label className="text-slate-400 text-[10px]">POLICY NAME</label>
                  <input
                    type="text"
                    value={policyName}
                    onChange={e => setPolicyName(e.target.value)}
                    placeholder="e.g. Finance Access Guard"
                    className="w-full bg-slate-900/60 border border-slate-800 rounded-lg p-2.5 text-slate-200 focus:outline-none focus:border-slate-700"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-slate-400 text-[10px]">POLICY TYPE</label>
                    <select
                      value={policyType}
                      onChange={e => setPolicyType(e.target.value)}
                      className="w-full bg-slate-900/60 border border-slate-800 rounded-lg p-2.5 text-slate-200 focus:outline-none focus:border-slate-700"
                    >
                      <option value="classification">Classification</option>
                      <option value="retention">Retention</option>
                      <option value="access">Access</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-slate-400 text-[10px]">SEVERITY</label>
                    <select
                      value={policySeverity}
                      onChange={e => setPolicySeverity(e.target.value)}
                      className="w-full bg-slate-900/60 border border-slate-800 rounded-lg p-2.5 text-slate-200 focus:outline-none focus:border-slate-700"
                    >
                      <option value="warning">Warning</option>
                      <option value="critical">Critical</option>
                    </select>
                  </div>
                </div>

                <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold pt-2">
                  Create Governance Policy
                </Button>
              </form>
            </Card>

            {/* List Policies */}
            <Card className="col-span-1 md:col-span-2 bg-slate-950/40 border-slate-800 p-6 space-y-6">
              <h3 className="text-sm font-mono text-slate-200 font-bold">Active Platform Policies</h3>
              
              <div className="space-y-4 font-mono text-xs">
                {policies.map(p => (
                  <div key={p.id} className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/80 flex items-center justify-between">
                    <div>
                      <div className="flex items-center space-x-2">
                        <Shield className="h-4 w-4 text-emerald-400" />
                        <span className="font-bold text-slate-200">{p.name}</span>
                      </div>
                      <p className="text-[10px] text-slate-400 mt-2">{p.description}</p>
                      
                      <div className="flex items-center space-x-4 text-[10px] text-slate-500 mt-2">
                        <span>Type: <span className="text-slate-300">{p.policy_type}</span></span>
                        <span>Severity: <span className="text-slate-300">{p.severity}</span></span>
                      </div>
                    </div>

                    <div className="text-right flex flex-col items-end space-y-2">
                      <Badge className="bg-emerald-500/10 text-emerald-400">ACTIVE</Badge>
                      <Button className="bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-300 px-2 py-1 text-[10px]">
                        Edit Rules
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

          </div>
        )}

        {/* 5. ACCESS REQUESTS */}
        {activeTab === "access" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Access Request Submission form */}
            <Card className="col-span-1 bg-slate-950/40 border-slate-800 p-6 space-y-6">
              <h3 className="text-sm font-mono text-slate-200">Request Dataset Access</h3>
              
              <form onSubmit={handleRequestAccess} className="space-y-4 font-mono text-xs">
                <div className="space-y-1.5">
                  <label className="text-slate-400 text-[10px]">TARGET DATASET</label>
                  <select
                    value={reqDataset}
                    onChange={e => setReqDataset(e.target.value)}
                    className="w-full bg-slate-900/60 border border-slate-800 rounded-lg p-2.5 text-slate-200 focus:outline-none focus:border-slate-700"
                  >
                    <option value="users_core">users_core</option>
                    <option value="invoices_ledgers">invoices_ledgers</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-slate-400 text-[10px]">ACCESS TYPE</label>
                    <select
                      value={reqAccessType}
                      onChange={e => setReqAccessType(e.target.value)}
                      className="w-full bg-slate-900/60 border border-slate-800 rounded-lg p-2.5 text-slate-200 focus:outline-none focus:border-slate-700"
                    >
                      <option value="read">Read-Only</option>
                      <option value="write">Read-Write</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-slate-400 text-[10px]">DURATION (HOURS)</label>
                    <input
                      type="number"
                      value={reqDuration}
                      onChange={e => setReqDuration(Number(e.target.value))}
                      className="w-full bg-slate-900/60 border border-slate-800 rounded-lg p-2.5 text-slate-200 focus:outline-none focus:border-slate-700"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-slate-400 text-[10px]">JUSTIFICATION REASON</label>
                  <textarea
                    value={reqReason}
                    onChange={e => setReqReason(e.target.value)}
                    placeholder="Provide business justification details..."
                    rows={4}
                    className="w-full bg-slate-900/60 border border-slate-800 rounded-lg p-2.5 text-slate-200 focus:outline-none focus:border-slate-700"
                  />
                </div>

                <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold pt-2">
                  Submit Access Request
                </Button>
              </form>
            </Card>

            {/* Approval management queue */}
            <Card className="col-span-1 md:col-span-2 bg-slate-950/40 border-slate-800 p-6 space-y-6">
              <h3 className="text-sm font-mono text-slate-200 font-bold">Access Approval Requests Queue</h3>
              
              <div className="space-y-4 font-mono text-xs">
                {accessRequests.map(r => (
                  <div key={r.id} className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/80 flex items-start justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <Key className="h-4 w-4 text-emerald-400" />
                        <span className="font-bold text-slate-200">Request #{r.id}</span>
                        {r.status === 'pending' ? (
                          <Badge className="bg-amber-500/10 text-amber-400">PENDING</Badge>
                        ) : r.status === 'approved' ? (
                          <Badge className="bg-emerald-500/10 text-emerald-400">APPROVED</Badge>
                        ) : (
                          <Badge className="bg-red-500/10 text-red-400">REJECTED</Badge>
                        )}
                      </div>
                      <p className="text-[10px] text-slate-400">Dataset: <span className="text-slate-200 font-bold">{r.dataset}</span></p>
                      <p className="text-[10px] text-slate-400">Requester: <span className="text-slate-200">{r.requester}</span></p>
                      <p className="text-[11px] text-slate-300 leading-relaxed italic bg-slate-950/40 p-2.5 rounded-lg border border-slate-800/80">"{r.reason}"</p>
                      {r.expires_at && (
                        <p className="text-[9px] text-slate-500">Expires: {new Date(r.expires_at).toLocaleString()}</p>
                      )}
                    </div>

                    {r.status === 'pending' && (
                      <div className="flex space-x-2 shrink-0 pt-1">
                        <Button
                          className="bg-emerald-600 hover:bg-emerald-500 text-white px-2 py-1 text-xs"
                          onClick={() => handleApproveRequest(r.id, true)}
                        >
                          Approve
                        </Button>
                        <Button
                          className="bg-red-600 hover:bg-red-500 text-white px-2 py-1 text-xs"
                          onClick={() => handleApproveRequest(r.id, false)}
                        >
                          Reject
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </Card>

          </div>
        )}

        {/* 6. PII CLASSIFICATION CONSOLE */}
        {activeTab === "classification" && (
          <div className="space-y-6">
            <Card className="bg-slate-950/40 border-slate-800 p-6 space-y-6">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div>
                  <h3 className="text-sm font-mono text-slate-200 font-bold">PII Classification Tagging Console</h3>
                  <p className="text-xs text-slate-500 font-mono mt-0.5">Overrides system AI suggested privacy tags manually.</p>
                </div>
                <Button className="bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-300 px-3 py-1.5 text-xs">
                  Run Auto-Classification Engine
                </Button>
              </div>

              <div className="overflow-x-auto text-xs font-mono">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800/80 text-slate-500">
                      <th className="pb-3">Column Name</th>
                      <th className="pb-3">Classification Tag</th>
                      <th className="pb-3 text-center">Confidence Score</th>
                      <th className="pb-3">Classified By</th>
                      <th className="pb-3 text-right">Actions Override</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-slate-300">
                    {classifications.map(c => (
                      <tr key={c.id} className="hover:bg-white/5 transition-colors">
                        <td className="py-3.5 font-bold text-slate-200">{c.column_name}</td>
                        <td className="py-3.5">
                          <Badge className={c.classification === 'PII' ? 'bg-red-500/10 text-red-400' : c.classification === 'SPI' ? 'bg-purple-500/10 text-purple-400' : 'bg-slate-800 text-slate-400'}>
                            {c.classification}
                          </Badge>
                        </td>
                        <td className="py-3.5 text-center">{(c.confidence_score * 100).toFixed(0)}%</td>
                        <td className="py-3.5 text-slate-400">{c.classified_by}</td>
                        <td className="py-3.5 text-right space-x-2">
                          <Button className="bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-300 px-2 py-1 text-[10px]" onClick={() => handleClassOverride(c.id, "PII")}>
                            PII
                          </Button>
                          <Button className="bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-300 px-2 py-1 text-[10px]" onClick={() => handleClassOverride(c.id, "Operational")}>
                            Clear
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        )}

        {/* 7. RISK REGISTER */}
        {activeTab === "risks" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Risk Levels matrix info */}
            <Card className="col-span-1 bg-slate-950/40 border-slate-800 p-6 space-y-6">
              <h3 className="text-sm font-mono text-slate-200">Risk Assessment Framework</h3>
              <p className="text-xs text-slate-400 font-mono leading-relaxed">
                Risks are classified by Inherent impact rating (before policy deployment) and Residual impact rating (after policies mitigation).
              </p>
              
              <div className="space-y-3 font-mono text-xs">
                <div className="flex justify-between border-b border-slate-800 pb-2">
                  <span className="text-red-400">Critical Rating</span>
                  <span className="text-slate-500">Exposed database columns, keys in plain files</span>
                </div>
                <div className="flex justify-between border-b border-slate-800 pb-2">
                  <span className="text-amber-400">High Rating</span>
                  <span className="text-slate-500">Unencrypted PII schemas, missing audits</span>
                </div>
                <div className="flex justify-between pb-2">
                  <span className="text-slate-400">Medium/Low Rating</span>
                  <span className="text-slate-500">Minor schema drift without workflow stops</span>
                </div>
              </div>
            </Card>

            {/* Risk profile cards lists */}
            <Card className="col-span-1 md:col-span-2 bg-slate-950/40 border-slate-800 p-6 space-y-6">
              <h3 className="text-sm font-mono text-slate-200 font-bold">Identified Risk Profiles</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-xs">
                {risks.map(r => (
                  <div key={r.id} className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/80 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-200">{r.title}</span>
                      <Badge className={r.inherent === 'critical' ? 'bg-red-500/10 text-red-400' : 'bg-amber-500/10 text-amber-400'}>
                        {r.inherent.toUpperCase()}
                      </Badge>
                    </div>

                    <div className="text-[10px] text-slate-400 space-y-1">
                      <p>Category: <span className="text-slate-300">{r.category}</span></p>
                      <p>Residual Risk: <span className="text-emerald-400 font-bold">{r.residual}</span></p>
                      <p>Status: <span className="text-slate-300 font-bold">{r.status}</span></p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

          </div>
        )}

        {/* 8. DATASET CERTIFICATION */}
        {activeTab === "certifications" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Certify Dataset Form */}
            <Card className="col-span-1 bg-slate-950/40 border-slate-800 p-6 space-y-6">
              <h3 className="text-sm font-mono text-slate-200">Certify Platform Dataset</h3>
              
              <form onSubmit={handleAddCert} className="space-y-4 font-mono text-xs">
                <div className="space-y-1.5">
                  <label className="text-slate-400 text-[10px]">TARGET DATASET</label>
                  <select
                    value={certDataset}
                    onChange={e => setCertDataset(e.target.value)}
                    className="w-full bg-slate-900/60 border border-slate-800 rounded-lg p-2.5 text-slate-200 focus:outline-none focus:border-slate-700"
                  >
                    <option value="users_core">users_core</option>
                    <option value="orders_clean">orders_clean</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-slate-400 text-[10px]">CERTIFICATION LEVEL</label>
                    <select
                      value={certLevel}
                      onChange={e => setCertLevel(e.target.value)}
                      className="w-full bg-slate-900/60 border border-slate-800 rounded-lg p-2.5 text-slate-200 focus:outline-none focus:border-slate-700"
                    >
                      <option value="gold">Gold Badge</option>
                      <option value="silver">Silver Badge</option>
                      <option value="bronze">Bronze Badge</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-slate-400 text-[10px]">VALIDITY (DAYS)</label>
                    <input
                      type="number"
                      value={certDuration}
                      onChange={e => setCertDuration(Number(e.target.value))}
                      className="w-full bg-slate-900/60 border border-slate-800 rounded-lg p-2.5 text-slate-200 focus:outline-none focus:border-slate-700"
                    />
                  </div>
                </div>

                <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold pt-2">
                  Issue Certification Badge
                </Button>
              </form>
            </Card>

            {/* List Active Certifications */}
            <Card className="col-span-1 md:col-span-2 bg-slate-950/40 border-slate-800 p-6 space-y-6">
              <h3 className="text-sm font-mono text-slate-200 font-bold">Active Dataset Certifications</h3>
              
              <div className="space-y-4 font-mono text-xs">
                {certifications.map(c => (
                  <div key={c.id} className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/80 flex items-center justify-between">
                    <div>
                      <div className="flex items-center space-x-2">
                        <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                        <span className="font-bold text-slate-200">Dataset: {c.dataset}</span>
                      </div>
                      
                      <div className="flex items-center space-x-4 text-[10px] text-slate-500 mt-2">
                        <span>Certified By: <span className="text-slate-300">{c.certified_by}</span></span>
                        <span>Expires: <span className="text-slate-300">{new Date(c.expires_at).toLocaleDateString()}</span></span>
                      </div>
                    </div>

                    <Badge className={c.level === 'gold' ? 'bg-amber-500/10 text-amber-400' : 'bg-slate-800 text-slate-400'}>
                      {c.level.toUpperCase()} LEVEL
                    </Badge>
                  </div>
                ))}
              </div>
            </Card>

          </div>
        )}

        {/* 9. AI GOVERNANCE COPILOT */}
        {activeTab === "copilot" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Copilot Action Hub */}
            <Card className="col-span-1 bg-slate-950/40 border-slate-800 p-6 space-y-6 font-mono text-xs">
              <div className="flex items-center space-x-2 text-emerald-300">
                <Sparkles className="h-4 w-4 text-emerald-400" />
                <span className="text-xs uppercase tracking-wider font-bold">AI Copilot Action Hub</span>
              </div>

              <div className="space-y-3 pt-2">
                <Button className="w-full bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-300 px-3 py-2 text-xs text-left justify-start" onClick={() => callCopilot("lineage")} disabled={copilotLoading}>
                  Explain Lineage Flow
                </Button>
                <Button className="w-full bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-300 px-3 py-2 text-xs text-left justify-start" onClick={() => callCopilot("compliance")} disabled={copilotLoading}>
                  GDPR Compliance Gap Check
                </Button>
                <Button className="w-full bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-300 px-3 py-2 text-xs text-left justify-start" onClick={() => callCopilot("risk")} disabled={copilotLoading}>
                  Risk Assessment Summary
                </Button>
              </div>
            </Card>

            {/* AI Assistant response details */}
            <Card className="col-span-1 md:col-span-2 bg-slate-950/40 border-slate-800 p-6 space-y-6 font-mono">
              {copilotLoading ? (
                <div className="flex flex-col items-center justify-center h-64 text-slate-500">
                  <Sparkles className="h-8 w-8 mb-2 text-emerald-400 animate-spin" />
                  <p className="text-xs">Querying AI models templates...</p>
                </div>
              ) : copilotResponse ? (
                <>
                  <div className="border-b border-slate-800 pb-3">
                    <h3 className="text-sm font-bold text-slate-200 flex items-center space-x-2">
                      <Sparkles className="h-4 w-4 text-emerald-400" />
                      <span>{copilotResponse.title}</span>
                    </h3>
                  </div>
                  <div className="p-4 rounded-xl bg-emerald-950/10 border border-emerald-500/20 text-xs text-slate-300 leading-relaxed">
                    {copilotResponse.explanation}
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center h-64 text-slate-500">
                  <Sparkles className="h-8 w-8 mb-2 text-slate-700" />
                  <p className="text-xs">Select an action on the left to start AI Governance Copilot analyses.</p>
                </div>
              )}
            </Card>

          </div>
        )}

      </div>
      
    </div>
  );
}
