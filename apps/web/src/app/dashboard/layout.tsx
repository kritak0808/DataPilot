"use client";

import React from "react";
import { useRouter, usePathname } from "next/navigation";
import { Badge, Button } from "@datapilot/ui";
import { 
  Activity, LayoutDashboard, UserCircle, Settings, Users, 
  ShieldAlert, LogOut, Bell, Search, Terminal, HelpCircle, Database, Server, GitBranch, GitMerge, Cpu, Radio, Sparkles, ShieldCheck, Globe
} from "lucide-react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();

  const navItems = [
    { name: "Overview", path: "/dashboard", icon: LayoutDashboard },
    { name: "Executive Analytics", path: "/dashboard/analytics", icon: LayoutDashboard, highlight: true },
    { name: "AI SQL Copilot", path: "/dashboard/copilot", icon: Sparkles, highlight: true },
    { name: "AI Decisions", path: "/dashboard/decisions", icon: Cpu, highlight: true },
    { name: "SaaS Console", path: "/dashboard/saas", icon: Globe, highlight: true },
    { name: "Operations Center", path: "/dashboard/ops", icon: Activity, highlight: true },
    { name: "Data Catalog", path: "/dashboard/catalog", icon: Database },
    { name: "Data Quality", path: "/dashboard/quality", icon: ShieldCheck },
    { name: "Data Governance", path: "/dashboard/governance", icon: ShieldAlert, highlight: true },
    { name: "Ingestion Connectors", path: "/dashboard/connectors", icon: Server },
    { name: "Visual ETL Studio", path: "/dashboard/pipelines", icon: GitBranch },
    { name: "Workflow Orchestrator", path: "/dashboard/workflows", icon: GitMerge },
    { name: "Compute Clusters", path: "/dashboard/compute", icon: Cpu },
    { name: "Streaming Platform", path: "/dashboard/streaming", icon: Radio },
    { name: "User Profile & API", path: "/dashboard/profile", icon: UserCircle },
    { name: "Organization Settings", path: "/dashboard/organization", icon: Settings },
    { name: "Team Management", path: "/dashboard/team", icon: Users },
    { name: "Role Policies", path: "/dashboard/roles", icon: ShieldAlert },
  ];

  const handleLogout = async () => {
    // In production: POST to /api/v1/auth/logout
    router.push("/auth/login");
  };

  return (
    <div className="min-h-screen text-slate-100 flex bg-[#030409]">
      
      {/* Side Navigation Bar */}
      <aside className="w-64 border-r border-slate-800/80 bg-slate-950/40 backdrop-blur-xl flex flex-col justify-between p-6">
        <div className="space-y-8">
          
          {/* Logo Brand */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => router.push("/dashboard")}>
            <div className="bg-indigo-600 p-2 rounded-xl text-white shadow-md shadow-indigo-600/30">
              <Activity className="h-5 w-5 animate-pulse" />
            </div>
            <div>
              <h2 className="font-bold text-sm bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
                DataPilot AI
              </h2>
              <span className="text-[10px] text-slate-500 font-mono">Platform Admin</span>
            </div>
          </div>

          {/* Nav List */}
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.path || (item.path !== "/dashboard" && pathname.startsWith(item.path));
              const isHighlight = (item as { highlight?: boolean }).highlight;
              return (
                <button
                  key={item.name}
                  onClick={() => router.push(item.path)}
                  className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-xs font-mono transition-colors text-left ${
                    isActive 
                      ? "bg-indigo-600/10 border-l-2 border-indigo-500 text-indigo-300 font-bold" 
                      : isHighlight
                      ? "text-indigo-300 hover:text-white bg-indigo-600/5 border border-indigo-500/20 hover:bg-indigo-600/10"
                      : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
                  }`}
                >
                  <Icon className={`h-4 w-4 ${isHighlight && !isActive ? "text-indigo-400" : ""}`} />
                  <span>{item.name}</span>
                  {isHighlight && !isActive && (
                    <span className="ml-auto text-[8px] font-mono bg-indigo-600/20 text-indigo-300 px-1.5 py-0.5 rounded border border-indigo-500/20">NEW</span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer Area */}
        <div className="space-y-4 pt-6 border-t border-slate-800/50">
          <div className="flex items-center justify-between text-[10px] font-mono text-slate-500">
            <span>Server status:</span>
            <span className="text-emerald-400 flex items-center">
              <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full mr-1.5 animate-ping"></span>
              99.9%
            </span>
          </div>
          
          <Button 
            onClick={handleLogout} 
            variant="ghost" 
            className="w-full justify-start text-xs font-mono text-slate-400 hover:text-red-400 py-2"
          >
            <LogOut className="h-4 w-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </aside>

      {/* Main Panel Content Area */}
      <div className="flex-1 flex flex-col min-h-screen overflow-y-auto">
        
        {/* Top bar header */}
        <header className="h-16 border-b border-slate-800/60 bg-slate-950/20 backdrop-blur-md px-8 flex items-center justify-between z-10">
          <div className="w-96 relative">
            <span className="absolute left-3 top-2.5 text-slate-500">
              <Search className="h-4 w-4" />
            </span>
            <input
              type="text"
              placeholder="Search datasets, pipelines, query history (Ctrl + K)..."
              className="w-full bg-slate-900/40 border border-slate-800 rounded-lg pl-10 pr-4 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-slate-700"
            />
          </div>

          <div className="flex items-center space-x-4">
            <Button variant="ghost" className="relative p-2 h-auto text-slate-400 hover:text-white">
              <Bell className="h-4 w-4" />
              <span className="absolute top-1 right-1 h-1.5 w-1.5 bg-indigo-500 rounded-full"></span>
            </Button>
            
            <div className="h-4 w-[1px] bg-slate-800"></div>

            <div className="flex items-center space-x-2">
              <div className="h-8 w-8 rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 flex items-center justify-center font-bold text-xs">
                JD
              </div>
              <div className="text-left hidden md:block">
                <p className="text-xs font-bold">John Doe</p>
                <p className="text-[9px] text-slate-500 font-mono">Developer Tenant</p>
              </div>
            </div>
          </div>
        </header>

        {/* Dynamic Nested Content */}
        <div className="flex-1 p-8">
          {children}
        </div>
      </div>
    </div>
  );
}
