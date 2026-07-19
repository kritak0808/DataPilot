"use client";

import React, { useState } from "react";
import { Card, Button, Badge } from "@datapilot/ui";
import { ShieldCheck, Eye, Edit, ShieldAlert, Key } from "lucide-react";

export default function RolesPage() {
  const defaultRoles = [
    { name: "Super Admin", desc: "Unrestricted global tenant actions and platform configurations.", perms: ["ALL"] },
    { name: "Organization Admin", desc: "Manage billing, branding, users, and core pipelines.", perms: ["manage_workspace", "manage_users", "manage_roles", "manage_ai"] },
    { name: "Data Engineer", desc: "Build, execute, modify, and delete schemas or pipelines.", perms: ["view_datasets", "edit_datasets", "manage_pipelines", "view_ai"] },
    { name: "Data Scientist", desc: "Run analytical notebooks and manage AI Copilot models.", perms: ["view_datasets", "view_ai", "manage_ai"] },
    { name: "Data Analyst", desc: "Query schemas, compile dashboards, and download datasets.", perms: ["view_datasets", "view_ai"] },
    { name: "Security Officer", desc: "Audit workspace log parameters and identity structures.", perms: ["manage_users", "manage_roles"] },
    { name: "Viewer", desc: "Read-only access to query panels, dashboards, and pipelines.", perms: ["view_datasets"] }
  ];

  const permissions = [
    { name: "view_datasets", desc: "Read access to datasets and database metadata schemas." },
    { name: "edit_datasets", desc: "Create, truncate, or rewrite dataset rows and tables." },
    { name: "delete_datasets", desc: "Drop or purge raw database entities and indexes." },
    { name: "manage_pipelines", desc: "Create, start, pause, or clean transformation workflows." },
    { name: "manage_workspace", desc: "Modify organization region, billing, and system limits." },
    { name: "manage_users", desc: "Invite members, suspend accounts, and manage memberships." },
    { name: "manage_roles", desc: "Define access matrices and customize custom client roles." },
    { name: "view_ai", desc: "Prompt the cognitive copilot and check recommendation feeds." },
    { name: "manage_ai", desc: "Tune LLM model prompts and set LangGraph node weights." }
  ];

  const [activeRoleName, setActiveRoleName] = useState("Data Engineer");
  const activeRole = defaultRoles.find((r) => r.name === activeRoleName) || defaultRoles[2];

  return (
    <div className="space-y-8">
      
      <div>
        <h1 className="text-2xl font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
          Role-Based Access Policies (RBAC)
        </h1>
        <p className="text-xs text-slate-500 font-mono mt-1">Review active system roles, inspect scope configurations, and define permissions matrices</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Side: List of Default Roles */}
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-slate-400 uppercase font-mono flex items-center">
            <ShieldCheck className="h-4.5 w-4.5 text-indigo-400 mr-2" />
            <span>Workspace System Roles</span>
          </h3>

          <div className="space-y-2">
            {defaultRoles.map((r) => (
              <button
                key={r.name}
                onClick={() => setActiveRoleName(r.name)}
                className={`w-full text-left p-4 rounded-xl border text-xs font-mono transition-all duration-200 ${
                  activeRoleName === r.name
                    ? "bg-indigo-600/10 border-indigo-500/80 text-indigo-300 shadow-md shadow-indigo-600/5"
                    : "bg-slate-950/40 border-slate-800/80 text-slate-400 hover:text-slate-200 hover:bg-slate-900/50"
                }`}
              >
                <div className="flex justify-between items-center mb-1">
                  <span className="font-bold text-slate-200">{r.name}</span>
                  <Badge variant={r.name.includes("Admin") ? "info" : "neutral"}>
                    {r.perms.length === 1 ? "Full Scope" : `${r.perms.length} Permissions`}
                  </Badge>
                </div>
                <p className="text-[10px] text-slate-500 leading-normal line-clamp-2 mt-1.5">{r.desc}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Right Side: Matrix View & Permission Checklist */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="space-y-6">
            <div className="flex items-start justify-between border-b border-slate-800/60 pb-4">
              <div>
                <h3 className="text-sm font-semibold flex items-center">
                  <ShieldAlert className="h-4.5 w-4.5 text-indigo-400 mr-2" />
                  <span>Access Privileges Matrix</span>
                </h3>
                <p className="text-[10px] text-slate-500 font-mono mt-1">Inspecting active permissions for role: <strong className="text-indigo-400">{activeRole.name}</strong></p>
              </div>
              <Button variant="secondary" className="text-[10px] py-1.5 h-auto">
                Create Custom Role
              </Button>
            </div>

            {/* Checklist items */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {permissions.map((p) => {
                const hasPermission = activeRole.perms.includes("ALL") || activeRole.perms.includes(p.name);
                return (
                  <div key={p.name} className="flex items-start space-x-3 p-3 rounded-lg border border-slate-800/60 bg-slate-950/20 font-mono text-xs">
                    <input
                      type="checkbox"
                      checked={hasPermission}
                      readOnly
                      className="rounded bg-slate-950 border-slate-800 text-indigo-600 focus:ring-0 cursor-not-allowed mt-0.5"
                    />
                    <div className="space-y-1">
                      <span className="font-semibold text-slate-200 block">{p.name}</span>
                      <span className="text-[10px] text-slate-500 leading-normal block">{p.desc}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
