"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, Button, Badge } from "@datapilot/ui";
import { 
  GitMerge, Plus, Calendar, AlertTriangle, CheckCircle2, 
  Play, Users, ShieldAlert, Check, X, FileText
} from "lucide-react";

export default function WorkflowsDashboard() {
  const router = useRouter();
  const [workflows, setWorkflows] = useState([
    { id: "wf-1", name: "Data Ingestion & Verification DAG", desc: "Orchestrate Postgres ingestion, run validation scans, and trigger catalog index updates.", cron: "0 8 * * *", status: "active", version: 3 },
    { id: "wf-2", name: "Financial Invoicing Aggregations", desc: "Collect daily transations, compute invoices, and send alerts notifications.", cron: "0 0 * * *", status: "paused", version: 1 }
  ]);

  const [approvals, setApprovals] = useState([
    { id: "app-1", workflowName: "Acme Payroll Reports Export", requestedBy: "Data Engineer", date: "1 hour ago", status: "pending" }
  ]);

  const handleActionApproval = (id: string, action: "approve" | "reject") => {
    setApprovals((prev) => prev.filter((a) => a.id !== id));
  };

  const handleCreateWorkflow = () => {
    const mockId = `wf-${Date.now()}`;
    router.push(`/dashboard/workflows/${mockId}`);
  };

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
            Workflow Orchestrator
          </h1>
          <p className="text-xs text-slate-500 font-mono mt-1">
            Coordinate multi-pipeline dependencies, configure cron schedules, and audit governance approvals
          </p>
        </div>
        <Button onClick={handleCreateWorkflow} variant="primary" className="text-xs flex items-center">
          <Plus className="h-4 w-4 mr-1.5" /> Create Workflow DAG
        </Button>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="space-y-2">
          <span className="text-[10px] text-slate-500 font-mono uppercase font-bold block">Queued Pipelines</span>
          <p className="text-3xl font-extrabold font-mono text-indigo-400">2</p>
          <span className="text-[10px] text-slate-500 font-mono">Parallel executing queue</span>
        </Card>
        <Card className="space-y-2">
          <span className="text-[10px] text-slate-500 font-mono uppercase font-bold block">Running Workers</span>
          <p className="text-3xl font-extrabold font-mono text-indigo-300">4 / 4</p>
          <span className="text-[10px] text-emerald-400 flex items-center">
            <CheckCircle2 className="h-3 w-3 mr-1" /> Heartbeats stable
          </span>
        </Card>
        <Card className="space-y-2">
          <span className="text-[10px] text-slate-500 font-mono uppercase font-bold block">Scheduled Jobs</span>
          <p className="text-3xl font-extrabold font-mono text-amber-300">6</p>
          <span className="text-[10px] text-slate-500 font-mono">Cron resolution active</span>
        </Card>
        <Card className="space-y-2">
          <span className="text-[10px] text-slate-500 font-mono uppercase font-bold block">Dead Letter Queue</span>
          <p className="text-3xl font-extrabold font-mono text-emerald-400">0</p>
          <span className="text-[10px] text-slate-500 font-mono">Zero failures registered</span>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Side: Workflows listing */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-xs font-mono font-bold text-slate-400 flex items-center">
            <GitMerge className="h-4 w-4 mr-2 text-indigo-400" />
            Configured Workflow DAGs
          </h3>

          <div className="space-y-3">
            {workflows.map((w) => (
              <Card key={w.id} glow className="flex justify-between items-center p-4">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span 
                      onClick={() => router.push(`/dashboard/workflows/${w.id}`)}
                      className="font-semibold text-sm hover:underline cursor-pointer text-slate-200"
                    >
                      {w.name}
                    </span>
                    <Badge variant={w.status === "active" ? "success" : "neutral"}>
                      {w.status}
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-400 max-w-lg">{w.desc}</p>
                  <div className="flex items-center space-x-4 pt-2 font-mono text-[10px] text-slate-500">
                    <span className="flex items-center">
                      <Calendar className="h-3.5 w-3.5 mr-1 text-slate-500" /> Schedule: {w.cron}
                    </span>
                    <span>Version v{w.version}</span>
                  </div>
                </div>

                <div className="flex space-x-2">
                  <Button onClick={() => router.push(`/dashboard/workflows/${w.id}`)} variant="glass" className="text-[10px] py-1.5 px-3 h-auto">
                    Live Monitor
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Right Side: Governance Approval requests review */}
        <div className="space-y-6">
          <h3 className="text-xs font-mono font-bold text-slate-400 flex items-center">
            <ShieldAlert className="h-4 w-4 mr-2 text-indigo-400" />
            Governance Approval Hub
          </h3>

          {approvals.length === 0 ? (
            <Card className="p-6 text-center text-xs font-mono text-slate-500">
              <CheckCircle2 className="h-6 w-6 text-emerald-500 mx-auto mb-2" />
              All approval tickets resolved.
            </Card>
          ) : (
            <div className="space-y-3">
              {approvals.map((app) => (
                <Card key={app.id} className="space-y-3 p-4 bg-slate-950/40 border-amber-500/20">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="text-xs font-semibold text-slate-200">{app.workflowName}</h4>
                      <p className="text-[10px] text-slate-500 font-mono mt-0.5">Requested by: {app.requestedBy} • {app.date}</p>
                    </div>
                    <Badge variant="warning" className="text-[8px]">Pending Audit</Badge>
                  </div>

                  <div className="flex gap-2">
                    <Button 
                      onClick={() => handleActionApproval(app.id, "approve")}
                      variant="primary" 
                      className="flex-1 text-[9px] py-1 h-auto bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center"
                    >
                      <Check className="h-3.5 w-3.5 mr-1" /> Approve Run
                    </Button>
                    <Button 
                      onClick={() => handleActionApproval(app.id, "reject")}
                      variant="secondary" 
                      className="flex-1 text-[9px] py-1 h-auto text-red-400 hover:text-red-300 flex items-center justify-center"
                    >
                      <X className="h-3.5 w-3.5 mr-1" /> Reject
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
