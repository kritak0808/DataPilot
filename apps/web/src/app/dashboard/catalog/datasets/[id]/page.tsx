"use client";

import React, { useState, use } from "react";
import { useRouter } from "next/navigation";
import { Card, Button, Badge } from "@datapilot/ui";
import { 
  ArrowLeft, Star, Table, LineChart, Network, 
  HelpCircle, Eye, ShieldAlert, Cpu, Sparkles, Database
} from "lucide-react";

export default function DatasetDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"schema" | "lineage" | "metadata">("schema");
  const [isFavorited, setIsFavorited] = useState(false);

  const columns = [
    { name: "order_id", type: "varchar(50)", pk: true, fk: false, nulls: 0.0, unique: 124000, desc: "Primary key order identifier." },
    { name: "customer_id", type: "varchar(50)", pk: false, fk: true, nulls: 0.0, unique: 45000, desc: "Foreign key reference to customer profile." },
    { name: "order_date", type: "timestamp", pk: false, fk: false, nulls: 0.01, unique: 89000, desc: "Datetime when transaction was registered." },
    { name: "order_amount", type: "double precision", pk: false, fk: false, nulls: 0.02, unique: 14200, desc: "Total price value in USD." },
    { name: "status", type: "varchar(20)", pk: false, fk: false, nulls: 0.05, unique: 5, desc: "Current execution status: pending, success, cancelled." }
  ];

  const mockPreview = [
    { order_id: "ord-8831", customer_id: "cust-9912", order_date: "2026-07-16 00:02:14", order_amount: 145.20, status: "success" },
    { order_id: "ord-8832", customer_id: "cust-4411", order_date: "2026-07-16 00:15:33", order_amount: 89.90, status: "success" },
    { order_id: "ord-8833", customer_id: "cust-1234", order_date: "2026-07-16 00:45:12", order_amount: 12.00, status: "pending" },
  ];

  return (
    <div className="space-y-8">
      {/* Top action header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center space-x-3">
          <Button onClick={() => router.push("/dashboard/catalog/explore")} variant="ghost" className="p-2 h-auto text-slate-400 hover:text-white">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <div className="flex items-center space-x-2">
              <Table className="h-5 w-5 text-indigo-400" />
              <h1 className="text-xl font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
                customer_orders_agg
              </h1>
              <Badge variant="success">Production Environment</Badge>
            </div>
            <p className="text-xs text-slate-500 font-mono mt-0.5">PostgreSQL Table • Owner: John Doe</p>
          </div>
        </div>

        <div className="flex space-x-2">
          <Button 
            onClick={() => setIsFavorited(!isFavorited)} 
            variant="glass" 
            className={`text-xs py-2 px-3 h-auto flex items-center ${isFavorited ? "text-amber-400 border-amber-500/20 bg-amber-500/5" : ""}`}
          >
            <Star className={`h-4 w-4 mr-1.5 ${isFavorited ? "fill-amber-400" : ""}`} />
            {isFavorited ? "Pinned" : "Pin Dataset"}
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-800/80 font-mono text-xs text-slate-400">
        <button 
          onClick={() => setActiveTab("schema")}
          className={`py-3 px-6 border-b-2 transition-colors ${activeTab === "schema" ? "border-indigo-500 text-indigo-300 font-semibold bg-indigo-500/[0.02]" : "border-transparent hover:text-slate-200"}`}
        >
          <Table className="h-3.5 w-3.5 inline mr-1.5" /> Schema Columns
        </button>
        <button 
          onClick={() => setActiveTab("lineage")}
          className={`py-3 px-6 border-b-2 transition-colors ${activeTab === "lineage" ? "border-indigo-500 text-indigo-300 font-semibold bg-indigo-500/[0.02]" : "border-transparent hover:text-slate-200"}`}
        >
          <Network className="h-3.5 w-3.5 inline mr-1.5" /> Data Lineage
        </button>
        <button 
          onClick={() => setActiveTab("metadata")}
          className={`py-3 px-6 border-b-2 transition-colors ${activeTab === "metadata" ? "border-indigo-500 text-indigo-300 font-semibold bg-indigo-500/[0.02]" : "border-transparent hover:text-slate-200"}`}
        >
          <LineChart className="h-3.5 w-3.5 inline mr-1.5" /> Profile Metrics
        </button>
      </div>

      {/* Tab Panels */}
      {activeTab === "schema" && (
        <Card className="p-0 overflow-hidden border-slate-800/60 shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs font-mono">
              <thead>
                <tr className="bg-slate-950/60 text-slate-400 border-b border-slate-800">
                  <th className="p-4 font-semibold">Column Name</th>
                  <th className="p-4 font-semibold">Data Type</th>
                  <th className="p-4 font-semibold">Key Indexes</th>
                  <th className="p-4 font-semibold">Null %</th>
                  <th className="p-4 font-semibold">Unique Values</th>
                  <th className="p-4 font-semibold flex items-center"><Sparkles className="h-3.5 w-3.5 mr-1 text-violet-400" /> AI Summary Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40">
                {columns.map((c) => (
                  <tr key={c.name} className="hover:bg-white/[0.01] transition-colors">
                    <td className="p-4 font-semibold text-slate-200">{c.name}</td>
                    <td className="p-4 text-indigo-400">{c.type}</td>
                    <td className="p-4">
                      {c.pk && <Badge variant="info" className="text-[9px] mr-1">Primary Key</Badge>}
                      {c.fk && <Badge variant="neutral" className="text-[9px]">Foreign Key</Badge>}
                      {!c.pk && !c.fk && <span className="text-slate-600">--</span>}
                    </td>
                    <td className="p-4 text-slate-300">{c.nulls > 0 ? `${(c.nulls * 100).toFixed(0)}%` : "0%"}</td>
                    <td className="p-4 text-slate-300">{c.unique.toLocaleString()}</td>
                    <td className="p-4 text-slate-400 italic max-w-xs truncate">{c.desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {activeTab === "lineage" && (
        <div className="space-y-6">
          <Card className="p-6 bg-slate-950/20 border-slate-800/80">
            <h3 className="text-sm font-semibold mb-4">Dataset Pipeline Upstream / Downstream flow</h3>
            
            {/* Visual Lineage Nodes representation stubs */}
            <div className="flex flex-col md:flex-row justify-center items-center gap-6 md:gap-12 py-8 font-mono text-xs">
              <Card glow className="text-center p-4 border-slate-800 bg-slate-950 flex items-center justify-center space-x-2">
                <Database className="h-4 w-4 text-indigo-400" />
                <span>source_sales_db (PostgreSQL)</span>
              </Card>

              <div className="text-slate-600 text-lg">➔</div>

              <Card glow className="text-center p-4 border-indigo-500/40 bg-slate-950 flex items-center justify-center space-x-2">
                <Cpu className="h-4 w-4 text-indigo-400 animate-pulse" />
                <span>customer_orders_agg (Active Table)</span>
              </Card>

              <div className="text-slate-600 text-lg">➔</div>

              <Card glow className="text-center p-4 border-slate-800 bg-slate-950 flex items-center justify-center space-x-2">
                <LineChart className="h-4 w-4 text-indigo-400" />
                <span>Executive Revenue Dashboard (Report)</span>
              </Card>
            </div>
          </Card>
        </div>
      )}

      {activeTab === "metadata" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Quality Stats */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="space-y-4">
              <h3 className="text-sm font-semibold">Row Data Sample Preview</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs font-mono">
                  <thead>
                    <tr className="bg-slate-950/60 text-slate-400 border-b border-slate-800">
                      <th className="p-3 font-semibold">order_id</th>
                      <th className="p-3 font-semibold">customer_id</th>
                      <th className="p-3 font-semibold">order_date</th>
                      <th className="p-3 font-semibold">order_amount</th>
                      <th className="p-3 font-semibold">status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/40">
                    {mockPreview.map((row, idx) => (
                      <tr key={idx}>
                        <td className="p-3 text-slate-200">{row.order_id}</td>
                        <td className="p-3 text-slate-300">{row.customer_id}</td>
                        <td className="p-3 text-slate-400">{row.order_date}</td>
                        <td className="p-3 text-emerald-400">${row.order_amount.toFixed(2)}</td>
                        <td className="p-3">
                          <Badge variant={row.status === "success" ? "success" : "warning"}>{row.status}</Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>

          {/* Details and snapshot stats */}
          <Card className="space-y-4 h-fit">
            <h3 className="text-sm font-semibold flex items-center">
              <ShieldAlert className="h-4.5 w-4.5 text-indigo-400 mr-2" />
              Dataset Statistics
            </h3>
            
            <div className="space-y-3 font-mono text-xs text-slate-400">
              <div className="flex justify-between border-b border-slate-800/40 pb-2">
                <span>Row count:</span>
                <span className="text-slate-200 font-bold">1,240,500</span>
              </div>
              <div className="flex justify-between border-b border-slate-800/40 pb-2">
                <span>Storage Size:</span>
                <span className="text-slate-200 font-bold">124 MB</span>
              </div>
              <div className="flex justify-between border-b border-slate-800/40 pb-2">
                <span>Quality Score:</span>
                <span className="text-emerald-400 font-bold">99.2%</span>
              </div>
              <div className="flex justify-between pb-2">
                <span>Freshness Index:</span>
                <span className="text-indigo-400 font-bold">Updated 10m ago</span>
              </div>
            </div>
          </Card>
        </div>
      )}

    </div>
  );
}
