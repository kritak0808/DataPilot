"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, Button, Badge } from "@datapilot/ui";
import { 
  Cpu, Plus, Server, CheckCircle2, LineChart, Sparkles, 
  Trash2, Play, Power, Layers, ArrowUpRight 
} from "lucide-react";

export default function ComputeDashboard() {
  const router = useRouter();
  const [clusters, setClusters] = useState([
    { id: "comp-1", name: "Spark Analytics Production Cluster", status: "running", driver: "r5.xlarge", worker: "r5.2xlarge", workerCount: 4, scaling: true },
    { id: "comp-2", name: "Ad-hoc SQL Query Session", status: "terminated", driver: "r5.large", worker: "r5.xlarge", workerCount: 2, scaling: false }
  ]);

  const templates = [
    { id: "t1", name: "Memory Optimized Spark Cluster", desc: "Recommended for large shuffle workloads and join queries." },
    { id: "t2", name: "Compute Optimized Batch Runner", desc: "Tailored for parallel CPU-heavy Python jobs." }
  ];

  const handleCreateCluster = () => {
    const mockId = `comp-${Date.now()}`;
    router.push(`/dashboard/compute/${mockId}`);
  };

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
            Compute Clusters Manager
          </h1>
          <p className="text-xs text-slate-500 font-mono mt-1">
            Provision distributed Apache Spark clusters, configure executor scaling, and monitor cores utilization
          </p>
        </div>
        <Button onClick={handleCreateCluster} variant="primary" className="text-xs flex items-center">
          <Plus className="h-4 w-4 mr-1.5" /> Provision Cluster
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="space-y-2">
          <span className="text-[10px] text-slate-500 font-mono uppercase font-bold block">Provisioned Cores</span>
          <p className="text-3xl font-extrabold font-mono text-indigo-400">36 Cores</p>
          <span className="text-[10px] text-emerald-400 flex items-center">
            <CheckCircle2 className="h-3 w-3 mr-1" /> Dynamic allocation ON
          </span>
        </Card>
        <Card className="space-y-2">
          <span className="text-[10px] text-slate-500 font-mono uppercase font-bold block">Allocated Memory</span>
          <p className="text-3xl font-extrabold font-mono text-indigo-300">144 GB</p>
          <span className="text-[10px] text-slate-500 font-mono">r5 instance classes</span>
        </Card>
        <Card className="space-y-2">
          <span className="text-[10px] text-slate-500 font-mono uppercase font-bold block">Active Jobs Run</span>
          <p className="text-3xl font-extrabold font-mono text-amber-300">2 Running</p>
          <span className="text-[10px] text-slate-500 font-mono">Stage processing online</span>
        </Card>
        <Card className="space-y-2">
          <span className="text-[10px] text-slate-500 font-mono uppercase font-bold block">AI Savings recommendations</span>
          <p className="text-3xl font-extrabold font-mono text-emerald-400">3 Active</p>
          <span className="text-[10px] text-slate-500 font-mono">AI advisor suggestions ready</span>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Side: Compute listing */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-xs font-mono font-bold text-slate-400 flex items-center">
            <Layers className="h-4 w-4 mr-2 text-indigo-400" />
            Compute Clusters Registry
          </h3>

          <div className="space-y-3">
            {clusters.map((c) => (
              <Card key={c.id} glow className="flex justify-between items-center p-4">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span 
                      onClick={() => router.push(`/dashboard/compute/${c.id}`)}
                      className="font-semibold text-sm hover:underline cursor-pointer text-slate-200"
                    >
                      {c.name}
                    </span>
                    <Badge variant={c.status === "running" ? "success" : "neutral"}>
                      {c.status}
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-400 max-w-lg">
                    Driver: {c.driver} • Worker: {c.worker} ({c.workerCount} nodes)
                  </p>
                  <div className="flex items-center space-x-3 pt-2 font-mono text-[10px] text-slate-500">
                    <span>Auto Scaling: {c.scaling ? "Enabled" : "Disabled"}</span>
                  </div>
                </div>

                <div className="flex space-x-2">
                  <Button onClick={() => router.push(`/dashboard/compute/${c.id}`)} variant="glass" className="text-[10px] py-1.5 px-3 h-auto">
                    Manage Cluster
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Right Side: Cluster templates preset profiles */}
        <div className="space-y-6">
          <h3 className="text-xs font-mono font-bold text-slate-400 flex items-center">
            <Server className="h-4 w-4 mr-2 text-indigo-400" />
            Cluster Configuration Profiles
          </h3>

          <div className="space-y-3">
            {templates.map((t) => (
              <Card key={t.id} className="space-y-2 p-4 bg-slate-950/40">
                <h4 className="text-xs font-semibold text-slate-200">{t.name}</h4>
                <p className="text-[10px] text-slate-400 leading-normal">{t.desc}</p>
                <Button onClick={handleCreateCluster} variant="secondary" className="w-full text-[9px] py-1 h-auto flex items-center justify-center font-mono">
                  Apply Preset <ArrowUpRight className="h-3 w-3 ml-1" />
                </Button>
              </Card>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}
