"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, Button, Badge } from "@datapilot/ui";
import { 
  GitBranch, Plus, Search, RefreshCw, Cpu, CheckCircle2, 
  Play, BookOpen, Trash2, ArrowUpRight 
} from "lucide-react";

export default function PipelinesDashboard() {
  const router = useRouter();
  const [pipelines, setPipelines] = useState([
    { id: "pipe-1", name: "Sync Sales Forecast Ingest", desc: "Sync forecast rows from S3 to local Postgres tables.", version: 2, status: "active", runs: 142, tags: ["sales", "forecast"] },
    { id: "pipe-2", name: "Clean Telemetry Logs Stream", desc: "Deduplicate clickstream logs and extract compliance details.", version: 1, status: "draft", runs: 0, tags: ["telemetry", "clean"] },
    { id: "pipe-3", name: "Financial Invoicing Report", desc: "Join customer orders with transactions and publish reports.", version: 4, status: "active", runs: 820, tags: ["finance", "orders"] }
  ]);

  const templates = [
    { id: "t1", name: "S3 CSV to PostgreSQL Loader", desc: "Ingest CSV rows, convert types, rename columns, and append to Postgres." },
    { id: "t2", name: "Kafka Log Cleaner & Deduplicator", desc: "Filter empty columns, remove duplicates, and index to target warehouse." }
  ];

  const handleCreatePipeline = async () => {
    // Navigate to a new pipeline studio editor route
    const mockId = `pipe-${Date.now()}`;
    router.push(`/dashboard/pipelines/${mockId}`);
  };

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
            ETL Pipelines Designer
          </h1>
          <p className="text-xs text-slate-500 font-mono mt-1">
            Visually coordinate transformations, join operations, and destination loadings
          </p>
        </div>
        <Button onClick={handleCreatePipeline} variant="primary" className="text-xs flex items-center">
          <Plus className="h-4 w-4 mr-1.5" /> Create ETL Pipeline
        </Button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="space-y-2">
          <span className="text-[10px] text-slate-500 font-mono uppercase font-bold block">Active Pipelines</span>
          <p className="text-3xl font-extrabold font-mono text-indigo-400">3</p>
          <span className="text-[10px] text-emerald-400 flex items-center">
            <CheckCircle2 className="h-3 w-3 mr-1" /> All healthy
          </span>
        </Card>
        <Card className="space-y-2">
          <span className="text-[10px] text-slate-500 font-mono uppercase font-bold block">Success Rate</span>
          <p className="text-3xl font-extrabold font-mono text-emerald-400">99.8%</p>
          <span className="text-[10px] text-slate-500 font-mono">962 successful runs</span>
        </Card>
        <Card className="space-y-2">
          <span className="text-[10px] text-slate-500 font-mono uppercase font-bold block">Active Workers</span>
          <p className="text-3xl font-extrabold font-mono text-indigo-300">4 / 4</p>
          <span className="text-[10px] text-slate-500 font-mono">Parallel processing online</span>
        </Card>
        <Card className="space-y-2">
          <span className="text-[10px] text-slate-500 font-mono uppercase font-bold block">Avg Run Duration</span>
          <p className="text-3xl font-extrabold font-mono text-amber-300">18s</p>
          <span className="text-[10px] text-slate-500 font-mono">Optimized via DuckDB</span>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Side: Pipeline list */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-xs font-mono font-bold text-slate-400 flex items-center">
            <GitBranch className="h-4 w-4 mr-2 text-indigo-400" />
            Designed Transformations
          </h3>

          <div className="space-y-3">
            {pipelines.map((p) => (
              <Card key={p.id} glow className="flex justify-between items-center p-4">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span 
                      onClick={() => router.push(`/dashboard/pipelines/${p.id}`)}
                      className="font-semibold text-sm hover:underline cursor-pointer text-slate-200"
                    >
                      {p.name}
                    </span>
                    <Badge variant={p.status === "active" ? "success" : "neutral"}>
                      {p.status}
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-400 max-w-lg">{p.desc}</p>
                  <div className="flex items-center space-x-2 pt-2">
                    <span className="text-[10px] text-slate-500 font-mono">Version v{p.version} • Runs: {p.runs}</span>
                    {p.tags.map((t) => (
                      <Badge key={t} variant="info" className="text-[8px] px-1 py-0">{t}</Badge>
                    ))}
                  </div>
                </div>

                <div className="flex space-x-2">
                  <Button onClick={() => router.push(`/dashboard/pipelines/${p.id}`)} variant="glass" className="text-[10px] py-1.5 px-3 h-auto">
                    Open Studio
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Right Side: Flow Templates */}
        <div className="space-y-6">
          <h3 className="text-xs font-mono font-bold text-slate-400 flex items-center">
            <BookOpen className="h-4 w-4 mr-2 text-indigo-400" />
            Pipeline Templates Gallery
          </h3>

          <div className="space-y-3">
            {templates.map((t) => (
              <Card key={t.id} className="space-y-2 p-4 bg-slate-950/40">
                <h4 className="text-xs font-semibold text-slate-200">{t.name}</h4>
                <p className="text-[10px] text-slate-400 leading-normal">{t.desc}</p>
                <Button onClick={handleCreatePipeline} variant="secondary" className="w-full text-[9px] py-1 h-auto flex items-center justify-center font-mono">
                  Clone Template <ArrowUpRight className="h-3 w-3 ml-1" />
                </Button>
              </Card>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}
