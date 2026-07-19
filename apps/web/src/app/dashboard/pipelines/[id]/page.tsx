"use client";

import React, { useState, use } from "react";
import { useRouter } from "next/navigation";
import { Card, Button, Badge } from "@datapilot/ui";
import { 
  ArrowLeft, Star, Table, LineChart, Network, 
  HelpCircle, Eye, ShieldAlert, Cpu, Sparkles, Database,
  Play, RefreshCw, Clock, Pause, CheckCircle2, ChevronRight,
  GitBranch, Settings, Info, Save, RotateCcw, Copy
} from "lucide-react";

export default function PipelineStudio({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<"canvas" | "logs" | "versions">("canvas");
  const [copilotText, setCopilotText] = useState("");
  const [nodes, setNodes] = useState([
    { id: "n-s3", type: "s3_source", label: "S3 CSV Ingress", x: 100, y: 150 },
    { id: "n-dedup", type: "dedup_transform", label: "Deduplicate Rows", x: 320, y: 150 },
    { id: "n-postgres", type: "postgres_dest", label: "PostgreSQL Export", x: 540, y: 150 }
  ]);
  const [edges, setEdges] = useState([
    { id: "e1", source: "n-s3", target: "n-dedup" },
    { id: "e2", source: "n-dedup", target: "n-postgres" }
  ]);

  const [selectedNodeId, setSelectedNodeId] = useState<string>("n-dedup");
  const selectedNode = nodes.find((n) => n.id === selectedNodeId) || nodes[0];

  const [validating, setValidating] = useState(false);
  const [validationIssues, setValidationIssues] = useState<string[]>([]);
  const [executing, setExecuting] = useState(false);
  const [execStatus, setExecStatus] = useState<"idle" | "running" | "success">("idle");
  const [execLogs, setExecLogs] = useState<string[]>([]);

  const handleCopilotGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!copilotText.trim()) return;

    // AI Copilot draft generator mock action
    setNodes([
      { id: "n-s3", type: "s3_source", label: "S3 CSV Ingest", x: 100, y: 150 },
      { id: "n-filter", type: "filter_transform", label: "Filter Orders Only", x: 300, y: 150 },
      { id: "n-agg", type: "agg_transform", label: "Group Daily Revenue", x: 500, y: 150 },
      { id: "n-postgres", type: "postgres_dest", label: "PostgreSQL Target", x: 700, y: 150 }
    ]);
    setEdges([
      { id: "e1", source: "n-s3", target: "n-filter" },
      { id: "e2", source: "n-filter", target: "n-agg" },
      { id: "e3", source: "n-agg", target: "n-postgres" }
    ]);
    setCopilotText("");
  };

  const handleValidate = async () => {
    setValidating(true);
    setValidationIssues([]);
    await new Promise((resolve) => setTimeout(resolve, 800));
    setValidating(false);
    setValidationIssues(["Info: Snap to grid applied. Pipeline structure validation: NOMINAL."]);
  };

  const handleExecute = async () => {
    setExecuting(true);
    setExecStatus("running");
    setExecLogs(["Sys: Spawning parallel worker assignment execution graph...", "Sys: Reading lines sample from raw s3 bucket..."]);
    
    await new Promise((resolve) => setTimeout(resolve, 1500));
    setExecLogs((prev) => [...prev, "Sys: Aggregation logic executed successfully. 142k rows syncing to target postgres table...", "Sys: Sync run completed. latency: 14s."]);
    setExecuting(false);
    setExecStatus("success");
  };

  return (
    <div className="space-y-8">
      {/* Top action header bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center space-x-3">
          <Button onClick={() => router.push("/dashboard/pipelines")} variant="ghost" className="p-2 h-auto text-slate-400 hover:text-white">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <div className="flex items-center space-x-2">
              <GitBranch className="h-5 w-5 text-indigo-400" />
              <h1 className="text-xl font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
                Sync Sales Forecast Ingest
              </h1>
              <Badge variant="neutral">Draft Mode</Badge>
            </div>
            <p className="text-xs text-slate-500 font-mono mt-0.5">Pipeline Canvas Editor • ID: {id}</p>
          </div>
        </div>

        <div className="flex space-x-2 text-xs">
          <Button onClick={handleValidate} variant="secondary" className="py-2 px-3 h-auto flex items-center" disabled={validating || executing}>
            <RotateCcw className="h-3.5 w-3.5 mr-1" /> Validate Flow
          </Button>
          <Button onClick={handleExecute} variant="primary" className="py-2 px-4 h-auto flex items-center" disabled={executing || validating}>
            <Play className="h-3.5 w-3.5 mr-1" /> Run Pipeline
          </Button>
        </div>
      </div>

      {/* Main Studio layout grid split */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Left 3 columns: Interactive Flow canvas & AI copilot */}
        <div className="lg:col-span-3 space-y-6">
          
          {/* AI Copilot Bar */}
          <form onSubmit={handleCopilotGenerate} className="bg-gradient-to-r from-violet-950/20 to-slate-900 border border-violet-800/40 rounded-xl p-4 flex gap-3">
            <div className="relative flex-1">
              <span className="absolute left-3 top-2.5 text-violet-400">
                <Sparkles className="h-4.5 w-4.5 animate-pulse" />
              </span>
              <input
                type="text"
                placeholder="Ask AI Copilot to draft workflow: 'Load S3, filter records, and write to PostgreSQL'..."
                value={copilotText}
                onChange={(e) => setCopilotText(e.target.value)}
                className="w-full bg-slate-950/60 border border-slate-800/80 rounded-lg pl-10 pr-4 py-2 text-xs font-mono text-slate-100 placeholder-slate-500 focus:outline-none focus:border-violet-500/80 transition-colors"
              />
            </div>
            <Button type="submit" variant="primary" className="py-2 px-4 text-xs font-mono">
              Generate Canvas
            </Button>
          </form>

          {/* Node Canvas visual window container */}
          <div className="relative h-[450px] border border-slate-800/80 rounded-2xl bg-[#030409] bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:20px_20px] overflow-hidden shadow-2xl">
            
            {/* Snap Grid minimap indicator stubs */}
            <div className="absolute top-4 left-4 p-2 bg-slate-950/80 border border-slate-800 rounded-lg text-[9px] font-mono text-slate-500 space-y-1">
              <p>Zoom: 100%</p>
              <p>Grid: Snapping ON</p>
              <p>Worker Assignment: worker-pool-1</p>
            </div>

            {/* Nodes */}
            {nodes.map((node) => {
              const isSelected = node.id === selectedNodeId;
              return (
                <div
                  key={node.id}
                  onClick={() => setSelectedNodeId(node.id)}
                  style={{ left: `${node.x}px`, top: `${node.y}px` }}
                  className={`absolute w-44 p-4 rounded-xl border text-xs font-mono cursor-pointer transition-all duration-200 ${
                    isSelected 
                      ? "bg-indigo-600/10 border-indigo-500 text-indigo-300 shadow-md shadow-indigo-600/10" 
                      : "bg-slate-950/90 border-slate-800 text-slate-400 hover:border-slate-700"
                  }`}
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold text-slate-200">{node.label}</span>
                  </div>
                  <span className="text-[9px] text-slate-500 uppercase">{node.type.replace("_", " ")}</span>
                </div>
              );
            })}

            {/* Connection Edges representations */}
            <div className="absolute inset-0 pointer-events-none z-0">
              <svg className="w-full h-full">
                <defs>
                  <marker id="arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 0 L 10 5 L 0 10 z" fill="#312e81" />
                  </marker>
                </defs>
                {edges.map((edge) => {
                  const src = nodes.find((n) => n.id === edge.source);
                  const tgt = nodes.find((n) => n.id === edge.target);
                  if (!src || !tgt) return null;
                  return (
                    <line 
                      key={edge.id}
                      x1={src.x + 176} 
                      y1={src.y + 25} 
                      x2={tgt.x} 
                      y2={tgt.y + 25} 
                      stroke="#1e1b4b" 
                      strokeWidth="2" 
                      markerEnd="url(#arrow)" 
                    />
                  );
                })}
              </svg>
            </div>

            {/* Draft Auto saving label indicator */}
            <div className="absolute bottom-4 right-4 text-[9px] font-mono text-slate-500 flex items-center space-x-1.5">
              <Save className="h-3 w-3 text-indigo-400" />
              <span>Draft auto-saved 1 min ago.</span>
            </div>
          </div>

          {/* Validation issue notification panel feedback */}
          {validationIssues.length > 0 && (
            <Card className="p-4 border-indigo-950/40 bg-indigo-950/10 space-y-1.5">
              <h4 className="text-xs font-mono font-bold text-indigo-300 flex items-center">
                <Info className="h-4 w-4 mr-1.5" /> Validation Feedback
              </h4>
              {validationIssues.map((issue, idx) => (
                <p key={idx} className="text-[10px] font-mono text-slate-400">{issue}</p>
              ))}
            </Card>
          )}

          {/* Execution steps logs */}
          {execLogs.length > 0 && (
            <Card className="p-4 bg-black/60 border-slate-800 space-y-2">
              <h4 className="text-xs font-mono font-semibold text-slate-300">Active Run Execution Logs</h4>
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-900 font-mono text-[10px] text-slate-400 space-y-1.5">
                {execLogs.map((log, idx) => (
                  <p key={idx}>{log}</p>
                ))}
              </div>
            </Card>
          )}

        </div>

        {/* Right column: Properties inspector config panel */}
        <div className="space-y-6">
          <h3 className="text-xs font-mono font-bold text-slate-400 flex items-center">
            <Settings className="h-4 w-4 mr-2 text-indigo-400" />
            Properties Inspector
          </h3>

          <Card className="space-y-5 font-mono text-xs">
            <div>
              <span className="text-[10px] text-slate-500 block">Selected Node:</span>
              <strong className="text-slate-200 text-sm">{selectedNode.label}</strong>
            </div>

            <div className="space-y-1.5">
              <label className="text-slate-400">Node Type Key</label>
              <input
                type="text"
                disabled
                value={selectedNode.type}
                className="w-full bg-slate-900/50 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-500 cursor-not-allowed"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-slate-400">Custom Transformation Formula SQL / Py</label>
              <textarea
                rows={4}
                placeholder="e.g. SELECT * FROM source WHERE amount > 100"
                className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500/80 resize-none"
              />
            </div>

            <Button variant="secondary" className="w-full text-[10px] py-1.5 h-auto">
              Save Node Config
            </Button>
          </Card>
        </div>

      </div>
    </div>
  );
}
