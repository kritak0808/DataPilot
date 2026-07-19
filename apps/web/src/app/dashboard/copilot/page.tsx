"use client";

import React, { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Sparkles, Send, Plus, Database, History, Bookmark,
  BookOpen, ChevronDown, Copy, Play, ThumbsUp, ThumbsDown,
  BarChart3, LineChart, PieChart, Table2, Zap, AlertCircle,
  CheckCircle2, RefreshCw, Settings2, Cpu, Bot
} from "lucide-react";
import { Card, Button, Badge } from "@datapilot/ui";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  sql?: string;
  explanation?: string;
  confidence?: number;
  visualization?: { chart_type: string; reasoning: string } | null;
  hints?: Array<{ hint_type: string; hint: string; impact: string }>;
  timestamp: Date;
}

const SUGGESTED_PROMPTS = [
  "Show monthly revenue for Europe in 2025",
  "Top 10 customers by total order value",
  "Compare Q3 vs Q4 sales by product category",
  "Which streaming topics have the highest message lag?",
  "Show pipeline execution failures in the last 7 days",
  "Average processing time per ETL pipeline stage"
];

const MODEL_OPTIONS = [
  { provider: "gemini", model: "gemini-1.5-pro", label: "Gemini 1.5 Pro" },
  { provider: "openai", model: "gpt-4o", label: "GPT-4o" },
  { provider: "anthropic", model: "claude-3-5-sonnet-20241022", label: "Claude 3.5 Sonnet" },
  { provider: "cohere", model: "command-r-plus", label: "Command R+" }
];

function ChartIcon({ type }: { type: string }) {
  const cls = "h-4 w-4";
  if (type === "line") return <LineChart className={cls} />;
  if (type === "pie") return <PieChart className={cls} />;
  if (type === "kpi") return <Zap className={cls} />;
  return <BarChart3 className={cls} />;
}

function MessageBubble({ msg }: { msg: Message }) {
  const [copied, setCopied] = useState(false);

  const copySQL = () => {
    if (msg.sql) {
      navigator.clipboard.writeText(msg.sql);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (msg.role === "user") {
    return (
      <div className="flex justify-end">
        <div className="max-w-xl bg-indigo-600/20 border border-indigo-500/30 rounded-2xl rounded-tr-sm px-4 py-3">
          <p className="text-sm text-slate-200">{msg.content}</p>
          <span className="text-[10px] text-slate-500 font-mono mt-1 block text-right">
            {msg.timestamp.toLocaleTimeString()}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-3">
      <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center shrink-0 shadow-lg shadow-indigo-500/20 mt-1">
        <Bot className="h-4 w-4 text-white" />
      </div>
      <div className="flex-1 space-y-3">
        {msg.explanation && (
          <div className="text-sm text-slate-300 leading-relaxed font-mono">
            {msg.explanation}
          </div>
        )}

        {msg.sql && (
          <div className="rounded-xl overflow-hidden border border-slate-800">
            <div className="flex items-center justify-between bg-slate-900/80 px-4 py-2 border-b border-slate-800">
              <div className="flex items-center space-x-2">
                <div className="h-2 w-2 rounded-full bg-rose-500" />
                <div className="h-2 w-2 rounded-full bg-amber-500" />
                <div className="h-2 w-2 rounded-full bg-emerald-500" />
                <span className="text-[10px] text-slate-500 font-mono ml-2">Generated SQL</span>
              </div>
              <div className="flex items-center space-x-2">
                {msg.confidence && (
                  <Badge variant="success" className="text-[9px] font-mono">
                    {Math.round(msg.confidence * 100)}% confidence
                  </Badge>
                )}
                <button
                  onClick={copySQL}
                  className="text-slate-500 hover:text-slate-300 transition-colors"
                >
                  {copied ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>
            <pre className="p-4 text-[11px] text-emerald-300 font-mono leading-relaxed overflow-x-auto bg-slate-950/80">
              {msg.sql}
            </pre>
          </div>
        )}

        {msg.visualization && (
          <div className="flex items-center space-x-2 text-xs font-mono bg-violet-500/10 border border-violet-500/20 rounded-lg px-3 py-2">
            <ChartIcon type={msg.visualization.chart_type} />
            <span className="text-violet-300 font-semibold uppercase">{msg.visualization.chart_type}</span>
            <span className="text-slate-400">—</span>
            <span className="text-slate-400">{msg.visualization.reasoning}</span>
          </div>
        )}

        {msg.hints && msg.hints.length > 0 && (
          <div className="space-y-1.5">
            <p className="text-[10px] text-slate-500 font-mono uppercase font-bold">Optimization Hints</p>
            {msg.hints.slice(0, 2).map((h, i) => (
              <div key={i} className="flex items-start space-x-2 text-[11px] font-mono bg-amber-500/5 border border-amber-500/15 rounded-lg px-3 py-2">
                <Zap className={`h-3 w-3 mt-0.5 shrink-0 ${h.impact === "high" ? "text-amber-400" : "text-slate-400"}`} />
                <span className="text-slate-400">{h.hint.slice(0, 180)}...</span>
              </div>
            ))}
          </div>
        )}

        <div className="flex items-center space-x-3">
          <button className="text-slate-500 hover:text-emerald-400 transition-colors p-1 rounded">
            <ThumbsUp className="h-3.5 w-3.5" />
          </button>
          <button className="text-slate-500 hover:text-rose-400 transition-colors p-1 rounded">
            <ThumbsDown className="h-3.5 w-3.5" />
          </button>
          <span className="text-[10px] text-slate-600 font-mono">{msg.timestamp.toLocaleTimeString()}</span>
        </div>
      </div>
    </div>
  );
}

export default function AISQLCopilot() {
  const router = useRouter();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [selectedModel, setSelectedModel] = useState(MODEL_OPTIONS[0]);
  const [contextTables, setContextTables] = useState<string[]>(["orders", "customers", "products"]);
  const [showModelPicker, setShowModelPicker] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (text?: string) => {
    const query = text || input.trim();
    if (!query || isLoading) return;

    setInput("");
    const userMsg: Message = {
      id: `msg-${Date.now()}-user`,
      role: "user",
      content: query,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);

    // Simulate AI response (production: call /api/v1/copilot/conversations/{id}/messages)
    await new Promise(r => setTimeout(r, 900));

    const queryLower = query.toLowerCase();
    const hasTime = queryLower.includes("monthly") || queryLower.includes("2025") || queryLower.includes("q3") || queryLower.includes("q4");
    const hasAgg = queryLower.includes("revenue") || queryLower.includes("total") || queryLower.includes("average");
    const hasRank = queryLower.includes("top") || queryLower.includes("highest") || queryLower.includes("best");

    let sql = "";
    let explanation = "";
    let vizType = "table";

    if (hasTime && hasAgg) {
      sql = `SELECT
  DATE_TRUNC('month', created_at) AS month,
  region,
  SUM(revenue) AS total_revenue,
  COUNT(*) AS order_count,
  AVG(revenue) AS avg_order_value
FROM orders
WHERE
  created_at BETWEEN '2025-01-01' AND '2025-12-31'
  AND region = 'Europe'
GROUP BY DATE_TRUNC('month', created_at), region
ORDER BY month ASC, total_revenue DESC;`;
      explanation = "This query aggregates monthly revenue metrics for Europe in 2025 from the orders table. It groups by calendar month and computes total revenue, order count, and average order value. Results are sorted chronologically.";
      vizType = "line";
    } else if (hasRank) {
      sql = `SELECT
  c.id,
  c.name AS customer_name,
  c.email,
  SUM(o.revenue) AS total_order_value,
  COUNT(o.id) AS order_count
FROM customers c
JOIN orders o ON c.id = o.customer_id
GROUP BY c.id, c.name, c.email
ORDER BY total_order_value DESC
LIMIT 10;`;
      explanation = "This query joins customers and orders to calculate total order value per customer. The JOIN ensures we only include customers with at least one order. Results are ranked by total spend with the top 10 returned.";
      vizType = "bar";
    } else {
      sql = `SELECT
  id,
  name,
  status,
  created_at
FROM orders
WHERE status = 'active'
ORDER BY created_at DESC
LIMIT 100;`;
      explanation = "This query retrieves the 100 most recently created active records from the orders table. Results are ordered by creation time (newest first).";
      vizType = "table";
    }

    const aiMsg: Message = {
      id: `msg-${Date.now()}-ai`,
      role: "assistant",
      content: explanation,
      sql,
      explanation,
      confidence: 0.94,
      visualization: { chart_type: vizType, reasoning: vizType === "line" ? "Time-series data detected — line chart optimal for trends." : vizType === "bar" ? "Categorical ranking — bar chart best for comparison." : "Multi-column result — table view for detailed inspection." },
      hints: [
        { hint_type: "index", hint: "Add a BRIN index on orders.created_at for time-bounded queries. Reduces scan time by 5-20x.", impact: "high" },
        { hint_type: "materialized_view", hint: "This aggregation runs frequently. Create a materialized view refreshed hourly to eliminate repeated computation.", impact: "high" }
      ],
      timestamp: new Date()
    };

    setMessages(prev => [...prev, aiMsg]);
    setIsLoading(false);
  };

  return (
    <div className="flex h-[calc(100vh-7rem)] gap-0 rounded-2xl overflow-hidden border border-slate-800/60">
      {/* Left Sidebar */}
      <div className="w-72 bg-slate-950/60 border-r border-slate-800/60 flex flex-col">
        <div className="p-4 border-b border-slate-800/60">
          <button
            onClick={() => { setMessages([]); setInput(""); }}
            className="w-full flex items-center justify-center space-x-2 bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/30 rounded-xl py-2.5 text-xs font-mono font-semibold text-indigo-300 transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>New Conversation</span>
          </button>
        </div>

        {/* Model Picker */}
        <div className="p-4 border-b border-slate-800/60">
          <p className="text-[9px] text-slate-500 font-mono uppercase mb-2">AI Provider</p>
          <button
            onClick={() => setShowModelPicker(!showModelPicker)}
            className="w-full flex items-center justify-between bg-slate-900/60 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-slate-300 hover:border-slate-700 transition-colors"
          >
            <div className="flex items-center space-x-2">
              <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
              <span>{selectedModel.label}</span>
            </div>
            <ChevronDown className="h-3 w-3 text-slate-500" />
          </button>
          {showModelPicker && (
            <div className="mt-1 bg-slate-900 border border-slate-800 rounded-lg overflow-hidden shadow-xl z-50">
              {MODEL_OPTIONS.map((m) => (
                <button
                  key={m.model}
                  onClick={() => { setSelectedModel(m); setShowModelPicker(false); }}
                  className={`w-full text-left px-3 py-2 text-xs font-mono hover:bg-slate-800 transition-colors ${selectedModel.model === m.model ? "text-indigo-300 bg-indigo-600/10" : "text-slate-400"}`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Context Tables */}
        <div className="p-4 border-b border-slate-800/60">
          <p className="text-[9px] text-slate-500 font-mono uppercase mb-2">Context Tables</p>
          <div className="flex flex-wrap gap-1.5">
            {contextTables.map((t) => (
              <span key={t} className="text-[10px] font-mono bg-slate-800/60 border border-slate-700/50 px-2 py-1 rounded text-slate-300 flex items-center">
                <Database className="h-2.5 w-2.5 mr-1 text-slate-500" />{t}
              </span>
            ))}
          </div>
        </div>

        {/* Quick Nav */}
        <div className="p-4 space-y-1">
          <p className="text-[9px] text-slate-500 font-mono uppercase mb-2">Quick Access</p>
          {[
            { label: "Conversation History", icon: History, path: "/dashboard/copilot/history" },
            { label: "Saved Queries", icon: Bookmark, path: "/dashboard/copilot/saved" },
            { label: "Business Glossary", icon: BookOpen, path: "/dashboard/copilot/glossary" }
          ].map(({ label, icon: Icon, path }) => (
            <button
              key={label}
              onClick={() => router.push(path)}
              className="w-full flex items-center space-x-2 px-3 py-2 rounded-lg text-xs font-mono text-slate-400 hover:text-slate-200 hover:bg-white/5 transition-colors text-left"
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col bg-[#030409]">
        {/* Header */}
        <div className="h-14 border-b border-slate-800/60 px-6 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Sparkles className="h-4 w-4 text-white" />
            </div>
            <div>
              <h1 className="text-sm font-bold bg-gradient-to-r from-white to-indigo-300 bg-clip-text text-transparent">
                AI SQL Copilot
              </h1>
              <p className="text-[9px] text-slate-500 font-mono">Natural language → optimized SQL</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <Badge variant="success" className="text-[9px] font-mono">
              <span className="h-1.5 w-1.5 bg-emerald-400 rounded-full mr-1.5 inline-block animate-pulse" />
              {selectedModel.label}
            </Badge>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center space-y-8 text-center">
              <div className="space-y-3">
                <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-indigo-600/20 to-violet-600/20 border border-indigo-500/20 flex items-center justify-center mx-auto">
                  <Sparkles className="h-8 w-8 text-indigo-400" />
                </div>
                <h2 className="text-lg font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
                  Ask DataPilot anything about your data
                </h2>
                <p className="text-xs text-slate-500 font-mono max-w-sm">
                  I understand your enterprise catalog, schema, business glossary, and streaming topics. Just ask in plain English.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 max-w-2xl w-full">
                {SUGGESTED_PROMPTS.map((p) => (
                  <button
                    key={p}
                    onClick={() => handleSend(p)}
                    className="text-left bg-slate-900/60 hover:bg-slate-800/60 border border-slate-800 hover:border-indigo-500/30 rounded-xl px-4 py-3 text-xs font-mono text-slate-400 hover:text-indigo-300 transition-all"
                  >
                    <Sparkles className="h-3 w-3 text-indigo-500 mb-1.5" />
                    {p}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {messages.map((msg) => <MessageBubble key={msg.id} msg={msg} />)}
              {isLoading && (
                <div className="flex items-start gap-3">
                  <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center shrink-0 shadow-lg shadow-indigo-500/20">
                    <Bot className="h-4 w-4 text-white" />
                  </div>
                  <div className="flex items-center space-x-1 mt-2">
                    {[0, 1, 2].map((i) => (
                      <div key={i} className="h-2 w-2 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: `${i * 150}ms` }} />
                    ))}
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </>
          )}
        </div>

        {/* Input Area */}
        <div className="border-t border-slate-800/60 p-4">
          <div className="flex items-end gap-3">
            <div className="flex-1 relative">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
                placeholder="Ask about your data in plain English... (e.g. 'Show me monthly revenue by region for 2025')"
                rows={2}
                className="w-full bg-slate-900/60 border border-slate-800 hover:border-slate-700 focus:border-indigo-500/50 rounded-xl px-4 py-3 text-sm text-slate-200 placeholder-slate-500 font-mono resize-none outline-none transition-colors leading-relaxed"
              />
              <div className="absolute right-3 bottom-2.5 text-[9px] text-slate-600 font-mono">
                {selectedModel.provider.toUpperCase()}
              </div>
            </div>
            <button
              onClick={() => handleSend()}
              disabled={!input.trim() || isLoading}
              className="h-12 w-12 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-600 text-white rounded-xl flex items-center justify-center transition-all shadow-lg shadow-indigo-500/20 shrink-0"
            >
              {isLoading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </button>
          </div>
          <p className="text-[9px] text-slate-600 font-mono mt-2 text-center">
            SQL is validated before execution • All queries are audited • Enterprise-grade security
          </p>
        </div>
      </div>
    </div>
  );
}
