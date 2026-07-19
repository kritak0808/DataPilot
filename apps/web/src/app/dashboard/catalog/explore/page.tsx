"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, Button, Badge } from "@datapilot/ui";
import { 
  Search, Filter, Database, Tag, Star, Activity, 
  ArrowLeft, ArrowRight, Table, HelpCircle 
} from "lucide-react";

export default function DatasetExplore() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFormat, setSelectedFormat] = useState("all");
  const [selectedTag, setSelectedTag] = useState("all");

  const [datasets, setDatasets] = useState([
    { id: "ds-1", name: "customer_orders_agg", format: "postgresql", size: "124 MB", rows: "1.2M", quality: 0.99, tag: "financial", owner: "John Doe" },
    { id: "ds-2", name: "raw_clickstream_events", format: "s3", size: "4.8 GB", rows: "84M", quality: 0.97, tag: "telemetry", owner: "Alice Smith" },
    { id: "ds-3", name: "user_identities_compliance", format: "postgresql", size: "12 MB", rows: "140k", quality: 0.99, tag: "compliance", owner: "Bob Johnson" },
    { id: "ds-4", name: "transactions_stream_kafka", format: "kafka", size: "14 GB", rows: "142M", quality: 0.95, tag: "financial", owner: "John Doe" },
    { id: "ds-5", name: "sales_q4_forecast", format: "duckdb", size: "45 MB", rows: "320k", quality: 0.98, tag: "financial", owner: "Alice Smith" }
  ]);

  const filteredDatasets = datasets.filter((ds) => {
    const matchesSearch = ds.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFormat = selectedFormat === "all" || ds.format === selectedFormat;
    const matchesTag = selectedTag === "all" || ds.tag === selectedTag;
    return matchesSearch && matchesFormat && matchesTag;
  });

  return (
    <div className="space-y-8">
      
      {/* Header bar */}
      <div className="flex items-center space-x-3">
        <Button onClick={() => router.push("/dashboard/catalog")} variant="ghost" className="p-2 h-auto text-slate-400 hover:text-white">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-xl font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
            Dataset Search Explorer
          </h1>
          <p className="text-xs text-slate-500 font-mono">Filter and discover catalog datasets</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Left Side: Filter facet controls */}
        <div className="space-y-6">
          <h3 className="text-xs font-mono font-bold text-slate-400 flex items-center">
            <Filter className="h-4 w-4 mr-2 text-indigo-400" />
            Advanced Filters
          </h3>

          <Card className="space-y-5 font-mono text-xs">
            <div className="space-y-2">
              <label className="text-slate-400 block">Data format</label>
              <select
                value={selectedFormat}
                onChange={(e) => setSelectedFormat(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500/80"
              >
                <option value="all">All Formats</option>
                <option value="postgresql">PostgreSQL</option>
                <option value="s3">AWS S3 Parquet</option>
                <option value="kafka">Kafka Topic</option>
                <option value="duckdb">DuckDB</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-slate-400 block">System Tags</label>
              <select
                value={selectedTag}
                onChange={(e) => setSelectedTag(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500/80"
              >
                <option value="all">All Tags</option>
                <option value="financial">Financial</option>
                <option value="telemetry">Telemetry</option>
                <option value="compliance">Compliance</option>
              </select>
            </div>

            <Button onClick={() => { setSelectedFormat("all"); setSelectedTag("all"); setSearchQuery(""); }} variant="secondary" className="w-full text-[10px] py-1.5 h-auto">
              Reset Filters
            </Button>
          </Card>
        </div>

        {/* Right Side: Search and Results list */}
        <div className="lg:col-span-3 space-y-6">
          {/* Search bar */}
          <div className="relative">
            <span className="absolute left-3 top-3.5 text-slate-500">
              <Search className="h-4.5 w-4.5" />
            </span>
            <input
              type="text"
              placeholder="Search dataset name, column names, labels, business terms (AI search index ready)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950/60 border border-slate-800/80 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500/80 transition-colors"
            />
          </div>

          {/* Results List */}
          <Card className="p-0 overflow-hidden divide-y divide-slate-800/50">
            {filteredDatasets.length > 0 ? (
              filteredDatasets.map((ds) => (
                <div 
                  key={ds.id} 
                  className="p-4 flex flex-col md:flex-row md:items-center justify-between hover:bg-white/[0.01] transition-colors gap-4 cursor-pointer"
                  onClick={() => router.push(`/dashboard/catalog/datasets/${ds.id}`)}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center space-x-2">
                      <Table className="h-4 w-4 text-indigo-400" />
                      <span className="font-semibold text-sm">{ds.name}</span>
                      <Badge variant="neutral" className="text-[9px] font-mono uppercase">{ds.format}</Badge>
                      <Badge variant="success" className="text-[9px] font-mono">{ds.tag}</Badge>
                    </div>
                    <div className="text-[10px] text-slate-500 font-mono">
                      <span>Owner: {ds.owner} • Size: {ds.size} • Rows: {ds.rows}</span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4">
                    <div className="text-right">
                      <span className="text-[10px] text-slate-500 font-mono block">Data Quality:</span>
                      <span className="text-xs font-bold text-emerald-400 font-mono">{(ds.quality * 100).toFixed(0)}%</span>
                    </div>
                    <Button variant="ghost" className="p-1 h-auto text-slate-400 hover:text-white">
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-12 text-center text-slate-500 font-mono text-xs">
                No matching datasets index found in catalog database.
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
