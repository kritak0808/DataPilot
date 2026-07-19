"use client";

import React, { useState, use } from "react";
import { useRouter } from "next/navigation";
import { Card, Button, Badge } from "@datapilot/ui";
import { 
  ArrowLeft, Star, Table, LineChart, Network, 
  HelpCircle, Eye, ShieldAlert, Cpu, Sparkles, Database,
  Play, RefreshCw, Clock, Pause, CheckCircle2, ChevronRight,
  GitBranch, Settings, Info, Save, RotateCcw, Copy, GitMerge
} from "lucide-react";

export default function WorkflowDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<"monitor" | "schedule" | "workers">("monitor");
  const [cronExp, setCronExp] = useState("0 8 * * *");
  const [concurrency, setConcurrency] = useState(1);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const mockTasks = [
    { name: "ingest_s3_raw_logs", type: "s3_source", duration: "8s", status: "success" },
    { name: "deduplicate_records", type: "dedup_transform", duration: "12s", status: "success" },
    { name: "publish_postgresql", type: "postgres_dest", duration: "4s", status: "success" }
  ];

  const mockWorkers = [
    { name: "distributed-node-alpha", status: "busy", tasks: 3, heartbeat: "10s ago" },
    { name: "distributed-node-beta", status: "idle", tasks: 0, heartbeat: "4s ago" }
  ];

  const handleSaveSchedule = async () => {
    setSaveSuccess(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setSaveSuccess(false);
  };

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center space-x-3">
          <Button onClick={() => router.push("/dashboard/workflows")} variant="ghost" className="p-2 h-auto text-slate-400 hover:text-white">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <div className="flex items-center space-x-2">
              <GitMerge className="h-5 w-5 text-indigo-400" />
              <h1 className="text-xl font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
                Data Ingestion & Verification DAG
              </h1>
              <Badge variant="success">Active</Badge>
            </div>
            <p className="text-xs text-slate-500 font-mono mt-0.5">Workflow Engine Orchestration • ID: {id}</p>
          </div>
        </div>

        <div className="flex space-x-2">
          <Button variant="primary" className="text-xs py-2 px-3 h-auto">
            <Play className="h-4 w-4 mr-1 inline" /> Trigger DAG Run
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-800/80 font-mono text-xs text-slate-400">
        <button 
          onClick={() => setActiveTab("monitor")}
          className={`py-3 px-6 border-b-2 transition-colors ${activeTab === "monitor" ? "border-indigo-500 text-indigo-300 font-semibold bg-indigo-500/[0.02]" : "border-transparent hover:text-slate-200"}`}
        >
          <LineChart className="h-3.5 w-3.5 inline mr-1.5" /> Live Execution Monitor
        </button>
        <button 
          onClick={() => setActiveTab("schedule")}
          className={`py-3 px-6 border-b-2 transition-colors ${activeTab === "schedule" ? "border-indigo-500 text-indigo-300 font-semibold bg-indigo-500/[0.02]" : "border-transparent hover:text-slate-200"}`}
        >
          <Clock className="h-3.5 w-3.5 inline mr-1.5" /> Scheduler Settings
        </button>
        <button 
          onClick={() => setActiveTab("workers")}
          className={`py-3 px-6 border-b-2 transition-colors ${activeTab === "workers" ? "border-indigo-500 text-indigo-300 font-semibold bg-indigo-500/[0.02]" : "border-transparent hover:text-slate-200"}`}
        >
          <Cpu className="h-3.5 w-3.5 inline mr-1.5" /> Worker Nodes Status
        </button>
      </div>

      {/* Tab Panels */}
      {activeTab === "monitor" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Timeline steps */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="space-y-4">
              <h3 className="text-sm font-semibold">Active Run Step Execution Timeline</h3>
              <div className="relative border-l border-slate-800 pl-6 ml-3 space-y-6">
                {mockTasks.map((t, idx) => (
                  <div key={t.name} className="relative">
                    <span className="absolute -left-[31px] top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500/20 border border-emerald-500 text-[8px] text-emerald-400 font-bold">
                      {idx + 1}
                    </span>
                    <div className="flex justify-between items-start text-xs font-mono">
                      <div>
                        <strong className="text-slate-200 block">{t.name}</strong>
                        <span className="text-[10px] text-slate-500 uppercase">{t.type.replace("_", " ")}</span>
                      </div>
                      <div className="text-right">
                        <Badge variant="success">{t.status}</Badge>
                        <span className="text-[10px] text-slate-500 block mt-1">Duration: {t.duration}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Details metadata */}
          <div className="space-y-6">
            <Card className="space-y-4 font-mono text-xs">
              <h3 className="text-xs font-bold text-slate-400">Run Configuration Variables</h3>
              <div className="space-y-3 bg-slate-950 p-4 rounded-xl border border-slate-900 text-slate-300">
                <p><strong>env:</strong> "production"</p>
                <p><strong>max_threads:</strong> 4</p>
                <p><strong>db_pool_limit:</strong> 20</p>
              </div>
            </Card>
          </div>

        </div>
      )}

      {activeTab === "schedule" && (
        <Card className="max-w-xl space-y-5 font-mono text-xs">
          <div>
            <h3 className="text-sm font-semibold">Configure Orchestrator Cron schedule</h3>
            <p className="text-xs text-slate-500 mt-1">Set the calendar intervals for background triggers</p>
          </div>

          <div className="space-y-1.5">
            <label className="text-slate-400">Cron Expression string</label>
            <input
              type="text"
              value={cronExp}
              onChange={(e) => setCronExp(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500/80"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-slate-400">Maximum Run Concurrency</label>
            <input
              type="number"
              value={concurrency}
              onChange={(e) => setConcurrency(Number(e.target.value))}
              className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500/80"
            />
          </div>

          {saveSuccess && (
            <Badge variant="success" className="w-full py-2 flex items-center justify-center font-mono">
              Schedule saved successfully! Next run: Tomorrow at 8:00 AM UTC.
            </Badge>
          )}

          <Button onClick={handleSaveSchedule} variant="primary" className="text-xs py-2 px-3 h-auto">
            Save Schedule
          </Button>
        </Card>
      )}

      {activeTab === "workers" && (
        <Card className="p-0 overflow-hidden border-slate-800/60 shadow-xl">
          <div className="p-4 border-b border-slate-800 bg-slate-950/40">
            <span className="text-xs font-mono font-semibold text-slate-300">Distributed Worker nodes heartbeat registries</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs font-mono">
              <thead>
                <tr className="bg-slate-950/60 text-slate-400 border-b border-slate-800">
                  <th className="p-4 font-semibold">Worker Node name</th>
                  <th className="p-4 font-semibold">Status</th>
                  <th className="p-4 font-semibold">Active tasks</th>
                  <th className="p-4 font-semibold">Last Heartbeat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40">
                {mockWorkers.map((w) => (
                  <tr key={w.name} className="hover:bg-white/[0.01]">
                    <td className="p-4 font-semibold text-slate-200">{w.name}</td>
                    <td className="p-4">
                      <Badge variant={w.status === "busy" ? "warning" : "success"}>{w.status}</Badge>
                    </td>
                    <td className="p-4 text-slate-300">{w.tasks} running tasks</td>
                    <td className="p-4 text-slate-400">{w.heartbeat}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

    </div>
  );
}
