"useinit"; // Client directive will be added as Next.js standard client page
"use client";

import React, { useState } from "react";
import { 
  Card, 
  Button, 
  Badge 
} from "@datapilot/ui";
import { 
  PIPELINE_STATUSES, 
  DATA_SOURCE_TYPES,
  API_VERSION 
} from "@datapilot/constants";
import { 
  formatBytes, 
  formatDuration, 
  capitalize 
} from "@datapilot/utils";
import { 
  Database, 
  Play, 
  Cpu, 
  Bell, 
  Terminal, 
  Sparkles, 
  ShieldCheck, 
  Workflow, 
  Activity 
} from "lucide-react";

export default function Home() {
  const [queryInput, setQueryInput] = useState("");
  const [copilotResponses, setCopilotResponses] = useState<string[]>([
    "Welcome back, Principal Architect. System logs are nominal. Telemetry indices synced."
  ]);
  const [isProcessing, setIsProcessing] = useState(false);

  const mockPipelines = [
    { id: "pipe-01", name: "S3 Raw Log Stream Ingestion", type: DATA_SOURCE_TYPES.S3, status: PIPELINE_STATUSES.RUNNING, records: 12450000, dur: 4500 },
    { id: "pipe-02", name: "Customer Analytics Transformation", type: DATA_SOURCE_TYPES.POSTGRESQL, status: PIPELINE_STATUSES.SUCCESS, records: 894000, dur: 124000 },
    { id: "pipe-03", name: "Snowflake Enterprise Warehouse Sync", type: DATA_SOURCE_TYPES.SNOWFLAKE, status: PIPELINE_STATUSES.IDLE, records: 0, dur: 0 },
    { id: "pipe-04", name: "Fraud Detection Event Parser", type: DATA_SOURCE_TYPES.KAFKA, status: PIPELINE_STATUSES.FAILED, records: 45100, dur: 1250 },
  ];

  const handleCopilotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!queryInput.trim()) return;

    setIsProcessing(true);
    const userPrompt = queryInput;
    setQueryInput("");

    setTimeout(() => {
      setCopilotResponses((prev) => [
        ...prev,
        `User: ${userPrompt}`,
        `AI Assistant: Generating optimal pipeline transformations using DuckDB and PySpark. Executing validation suite... OK.`
      ]);
      setIsProcessing(false);
    }, 1000);
  };

  return (
    <main className="min-h-screen p-8 text-slate-100 flex flex-col justify-between">
      {/* Top Header */}
      <header className="flex items-center justify-between border-b border-slate-800/80 pb-6 mb-8">
        <div className="flex items-center space-x-3">
          <div className="bg-indigo-600 p-2 rounded-xl text-white shadow-md shadow-indigo-600/30">
            <Activity className="h-6 w-6 animate-pulse" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
              DataPilot AI
            </h1>
            <p className="text-xs text-slate-500 font-mono">v{API_VERSION} // Enterprise Data OS</p>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 text-xs font-mono text-slate-400 bg-slate-900/80 px-3 py-1.5 rounded-lg border border-slate-800">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping"></span>
            <span>Gateway Session Active</span>
          </div>
          <Badge variant="success">Staging Environment</Badge>
        </div>
      </header>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        
        {/* Core Services Section */}
        <div className="lg:col-span-2 space-y-8">
          <div>
            <h2 className="text-lg font-semibold mb-4 flex items-center space-x-2">
              <Workflow className="h-5 w-5 text-indigo-400" />
              <span>Orchestrated Pipelines</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {mockPipelines.map((pipe) => (
                <Card key={pipe.id} glow>
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-semibold text-sm truncate max-w-[200px]">{pipe.name}</h3>
                      <p className="text-xs text-indigo-400/80 font-mono mt-1 uppercase">Source: {pipe.type}</p>
                    </div>
                    <Badge variant={
                      pipe.status === PIPELINE_STATUSES.RUNNING ? "info" :
                      pipe.status === PIPELINE_STATUSES.SUCCESS ? "success" :
                      pipe.status === PIPELINE_STATUSES.FAILED ? "error" : "neutral"
                    }>
                      {capitalize(pipe.status)}
                    </Badge>
                  </div>
                  
                  <div className="space-y-2 mb-4 text-xs font-mono text-slate-400">
                    <div className="flex justify-between">
                      <span>Records Processed:</span>
                      <span className="text-slate-200">{pipe.records > 0 ? pipe.records.toLocaleString() : "--"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Latency Profile:</span>
                      <span className="text-slate-200">{pipe.dur > 0 ? formatDuration(pipe.dur) : "--"}</span>
                    </div>
                  </div>

                  <div className="flex space-x-2">
                    <Button variant="glass" className="w-full text-xs py-1.5 h-auto">
                      <Play className="h-3.5 w-3.5 mr-1" /> Run Now
                    </Button>
                    <Button variant="secondary" className="w-full text-xs py-1.5 h-auto">
                      Configure
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* Infrastructure Metrics */}
          <div>
            <h2 className="text-lg font-semibold mb-4 flex items-center space-x-2">
              <Cpu className="h-5 w-5 text-indigo-400" />
              <span>Telemetry Node Indices</span>
            </h2>
            <Card className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="border-r border-slate-800/60 pr-4">
                <span className="text-xs text-slate-500 uppercase font-semibold">Heap Usage</span>
                <p className="text-2xl font-bold mt-1 font-mono text-indigo-300">{formatBytes(1240500000)}</p>
                <div className="w-full bg-slate-800 rounded-full h-1.5 mt-2">
                  <div className="bg-indigo-500 h-1.5 rounded-full" style={{ width: "42%" }}></div>
                </div>
              </div>
              <div className="border-r border-slate-800/60 px-2 md:px-4">
                <span className="text-xs text-slate-500 uppercase font-semibold">Total Storage IO</span>
                <p className="text-2xl font-bold mt-1 font-mono text-emerald-300">{formatBytes(9840200000000, 1)}</p>
                <div className="w-full bg-slate-800 rounded-full h-1.5 mt-2">
                  <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: "76%" }}></div>
                </div>
              </div>
              <div className="pl-4">
                <span className="text-xs text-slate-500 uppercase font-semibold">Avg Query Latency</span>
                <p className="text-2xl font-bold mt-1 font-mono text-amber-300">{formatDuration(18.5)}</p>
                <div className="w-full bg-slate-800 rounded-full h-1.5 mt-2">
                  <div className="bg-amber-500 h-1.5 rounded-full" style={{ width: "18%" }}></div>
                </div>
              </div>
            </Card>
          </div>
        </div>

        {/* AI Copilot Terminal Console */}
        <div className="space-y-6">
          <h2 className="text-lg font-semibold flex items-center space-x-2">
            <Sparkles className="h-5 w-5 text-violet-400" />
            <span>AI Copilot Console</span>
          </h2>
          
          <Card className="flex flex-col h-[400px] justify-between relative bg-black/40 border-slate-800 overflow-hidden">
            <div className="flex-1 overflow-y-auto space-y-4 pr-2 font-mono text-xs scrollbar-thin scrollbar-thumb-slate-800">
              {copilotResponses.map((msg, index) => (
                <div 
                  key={index} 
                  className={`p-3 rounded-lg border ${
                    msg.startsWith("User:") 
                      ? "bg-slate-900/60 border-slate-800/80 text-slate-200" 
                      : msg.startsWith("AI Assistant:")
                      ? "bg-violet-950/20 border-violet-900/30 text-violet-300"
                      : "bg-slate-950/80 border-slate-900 text-slate-400"
                  }`}
                >
                  {msg}
                </div>
              ))}
              {isProcessing && (
                <div className="p-3 rounded-lg bg-violet-950/10 border border-violet-900/20 text-violet-400 animate-pulse">
                  System querying LangGraph AI Engine...
                </div>
              )}
            </div>

            <form onSubmit={handleCopilotSubmit} className="mt-4 pt-4 border-t border-slate-800/80 flex gap-2">
              <div className="relative flex-1">
                <span className="absolute left-3 top-2.5 text-slate-500">
                  <Terminal className="h-4 w-4" />
                </span>
                <input
                  type="text"
                  placeholder="Ask Copilot to build pipelines..."
                  value={queryInput}
                  onChange={(e) => setQueryInput(e.target.value)}
                  className="w-full bg-slate-900/80 border border-slate-800 rounded-lg pl-9 pr-4 py-2 text-xs font-mono text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500/80 transition-colors"
                />
              </div>
              <Button type="submit" variant="primary" className="py-2 px-3 text-xs h-auto" disabled={isProcessing}>
                Send
              </Button>
            </form>
          </Card>

          {/* Quick Platform Security Checks */}
          <Card className="flex items-center justify-between p-4 bg-slate-950/40">
            <div className="flex items-center space-x-3">
              <ShieldCheck className="h-5 w-5 text-emerald-400" />
              <div>
                <h4 className="text-xs font-semibold">Governance & Identity</h4>
                <p className="text-[10px] text-slate-500 mt-0.5">RBAC & Cryptographic credentials verified</p>
              </div>
            </div>
            <span className="text-[10px] uppercase font-mono text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
              Compliant
            </span>
          </Card>
        </div>
      </div>

      {/* Footer */}
      <footer className="flex flex-col md:flex-row justify-between items-center border-t border-slate-800/80 pt-6 mt-8 text-xs text-slate-500">
        <p>© 2026 DataPilot AI Inc. All rights reserved.</p>
        <div className="flex space-x-6 mt-4 md:mt-0 font-mono">
          <a href="#" className="hover:text-slate-300">FastAPI Gateway docs</a>
          <a href="#" className="hover:text-slate-300">Infrastructure Schema</a>
          <a href="#" className="hover:text-slate-300">OpenTelemetry Collector</a>
        </div>
      </footer>
    </main>
  );
}
