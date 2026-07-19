"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { BookOpen, Search, Plus, Tag, Database, ArrowLeft, ChevronDown, ChevronUp } from "lucide-react";
import { Card, Button, Badge } from "@datapilot/ui";

const DOMAINS = ["All", "Finance", "Marketing", "Operations", "Engineering", "Product"];

const mockGlossary = [
  { id: "g1", term: "MRR", definition: "Monthly Recurring Revenue — the predictable revenue generated each month from active subscriptions. Excludes one-time payments and variable fees.", domain: "Finance", synonyms: ["monthly revenue", "subscription revenue"], related_tables: ["subscriptions", "invoices"], related_columns: ["amount_cents", "billing_period"] },
  { id: "g2", term: "LTV", definition: "Customer Lifetime Value — total net revenue expected from a customer over the entire relationship. Calculated as: average order value × purchase frequency × average customer lifespan.", domain: "Finance", synonyms: ["lifetime value", "CLV", "customer value"], related_tables: ["customers", "orders"], related_columns: ["revenue", "created_at", "churned_at"] },
  { id: "g3", term: "Churn Rate", definition: "The percentage of customers who stop using the product in a given period. Monthly churn = lost customers ÷ customers at start of period × 100.", domain: "Product", synonyms: ["customer churn", "attrition rate"], related_tables: ["customers", "subscriptions"], related_columns: ["status", "cancelled_at"] },
  { id: "g4", term: "CAC", definition: "Customer Acquisition Cost — total sales and marketing spend divided by the number of new customers acquired in the same period.", domain: "Marketing", synonyms: ["acquisition cost", "customer cost"], related_tables: ["campaigns", "customers"], related_columns: ["spend", "conversions"] },
  { id: "g5", term: "ARR", definition: "Annual Recurring Revenue — the annualized value of all recurring subscription contracts. Typically ARR = MRR × 12.", domain: "Finance", synonyms: ["annual revenue", "recurring revenue"], related_tables: ["subscriptions"], related_columns: ["amount_cents", "interval"] },
  { id: "g6", term: "DAU", definition: "Daily Active Users — the number of unique users who engage with the product on a given day.", domain: "Product", synonyms: ["daily users", "daily actives"], related_tables: ["events", "sessions"], related_columns: ["user_id", "event_date"] }
];

export default function BusinessGlossaryPage() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [selectedDomain, setSelectedDomain] = useState("All");
  const [expanded, setExpanded] = useState<string | null>(null);

  const filtered = mockGlossary.filter(g => {
    const matchesSearch = g.term.toLowerCase().includes(search.toLowerCase()) ||
      g.definition.toLowerCase().includes(search.toLowerCase()) ||
      g.synonyms.some(s => s.toLowerCase().includes(search.toLowerCase()));
    const matchesDomain = selectedDomain === "All" || g.domain === selectedDomain;
    return matchesSearch && matchesDomain;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Button onClick={() => router.push("/dashboard/copilot")} variant="ghost" className="p-2 h-auto text-slate-400 hover:text-white">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-xl font-bold text-slate-100 flex items-center">
              <BookOpen className="h-5 w-5 mr-2 text-emerald-400" />
              Business Glossary
            </h1>
            <p className="text-xs text-slate-500 font-mono">Enterprise semantic context used by the AI SQL Copilot</p>
          </div>
        </div>
        <Button variant="primary" className="text-xs flex items-center">
          <Plus className="h-4 w-4 mr-1.5" /> Add Term
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <Card className="py-3 px-4 space-y-1">
          <span className="text-[9px] text-slate-500 font-mono uppercase">Total Terms</span>
          <p className="text-2xl font-bold font-mono text-emerald-400">{mockGlossary.length}</p>
        </Card>
        {["Finance", "Product", "Marketing"].map(d => (
          <Card key={d} className="py-3 px-4 space-y-1">
            <span className="text-[9px] text-slate-500 font-mono uppercase">{d}</span>
            <p className="text-2xl font-bold font-mono text-indigo-400">{mockGlossary.filter(g => g.domain === d).length}</p>
          </Card>
        ))}
      </div>

      {/* Search + domains */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="h-3.5 w-3.5 absolute left-3 top-2.5 text-slate-500" />
          <input
            type="text"
            placeholder="Search terms, definitions, synonyms..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-900/40 border border-slate-800 rounded-lg pl-9 pr-4 py-2 text-xs font-mono text-slate-200 placeholder-slate-500 focus:outline-none focus:border-slate-700"
          />
        </div>
        <div className="flex space-x-2 overflow-x-auto pb-1">
          {DOMAINS.map(d => (
            <button
              key={d}
              onClick={() => setSelectedDomain(d)}
              className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-mono transition-colors ${selectedDomain === d ? "bg-emerald-600/20 border border-emerald-500/30 text-emerald-300" : "bg-slate-900/40 border border-slate-800 text-slate-400 hover:text-slate-200"}`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      {/* Terms */}
      <div className="space-y-3">
        {filtered.map(g => (
          <Card key={g.id} className="overflow-hidden">
            <div
              className="p-4 flex items-start justify-between cursor-pointer"
              onClick={() => setExpanded(expanded === g.id ? null : g.id)}
            >
              <div className="space-y-2 flex-1">
                <div className="flex items-center space-x-3">
                  <span className="font-bold text-base text-white font-mono">{g.term}</span>
                  <Badge variant="info" className="text-[9px]">{g.domain}</Badge>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed pr-8">{g.definition}</p>
                {g.synonyms.length > 0 && (
                  <div className="flex items-center space-x-2 text-[10px] font-mono text-slate-500">
                    <Tag className="h-2.5 w-2.5" />
                    <span>Also: {g.synonyms.join(", ")}</span>
                  </div>
                )}
              </div>
              {expanded === g.id
                ? <ChevronUp className="h-4 w-4 text-slate-500 shrink-0 mt-1" />
                : <ChevronDown className="h-4 w-4 text-slate-500 shrink-0 mt-1" />
              }
            </div>

            {expanded === g.id && (
              <div className="border-t border-slate-800/60 px-4 pb-4 pt-3 space-y-3">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-[9px] text-slate-500 font-mono uppercase mb-1.5">Related Tables</p>
                    <div className="flex flex-wrap gap-1.5">
                      {g.related_tables.map(t => (
                        <span key={t} className="text-[10px] font-mono bg-slate-800/60 border border-slate-700 px-2 py-1 rounded text-slate-300 flex items-center">
                          <Database className="h-2.5 w-2.5 mr-1 text-indigo-400" />{t}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-[9px] text-slate-500 font-mono uppercase mb-1.5">Related Columns</p>
                    <div className="flex flex-wrap gap-1.5">
                      {g.related_columns.map(c => (
                        <span key={c} className="text-[10px] font-mono bg-slate-800/60 border border-slate-700 px-2 py-1 rounded text-emerald-300/80">
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}
