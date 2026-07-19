"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { 
  Radio, Plus, Activity, ArrowUpRight, Zap, AlertTriangle, 
  CheckCircle2, Layers, GitBranch, BarChart3, Users,
  Database, RefreshCw, Cpu, Wifi
} from "lucide-react";
import { Card, Button, Badge } from "@datapilot/ui";

const mockClusters = [
  {
    id: "kfk-1",
    name: "Production Analytics Cluster",
    bootstrap_servers: "broker-0.prod.kafka.internal:9092",
    status: "running",
    kafka_version: "3.7.0",
    environment: "production",
    region: "us-east-1",
    topics_count: 24,
    brokers: 3,
    mps: 8420
  },
  {
    id: "kfk-2",
    name: "Development Streaming Cluster",
    bootstrap_servers: "broker-0.dev.kafka.internal:9092",
    status: "running",
    kafka_version: "3.6.1",
    environment: "development",
    region: "eu-west-1",
    topics_count: 8,
    brokers: 3,
    mps: 320
  }
];

const mockPipelines = [
  { id: "sp-1", name: "User Events → Data Lake", source: "user-events", sink: "datalake", status: "active", window: "tumbling", mps: 4200 },
  { id: "sp-2", name: "Orders → PostgreSQL", source: "order-stream", sink: "database", status: "active", window: "session", mps: 890 },
  { id: "sp-3", name: "Clickstream → Spark", source: "clickstream", sink: "spark", status: "active", window: "sliding", mps: 2100 }
];

export default function StreamingDashboard() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"clusters" | "pipelines" | "monitoring">("clusters");

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-white via-indigo-200 to-purple-400 bg-clip-text text-transparent flex items-center">
            <Radio className="h-6 w-6 mr-3 text-indigo-400" />
            Real-Time Streaming Platform
          </h1>
          <p className="text-xs text-slate-500 font-mono mt-1">
            Enterprise Kafka cluster management, topic routing, and stream processing engine
          </p>
        </div>
        <Button onClick={() => router.push("/dashboard/streaming/new")} variant="primary" className="text-xs flex items-center">
          <Plus className="h-4 w-4 mr-1.5" /> Register Kafka Cluster
        </Button>
      </div>

      {/* Platform Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
        <Card className="space-y-2">
          <span className="text-[10px] text-slate-500 font-mono uppercase font-bold block">Kafka Clusters</span>
          <p className="text-3xl font-extrabold font-mono text-indigo-400">2</p>
          <span className="text-[10px] text-emerald-400 flex items-center"><CheckCircle2 className="h-3 w-3 mr-1" /> All healthy</span>
        </Card>
        <Card className="space-y-2">
          <span className="text-[10px] text-slate-500 font-mono uppercase font-bold block">Messages / sec</span>
          <p className="text-3xl font-extrabold font-mono text-amber-300">8,420</p>
          <span className="text-[10px] text-slate-500 font-mono">Across all topics</span>
        </Card>
        <Card className="space-y-2">
          <span className="text-[10px] text-slate-500 font-mono uppercase font-bold block">Active Pipelines</span>
          <p className="text-3xl font-extrabold font-mono text-purple-400">3</p>
          <span className="text-[10px] text-slate-500 font-mono">Stream processing jobs</span>
        </Card>
        <Card className="space-y-2">
          <span className="text-[10px] text-slate-500 font-mono uppercase font-bold block">Consumer Lag</span>
          <p className="text-3xl font-extrabold font-mono text-emerald-400">0</p>
          <span className="text-[10px] text-emerald-400 font-mono flex items-center"><Zap className="h-3 w-3 mr-1" /> No backlog</span>
        </Card>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-800/80 font-mono text-xs text-slate-400">
        {(["clusters", "pipelines", "monitoring"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`py-3 px-6 border-b-2 transition-colors capitalize ${
              activeTab === tab
                ? "border-indigo-500 text-indigo-300 font-semibold"
                : "border-transparent hover:text-slate-200"
            }`}
          >
            {tab === "clusters" && <Layers className="h-3.5 w-3.5 inline mr-1.5" />}
            {tab === "pipelines" && <GitBranch className="h-3.5 w-3.5 inline mr-1.5" />}
            {tab === "monitoring" && <BarChart3 className="h-3.5 w-3.5 inline mr-1.5" />}
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Clusters Tab */}
      {activeTab === "clusters" && (
        <div className="space-y-4">
          {mockClusters.map((c) => (
            <Card key={c.id} glow className="p-5">
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <div className="flex items-center space-x-3">
                    <Radio className="h-5 w-5 text-indigo-400 shrink-0" />
                    <div>
                      <span
                        onClick={() => router.push(`/dashboard/streaming/${c.id}`)}
                        className="font-semibold text-sm hover:underline cursor-pointer text-slate-200"
                      >
                        {c.name}
                      </span>
                      <Badge variant="success" className="ml-2">{c.status}</Badge>
                    </div>
                  </div>
                  <p className="text-xs text-slate-500 font-mono ml-8">{c.bootstrap_servers}</p>
                  <div className="flex items-center space-x-5 font-mono text-[10px] text-slate-400 ml-8">
                    <span>Kafka {c.kafka_version}</span>
                    <span>•</span>
                    <span>{c.brokers} Brokers</span>
                    <span>•</span>
                    <span>{c.topics_count} Topics</span>
                    <span>•</span>
                    <span className="text-amber-300 font-bold">{c.mps.toLocaleString()} msg/s</span>
                    <span>•</span>
                    <span className="capitalize">{c.environment}</span>
                    <span>•</span>
                    <span>{c.region}</span>
                  </div>
                </div>
                <Button
                  onClick={() => router.push(`/dashboard/streaming/${c.id}`)}
                  variant="glass"
                  className="text-[10px] py-1.5 px-3 h-auto flex items-center"
                >
                  Manage <ArrowUpRight className="h-3 w-3 ml-1" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Pipelines Tab */}
      {activeTab === "pipelines" && (
        <div className="space-y-4">
          {mockPipelines.map((p) => (
            <Card key={p.id} className="p-5">
              <div className="flex items-center justify-between">
                <div className="space-y-1.5">
                  <div className="flex items-center space-x-2">
                    <GitBranch className="h-4 w-4 text-purple-400" />
                    <span className="font-semibold text-sm text-slate-200">{p.name}</span>
                    <Badge variant="success">{p.status}</Badge>
                    <Badge variant="info" className="text-[9px] font-mono uppercase">{p.window} window</Badge>
                  </div>
                  <p className="text-xs text-slate-400 font-mono ml-6">
                    Source: <span className="text-indigo-300">{p.source}</span>
                    &nbsp;→&nbsp;Sink: <span className="text-emerald-300">{p.sink}</span>
                  </p>
                  <p className="text-[10px] text-amber-300 font-mono ml-6">
                    {p.mps.toLocaleString()} messages/sec throughput
                  </p>
                </div>
                <div className="flex items-center space-x-3 font-mono text-[10px] text-slate-500">
                  <span className="flex items-center"><Activity className="h-3 w-3 mr-1 text-emerald-400" /> Live</span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Monitoring Tab */}
      {activeTab === "monitoring" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="space-y-4">
            <h3 className="text-sm font-semibold flex items-center">
              <Wifi className="h-4 w-4 mr-2 text-indigo-400" />
              Live Event Feed
            </h3>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {[
                { topic: "user-events", partition: 2, offset: 14820041, ts: "01:52:14.221" },
                { topic: "order-stream", partition: 0, offset: 9410021, ts: "01:52:14.198" },
                { topic: "clickstream", partition: 7, offset: 24180093, ts: "01:52:14.176" },
                { topic: "user-events", partition: 5, offset: 14820039, ts: "01:52:14.155" },
                { topic: "payments", partition: 1, offset: 4201882, ts: "01:52:14.130" }
              ].map((evt, i) => (
                <div key={i} className="flex items-center justify-between py-1.5 border-b border-slate-800/60 font-mono text-[10px]">
                  <span className="text-indigo-300">{evt.topic}</span>
                  <span className="text-slate-500">p:{evt.partition} off:{evt.offset.toLocaleString()}</span>
                  <span className="text-slate-500">{evt.ts}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card className="space-y-4">
            <h3 className="text-sm font-semibold flex items-center">
              <Users className="h-4 w-4 mr-2 text-purple-400" />
              Consumer Groups Lag Monitor
            </h3>
            <div className="space-y-3 font-mono text-xs">
              {[
                { group: "analytics-processor", lag: 0, state: "stable", color: "emerald" },
                { group: "notification-service", lag: 142, state: "stable", color: "amber" },
                { group: "audit-logger", lag: 0, state: "stable", color: "emerald" }
              ].map((cg, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-slate-950/60 rounded-lg border border-slate-900">
                  <div>
                    <span className="text-slate-300 font-semibold block">{cg.group}</span>
                    <span className="text-[10px] text-slate-500">{cg.state}</span>
                  </div>
                  <div className="text-right">
                    <span className={`text-${cg.color}-400 font-bold text-sm block`}>{cg.lag.toLocaleString()}</span>
                    <span className="text-[10px] text-slate-500">messages lag</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
