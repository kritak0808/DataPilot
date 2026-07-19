"use client";

import React, { useState, use } from "react";
import { useRouter } from "next/navigation";
import { Card, Button, Badge } from "@datapilot/ui";
import { 
  ArrowLeft, Star, Table, LineChart, Network, 
  HelpCircle, Eye, ShieldAlert, Cpu, Sparkles, Database,
  Play, RefreshCw, Clock, Pause, CheckCircle2, ChevronRight
} from "lucide-react";

export default function ConnectorDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"schema" | "jobs" | "logs">("schema");
  const [testing, setTesting] = useState(false);
  const [testSuccess, setTestSuccess] = useState(false);

  const mockTables = [
    { name: "customer_orders_agg", columns: 5, rows: "1.2M", type: "table" },
    { name: "raw_clickstream_events", columns: 12, rows: "84M", type: "table" },
    { name: "user_identities_compliance", columns: 8, rows: "140k", type: "table" }
  ];

  const columns = [
    { name: "id", type: "integer", nullPct: 0.0, unique: 124000, pk: true },
    { name: "customer_id", type: "varchar(50)", nullPct: 0.0, unique: 45000, pk: false },
    { name: "order_date", type: "timestamp", nullPct: 0.01, unique: 89000, pk: false },
    { name: "order_amount", type: "double precision", nullPct: 0.02, unique: 14200, pk: false }
  ];

  const mockExecutions = [
    { id: "exec-1", status: "success", started: "10 mins ago", duration: "14s", rows: 12400, worker: "worker-node-1" },
    { id: "exec-2", status: "success", started: "1 hour ago", duration: "12s", rows: 12400, worker: "worker-node-1" },
    { id: "exec-3", status: "failed", started: "1 day ago", duration: "2s", rows: 0, worker: "worker-node-2" }
  ];

  const handleTestConnection = async () => {
    setTesting(true);
    setTestSuccess(false);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setTesting(false);
    setTestSuccess(true);
  };

  return (
    <div className="space-y-8">
      {/* Action header bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center space-x-3">
          <Button onClick={() => router.push("/dashboard/connectors")} variant="ghost" className="p-2 h-auto text-slate-400 hover:text-white">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <div className="flex items-center space-x-2">
              <Database className="h-5 w-5 text-indigo-400" />
              <h1 className="text-xl font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
                Transactional Orders Postgres
              </h1>
              <Badge variant="success">Online</Badge>
            </div>
            <p className="text-xs text-slate-500 font-mono mt-0.5">PostgreSQL Connector Node • ID: {id}</p>
          </div>
        </div>

        <div className="flex space-x-2">
          <Button onClick={handleTestConnection} variant="secondary" className="text-xs py-2 px-3 h-auto" disabled={testing}>
            {testing ? "Testing..." : "Test Connection"}
          </Button>
        </div>
      </div>

      {testSuccess && (
        <Badge variant="success" className="w-full text-center py-2.5 rounded-lg text-xs font-mono flex items-center justify-center">
          <CheckCircle2 className="h-4 w-4 mr-1.5" /> Credentials, SSL parameters and host latency verified successfully.
        </Badge>
      )}

      {/* Tabs */}
      <div className="flex border-b border-slate-800/80 font-mono text-xs text-slate-400">
        <button 
          onClick={() => setActiveTab("schema")}
          className={`py-3 px-6 border-b-2 transition-colors ${activeTab === "schema" ? "border-indigo-500 text-indigo-300 font-semibold bg-indigo-500/[0.02]" : "border-transparent hover:text-slate-200"}`}
        >
          <Table className="h-3.5 w-3.5 inline mr-1.5" /> Schema Discovery & Preview
        </button>
        <button 
          onClick={() => setActiveTab("jobs")}
          className={`py-3 px-6 border-b-2 transition-colors ${activeTab === "jobs" ? "border-indigo-500 text-indigo-300 font-semibold bg-indigo-500/[0.02]" : "border-transparent hover:text-slate-200"}`}
        >
          <Clock className="h-3.5 w-3.5 inline mr-1.5" /> Ingestion Sync Schedules
        </button>
        <button 
          onClick={() => setActiveTab("logs")}
          className={`py-3 px-6 border-b-2 transition-colors ${activeTab === "logs" ? "border-indigo-500 text-indigo-300 font-semibold bg-indigo-500/[0.02]" : "border-transparent hover:text-slate-200"}`}
        >
          <LineChart className="h-3.5 w-3.5 inline mr-1.5" /> Execution Logs
        </button>
      </div>

      {/* Tab Panels */}
      {activeTab === "schema" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Table List */}
          <div className="space-y-4">
            <h3 className="text-xs font-mono font-bold text-slate-400">Discovered Source Tables</h3>
            <div className="space-y-2">
              {mockTables.map((t) => (
                <button key={t.name} className="w-full text-left p-4 rounded-xl border border-slate-800 bg-slate-950/20 text-xs font-mono hover:border-indigo-500/40 transition-colors">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold text-slate-200">{t.name}</span>
                    <Badge variant="neutral" className="text-[9px]">{t.type}</Badge>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1">Columns: {t.columns} • Approx Rows: {t.rows}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Table Column Preview detail */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="p-0 overflow-hidden border-slate-800/60 shadow-xl">
              <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-950/40">
                <span className="text-xs font-mono font-semibold text-slate-300">Columns Profiling: customer_orders_agg</span>
                <Badge variant="info" className="text-[9px]">Sample Preview Checked</Badge>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs font-mono">
                  <thead>
                    <tr className="bg-slate-950/60 text-slate-400 border-b border-slate-800">
                      <th className="p-4 font-semibold">Column Name</th>
                      <th className="p-4 font-semibold">Data Type</th>
                      <th className="p-4 font-semibold">Null %</th>
                      <th className="p-4 font-semibold">Unique Count</th>
                      <th className="p-4 font-semibold">Key</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/40">
                    {columns.map((c) => (
                      <tr key={c.name} className="hover:bg-white/[0.01]">
                        <td className="p-4 font-semibold text-slate-200">{c.name}</td>
                        <td className="p-4 text-indigo-400">{c.type}</td>
                        <td className="p-4 text-slate-300">{c.nullPct > 0 ? `${(c.nullPct * 100).toFixed(0)}%` : "0%"}</td>
                        <td className="p-4 text-slate-300">{c.unique.toLocaleString()}</td>
                        <td className="p-4">
                          {c.pk ? <Badge variant="info" className="text-[9px]">Primary Key</Badge> : <span className="text-slate-600">--</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        </div>
      )}

      {activeTab === "jobs" && (
        <Card className="space-y-6">
          <div className="flex justify-between items-center border-b border-slate-800 pb-4">
            <div>
              <h3 className="text-sm font-semibold">Configured Ingestion Sync Tasks</h3>
              <p className="text-xs text-slate-500 font-mono mt-0.5">Schedules mapped to coordinate background parallel sync operations</p>
            </div>
            <Button variant="primary" className="text-xs py-2 px-3 h-auto">
              Configure Sync Job
            </Button>
          </div>

          <div className="divide-y divide-slate-800/60 font-mono text-xs">
            <div className="py-4 flex justify-between items-center">
              <div>
                <span className="font-semibold text-slate-200 block text-sm">customer_orders_sync_daily</span>
                <span className="text-[10px] text-slate-500 mt-1 block">Mode: Full Load • Priority: High • Cron: "0 0 * * *" (Every day at midnight)</span>
              </div>

              <div className="flex space-x-2">
                <Button variant="secondary" className="p-2 h-auto">
                  <Pause className="h-4 w-4" />
                </Button>
                <Button variant="primary" className="py-2 px-3 h-auto text-[10px]">
                  <Play className="h-3.5 w-3.5 inline mr-1" /> Trigger Sync
                </Button>
              </div>
            </div>
          </div>
        </Card>
      )}

      {activeTab === "logs" && (
        <Card className="p-0 overflow-hidden divide-y divide-slate-800/60">
          <div className="p-4 border-b border-slate-800/80 bg-slate-950/40 flex justify-between items-center">
            <span className="text-xs font-mono font-semibold text-slate-300">Execution Runs Log Trail</span>
            <Badge variant="neutral" className="text-[9px]">3 runs registered</Badge>
          </div>

          {mockExecutions.map((e) => (
            <div key={e.id} className="p-4 flex justify-between items-center text-xs font-mono hover:bg-white/[0.01] transition-colors">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <span className="font-semibold text-slate-200">{e.id}</span>
                  <Badge variant={e.status === "success" ? "success" : "error"}>{e.status}</Badge>
                </div>
                <p className="text-[10px] text-slate-500">Started: {e.started} • Worker Node: {e.worker}</p>
              </div>

              <div className="text-right space-y-1">
                <span className="text-slate-300 font-bold block">{e.rows.toLocaleString()} rows</span>
                <span className="text-[10px] text-slate-500 block">Duration: {e.duration}</span>
              </div>
            </div>
          ))}
        </Card>
      )}

    </div>
  );
}
