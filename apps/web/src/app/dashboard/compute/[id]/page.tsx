"use client";

import React, { useState, use } from "react";
import { useRouter } from "next/navigation";
import { Card, Button, Badge } from "@datapilot/ui";
import { 
  ArrowLeft, Star, Table, LineChart, Network, 
  HelpCircle, Eye, ShieldAlert, Cpu, Sparkles, Database,
  Play, RefreshCw, Clock, Pause, CheckCircle2, ChevronRight,
  GitBranch, Settings, Info, Save, RotateCcw, Copy, GitMerge,
  Layers, Terminal, AlertTriangle
} from "lucide-react";

export default function ClusterDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<"metrics" | "jobs" | "advisor">("metrics");
  const [jobName, setJobName] = useState("");
  const [jobSubmitted, setJobSubmitted] = useState(false);

  const mockStages = [
    { name: "stage_0_load_csv", tasks: 200, status: "success", duration: "12s" },
    { name: "stage_1_deduplicate", tasks: 200, status: "success", duration: "14s" },
    { name: "stage_2_write_postgres", tasks: 1, status: "success", duration: "6s" }
  ];

  const recommendations = [
    { category: "partition", recommendation: "Partition skew detected on stage_0. Repartition dataset using salting columns to distribute logs hash keys equally.", savings: "28%" },
    { category: "cache", recommendation: "Enable Kryo serialization in spark configuration profiles to shrink memory footprint.", savings: "14%" }
  ];

  const handleSubmitJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!jobName) return;
    setJobSubmitted(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setJobSubmitted(false);
    setJobName("");
  };

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center space-x-3">
          <Button onClick={() => router.push("/dashboard/compute")} variant="ghost" className="p-2 h-auto text-slate-400 hover:text-white">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <div className="flex items-center space-x-2">
              <Cpu className="h-5 w-5 text-indigo-400" />
              <h1 className="text-xl font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
                Spark Analytics Production Cluster
              </h1>
              <Badge variant="success">Online</Badge>
            </div>
            <p className="text-xs text-slate-500 font-mono mt-0.5">Compute Cluster Engine • ID: {id}</p>
          </div>
        </div>

        <div className="flex space-x-2">
          <Button variant="secondary" className="text-xs py-2 px-3 h-auto text-red-400 hover:text-red-300">
            Terminate Cluster
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-800/80 font-mono text-xs text-slate-400">
        <button 
          onClick={() => setActiveTab("metrics")}
          className={`py-3 px-6 border-b-2 transition-colors ${activeTab === "metrics" ? "border-indigo-500 text-indigo-300 font-semibold bg-indigo-500/[0.02]" : "border-transparent hover:text-slate-200"}`}
        >
          <LineChart className="h-3.5 w-3.5 inline mr-1.5" /> Performance Metrics
        </button>
        <button 
          onClick={() => setActiveTab("jobs")}
          className={`py-3 px-6 border-b-2 transition-colors ${activeTab === "jobs" ? "border-indigo-500 text-indigo-300 font-semibold bg-indigo-500/[0.02]" : "border-transparent hover:text-slate-200"}`}
        >
          <Terminal className="h-3.5 w-3.5 inline mr-1.5" /> Spark Batch Jobs
        </button>
        <button 
          onClick={() => setActiveTab("advisor")}
          className={`py-3 px-6 border-b-2 transition-colors ${activeTab === "advisor" ? "border-indigo-500 text-indigo-300 font-semibold bg-indigo-500/[0.02]" : "border-transparent hover:text-slate-200"}`}
        >
          <Sparkles className="h-3.5 w-3.5 inline mr-1.5" /> AI Performance Advisor
        </button>
      </div>

      {/* Tab Panels */}
      {activeTab === "metrics" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Charts preview */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="space-y-4">
              <h3 className="text-sm font-semibold">Active Executor Cores Allocation</h3>
              <div className="grid grid-cols-3 gap-4 font-mono text-xs">
                <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-900">
                  <span className="text-[10px] text-slate-500 block">CPU Load</span>
                  <strong className="text-slate-200 text-lg">48.2%</strong>
                </div>
                <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-900">
                  <span className="text-[10px] text-slate-500 block">Memory Load</span>
                  <strong className="text-slate-200 text-lg">72.6%</strong>
                </div>
                <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-900">
                  <span className="text-[10px] text-slate-500 block">Active nodes</span>
                  <strong className="text-slate-200 text-lg">4 Workers</strong>
                </div>
              </div>
            </Card>

            <Card className="space-y-4">
              <h3 className="text-sm font-semibold">Stage Execution Timelines</h3>
              <div className="relative border-l border-slate-800 pl-6 ml-3 space-y-6">
                {mockStages.map((s, idx) => (
                  <div key={s.name} className="relative">
                    <span className="absolute -left-[31px] top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-indigo-500/20 border border-indigo-500 text-[8px] text-indigo-400 font-bold">
                      {idx + 1}
                    </span>
                    <div className="flex justify-between items-start text-xs font-mono">
                      <div>
                        <strong className="text-slate-200 block">{s.name}</strong>
                        <span className="text-[10px] text-slate-500">Spark Tasks count: {s.tasks}</span>
                      </div>
                      <div className="text-right">
                        <Badge variant="success">{s.status}</Badge>
                        <span className="text-[10px] text-slate-500 block mt-1">Duration: {s.duration}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Details stats */}
          <div className="space-y-6">
            <Card className="space-y-4 font-mono text-xs">
              <h3 className="text-xs font-bold text-slate-400">Shuffle I/O Throughputs</h3>
              <div className="space-y-3 bg-slate-950 p-4 rounded-xl border border-slate-900 text-slate-300">
                <p><strong>Shuffle Read:</strong> 4.5 MB</p>
                <p><strong>Shuffle Write:</strong> 892 KB</p>
                <p><strong>Records Read:</strong> 824,000</p>
                <p><strong>Records Written:</strong> 824,000</p>
              </div>
            </Card>
          </div>

        </div>
      )}

      {activeTab === "jobs" && (
        <Card className="max-w-xl space-y-5 font-mono text-xs">
          <div>
            <h3 className="text-sm font-semibold">Submit Spark Batch Python / SQL Job</h3>
            <p className="text-xs text-slate-500 mt-1">Provide query details to trigger executor allocations</p>
          </div>

          <form onSubmit={handleSubmitJob} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-slate-400">Job execution name</label>
              <input
                type="text"
                placeholder="e.g. Ingest Customer orders daily aggregations"
                value={jobName}
                onChange={(e) => setJobName(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500/80"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-slate-400">Spark SQL script</label>
              <textarea
                rows={5}
                placeholder="SELECT SUM(amount), date FROM sales GROUP BY date"
                className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500/80 resize-none font-mono"
              />
            </div>

            {jobSubmitted && (
              <Badge variant="success" className="w-full py-2 flex items-center justify-center font-mono">
                Spark batch job triggered successfully. Stage allocations resolved.
              </Badge>
            )}

            <Button type="submit" variant="primary" className="text-xs py-2 px-3 h-auto">
              Trigger Spark Job
            </Button>
          </form>
        </Card>
      )}

      {activeTab === "advisor" && (
        <div className="space-y-6">
          <h3 className="text-xs font-mono font-bold text-slate-400 flex items-center">
            <Sparkles className="h-4 w-4 mr-2 text-indigo-400" />
            AI Performance Advisor Recommendations
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {recommendations.map((r, idx) => (
              <Card key={idx} className="p-5 space-y-3 bg-slate-950/40 border-indigo-500/20">
                <div className="flex justify-between items-center">
                  <Badge variant="info" className="text-[9px] uppercase font-mono">{r.category}</Badge>
                  <span className="text-xs font-mono text-emerald-400 font-bold">Estimated Savings: {r.savings}</span>
                </div>
                <p className="text-xs font-mono text-slate-300 leading-relaxed">{r.recommendation}</p>
              </Card>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
