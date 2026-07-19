"use client";

import React, { useState, useEffect } from "react";
import { Card, Button, Badge } from "@datapilot/ui";
import {
  LayoutDashboard, Plus, Play, Clock, Sparkles, Filter, Download,
  Settings, Trash2, Edit3, ArrowUpRight, TrendingUp, CheckCircle,
  AlertTriangle, Eye, ShieldAlert, BarChart3, PieChart, RefreshCw,
  Send, PlusCircle, Check, X, FileText, Settings2, Info, ShoppingBag
} from "lucide-react";

// Types matching database schemas
interface ExecutiveKPI {
  id: string;
  name: string;
  target_value: number;
  current_value: number;
  status: string;
  timeframe: string;
}

interface OKR {
  id: string;
  objective: string;
  progress: number;
  quarter: string;
}

interface BusinessMetric {
  id: string;
  name: string;
  metric_type: string;
  value: number;
  recorded_at: string;
}

interface Report {
  id: string;
  name: string;
  schedule_cron: string;
}

interface Insight {
  id: string;
  title: string;
  insight_type: string;
  description: string;
}

export default function AnalyticsDashboard() {
  const [activeTab, setActiveTab] = useState<
    "overview" | "builder" | "studio" | "reports" | "kpis" | "insights" | "marketplace" | "copilot"
  >("overview");

  // Mock Database states
  const [kpis, setKpis] = useState<ExecutiveKPI[]>([]);
  const [okrs, setOkrs] = useState<OKR[]>([]);
  const [metrics, setMetrics] = useState<BusinessMetric[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [insights, setInsights] = useState<Insight[]>([]);

  // Form states
  const [newKpiName, setNewKpiName] = useState("");
  const [newKpiTarget, setNewKpiTarget] = useState(100.0);
  const [newKpiTimeframe, setNewKpiTimeframe] = useState("Q3");

  const [newOkrObj, setNewOkrObj] = useState("");
  const [newOkrQuarter, setNewOkrQuarter] = useState("Q3");

  const [newReportName, setNewReportName] = useState("");
  const [newReportCron, setNewReportCron] = useState("0 9 * * 1");

  const [copilotPrompt, setCopilotPrompt] = useState("");
  const [copilotResponse, setCopilotResponse] = useState<any>(null);
  const [copilotLoading, setCopilotLoading] = useState(false);

  // Dashboard Builder states
  const [gridWidgets, setGridWidgets] = useState<any[]>([
    { id: "wdg-1", title: "Q3 Total Bookings", type: "kpi", width: 4, height: 2, val: "$4.2M", target: "$4.0M" },
    { id: "wdg-2", title: "Customer Churn Metric", type: "kpi", width: 4, height: 2, val: "1.8%", target: "< 2.5%" },
    { id: "wdg-3", title: "Monthly Signups Trend", type: "chart", chart_type: "line", width: 8, height: 4 }
  ]);
  const [selectedTheme, setSelectedTheme] = useState("glassmorphism");

  useEffect(() => {
    // Initial fetch mock
    setKpis([
      { id: "kpi-1", name: "Annual Recurring Revenue (ARR)", target_value: 5000000.0, current_value: 4850000.0, status: "on_track", timeframe: "FY26" },
      { id: "kpi-2", name: "Customer Acquisition Cost (CAC)", target_value: 120.0, current_value: 145.0, status: "warning", timeframe: "Monthly" }
    ]);

    setOkrs([
      { id: "okr-1", objective: "Enhance telemetry processing throughput by 50%", progress: 0.75, quarter: "Q3" },
      { id: "okr-2", objective: "Reduce data classification leaks to absolute zero", progress: 0.90, quarter: "Q3" }
    ]);

    setMetrics([
      { id: "met-1", name: "Quarterly Revenue Gross", metric_type: "revenue", value: 4200000.0, recorded_at: new Date().toISOString() },
      { id: "met-2", name: "Analytical Pipeline cost", metric_type: "cost", value: 14200.0, recorded_at: new Date().toISOString() }
    ]);

    setReports([
      { id: "rep-1", name: "Monday Executive Financial Briefing", schedule_cron: "0 9 * * 1" },
      { id: "rep-2", name: "Monthly Compliance Evidence Log", schedule_cron: "0 0 1 * *" }
    ]);

    setInsights([
      { id: "ins-1", title: "Unexpected AWS Compute cost spike", insight_type: "anomaly", description: "Vibe pipeline memory exceeded baseline standard deviation limit by 42% on Sunday." },
      { id: "ins-2", title: "Conversion rates correlation", insight_type: "correlation", description: "Higher data quality health score is correlated with 15% increase in user query speeds." }
    ]);
  }, []);

  const handleAddKpi = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKpiName) return;
    const newKpi: ExecutiveKPI = {
      id: `kpi-${Date.now()}`,
      name: newKpiName,
      target_value: newKpiTarget,
      current_value: 0.0,
      status: "on_track",
      timeframe: newKpiTimeframe
    };
    setKpis([newKpi, ...kpis]);
    setNewKpiName("");
  };

  const handleAddOkr = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOkrObj) return;
    const newOkr: OKR = {
      id: `okr-${Date.now()}`,
      objective: newOkrObj,
      progress: 0.0,
      quarter: newOkrQuarter
    };
    setOkrs([newOkr, ...okrs]);
    setNewOkrObj("");
  };

  const handleAddReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReportName) return;
    const newRep: Report = {
      id: `rep-${Date.now()}`,
      name: newReportName,
      schedule_cron: newReportCron
    };
    setReports([newRep, ...reports]);
    setNewReportName("");
  };

  const runReportExport = (id: string, format: string) => {
    alert(`Generating and exporting report format (${format.toUpperCase()}) for ID ${id}. Saved to exports catalog.`);
  };

  const triggerAnomalyScan = () => {
    alert("Running decision intelligence heuristics engine scan... 1 new AWS compute anomaly registered in log.");
  };

  const callAnalyticsCopilot = (action: string) => {
    setCopilotLoading(true);
    setTimeout(() => {
      setCopilotLoading(false);
      if (action === "generate") {
        setCopilotResponse({
          title: "AI Generated Dashboard Configuration",
          suggested_widgets: [
            { title: "ARR Performance Trend", type: "Line Chart", span: "Span 4x4" },
            { title: "Data Governance Breach Alert", type: "Gauge Widget", span: "Span 2x2" }
          ]
        });
      } else if (action === "kpi") {
        setCopilotResponse({
          title: "AI Recommended KPIs",
          suggested_widgets: [
            { title: "Query latency SLA breach count", type: "Objective Target: 0" },
            { title: "Auto-classified PII coverage", type: "Objective Target: 100%" }
          ]
        });
      } else {
        setCopilotResponse({
          title: "AI Executive Briefing Summary",
          explanation: "Enterprise BI metrics remain stable. Annual Recurring Revenue (ARR) shows a positive trajectory at $4.85M. One CAC warning requires stakeholder intervention."
        });
      }
    }, 1000);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      
      {/* Page Title Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
        <div>
          <h1 className="text-3xl font-extrabold bg-gradient-to-r from-sky-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent tracking-tight">
            Executive Analytics Center
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Build dashboards, schedule reports, track OKR scorecards, and audit business intelligence anomalies.
          </p>
        </div>
        <div className="flex space-x-3">
          <Badge className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-mono px-3 py-1 flex items-center space-x-1.5">
            <LayoutDashboard className="h-3.5 w-3.5" />
            <span>Interactive Console</span>
          </Badge>
        </div>
      </div>

      {/* Tabs navigation list */}
      <div className="flex flex-wrap border-b border-slate-800 bg-slate-950/20 backdrop-blur-md p-1.5 rounded-xl space-x-2">
        {[
          { key: "overview", label: "Executive Dashboard", icon: LayoutDashboard },
          { key: "builder", label: "Dashboard Builder", icon: Settings2 },
          { key: "studio", label: "Analytics Studio", icon: BarChart3 },
          { key: "reports", label: "Report Center", icon: FileText },
          { key: "kpis", label: "KPI Manager", icon: CheckCircle },
          { key: "insights", label: "Decision Insights", icon: ShieldAlert },
          { key: "marketplace", label: "Widget Marketplace", icon: ShoppingBag },
          { key: "copilot", label: "AI Analytics Copilot", icon: Sparkles }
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

      {/* Panels content */}
      <div className="space-y-6">

        {/* 1. EXECUTIVE DASHBOARD OVERVIEW */}
        {activeTab === "overview" && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            
            {/* Summary cards */}
            <Card className="bg-slate-950/40 border-slate-800 p-6 flex flex-col justify-between">
              <div>
                <span className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">ARR Performance</span>
                <h3 className="text-3xl font-extrabold text-emerald-400 mt-2">$4.85M</h3>
                <p className="text-[10px] text-slate-400 mt-1 font-mono">Target: $5.0M (97%)</p>
              </div>
              <div className="border-t border-slate-800/80 pt-3 mt-6">
                <span className="text-[10px] text-emerald-400 font-mono flex items-center space-x-1">
                  <TrendingUp className="h-3 w-3" />
                  <span>On Track</span>
                </span>
              </div>
            </Card>

            <Card className="bg-slate-950/40 border-slate-800 p-6 flex flex-col justify-between">
              <div>
                <span className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">Customer CAC</span>
                <h3 className="text-3xl font-extrabold text-amber-400 mt-2">$145.00</h3>
                <p className="text-[10px] text-slate-400 mt-1 font-mono">Target: $120.00 (Exceeded)</p>
              </div>
              <div className="border-t border-slate-800/80 pt-3 mt-6">
                <span className="text-[10px] text-amber-400 font-mono flex items-center space-x-1">
                  <AlertTriangle className="h-3 w-3" />
                  <span>Warning Threshold</span>
                </span>
              </div>
            </Card>

            <Card className="bg-slate-950/40 border-slate-800 p-6 flex flex-col justify-between">
              <div>
                <span className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">Active OKRs Progress</span>
                <h3 className="text-3xl font-extrabold text-indigo-400 mt-2">82.5%</h3>
                <p className="text-[10px] text-slate-400 mt-1 font-mono">Across 2 active objectives</p>
              </div>
              <div className="border-t border-slate-800/80 pt-3 mt-6">
                <span className="text-[10px] text-indigo-400 font-mono">Quarter: Q3</span>
              </div>
            </Card>

            <Card className="bg-slate-950/40 border-slate-800 p-6 flex flex-col justify-between">
              <div>
                <span className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">Active Schedulers</span>
                <h3 className="text-3xl font-extrabold text-purple-400 mt-2">{reports.length} Reports</h3>
                <p className="text-[10px] text-slate-400 mt-1 font-mono">Scheduled briefing exports</p>
              </div>
              <div className="border-t border-slate-800/80 pt-3 mt-6">
                <span className="text-[10px] text-purple-400 font-mono">Automated distribution</span>
              </div>
            </Card>

            {/* OKR Scorecard table */}
            <Card className="col-span-1 md:col-span-3 bg-slate-950/40 border-slate-800 p-6 space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-mono text-slate-200">Active Strategic OKRs</h3>
                <Badge className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-[9px] font-mono">Corporate Targets</Badge>
              </div>

              <div className="overflow-x-auto text-xs font-mono">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800/80 text-slate-500">
                      <th className="pb-3">Objective description</th>
                      <th className="pb-3 text-right">Target Progress</th>
                      <th className="pb-3 text-center">Quarter</th>
                      <th className="pb-3 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-slate-300">
                    {okrs.map(o => (
                      <tr key={o.id} className="hover:bg-white/5 transition-colors">
                        <td className="py-4 font-bold text-slate-200">{o.objective}</td>
                        <td className="py-4 text-right">
                          <span className="font-bold text-indigo-400">{(o.progress * 100).toFixed(0)}%</span>
                        </td>
                        <td className="py-4 text-center text-slate-400">{o.quarter}</td>
                        <td className="py-4 text-right">
                          {o.progress >= 0.8 ? (
                            <Badge className="bg-emerald-500/10 text-emerald-400">HIGH COMPLETION</Badge>
                          ) : (
                            <Badge className="bg-indigo-500/10 text-indigo-400">ON TRACK</Badge>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            {/* AI Summary card */}
            <Card className="col-span-1 bg-slate-950/40 border-slate-800 p-6 space-y-4">
              <h3 className="text-sm font-mono text-slate-200">AI Executive Briefing</h3>
              <p className="text-xs font-mono text-slate-400 leading-relaxed">
                ARR performance metrics remain stable at 97% of target limits. CAC is currently experiencing an upward warning drift. Suggest launching the AI Copilot widget to formulate optimization suggestions.
              </p>
              <Button className="w-full bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-300 px-3 py-1.5 text-xs font-mono" onClick={() => callAnalyticsCopilot("brief")}>
                Generate AI Insights
              </Button>
            </Card>

          </div>
        )}

        {/* 2. DRAG & DROP DASHBOARD BUILDER */}
        {activeTab === "builder" && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            
            {/* Sidebar properties layout controls */}
            <Card className="col-span-1 bg-slate-950/40 border-slate-800 p-6 space-y-6 font-mono text-xs">
              <h3 className="text-sm text-slate-200 font-bold">Dashboard Properties</h3>
              
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-500">VISUAL THEME</label>
                  <select
                    value={selectedTheme}
                    onChange={e => setSelectedTheme(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-slate-200 focus:outline-none focus:border-slate-700"
                  >
                    <option value="glassmorphism">Glassmorphism Theme</option>
                    <option value="cyberpunk">Cyberpunk Dark Mode</option>
                    <option value="clean_light">Minimal Slate Gray</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <span className="text-[10px] text-slate-500">ADD WIDGET INSTANCE</span>
                  <Button
                    className="w-full bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-300 px-3 py-2 text-left justify-start"
                    onClick={() => {
                      const newWdg = { id: `wdg-${Date.now()}`, title: "New KPI Card", type: "kpi", width: 4, height: 2, val: "0.00", target: "N/A" };
                      setGridWidgets([...gridWidgets, newWdg]);
                    }}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    <span>KPI Card Widget</span>
                  </Button>
                  <Button
                    className="w-full bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-300 px-3 py-2 text-left justify-start"
                    onClick={() => {
                      const newWdg = { id: `wdg-${Date.now()}`, title: "New Visual Chart", type: "chart", chart_type: "bar", width: 8, height: 4 };
                      setGridWidgets([...gridWidgets, newWdg]);
                    }}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    <span>Chart View Widget</span>
                  </Button>
                </div>

                <div className="border-t border-slate-800/80 pt-4 mt-6">
                  <Button className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-2 font-semibold">
                    Save Dashboard Version
                  </Button>
                </div>
              </div>
            </Card>

            {/* Interactive responsive grid layout canvas */}
            <Card className="col-span-1 md:col-span-3 bg-slate-950/20 border-slate-800/80 p-6 space-y-6 min-h-[500px]">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div>
                  <h3 className="text-sm font-mono text-slate-200">Interactive Layout Grid Canvas</h3>
                  <p className="text-[10px] text-slate-500 font-mono mt-0.5">Drag widgets or adjust placements dynamically.</p>
                </div>
                <Badge className="bg-indigo-500/10 text-indigo-400">ACTIVE: {selectedTheme.toUpperCase()}</Badge>
              </div>

              {/* Layout grid columns mapping */}
              <div className="grid grid-cols-12 gap-4">
                {gridWidgets.map((w, index) => (
                  <div
                    key={w.id}
                    className={`col-span-12 md:col-span-${w.width} p-4 rounded-xl border border-slate-800 bg-slate-950/40 flex flex-col justify-between relative group hover:border-indigo-500/30 transition-all`}
                    style={{ minHeight: `${w.height * 70}px` }}
                  >
                    <div className="flex items-center justify-between font-mono">
                      <span className="text-[10px] text-slate-500">{w.title}</span>
                      <button
                        className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-300 transition-opacity"
                        onClick={() => setGridWidgets(prev => prev.filter(item => item.id !== w.id))}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="my-auto py-2">
                      {w.type === "kpi" ? (
                        <div>
                          <span className="text-2xl font-bold text-slate-200">{w.val}</span>
                          <span className="text-[10px] text-slate-500 block">Target: {w.target}</span>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center justify-center text-slate-600 h-24 border border-dashed border-slate-800 rounded bg-slate-900/30">
                          <BarChart3 className="h-6 w-6 mb-1" />
                          <span className="text-[9px] font-mono">Mock chart: {w.chart_type.toUpperCase()}</span>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between text-[8px] text-slate-600 font-mono">
                      <span>Coordinates: [X: 0, Y: {index}]</span>
                      <span>Span: {w.width}x{w.height}</span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

          </div>
        )}

        {/* 3. VISUALIZATION GALLERY / ANALYTICS STUDIO */}
        {activeTab === "studio" && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            
            {/* Custom SQL/API Queries setup */}
            <Card className="col-span-1 bg-slate-950/40 border-slate-800 p-6 space-y-6 font-mono text-xs">
              <h3 className="text-sm text-slate-200 font-bold">Chart Designer Config</h3>
              
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-500">CHART TYPE</label>
                  <select className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-slate-200 focus:outline-none focus:border-slate-700">
                    <option value="funnel">Funnel Chart</option>
                    <option value="sankey">Sankey Diagram</option>
                    <option value="waterfall">Waterfall Chart</option>
                    <option value="gauge">Gauge Indicator</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-500">X-AXIS VALUE (DIMENSION)</label>
                  <select className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-slate-200 focus:outline-none focus:border-slate-700">
                    <option value="quarter">quarter</option>
                    <option value="department">department</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-500">Y-AXIS VALUE (METRIC)</label>
                  <select className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-slate-200 focus:outline-none focus:border-slate-700">
                    <option value="revenue">sum(revenue)</option>
                    <option value="progress">average(progress)</option>
                  </select>
                </div>

                <Button className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-2 font-semibold">
                  Generate Studio Chart
                </Button>
              </div>
            </Card>

            {/* Custom chart rendering view */}
            <Card className="col-span-1 md:col-span-3 bg-slate-950/40 border-slate-800 p-6 space-y-6 min-h-[450px] flex flex-col justify-between">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="text-sm font-mono text-slate-200">Analytics Studio Chart Visualizer</h3>
                <Badge className="bg-indigo-500/10 text-indigo-400">Rendering Mode: Dynamic</Badge>
              </div>

              {/* Graphic funnel representation */}
              <div className="grow flex flex-col items-center justify-center p-6 space-y-4">
                <div className="w-full max-w-md space-y-2.5 font-mono text-[10px]">
                  <div className="h-6 bg-indigo-500/80 rounded text-center text-white font-bold flex items-center justify-center" style={{ width: '100%' }}>
                    1. Landing Page Visits: 10,000 (100%)
                  </div>
                  <div className="h-6 bg-indigo-600/70 rounded text-center text-white font-bold flex items-center justify-center" style={{ width: '70%', margin: '0 auto' }}>
                    2. Product Signups: 7,000 (70%)
                  </div>
                  <div className="h-6 bg-indigo-700/60 rounded text-center text-white font-bold flex items-center justify-center" style={{ width: '40%', margin: '0 auto' }}>
                    3. Account Upgrade: 4,000 (40%)
                  </div>
                  <div className="h-6 bg-indigo-800/50 rounded text-center text-white font-bold flex items-center justify-center" style={{ width: '15%', margin: '0 auto' }}>
                    4. ARR Conversion: 1,500 (15%)
                  </div>
                </div>
              </div>

              <div className="flex justify-between items-center border-t border-slate-800/80 pt-3">
                <span className="text-[10px] text-slate-500 font-mono">Conversion Funnel Visualized</span>
                <Button className="bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-300 px-3 py-1.5 text-xs font-mono">
                  Export SVG
                </Button>
              </div>
            </Card>

          </div>
        )}

        {/* 4. REPORT CENTER & SCHEDULER */}
        {activeTab === "reports" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Create Schedule Report */}
            <Card className="col-span-1 bg-slate-950/40 border-slate-800 p-6 space-y-6">
              <h3 className="text-sm font-mono text-slate-200">Create Report Scheduler</h3>
              
              <form onSubmit={handleAddReport} className="space-y-4 font-mono text-xs">
                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-500">REPORT NAME</label>
                  <input
                    type="text"
                    value={newReportName}
                    onChange={e => setNewReportName(e.target.value)}
                    placeholder="e.g. ARR Monthlybrief"
                    className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-slate-200 focus:outline-none focus:border-slate-700"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-500">SCHEDULE CRON EXPRESSION</label>
                  <input
                    type="text"
                    value={newReportCron}
                    onChange={e => setNewReportCron(e.target.value)}
                    placeholder="e.g. 0 9 * * 1"
                    className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-slate-200 focus:outline-none focus:border-slate-700"
                  />
                </div>

                <Button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2">
                  Establish Report Schedule
                </Button>
              </form>
            </Card>

            {/* List Active Schedulers */}
            <Card className="col-span-1 md:col-span-2 bg-slate-950/40 border-slate-800 p-6 space-y-6">
              <h3 className="text-sm font-mono text-slate-200">Active Scheduled Exporters</h3>
              
              <div className="space-y-4 font-mono text-xs">
                {reports.map(r => (
                  <div key={r.id} className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/80 flex items-center justify-between">
                    <div>
                      <div className="flex items-center space-x-2">
                        <Clock className="h-4 w-4 text-indigo-400" />
                        <span className="font-bold text-slate-200">{r.name}</span>
                      </div>
                      <p className="text-[10px] text-slate-400 mt-2">Cron: <span className="text-slate-300">{r.schedule_cron}</span></p>
                    </div>

                    <div className="flex space-x-2">
                      <Button className="bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-300 px-2.5 py-1 text-[10px]" onClick={() => runReportExport(r.id, "pdf")}>
                        Export PDF
                      </Button>
                      <Button className="bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-300 px-2.5 py-1 text-[10px]" onClick={() => runReportExport(r.id, "csv")}>
                        Export CSV
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

          </div>
        )}

        {/* 5. KPI MANAGER */}
        {activeTab === "kpis" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Create KPI indicator form */}
            <Card className="col-span-1 bg-slate-950/40 border-slate-800 p-6 space-y-6">
              <h3 className="text-sm font-mono text-slate-200">Track KPI Indicator</h3>
              
              <form onSubmit={handleAddKpi} className="space-y-4 font-mono text-xs">
                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-500">INDICATOR NAME</label>
                  <input
                    type="text"
                    value={newKpiName}
                    onChange={e => setNewKpiName(e.target.value)}
                    placeholder="e.g. Daily active users"
                    className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-slate-200 focus:outline-none focus:border-slate-700"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] text-slate-500">TARGET VALUE</label>
                    <input
                      type="number"
                      value={newKpiTarget}
                      onChange={e => setNewKpiTarget(Number(e.target.value))}
                      className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-slate-200 focus:outline-none focus:border-slate-700"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] text-slate-500">TIMEFRAME</label>
                    <input
                      type="text"
                      value={newKpiTimeframe}
                      onChange={e => setNewKpiTimeframe(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-slate-200 focus:outline-none focus:border-slate-700"
                    />
                  </div>
                </div>

                <Button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2">
                  Track KPI Target
                </Button>
              </form>
            </Card>

            {/* List Active KPIs */}
            <Card className="col-span-1 md:col-span-2 bg-slate-950/40 border-slate-800 p-6 space-y-6">
              <h3 className="text-sm font-mono text-slate-200">Strategic Indicator KPIs</h3>
              
              <div className="space-y-4 font-mono text-xs">
                {kpis.map(k => (
                  <div key={k.id} className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/80 flex items-center justify-between">
                    <div>
                      <div className="flex items-center space-x-2">
                        <CheckCircle className="h-4 w-4 text-indigo-400" />
                        <span className="font-bold text-slate-200">{k.name}</span>
                      </div>
                      <p className="text-[10px] text-slate-400 mt-2">Timeframe: <span className="text-slate-300">{k.timeframe}</span></p>
                      <p className="text-[10px] text-slate-500">Target: {k.target_value} | Current: {k.current_value}</p>
                    </div>

                    <Badge className={k.status === 'on_track' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'}>
                      {k.status.toUpperCase()}
                    </Badge>
                  </div>
                ))}
              </div>
            </Card>

          </div>
        )}

        {/* 6. DECISION INSIGHTS / ANOMALY DETECTOR */}
        {activeTab === "insights" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Scan Controls info */}
            <Card className="col-span-1 bg-slate-950/40 border-slate-800 p-6 space-y-6 font-mono text-xs">
              <h3 className="text-sm text-slate-200">Decision Analytics Engine</h3>
              <p className="text-slate-400 leading-relaxed">
                Aggregates timeseries data quality drift metrics and logs anomalies if values breach historical standard deviation bounds.
              </p>
              <Button className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2" onClick={triggerAnomalyScan}>
                Trigger Insights Scan
              </Button>
            </Card>

            {/* List Discovered Insights */}
            <Card className="col-span-1 md:col-span-2 bg-slate-950/40 border-slate-800 p-6 space-y-6">
              <h3 className="text-sm font-mono text-slate-200">Discovered Business Insights</h3>
              
              <div className="space-y-4 font-mono text-xs">
                {insights.map(i => (
                  <div key={i.id} className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/80 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-200">{i.title}</span>
                      <Badge className={i.insight_type === 'anomaly' ? 'bg-red-500/10 text-red-400' : 'bg-indigo-500/10 text-indigo-400'}>
                        {i.insight_type.toUpperCase()}
                      </Badge>
                    </div>
                    <p className="text-[10px] text-slate-400 leading-relaxed">{i.description}</p>
                  </div>
                ))}
              </div>
            </Card>

          </div>
        )}

        {/* 7. WIDGET MARKETPLACE */}
        {activeTab === "marketplace" && (
          <div className="space-y-6 font-mono text-xs">
            <Card className="bg-slate-950/40 border-slate-800 p-6 space-y-6">
              <div>
                <h3 className="text-sm text-slate-200 font-bold">BI Widget Marketplace Templates</h3>
                <p className="text-slate-500 mt-1">Pre-configured widgets ready for instant deployment on layout grids.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/20 space-y-3">
                  <span className="font-bold text-slate-200 block">Sankey Stream Flow Widget</span>
                  <p className="text-[10px] text-slate-400">Maps ingestion topics throughput to compute nodes paths.</p>
                  <Button className="w-full bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-300 py-1.5 text-[10px]">
                    Install Widget
                  </Button>
                </div>

                <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/20 space-y-3">
                  <span className="font-bold text-slate-200 block">Anomaly Radar Widget</span>
                  <p className="text-[10px] text-slate-400">Shows relative weights of open GDPR/HIPAA alerts.</p>
                  <Button className="w-full bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-300 py-1.5 text-[10px]">
                    Install Widget
                  </Button>
                </div>

                <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/20 space-y-3">
                  <span className="font-bold text-slate-200 block">Cost Waterfall Widget</span>
                  <p className="text-[10px] text-slate-400">Calculates cumulative sum increments in warehouse scaling.</p>
                  <Button className="w-full bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-300 py-1.5 text-[10px]">
                    Install Widget
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* 8. AI ANALYTICS COPILOT */}
        {activeTab === "copilot" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Prompt submission form */}
            <Card className="col-span-1 bg-slate-950/40 border-slate-800 p-6 space-y-6 font-mono text-xs">
              <div className="flex items-center space-x-2 text-indigo-300">
                <Sparkles className="h-4 w-4 text-indigo-400" />
                <span className="font-bold">AI Analytics Copilot Hub</span>
              </div>

              <div className="space-y-3">
                <Button className="w-full bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-300 px-3 py-2 text-left justify-start" onClick={() => callAnalyticsCopilot("generate")} disabled={copilotLoading}>
                  Generate Dashboard Layout
                </Button>
                <Button className="w-full bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-300 px-3 py-2 text-left justify-start" onClick={() => callAnalyticsCopilot("kpi")} disabled={copilotLoading}>
                  Suggest OKR KPIs
                </Button>
                <Button className="w-full bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-300 px-3 py-2 text-left justify-start" onClick={() => callAnalyticsCopilot("summary")} disabled={copilotLoading}>
                  Explain ARR Variance Trends
                </Button>
              </div>
            </Card>

            {/* Simulation feedback details */}
            <Card className="col-span-1 md:col-span-2 bg-slate-950/40 border-slate-800 p-6 space-y-6 font-mono text-xs">
              {copilotLoading ? (
                <div className="flex flex-col items-center justify-center h-64 text-slate-500">
                  <Sparkles className="h-8 w-8 mb-2 text-indigo-400 animate-spin" />
                  <p>Resolving AI analytical summaries...</p>
                </div>
              ) : copilotResponse ? (
                <>
                  <div className="border-b border-slate-800 pb-3">
                    <h3 className="text-sm font-bold text-slate-200 flex items-center space-x-2">
                      <Sparkles className="h-4 w-4 text-indigo-400" />
                      <span>{copilotResponse.title}</span>
                    </h3>
                  </div>
                  <div className="p-4 rounded-xl bg-indigo-950/10 border border-indigo-500/20 text-slate-300 leading-relaxed">
                    {copilotResponse.explanation && (
                      <p>{copilotResponse.explanation}</p>
                    )}
                    {copilotResponse.suggested_widgets && (
                      <ul className="space-y-2 mt-2">
                        {copilotResponse.suggested_widgets.map((w: any, idx: number) => (
                          <li key={idx} className="p-2 rounded bg-slate-900 border border-slate-800">
                            • <b>{w.title}</b> ({w.type})
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center h-64 text-slate-500">
                  <Sparkles className="h-8 w-8 mb-2 text-slate-700" />
                  <p>Choose an action on the left to start AI BI Copilot analysis.</p>
                </div>
              )}
            </Card>

          </div>
        )}

      </div>

    </div>
  );
}
