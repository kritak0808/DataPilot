"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, Button, Badge } from "@datapilot/ui";
import { 
  Database, Plus, Search, RefreshCw, Cpu, CheckCircle2, 
  AlertTriangle, ArrowUpRight, Play, Server, HardDrive 
} from "lucide-react";

export default function ConnectorsDashboard() {
  const router = useRouter();

  const mockConnectors = [
    { id: "conn-1", name: "Transactional Orders Postgres", type: "postgresql", env: "production", status: "healthy", latency: "42ms", lastRun: "10 mins ago" },
    { id: "conn-2", name: "Analytics S3 Bucket", type: "s3", env: "production", status: "healthy", latency: "115ms", lastRun: "1 hour ago" },
    { id: "conn-3", name: "User Events Streams Kafka", type: "kafka", env: "staging", status: "healthy", latency: "14ms", lastRun: "Just now" },
    { id: "conn-4", name: "Old Legacy DB", type: "mysql", env: "dev", status: "error", latency: "0ms", lastRun: "1 day ago" }
  ];

  return (
    <div className="space-y-8">
      {/* Header bar */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
            Ingestion Connectors
          </h1>
          <p className="text-xs text-slate-500 font-mono mt-1">
            Securely configure connection credentials, validate ports, and schedule data sync jobs
          </p>
        </div>
        <Button onClick={() => router.push("/dashboard/connectors/register")} variant="primary" className="text-xs flex items-center">
          <Plus className="h-4 w-4 mr-1.5" /> Connect Database
        </Button>
      </div>

      {/* Stats summaries */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="space-y-2">
          <span className="text-[10px] text-slate-500 font-mono uppercase font-bold block">Active Connectors</span>
          <p className="text-3xl font-extrabold font-mono text-indigo-400">4</p>
          <span className="text-[10px] text-emerald-400 flex items-center">
            <CheckCircle2 className="h-3 w-3 mr-1" /> 3 Online
          </span>
        </Card>
        <Card className="space-y-2">
          <span className="text-[10px] text-slate-500 font-mono uppercase font-bold block">Daily Synced Rows</span>
          <p className="text-3xl font-extrabold font-mono text-emerald-400">424M</p>
          <span className="text-[10px] text-slate-500 font-mono">1.2M rows average/job</span>
        </Card>
        <Card className="space-y-2">
          <span className="text-[10px] text-slate-500 font-mono uppercase font-bold block">Scheduler Health</span>
          <p className="text-3xl font-extrabold font-mono text-indigo-300">100%</p>
          <span className="text-[10px] text-emerald-400 flex items-center">
            <CheckCircle2 className="h-3 w-3 mr-1" /> Active Workers Nominal
          </span>
        </Card>
        <Card className="space-y-2">
          <span className="text-[10px] text-slate-500 font-mono uppercase font-bold block">CDC Heartbeats</span>
          <p className="text-3xl font-extrabold font-mono text-amber-300">2 Active</p>
          <span className="text-[10px] text-slate-500 font-mono">Continuous Stream Ingestion</span>
        </Card>
      </div>

      {/* Connection grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left list of connectors */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-xs font-mono font-bold text-slate-400 flex items-center">
            <Database className="h-4 w-4 mr-2 text-indigo-400" />
            Configured Ingestion Nodes
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {mockConnectors.map((c) => (
              <Card key={c.id} glow>
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h4 className="text-sm font-semibold truncate max-w-[200px]">{c.name}</h4>
                    <p className="text-[10px] text-indigo-400 font-mono uppercase mt-0.5">{c.type}</p>
                  </div>
                  <Badge variant={c.status === "healthy" ? "success" : "error"}>
                    {c.status === "healthy" ? "Healthy" : "Failed"}
                  </Badge>
                </div>

                <div className="space-y-1.5 text-[10px] font-mono text-slate-400 border-t border-slate-800/40 pt-3 mb-4">
                  <div className="flex justify-between">
                    <span>Environment:</span>
                    <span className="text-slate-200 capitalize">{c.env}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Response Latency:</span>
                    <span className="text-slate-200">{c.latency}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Last Run Sync:</span>
                    <span className="text-slate-200">{c.lastRun}</span>
                  </div>
                </div>

                <div className="flex space-x-2">
                  <Button onClick={() => router.push(`/dashboard/connectors/${c.id}`)} variant="glass" className="w-full text-[10px] py-1.5 h-auto">
                    Inspect Connector
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Right side activity feed */}
        <div className="space-y-6">
          <h3 className="text-xs font-mono font-bold text-slate-400 flex items-center">
            <Cpu className="h-4 w-4 mr-2 text-indigo-400" />
            Active Ingest Pipelines
          </h3>

          <Card className="space-y-4 bg-slate-950/40">
            <div className="flex items-center justify-between border-b border-slate-800/40 pb-3">
              <span className="text-xs font-mono text-slate-300 font-semibold">Scheduled Tasks (Daily)</span>
              <Badge variant="info">Sync Running</Badge>
            </div>
            <div className="space-y-3 font-mono text-[10px] text-slate-400 leading-normal">
              <div className="flex justify-between">
                <span>kafka_events_ingest:</span>
                <span className="text-emerald-400">Syncing (1.2k rows/sec)</span>
              </div>
              <div className="flex justify-between">
                <span>s3_raw_logs_ingest:</span>
                <span className="text-slate-400">Idle (Next run in 2h)</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
