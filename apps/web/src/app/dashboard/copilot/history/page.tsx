"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { History, Search, Pin, Trash2, MessageSquare, Calendar, Zap, ChevronRight, ArrowLeft } from "lucide-react";
import { Card, Button, Badge } from "@datapilot/ui";

const mockConversations = [
  { id: "conv-1", title: "Monthly revenue for Europe in 2025", provider: "gemini", model: "gemini-1.5-pro", tokens: 2480, pinned: true, created_at: "2026-07-16 01:44:12", messages: 6 },
  { id: "conv-2", title: "Top 10 customers by order value", provider: "openai", model: "gpt-4o", tokens: 1820, pinned: true, created_at: "2026-07-16 01:32:05", messages: 4 },
  { id: "conv-3", title: "Kafka consumer lag analysis", provider: "gemini", model: "gemini-1.5-flash", tokens: 980, pinned: false, created_at: "2026-07-16 00:58:33", messages: 3 },
  { id: "conv-4", title: "Pipeline execution failures last 7 days", provider: "anthropic", model: "claude-3-5-sonnet-20241022", tokens: 3210, pinned: false, created_at: "2026-07-15 23:12:44", messages: 8 },
  { id: "conv-5", title: "Average ETL processing time by stage", provider: "gemini", model: "gemini-1.5-pro", tokens: 1490, pinned: false, created_at: "2026-07-15 22:40:11", messages: 5 }
];

export default function ConversationHistory() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "pinned">("all");

  const filtered = mockConversations.filter(c => {
    const matchesSearch = c.title.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === "all" || (filter === "pinned" && c.pinned);
    return matchesSearch && matchesFilter;
  });

  const pinned = filtered.filter(c => c.pinned);
  const recent = filtered.filter(c => !c.pinned);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Button onClick={() => router.push("/dashboard/copilot")} variant="ghost" className="p-2 h-auto text-slate-400 hover:text-white">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-xl font-bold text-slate-100 flex items-center">
              <History className="h-5 w-5 mr-2 text-indigo-400" />
              Conversation History
            </h1>
            <p className="text-xs text-slate-500 font-mono">All AI SQL Copilot conversations</p>
          </div>
        </div>
        <Button onClick={() => router.push("/dashboard/copilot")} variant="primary" className="text-xs">
          + New Conversation
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="py-3 px-4 space-y-1">
          <span className="text-[9px] text-slate-500 font-mono uppercase">Total Conversations</span>
          <p className="text-2xl font-bold font-mono text-indigo-400">{mockConversations.length}</p>
        </Card>
        <Card className="py-3 px-4 space-y-1">
          <span className="text-[9px] text-slate-500 font-mono uppercase">Total Tokens Used</span>
          <p className="text-2xl font-bold font-mono text-amber-300">{mockConversations.reduce((a, c) => a + c.tokens, 0).toLocaleString()}</p>
        </Card>
        <Card className="py-3 px-4 space-y-1">
          <span className="text-[9px] text-slate-500 font-mono uppercase">Pinned</span>
          <p className="text-2xl font-bold font-mono text-purple-400">{mockConversations.filter(c => c.pinned).length}</p>
        </Card>
      </div>

      {/* Search + filter */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="h-3.5 w-3.5 absolute left-3 top-2.5 text-slate-500" />
          <input
            type="text"
            placeholder="Search conversations..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-900/40 border border-slate-800 rounded-lg pl-9 pr-4 py-2 text-xs font-mono text-slate-200 placeholder-slate-500 focus:outline-none focus:border-slate-700"
          />
        </div>
        <div className="flex border border-slate-800 rounded-lg overflow-hidden font-mono text-xs">
          {(["all", "pinned"] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 capitalize transition-colors ${filter === f ? "bg-indigo-600/20 text-indigo-300" : "text-slate-400 hover:text-slate-200"}`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Pinned */}
      {pinned.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-xs font-mono font-bold text-slate-500 uppercase flex items-center">
            <Pin className="h-3 w-3 mr-1.5" /> Pinned
          </h3>
          {pinned.map(c => <ConversationCard key={c.id} c={c} router={router} />)}
        </div>
      )}

      {/* Recent */}
      {recent.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-xs font-mono font-bold text-slate-500 uppercase flex items-center">
            <Calendar className="h-3 w-3 mr-1.5" /> Recent
          </h3>
          {recent.map(c => <ConversationCard key={c.id} c={c} router={router} />)}
        </div>
      )}

      {filtered.length === 0 && (
        <div className="text-center py-16 text-slate-500 font-mono text-sm">
          No conversations found matching &quot;{search}&quot;
        </div>
      )}
    </div>
  );
}

function ConversationCard({ c, router }: { c: typeof mockConversations[0]; router: ReturnType<typeof useRouter> }) {
  return (
    <Card className="p-4 flex items-center justify-between hover:border-slate-700/60 transition-colors cursor-pointer"
      onClick={() => router.push("/dashboard/copilot")}>
      <div className="flex items-start space-x-3">
        <MessageSquare className="h-4 w-4 text-indigo-400 mt-0.5 shrink-0" />
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <span className="font-semibold text-sm text-slate-200">{c.title}</span>
            {c.pinned && <Pin className="h-3 w-3 text-amber-400" />}
          </div>
          <div className="flex items-center space-x-3 text-[10px] font-mono text-slate-500">
            <span>{c.messages} messages</span>
            <span>•</span>
            <span className="capitalize">{c.provider}</span>
            <span>•</span>
            <span className="text-amber-300/80">{c.tokens.toLocaleString()} tokens</span>
            <span>•</span>
            <span>{c.created_at}</span>
          </div>
        </div>
      </div>
      <ChevronRight className="h-4 w-4 text-slate-600" />
    </Card>
  );
}
