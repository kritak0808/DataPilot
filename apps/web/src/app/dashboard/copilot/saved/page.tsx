"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Bookmark, Search, Play, Copy, Tag, ArrowLeft, Clock, ChevronRight, CheckCircle2 } from "lucide-react";
import { Card, Button, Badge } from "@datapilot/ui";

const mockSaved = [
  {
    id: "sq-1",
    name: "Monthly EU Revenue 2025",
    description: "Monthly revenue grouped by EU region for 2025 fiscal year",
    sql_dialect: "postgresql",
    tags: ["revenue", "europe", "monthly"],
    run_count: 14,
    last_run_at: "2026-07-16 01:44",
    created_at: "2026-07-14",
    sql: `SELECT
  DATE_TRUNC('month', created_at) AS month,
  region,
  SUM(revenue) AS total_revenue
FROM orders
WHERE created_at BETWEEN '2025-01-01' AND '2025-12-31'
  AND region LIKE 'EU%'
GROUP BY 1, 2
ORDER BY 1 ASC, 3 DESC;`
  },
  {
    id: "sq-2",
    name: "Top 10 Customers by LTV",
    description: "Lifetime value ranking across all active customers",
    sql_dialect: "postgresql",
    tags: ["customers", "ltv", "ranking"],
    run_count: 8,
    last_run_at: "2026-07-15 23:12",
    created_at: "2026-07-13",
    sql: `WITH customer_ltv AS (
  SELECT c.id, c.name, SUM(o.revenue) AS ltv, COUNT(o.id) AS orders
  FROM customers c
  JOIN orders o ON c.id = o.customer_id
  GROUP BY c.id, c.name
)
SELECT * FROM customer_ltv ORDER BY ltv DESC LIMIT 10;`
  },
  {
    id: "sq-3",
    name: "Spark Job Failure Rate",
    description: "Daily failure rate for Spark batch jobs by cluster",
    sql_dialect: "sparksql",
    tags: ["spark", "monitoring", "failures"],
    run_count: 3,
    last_run_at: "2026-07-15 20:00",
    created_at: "2026-07-12",
    sql: `SELECT
  cluster_id,
  DATE_TRUNC('day', started_at) AS day,
  COUNT(*) FILTER (WHERE status = 'failed') AS failures,
  COUNT(*) AS total_runs,
  ROUND(COUNT(*) FILTER (WHERE status = 'failed')::NUMERIC / NULLIF(COUNT(*), 0) * 100, 2) AS failure_rate_pct
FROM spark_job_runs
GROUP BY 1, 2
ORDER BY 2 DESC, 4 DESC;`
  }
];

export default function SavedQueries() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const filtered = mockSaved.filter(q =>
    q.name.toLowerCase().includes(search.toLowerCase()) ||
    q.tags.some(t => t.includes(search.toLowerCase()))
  );

  const copySQL = (q: typeof mockSaved[0]) => {
    navigator.clipboard.writeText(q.sql);
    setCopied(q.id);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Button onClick={() => router.push("/dashboard/copilot")} variant="ghost" className="p-2 h-auto text-slate-400 hover:text-white">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-xl font-bold text-slate-100 flex items-center">
              <Bookmark className="h-5 w-5 mr-2 text-amber-400" />
              Saved Queries
            </h1>
            <p className="text-xs text-slate-500 font-mono">Bookmarked and reusable SQL queries</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="py-3 px-4 space-y-1">
          <span className="text-[9px] text-slate-500 font-mono uppercase">Saved Queries</span>
          <p className="text-2xl font-bold font-mono text-amber-400">{mockSaved.length}</p>
        </Card>
        <Card className="py-3 px-4 space-y-1">
          <span className="text-[9px] text-slate-500 font-mono uppercase">Total Runs</span>
          <p className="text-2xl font-bold font-mono text-indigo-400">{mockSaved.reduce((a, q) => a + q.run_count, 0)}</p>
        </Card>
        <Card className="py-3 px-4 space-y-1">
          <span className="text-[9px] text-slate-500 font-mono uppercase">SQL Dialects</span>
          <p className="text-2xl font-bold font-mono text-purple-400">{new Set(mockSaved.map(q => q.sql_dialect)).size}</p>
        </Card>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="h-3.5 w-3.5 absolute left-3 top-2.5 text-slate-500" />
        <input
          type="text"
          placeholder="Search queries by name or tag..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-slate-900/40 border border-slate-800 rounded-lg pl-9 pr-4 py-2 text-xs font-mono text-slate-200 placeholder-slate-500 focus:outline-none focus:border-slate-700"
        />
      </div>

      {/* Query list */}
      <div className="space-y-4">
        {filtered.map(q => (
          <Card key={q.id} className="overflow-hidden">
            <div
              className="p-4 flex items-start justify-between cursor-pointer"
              onClick={() => setExpanded(expanded === q.id ? null : q.id)}
            >
              <div className="space-y-2 flex-1">
                <div className="flex items-center space-x-2">
                  <Bookmark className="h-4 w-4 text-amber-400 shrink-0" />
                  <span className="font-semibold text-sm text-slate-200">{q.name}</span>
                  <Badge variant="info" className="text-[9px] font-mono uppercase">{q.sql_dialect}</Badge>
                </div>
                <p className="text-xs text-slate-400 font-mono ml-6">{q.description}</p>
                <div className="flex items-center space-x-3 ml-6">
                  {q.tags.map(t => (
                    <span key={t} className="text-[9px] font-mono bg-slate-800 px-2 py-0.5 rounded text-slate-400 flex items-center">
                      <Tag className="h-2 w-2 mr-1" />{t}
                    </span>
                  ))}
                </div>
                <div className="flex items-center space-x-4 ml-6 text-[10px] font-mono text-slate-500">
                  <span className="flex items-center"><Play className="h-2.5 w-2.5 mr-1" />{q.run_count} runs</span>
                  <span className="flex items-center"><Clock className="h-2.5 w-2.5 mr-1" />Last: {q.last_run_at}</span>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button onClick={(e) => { e.stopPropagation(); copySQL(q); }} className="text-slate-500 hover:text-slate-300 p-1.5 rounded-lg hover:bg-slate-800 transition-colors">
                  {copied === q.id ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                </button>
                <button onClick={(e) => { e.stopPropagation(); router.push("/dashboard/copilot"); }} className="text-indigo-400 hover:text-indigo-300 p-1.5 rounded-lg hover:bg-indigo-600/10 transition-colors">
                  <Play className="h-3.5 w-3.5" />
                </button>
                <ChevronRight className={`h-4 w-4 text-slate-600 transition-transform ${expanded === q.id ? "rotate-90" : ""}`} />
              </div>
            </div>

            {expanded === q.id && (
              <div className="border-t border-slate-800/60">
                <pre className="p-4 text-[11px] text-emerald-300 font-mono leading-relaxed overflow-x-auto bg-slate-950/60">
                  {q.sql}
                </pre>
              </div>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}
