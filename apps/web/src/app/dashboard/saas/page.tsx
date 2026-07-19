"use client";

import React, { useState, useEffect } from "react";
import { Card, Button, Badge } from "@datapilot/ui";
import {
  Globe, Plus, Play, Sparkles, Filter, Download, ArrowUpRight, TrendingUp,
  CheckCircle, AlertTriangle, Eye, ShieldAlert, BarChart3, Clock,
  Send, RefreshCw, Layers, Check, X, Info, Gauge, Zap, Key, Link, Settings,
  MessageSquare, UserCircle, Database, Server, CreditCard, DollarSign
} from "lucide-react";

// Types matching database schemas
interface BillingAlert {
  id: string;
  budget_limit: number;
  threshold_percentage: number;
}

interface Invoice {
  id: string;
  amount: number;
  status: string;
  issued_at: string;
}

interface APIKey {
  id: string;
  name: string;
  is_active: boolean;
  created_at: string;
}

interface Webhook {
  id: string;
  url: string;
  is_active: boolean;
}

interface WebhookDelivery {
  id: string;
  event_type: string;
  response_status: number;
  delivered_at: string;
}

interface MarketplaceItem {
  id: string;
  name: string;
  category: string;
  publisher: string;
  rating: number;
}

interface SupportTicket {
  id: string;
  subject: string;
  status: string;
}

export default function SaaSConsole() {
  const [activeTab, setActiveTab] = useState<
    "overview" | "billing" | "developer" | "marketplace" | "plugins" | "keys" | "webhooks" | "support" | "admin"
  >("overview");

  // Database states
  const [alerts, setAlerts] = useState<BillingAlert[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [apiKeys, setApiKeys] = useState<APIKey[]>([]);
  const [webhooks, setWebhooks] = useState<Webhook[]>([]);
  const [deliveries, setDeliveries] = useState<WebhookDelivery[]>([]);
  const [marketplaceItems, setMarketplaceItems] = useState<MarketplaceItem[]>([]);
  const [installedItems, setInstalledItems] = useState<string[]>([]);
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>([]);

  // Subscriptions details
  const [activePlan, setActivePlan] = useState("Professional Plan");
  const [billingCycle, setBillingCycle] = useState("monthly");

  // Inputs creator states
  const [newAlertLimit, setNewAlertLimit] = useState("");
  const [newAlertPercent, setNewAlertPercent] = useState("80");
  const [newKeyName, setNewKeyName] = useState("");
  const [revealedKey, setRevealedKey] = useState<string | null>(null);

  const [newWebhookUrl, setNewWebhookUrl] = useState("");
  const [newWebhookEvents, setNewWebhookEvents] = useState<string[]>(["pipeline.failed"]);

  const [newTicketSubject, setNewTicketSubject] = useState("");
  const [newTicketDesc, setNewTicketDesc] = useState("");

  useEffect(() => {
    // Initial fetch mock
    setAlerts([
      { id: "alt-1", budget_limit: 500.0, threshold_percentage: 80.0 }
    ]);

    setInvoices([
      { id: "inv-2026-07", amount: 154.20, status: "paid", issued_at: "2026-07-01" },
      { id: "inv-2026-06", amount: 142.10, status: "paid", issued_at: "2026-06-01" }
    ]);

    setApiKeys([
      { id: "key-1", name: "Staging Pipeline Daemon", is_active: true, created_at: "2026-07-10T14:00:00Z" }
    ]);

    setWebhooks([
      { id: "wh-1", url: "https://api.acmecorp.com/webhooks/datapilot", is_active: true }
    ]);

    setDeliveries([
      { id: "del-1", event_type: "pipeline.failed", response_status: 200, delivered_at: "2026-07-18T16:42:00Z" }
    ]);

    setMarketplaceItems([
      { id: "item-1", name: "AWS CloudWatch Ingestion Plugin", category: "connector", publisher: "DataPilot Core", rating: 4.8 },
      { id: "item-2", name: "PostgreSQL Data Contract Template", category: "dashboard_template", publisher: "SaaS Community Partner", rating: 4.5 }
    ]);

    setSupportTickets([
      { id: "tick-1", subject: "Sankey Widget limits request", status: "open" }
    ]);
  }, []);

  const handleCreateAlert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAlertLimit) return;
    const newAlt: BillingAlert = {
      id: `alt-${Date.now()}`,
      budget_limit: parseFloat(newAlertLimit),
      threshold_percentage: parseFloat(newAlertPercent)
    };
    setAlerts([newAlt, ...alerts]);
    setNewAlertLimit("");
    alert("Billing budget alert created successfully.");
  };

  const handleGenerateKey = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKeyName) return;
    const mockRawKey = `dp_live_${Math.random().toString(36).substring(2)}${Math.random().toString(36).substring(2)}`;
    const newK: APIKey = {
      id: `key-${Date.now()}`,
      name: newKeyName,
      is_active: true,
      created_at: new Date().toISOString()
    };
    setApiKeys([newK, ...apiKeys]);
    setRevealedKey(mockRawKey);
    setNewKeyName("");
  };

  const handleCreateWebhook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWebhookUrl) return;
    const newWh: Webhook = {
      id: `wh-${Date.now()}`,
      url: newWebhookUrl,
      is_active: true
    };
    setWebhooks([newWh, ...webhooks]);
    setNewWebhookUrl("");
    alert("Webhook registration successful. Outgoing triggers enabled.");
  };

  const handleInstallMarketplace = (id: string) => {
    setInstalledItems([...installedItems, id]);
    alert("Marketplace pack installed to workspace successfully.");
  };

  const handleOpenTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTicketSubject) return;
    const newTick: SupportTicket = {
      id: `tick-${Date.now()}`,
      subject: newTicketSubject,
      status: "open"
    };
    setSupportTickets([newTick, ...supportTickets]);
    setNewTicketSubject("");
    setNewTicketDesc("");
    alert("Support ticket logged successfully. Support team will respond within 4 hours.");
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      
      {/* Page Title Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
        <div>
          <h1 className="text-3xl font-extrabold bg-gradient-to-r from-emerald-400 via-teal-400 to-indigo-400 bg-clip-text text-transparent tracking-tight">
            SaaS Administration Console
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Manage your organization billing subscriptions, developer portal tokens, webhooks, support tickets, and marketplace addons.
          </p>
        </div>
        <div className="flex space-x-3">
          <Badge className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-mono px-3 py-1 flex items-center space-x-1.5">
            <Globe className="h-3.5 w-3.5" />
            <span>Active: Pro tenant</span>
          </Badge>
        </div>
      </div>

      {/* Tabs navigation list */}
      <div className="flex flex-wrap border-b border-slate-800 bg-slate-950/20 backdrop-blur-md p-1.5 rounded-xl space-x-2">
        {[
          { key: "overview", label: "SaaS Overview", icon: Globe },
          { key: "billing", label: "Billing Center", icon: CreditCard },
          { key: "developer", label: "Developer Portal", icon: Link },
          { key: "keys", label: "API Credentials", icon: Key },
          { key: "webhooks", label: "Webhook Integrations", icon: Play },
          { key: "marketplace", label: "Addon Marketplace", icon: Sparkles },
          { key: "support", label: "Support Desk", icon: MessageSquare },
          { key: "admin", label: "System settings", icon: Settings }
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-xs font-mono transition-all ${
                isActive
                  ? "bg-emerald-600/20 text-emerald-300 border border-emerald-500/30 font-bold"
                  : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Panels content */}
      <div className="space-y-6">

        {/* 1. SAAS OVERVIEW */}
        {activeTab === "overview" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Active Subscription summary */}
            <Card className="bg-slate-950/40 border-slate-800 p-6 space-y-6">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="text-sm font-mono text-slate-200">Active Subscription</h3>
                <Badge className="bg-emerald-500/10 text-emerald-400 font-mono">PRO PLAN</Badge>
              </div>

              <div className="space-y-4 font-mono text-xs text-slate-300">
                <div className="flex justify-between">
                  <span>Plan cost:</span>
                  <span className="text-slate-200 font-bold">$150.00 / mo</span>
                </div>
                <div className="flex justify-between">
                  <span>Billing Cycle:</span>
                  <span className="text-slate-200 uppercase">{billingCycle}</span>
                </div>
                <div className="flex justify-between">
                  <span>Next Renewal:</span>
                  <span className="text-indigo-400">2026-08-01</span>
                </div>

                <div className="flex space-x-2 pt-4">
                  <Button className="grow bg-slate-900 border-slate-800 text-slate-300 py-1.5" onClick={() => setActiveTab("billing")}>
                    Manage Plan
                  </Button>
                </div>
              </div>
            </Card>

            {/* Allocation limits cards */}
            <Card className="bg-slate-950/40 border-slate-800 p-6 space-y-6">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="text-sm font-mono text-slate-200">Resource Allocations</h3>
                <Badge className="bg-indigo-500/10 text-indigo-400 font-mono">Quota Limits</Badge>
              </div>

              <div className="space-y-4 font-mono text-xs text-slate-400">
                <div className="space-y-1">
                  <div className="flex justify-between text-slate-200">
                    <span>Compute usage (hours)</span>
                    <span>14.5 / 100 hrs</span>
                  </div>
                  <div className="h-2 bg-slate-900 rounded overflow-hidden">
                    <div className="h-full bg-emerald-500" style={{ width: '14.5%' }} />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-slate-200">
                    <span>API calls</span>
                    <span>4.2k / 100k limits</span>
                  </div>
                  <div className="h-2 bg-slate-900 rounded overflow-hidden">
                    <div className="h-full bg-indigo-500" style={{ width: '4.2%' }} />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-slate-200">
                    <span>Storage (GB)</span>
                    <span>8.5 / 50 GB</span>
                  </div>
                  <div className="h-2 bg-slate-900 rounded overflow-hidden">
                    <div className="h-full bg-purple-500" style={{ width: '17%' }} />
                  </div>
                </div>
              </div>
            </Card>

            {/* Quick Actions Support */}
            <Card className="bg-slate-950/40 border-slate-800 p-6 flex flex-col justify-between font-mono text-xs">
              <div>
                <h3 className="text-sm text-slate-200">Tenant Custom Settings</h3>
                <p className="text-slate-400 mt-2 leading-relaxed">
                  Setup corporate custom domains and custom organization styling metrics dynamically. Configure API delivery targets.
                </p>
              </div>
              <Button className="w-full bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-300 py-2 mt-4" onClick={() => setActiveTab("admin")}>
                Workspace settings
              </Button>
            </Card>

          </div>
        )}

        {/* 2. BILLING CENTER */}
        {activeTab === "billing" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Create Budget alert form */}
            <Card className="col-span-1 bg-slate-950/40 border-slate-800 p-6 space-y-6">
              <h3 className="text-sm font-mono text-slate-200">Create Budget Alert</h3>
              
              <form onSubmit={handleCreateAlert} className="space-y-4 font-mono text-xs">
                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-500">BUDGET LIMIT ($)</label>
                  <input
                    type="number"
                    value={newAlertLimit}
                    onChange={e => setNewAlertLimit(e.target.value)}
                    placeholder="e.g. 500"
                    className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-slate-200 focus:outline-none focus:border-slate-700"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-500">NOTIFY AT THRESHOLD (%)</label>
                  <select
                    value={newAlertPercent}
                    onChange={e => setNewAlertPercent(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-slate-200 focus:outline-none"
                  >
                    <option value="50">50%</option>
                    <option value="80">80%</option>
                    <option value="90">90%</option>
                    <option value="100">100%</option>
                  </select>
                </div>

                <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-2">
                  Add Budget Alert Rule
                </Button>
              </form>
            </Card>

            {/* List budget alerts & invoices */}
            <Card className="col-span-1 md:col-span-2 bg-slate-950/40 border-slate-800 p-6 space-y-6">
              <h3 className="text-sm font-mono text-slate-200">Active Budget Alert Rules</h3>
              
              <div className="space-y-4 font-mono text-xs">
                {alerts.map(a => (
                  <div key={a.id} className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/80 flex items-center justify-between">
                    <div>
                      <span className="font-bold text-slate-200">Threshold: {a.threshold_percentage}%</span>
                      <p className="text-[10px] text-slate-400 mt-2">Trigger at budget allocation: ${a.budget_limit}</p>
                    </div>
                    <Badge className="bg-emerald-500/10 text-emerald-400">ACTIVE RULE</Badge>
                  </div>
                ))}
              </div>

              <div className="border-t border-slate-800/80 pt-6">
                <h3 className="text-sm font-mono text-slate-200 pb-3">Invoice history log</h3>
                <div className="overflow-x-auto text-xs font-mono">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="text-slate-500 border-b border-slate-800 pb-2">
                        <th>Invoice ID</th>
                        <th>Issued At</th>
                        <th>Amount</th>
                        <th className="text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="text-slate-300 divide-y divide-slate-800/40">
                      {invoices.map(i => (
                        <tr key={i.id}>
                          <td className="py-2.5 font-bold">{i.id}</td>
                          <td className="py-2.5">{i.issued_at}</td>
                          <td className="py-2.5">${i.amount.toFixed(2)}</td>
                          <td className="py-2.5 text-right">
                            <Badge className="bg-emerald-500/10 text-emerald-400">{i.status.toUpperCase()}</Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </Card>

          </div>
        )}

        {/* 3. DEVELOPER PORTAL */}
        {activeTab === "developer" && (
          <div className="space-y-6">
            <Card className="bg-slate-950/40 border-slate-800 p-6 space-y-6 font-mono text-xs">
              <div>
                <h3 className="text-sm text-slate-200 font-bold">DataPilot OpenAPI Explorer</h3>
                <p className="text-slate-500 mt-1">Configure your systems to sync datasets pipelines metadata directly.</p>
              </div>

              <div className="p-4 rounded-xl bg-slate-900/50 border border-slate-800/80 space-y-4">
                <span className="font-bold text-slate-200 block">HTTP REST Endpoints endpoints docs</span>
                <p className="text-slate-400">
                  Authentication is handled via Bearer API keys. Outgoing event payload triggers verify signed SHA256-HMAC headers signatures.
                </p>
                <div className="bg-black/40 p-3 rounded font-mono text-[10px] text-emerald-400 border border-slate-900">
                  curl -X GET "https://api.datapilot.ai/api/v1/pipelines" \<br />
                  &nbsp;&nbsp;-H "Authorization: Bearer dp_live_..."
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* 4. API KEYS MANAGER */}
        {activeTab === "keys" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Generate Key trigger */}
            <Card className="col-span-1 bg-slate-950/40 border-slate-800 p-6 space-y-6">
              <h3 className="text-sm font-mono text-slate-200">Create Access Token</h3>
              
              <form onSubmit={handleGenerateKey} className="space-y-4 font-mono text-xs">
                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-500">TOKEN NAME</label>
                  <input
                    type="text"
                    value={newKeyName}
                    onChange={e => setNewKeyName(e.target.value)}
                    placeholder="e.g. CI/CD deploy daemon"
                    className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-slate-200 focus:outline-none focus:border-slate-700"
                  />
                </div>

                <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-2">
                  Generate Secure Token
                </Button>
              </form>

              {revealedKey && (
                <div className="p-4 rounded-xl bg-purple-500/10 border border-purple-500/20 font-mono text-[10px] space-y-2">
                  <span className="text-purple-400 font-bold block">COPY PLAIN KEY NOW (WONT SHOW AGAIN)</span>
                  <div className="bg-black/60 p-2 rounded text-slate-200 select-all border border-slate-900">
                    {revealedKey}
                  </div>
                </div>
              )}
            </Card>

            {/* List active API Keys */}
            <Card className="col-span-1 md:col-span-2 bg-slate-950/40 border-slate-800 p-6 space-y-6">
              <h3 className="text-sm font-mono text-slate-200">Active API Keys</h3>
              
              <div className="space-y-4 font-mono text-xs">
                {apiKeys.map(k => (
                  <div key={k.id} className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/80 flex items-center justify-between">
                    <div>
                      <span className="font-bold text-slate-200 block">{k.name}</span>
                      <span className="text-[9px] text-slate-500">Created: {new Date(k.created_at).toLocaleDateString()}</span>
                    </div>
                    <Badge className={k.is_active ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-800 text-slate-500'}>
                      {k.is_active ? 'ACTIVE' : 'REVOKED'}
                    </Badge>
                  </div>
                ))}
              </div>
            </Card>

          </div>
        )}

        {/* 5. WEBHOOK MANAGER */}
        {activeTab === "webhooks" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Create Webhook target URL */}
            <Card className="col-span-1 bg-slate-950/40 border-slate-800 p-6 space-y-6">
              <h3 className="text-sm font-mono text-slate-200">Register Webhook Endpoint</h3>
              
              <form onSubmit={handleCreateWebhook} className="space-y-4 font-mono text-xs">
                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-500">ENDPOINT TARGET URL</label>
                  <input
                    type="url"
                    value={newWebhookUrl}
                    onChange={e => setNewWebhookUrl(e.target.value)}
                    placeholder="https://api.domain.com/callbacks"
                    className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-slate-200 focus:outline-none focus:border-slate-700"
                  />
                </div>

                <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-2">
                  Register Webhook URL
                </Button>
              </form>
            </Card>

            {/* List webhooks and webhook delivery logs */}
            <Card className="col-span-1 md:col-span-2 bg-slate-950/40 border-slate-800 p-6 space-y-6">
              <h3 className="text-sm font-mono text-slate-200">Active Webhooks</h3>
              
              <div className="space-y-4 font-mono text-xs">
                {webhooks.map(w => (
                  <div key={w.id} className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/80 flex items-center justify-between">
                    <div>
                      <span className="font-bold text-slate-200 block">{w.url}</span>
                    </div>
                    <Badge className="bg-emerald-500/10 text-emerald-400">ACTIVE WEBHOOK</Badge>
                  </div>
                ))}
              </div>

              <div className="border-t border-slate-800/80 pt-6">
                <h3 className="text-sm font-mono text-slate-200 pb-3">Delivery logs</h3>
                <div className="space-y-2 font-mono text-[10px]">
                  {deliveries.map(d => (
                    <div key={d.id} className="p-3 bg-slate-900/30 rounded border border-slate-800 flex justify-between items-center">
                      <span>Event: {d.event_type}</span>
                      <div className="flex space-x-2">
                        <Badge className="bg-emerald-500/10 text-emerald-400">HTTP {d.response_status}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Card>

          </div>
        )}

        {/* 6. MARKETPLACE */}
        {activeTab === "marketplace" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-mono text-xs">
            {marketplaceItems.map(item => (
              <Card key={item.id} className="bg-slate-950/40 border-slate-800 p-6 flex flex-col justify-between space-y-4">
                <div>
                  <Badge className="bg-indigo-500/10 text-indigo-400 mb-2 uppercase">{item.category}</Badge>
                  <h4 className="font-bold text-slate-200">{item.name}</h4>
                  <span className="text-[10px] text-slate-500 block mt-1">Publisher: {item.publisher}</span>
                </div>
                <div className="flex justify-between items-center pt-2">
                  <span className="text-[10px] text-slate-400">Rating: ⭐ {item.rating}</span>
                  {installedItems.includes(item.id) ? (
                    <Badge className="bg-emerald-500/10 text-emerald-400">INSTALLED</Badge>
                  ) : (
                    <Button className="bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-300 py-1 text-[10px]" onClick={() => handleInstallMarketplace(item.id)}>
                      Install Pack
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* 7. SUPPORT DESK */}
        {activeTab === "support" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Create Support ticket */}
            <Card className="col-span-1 bg-slate-950/40 border-slate-800 p-6 space-y-6">
              <h3 className="text-sm font-mono text-slate-200">Submit Support Ticket</h3>
              
              <form onSubmit={handleOpenTicket} className="space-y-4 font-mono text-xs">
                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-500">SUBJECT</label>
                  <input
                    type="text"
                    value={newTicketSubject}
                    onChange={e => setNewTicketSubject(e.target.value)}
                    placeholder="e.g. Pipeline latency warnings"
                    className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-slate-200 focus:outline-none focus:border-slate-700"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-500">DESCRIPTION</label>
                  <textarea
                    value={newTicketDesc}
                    onChange={e => setNewTicketDesc(e.target.value)}
                    placeholder="Please details issue context limits..."
                    className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-slate-200 focus:outline-none focus:border-slate-700 h-24"
                  />
                </div>

                <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-2">
                  Submit Support Ticket
                </Button>
              </form>
            </Card>

            {/* Ticket history logs */}
            <Card className="col-span-1 md:col-span-2 bg-slate-950/40 border-slate-800 p-6 space-y-6">
              <h3 className="text-sm font-mono text-slate-200">Support Desk Logs</h3>
              
              <div className="space-y-4 font-mono text-xs">
                {supportTickets.map(t => (
                  <div key={t.id} className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/80 flex items-center justify-between">
                    <div>
                      <span className="font-bold text-slate-200 block">{t.subject}</span>
                    </div>
                    <Badge className="bg-emerald-500/10 text-emerald-400">OPEN TICKET</Badge>
                  </div>
                ))}
              </div>
            </Card>

          </div>
        )}

        {/* 8. SYSTEM SETTINGS */}
        {activeTab === "admin" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="col-span-1 bg-slate-950/40 border-slate-800 p-6 space-y-6">
              <h3 className="text-sm font-mono text-slate-200">Corporate Branding settings</h3>
              
              <div className="space-y-4 font-mono text-xs">
                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-500">CUSTOM DOMAIN</label>
                  <input
                    type="text"
                    placeholder="e.g. datapilot.acmecorp.com"
                    className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-slate-200 focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-500">BRANDING COLOR HEX</label>
                  <input
                    type="text"
                    placeholder="e.g. #10B981"
                    className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-slate-200 focus:outline-none"
                  />
                </div>

                <Button className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-2">
                  Apply Custom Domain Branding
                </Button>
              </div>
            </Card>

            <Card className="col-span-1 md:col-span-2 bg-slate-950/40 border-slate-800 p-6 space-y-6">
              <h3 className="text-sm font-mono text-slate-200">Global Feature Flags</h3>
              
              <div className="space-y-4 font-mono text-xs">
                <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/80 flex items-center justify-between">
                  <div>
                    <span className="font-bold text-slate-200 block">Sankey Custom Visualizers</span>
                  </div>
                  <Badge className="bg-emerald-500/10 text-emerald-400">ENABLED</Badge>
                </div>

                <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/80 flex items-center justify-between">
                  <div>
                    <span className="font-bold text-slate-200 block">Realtime Spark Clustering pipelines</span>
                  </div>
                  <Badge className="bg-slate-800 text-slate-500">DISABLED</Badge>
                </div>
              </div>
            </Card>
          </div>
        )}

      </div>

    </div>
  );
}
