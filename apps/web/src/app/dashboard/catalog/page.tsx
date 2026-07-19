"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, Button, Badge } from "@datapilot/ui";
import { 
  Database, Plus, Search, RefreshCw, Layers, CheckCircle2, 
  AlertTriangle, ArrowUpRight, BarChart2 
} from "lucide-react";

export default function CatalogDashboard() {
  const router = useRouter();
  
  const mockSources = [
    { id: "src-1", name: "Production OLTP Database", type: "postgresql", env: "production", status: "healthy", sync: "10 mins ago" },
    { id: "src-2", name: "Data Lake S3 Raw Logs", type: "s3", env: "production", status: "healthy", sync: "2 hours ago" },
    { id: "src-3", name: "Kafka Event Streaming Broker", type: "kafka", env: "staging", status: "healthy", sync: "Just now" },
    { id: "src-4", name: "Old Analytics Warehouse", type: "mysql", env: "dev", status: "error", sync: "1 day ago" },
  ];

  return (
    <div className="space-y-8">
      {/* Title Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
            Enterprise Data Catalog
          </h1>
          <p className="text-xs text-slate-500 font-mono mt-1">
            Central inventory of every database, file, stream, and dataset in the workspace
          </p>
        </div>
        <Button onClick={() => router.push("/dashboard/catalog/register")} variant="primary" className="text-xs flex items-center">
          <Plus className="h-4 w-4 mr-1.5" /> Register Data Source
        </Button>
      </div>

      {/* Overview stats cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="space-y-2">
          <span className="text-[10px] text-slate-500 font-mono uppercase font-bold block">Connected Sources</span>
          <p className="text-3xl font-extrabold font-mono text-indigo-400">4</p>
          <span className="text-[10px] text-emerald-400 flex items-center">
            <CheckCircle2 className="h-3 w-3 mr-1" /> 3 Online
          </span>
        </Card>
        <Card className="space-y-2">
          <span className="text-[10px] text-slate-500 font-mono uppercase font-bold block">Indexed Datasets</span>
          <p className="text-3xl font-extrabold font-mono text-emerald-400">28</p>
          <span className="text-[10px] text-slate-500 font-mono">1.2B Total Records</span>
        </Card>
        <Card className="space-y-2">
          <span className="text-[10px] text-slate-500 font-mono uppercase font-bold block">Avg Quality Score</span>
          <p className="text-3xl font-extrabold font-mono text-indigo-300">98.4%</p>
          <span className="text-[10px] text-slate-500 font-mono">Based on 14 tests</span>
        </Card>
        <Card className="space-y-2">
          <span className="text-[10px] text-slate-500 font-mono uppercase font-bold block">Data Freshness</span>
          <p className="text-3xl font-extrabold font-mono text-amber-300">100%</p>
          <span className="text-[10px] text-emerald-400 flex items-center">
            <CheckCircle2 className="h-3 w-3 mr-1" /> SLA Compliant
          </span>
        </Card>
      </div>

      {/* Core Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left: Connected Sources List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-mono font-bold text-slate-400 flex items-center">
              <Database className="h-4 w-4 mr-2 text-indigo-400" />
              Registered Connection Nodes
            </h3>
            <Button onClick={() => router.push("/dashboard/catalog/explore")} variant="ghost" className="text-xs py-1 px-2 h-auto text-indigo-400 hover:text-indigo-300 flex items-center font-mono">
              Explore All Datasets <ArrowUpRight className="h-3.5 w-3.5 ml-1" />
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {mockSources.map((src) => (
              <Card key={src.id} glow>
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h4 className="text-sm font-semibold truncate max-w-[180px]">{src.name}</h4>
                    <p className="text-[10px] text-indigo-400 font-mono uppercase mt-0.5">{src.type}</p>
                  </div>
                  <Badge variant={src.status === "healthy" ? "success" : "error"}>
                    {src.status === "healthy" ? "Online" : "Offline"}
                  </Badge>
                </div>
                
                <div className="space-y-1.5 text-[10px] font-mono text-slate-400 border-t border-slate-800/40 pt-3 mb-4">
                  <div className="flex justify-between">
                    <span>Environment:</span>
                    <span className="text-slate-300 capitalize">{src.env}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Last Sync:</span>
                    <span className="text-slate-300">{src.sync}</span>
                  </div>
                </div>

                <div className="flex space-x-2">
                  <Button variant="secondary" className="w-full text-[10px] py-1.5 h-auto flex items-center justify-center">
                    <RefreshCw className="h-3 w-3 mr-1" /> Sync Metadata
                  </Button>
                  <Button onClick={() => router.push("/dashboard/catalog/explore")} variant="glass" className="w-full text-[10px] py-1.5 h-auto">
                    Browse
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Right: Search & Quick Catalog Access */}
        <div className="space-y-6">
          <h3 className="text-xs font-mono font-bold text-slate-400 flex items-center">
            <Layers className="h-4 w-4 mr-2 text-indigo-400" />
            Interactive Explorer
          </h3>

          <Card className="space-y-4 bg-slate-950/40">
            <p className="text-xs text-slate-400 leading-relaxed font-mono">
              Search by dataset name, table alias, database type, tags, or owner using our search interface.
            </p>
            <Button onClick={() => router.push("/dashboard/catalog/explore")} variant="primary" className="w-full py-2.5 text-xs font-mono flex items-center justify-center">
              <Search className="h-4 w-4 mr-1.5" /> Launch Explorer Console
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
}
