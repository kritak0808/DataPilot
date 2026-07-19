"use client";

import React, { useState, use } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft, Radio, Server, BarChart3, GitBranch,
  AlertTriangle, CheckCircle2, Sparkles, Activity,
  Wifi, Database, Zap, Users, RefreshCw, Plus
} from "lucide-react";
import { Card, Button, Badge } from "@datapilot/ui";

export default function KafkaClusterDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"topics" | "brokers" | "consumers" | "dlq" | "advisor">("topics");

  const mockTopics = [
    { id: "t1", name: "user-events", partitions: 12, replication: 3, mps: 4200, retention: "7d", status: "active" },
    { id: "t2", name: "order-stream", partitions: 6, replication: 3, mps: 890, retention: "30d", status: "active" },
    { id: "t3", name: "clickstream", partitions: 24, replication: 3, mps: 2100, retention: "3d", status: "active" },
    { id: "t4", name: "payments", partitions: 3, replication: 3, mps: 230, retention: "90d", status: "active" },
    { id: "t5", name: "__consumer_offsets", partitions: 50, replication: 3, mps: 0, retention: "1d", status: "active" }
  ];

  const mockBrokers = [
    { broker_id: 0, host: "broker-0.prod.kafka.internal", port: 9092, status: "online", is_controller: true, cpu: 34.8, memory: 61.2, disk: 42.5 },
    { broker_id: 1, host: "broker-1.prod.kafka.internal", port: 9092, status: "online", is_controller: false, cpu: 28.4, memory: 58.9, disk: 41.2 },
    { broker_id: 2, host: "broker-2.prod.kafka.internal", port: 9092, status: "online", is_controller: false, cpu: 31.2, memory: 63.1, disk: 44.8 }
  ];

  const mockConsumers = [
    { group_id: "analytics-processor", state: "stable", members: 4, lag: 0 },
    { group_id: "notification-service", state: "stable", members: 2, lag: 142 },
    { group_id: "audit-logger", state: "stable", members: 1, lag: 0 },
    { group_id: "ml-feature-store", state: "rebalancing", members: 3, lag: 8920 }
  ];

  const mockDLQ = [
    { id: "dlq-1", partition: 3, offset: 1249821, error: "Schema validation failed: missing required field 'user_id'", failed_at: "2026-07-16 01:43:12", retries: 2 },
    { id: "dlq-2", partition: 7, offset: 1492020, error: "Deserialization error: Avro schema mismatch", failed_at: "2026-07-16 01:38:55", retries: 1 }
  ];

  const mockRecommendations = [
    { category: "consumer_lag", impact: "high", recommendation: "Consumer group 'ml-feature-store' lag has exceeded 8,900 messages. Scale up to 6 consumers to restore processing pace.", savings: "Reduces latency by 60%" },
    { category: "partition", impact: "medium", recommendation: "Topic 'user-events' hotspot detected on partition 3. Enable sticky partitioner and increase to 24 partitions.", savings: "Improves throughput 4x" },
    { category: "throughput", impact: "medium", recommendation: "Enable lz4 compression on 'clickstream' topic. Current uncompressed throughput is 2.1k msg/s.", savings: "35% storage reduction" }
  ];

  const tabs = [
    { key: "topics", label: "Topic Explorer", icon: Database },
    { key: "brokers", label: "Broker Health", icon: Server },
    { key: "consumers", label: "Consumer Groups", icon: Users },
    { key: "dlq", label: "DLQ Manager", icon: AlertTriangle },
    { key: "advisor", label: "AI Stream Copilot", icon: Sparkles }
  ] as const;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center space-x-3">
          <Button onClick={() => router.push("/dashboard/streaming")} variant="ghost" className="p-2 h-auto text-slate-400 hover:text-white">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <div className="flex items-center space-x-2">
              <Radio className="h-5 w-5 text-indigo-400 shrink-0" />
              <h1 className="text-xl font-bold text-slate-100">Production Analytics Cluster</h1>
              <Badge variant="success">running</Badge>
            </div>
            <p className="text-xs text-slate-500 font-mono mt-0.5">Kafka 3.7.0 • 3 Brokers • us-east-1 • ID: {id}</p>
          </div>
        </div>

        <div className="flex space-x-2">
          <Button variant="glass" className="text-xs py-2 px-3 h-auto flex items-center">
            <Plus className="h-3.5 w-3.5 mr-1" /> Create Topic
          </Button>
        </div>
      </div>

      {/* Quick metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="py-3 px-4 space-y-1">
          <span className="text-[9px] text-slate-500 font-mono uppercase">Throughput</span>
          <p className="text-xl font-bold font-mono text-amber-300">8,420 msg/s</p>
        </Card>
        <Card className="py-3 px-4 space-y-1">
          <span className="text-[9px] text-slate-500 font-mono uppercase">Total Topics</span>
          <p className="text-xl font-bold font-mono text-indigo-400">24</p>
        </Card>
        <Card className="py-3 px-4 space-y-1">
          <span className="text-[9px] text-slate-500 font-mono uppercase">Consumer Groups</span>
          <p className="text-xl font-bold font-mono text-purple-400">4</p>
        </Card>
        <Card className="py-3 px-4 space-y-1">
          <span className="text-[9px] text-slate-500 font-mono uppercase">DLQ Events</span>
          <p className="text-xl font-bold font-mono text-rose-400">2</p>
        </Card>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-800/80 font-mono text-xs text-slate-400 overflow-x-auto">
        {tabs.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={`py-3 px-5 border-b-2 transition-colors whitespace-nowrap flex items-center ${
              activeTab === key
                ? "border-indigo-500 text-indigo-300 font-semibold"
                : "border-transparent hover:text-slate-200"
            }`}
          >
            <Icon className="h-3.5 w-3.5 mr-1.5" />
            {label}
          </button>
        ))}
      </div>

      {/* Topics Panel */}
      {activeTab === "topics" && (
        <div className="space-y-3">
          <div className="grid grid-cols-6 text-[9px] font-mono font-bold text-slate-500 uppercase px-4 pb-1">
            <span className="col-span-2">Topic Name</span>
            <span>Partitions</span>
            <span>Replication</span>
            <span>Msg/sec</span>
            <span>Retention</span>
          </div>
          {mockTopics.map((t) => (
            <Card key={t.id} className="grid grid-cols-6 items-center px-4 py-3 font-mono text-xs">
              <div className="col-span-2 flex items-center space-x-2">
                <Activity className="h-3.5 w-3.5 text-indigo-400 shrink-0" />
                <span className="text-slate-200 font-semibold">{t.name}</span>
                {t.name.startsWith("__") && <Badge variant="neutral" className="text-[8px]">internal</Badge>}
              </div>
              <span className="text-slate-300">{t.partitions}</span>
              <span className="text-slate-300">{t.replication}x</span>
              <span className="text-amber-300 font-bold">{t.mps > 0 ? t.mps.toLocaleString() : "—"}</span>
              <span className="text-slate-400">{t.retention}</span>
            </Card>
          ))}
        </div>
      )}

      {/* Brokers Panel */}
      {activeTab === "brokers" && (
        <div className="space-y-4">
          {mockBrokers.map((b) => (
            <Card key={b.broker_id} className="p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Server className="h-5 w-5 text-indigo-400" />
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-semibold text-sm text-slate-200">Broker {b.broker_id}</span>
                      {b.is_controller && <Badge variant="info" className="text-[9px]">Controller</Badge>}
                      <Badge variant="success">{b.status}</Badge>
                    </div>
                    <p className="text-xs text-slate-400 font-mono">{b.host}:{b.port}</p>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4 font-mono text-xs">
                <div className="bg-slate-950/60 rounded-lg p-3 border border-slate-900">
                  <span className="text-[10px] text-slate-500 block">CPU</span>
                  <span className="text-slate-200 font-bold">{b.cpu}%</span>
                </div>
                <div className="bg-slate-950/60 rounded-lg p-3 border border-slate-900">
                  <span className="text-[10px] text-slate-500 block">Memory</span>
                  <span className="text-slate-200 font-bold">{b.memory}%</span>
                </div>
                <div className="bg-slate-950/60 rounded-lg p-3 border border-slate-900">
                  <span className="text-[10px] text-slate-500 block">Disk</span>
                  <span className="text-slate-200 font-bold">{b.disk}%</span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Consumer Groups Panel */}
      {activeTab === "consumers" && (
        <div className="space-y-3">
          {mockConsumers.map((cg) => (
            <Card key={cg.group_id} className="p-4 flex items-center justify-between">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <Users className="h-4 w-4 text-purple-400" />
                  <span className="font-semibold text-sm text-slate-200">{cg.group_id}</span>
                  <Badge variant={cg.state === "stable" ? "success" : "warning"}>{cg.state}</Badge>
                </div>
                <p className="text-xs text-slate-400 font-mono ml-6">{cg.members} active consumer members</p>
              </div>
              <div className="text-right font-mono">
                <span className={`font-bold text-lg block ${cg.lag === 0 ? "text-emerald-400" : cg.lag > 1000 ? "text-rose-400" : "text-amber-400"}`}>
                  {cg.lag.toLocaleString()}
                </span>
                <span className="text-[10px] text-slate-500">messages lag</span>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* DLQ Manager Panel */}
      {activeTab === "dlq" && (
        <div className="space-y-4">
          <div className="flex items-center space-x-2 text-amber-400">
            <AlertTriangle className="h-4 w-4" />
            <span className="text-xs font-mono font-semibold">{mockDLQ.length} events in dead letter queue awaiting replay or discard</span>
          </div>
          {mockDLQ.map((evt) => (
            <Card key={evt.id} className="p-5 space-y-3 border border-rose-500/10">
              <div className="flex items-start justify-between">
                <div className="space-y-1.5 flex-1">
                  <p className="text-xs font-mono text-rose-400 font-semibold">{evt.error}</p>
                  <div className="flex items-center space-x-4 font-mono text-[10px] text-slate-400">
                    <span>Partition: {evt.partition}</span>
                    <span>Offset: {evt.offset.toLocaleString()}</span>
                    <span>Failed at: {evt.failed_at}</span>
                    <span>Retries: {evt.retries}</span>
                  </div>
                </div>
                <div className="flex space-x-2 ml-4">
                  <Button variant="secondary" className="text-[10px] py-1.5 px-3 h-auto text-emerald-400 hover:text-emerald-300">
                    Replay
                  </Button>
                  <Button variant="ghost" className="text-[10px] py-1.5 px-3 h-auto text-slate-500">
                    Discard
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* AI Stream Copilot Panel */}
      {activeTab === "advisor" && (
        <div className="space-y-5">
          <div className="flex items-center space-x-2">
            <Sparkles className="h-5 w-5 text-indigo-400" />
            <h3 className="text-sm font-semibold text-slate-200">AI Stream Copilot Recommendations</h3>
          </div>
          <div className="grid grid-cols-1 gap-5">
            {mockRecommendations.map((rec, i) => (
              <Card key={i} className="p-5 space-y-3 border border-indigo-500/10 bg-indigo-500/[0.02]">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Badge variant="info" className="text-[9px] uppercase font-mono">{rec.category.replace("_", " ")}</Badge>
                    <Badge
                      variant={rec.impact === "high" ? "error" : "warning"}
                      className="text-[9px] uppercase font-mono"
                    >
                      {rec.impact} impact
                    </Badge>
                  </div>
                  <span className="text-xs font-mono text-emerald-400 font-semibold">{rec.savings}</span>
                </div>
                <p className="text-xs font-mono text-slate-300 leading-relaxed">{rec.recommendation}</p>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
