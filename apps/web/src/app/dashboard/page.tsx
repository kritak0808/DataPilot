"use client";

import React, { useState } from "react";
import { Card, Button, Badge } from "@datapilot/ui";
import { 
  Play, Sparkles, Terminal, Activity, HelpCircle, 
  Workflow, ArrowUpRight, CheckCircle2, Clock 
} from "lucide-react";

export default function DashboardOverview() {
  const [copilotPrompt, setCopilotPrompt] = useState("");
  const [messages, setMessages] = useState<string[]>([
    "Sys: Node connection parameters synced. Database connection pool status: NOMINAL.",
    "Copilot: Ask me to draft pipelines, review transformation logic, or check SQL performance indices."
  ]);
  const [isProcessing, setIsProcessing] = useState(false);

  const mockLogs = [
    { id: "log-1", action: "Pipeline Ingest Triggered", actor: "John Doe", time: "2 minutes ago", status: "success" },
    { id: "log-2", action: "API Key Created: 'dp_live_dev'", actor: "John Doe", time: "1 hour ago", status: "success" },
    { id: "log-3", action: "Tenant Organization Seeded", actor: "System", time: "2 hours ago", status: "success" },
    { id: "log-4", action: "Database Pool Initialization", actor: "System", time: "2 hours ago", status: "success" },
  ];

  const handleCopilotSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!copilotPrompt.trim()) return;

    setIsProcessing(true);
    const userPrompt = copilotPrompt;
    setCopilotPrompt("");

    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        `User: ${userPrompt}`,
        `Copilot: Drafted optimal transformations for schema definitions using Polars. SQL queries optimized.`
      ]);
      setIsProcessing(false);
    }, 1000);
  };

  return (
    <div className="space-y-8">
      
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-indigo-950/20 via-slate-900/40 to-slate-950 border border-slate-800/80 rounded-2xl p-8 relative overflow-hidden">
        <div className="relative z-10 max-w-2xl space-y-2">
          <Badge variant="info">Phase 2 Enabled</Badge>
          <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
            Welcome back, Developer Tenant!
          </h1>
          <p className="text-slate-400 text-sm leading-relaxed">
            Your multitenant workspace profile is isolated, role permissions verified, and the telemetry indices are online. Execute pipelines, configure API access keys, and review security operations.
          </p>
          <div className="flex space-x-3 pt-2">
            <Button variant="primary" className="text-xs">
              Configure Pipelines <ArrowUpRight className="h-3 w-3 ml-1" />
            </Button>
            <Button variant="secondary" className="text-xs">
              System Documentation
            </Button>
          </div>
        </div>
        <div className="absolute right-12 bottom-0 top-0 w-80 bg-gradient-to-l from-indigo-500/5 to-transparent blur-3xl rounded-full"></div>
      </div>

      {/* Grid Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Main Columns: Activity & Metrics */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Recent Activity */}
          <div>
            <h3 className="text-sm font-semibold text-slate-400 uppercase font-mono mb-4 flex items-center">
              <Clock className="h-4 w-4 text-indigo-400 mr-2" />
              <span>Workspace Audit Event Log</span>
            </h3>
            
            <Card className="divide-y divide-slate-800/50 p-0 overflow-hidden">
              {mockLogs.map((log) => (
                <div key={log.id} className="p-4 flex items-center justify-between hover:bg-white/[0.01] transition-colors">
                  <div className="flex items-center space-x-3">
                    <CheckCircle2 className="h-4.5 w-4.5 text-emerald-500" />
                    <div>
                      <p className="text-xs font-semibold">{log.action}</p>
                      <p className="text-[10px] text-slate-500 font-mono mt-0.5">By {log.actor} • {log.time}</p>
                    </div>
                  </div>
                  <Badge variant="success">Completed</Badge>
                </div>
              ))}
            </Card>
          </div>

          {/* Quick Actions Grid */}
          <div>
            <h3 className="text-sm font-semibold text-slate-400 uppercase font-mono mb-4 flex items-center">
              <Workflow className="h-4 w-4 text-indigo-400 mr-2" />
              <span>Quick Action Workflows</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card glow className="space-y-3">
                <h4 className="text-sm font-semibold">Verify Database Pipeline</h4>
                <p className="text-xs text-slate-400">Run a simulated data transfer validation across isolated tables.</p>
                <Button variant="glass" className="w-full text-xs">
                  <Play className="h-3 w-3 mr-1.5" /> Execute Test Pipeline
                </Button>
              </Card>
              <Card glow className="space-y-3">
                <h4 className="text-sm font-semibold">Generate Developer Access</h4>
                <p className="text-xs text-slate-400">Instantly provision and copy custom API authorization keys.</p>
                <Button variant="secondary" className="w-full text-xs">
                  Access Key Settings
                </Button>
              </Card>
            </div>
          </div>
        </div>

        {/* Sidebar: AI Assistant Console */}
        <div className="space-y-6">
          <h3 className="text-sm font-semibold text-slate-400 uppercase font-mono flex items-center">
            <Sparkles className="h-4 w-4 text-violet-400 mr-2" />
            <span>AI Copilot Console</span>
          </h3>
          
          <Card className="flex flex-col h-[400px] justify-between bg-black/40 border-slate-800">
            <div className="flex-1 overflow-y-auto space-y-4 pr-1 scrollbar-thin scrollbar-thumb-slate-800 font-mono text-xs text-slate-300">
              {messages.map((m, idx) => (
                <div 
                  key={idx} 
                  className={`p-3 rounded-lg border ${
                    m.startsWith("User:") 
                      ? "bg-slate-900/60 border-slate-800/80 text-slate-200"
                      : m.startsWith("Copilot:")
                      ? "bg-violet-950/20 border-violet-900/30 text-violet-300"
                      : "bg-slate-950/80 border-slate-900 text-slate-500"
                  }`}
                >
                  {m}
                </div>
              ))}
              {isProcessing && (
                <div className="p-3 rounded-lg bg-violet-950/10 border border-violet-900/20 text-violet-400 animate-pulse">
                  Sys: Consulting AI Engine...
                </div>
              )}
            </div>

            <form onSubmit={handleCopilotSend} className="mt-4 pt-4 border-t border-slate-800/80 flex gap-2">
              <div className="relative flex-1">
                <span className="absolute left-3 top-2.5 text-slate-500">
                  <Terminal className="h-4 w-4" />
                </span>
                <input
                  type="text"
                  placeholder="Draft query schema..."
                  value={copilotPrompt}
                  onChange={(e) => setCopilotPrompt(e.target.value)}
                  className="w-full bg-slate-900/80 border border-slate-800 rounded-lg pl-9 pr-4 py-2 text-xs font-mono text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500/80 transition-colors"
                />
              </div>
              <Button type="submit" variant="primary" className="py-2 px-3 text-xs h-auto" disabled={isProcessing}>
                Send
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}
