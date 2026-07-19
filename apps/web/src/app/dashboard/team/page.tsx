"use client";

import React, { useState } from "react";
import { Card, Button, Badge } from "@datapilot/ui";
import { Users, UserPlus, Trash2, Mail, ShieldAlert, BadgeCheck } from "lucide-react";

export default function TeamPage() {
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("Data Engineer");
  const [inviteSuccess, setInviteSuccess] = useState(false);

  const [members, setMembers] = useState([
    { id: "mem-1", name: "John Doe", email: "john@datapilot.ai", role: "Super Admin", department: "Data Platform Group", status: "active" },
    { id: "mem-2", name: "Alice Smith", email: "alice@datapilot.ai", role: "Data Engineer", department: "Pipelines & Core", status: "active" },
    { id: "mem-3", name: "Bob Johnson", email: "bob@datapilot.ai", role: "Data Analyst", department: "Business Insights", status: "active" },
    { id: "mem-4", name: "Charlie Lee", email: "charlie@datapilot.ai", role: "Viewer", department: "Compliance", status: "invited" }
  ]);

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;

    setMembers((prev) => [
      ...prev,
      {
        id: `mem-${Date.now()}`,
        name: inviteEmail.split("@")[0].toUpperCase(),
        email: inviteEmail,
        role: inviteRole,
        department: "General Ingress",
        status: "invited"
      }
    ]);
    setInviteEmail("");
    setInviteSuccess(true);
    setTimeout(() => setInviteSuccess(false), 3000);
  };

  const handleRemoveMember = (id: string) => {
    setMembers((prev) => prev.filter((m) => m.id !== id));
  };

  return (
    <div className="space-y-8">
      
      <div>
        <h1 className="text-2xl font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
          Team Management
        </h1>
        <p className="text-xs text-slate-500 font-mono mt-1">Invite collaborative users and control active tenant membership roles</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Side: Directory of Members */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-0 overflow-hidden divide-y divide-slate-800/60">
            <div className="p-4 bg-slate-950/40 flex items-center justify-between border-b border-slate-800/80">
              <span className="text-xs font-mono font-semibold text-slate-400 flex items-center">
                <Users className="h-4 w-4 mr-2 text-indigo-400" />
                Active Directory Listings ({members.length})
              </span>
            </div>

            {members.map((m) => (
              <div key={m.id} className="p-4 flex items-center justify-between text-xs hover:bg-white/[0.01] transition-colors">
                <div className="flex items-center space-x-3">
                  <div className="h-8 w-8 rounded-full bg-slate-800 flex items-center justify-center font-bold text-slate-400">
                    {m.name.charAt(0)}
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <p className="font-semibold text-slate-200">{m.name}</p>
                      {m.status === "active" ? (
                        <BadgeCheck className="h-4 w-4 text-emerald-500" />
                      ) : (
                        <Badge variant="warning" className="text-[9px] px-1 py-0 rounded">Invited</Badge>
                      )}
                    </div>
                    <p className="text-[10px] text-slate-500 font-mono mt-0.5">{m.email} • {m.department}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-4">
                  <Badge variant={m.role === "Super Admin" || m.role === "Organization Admin" ? "info" : "neutral"}>
                    {m.role}
                  </Badge>
                  <Button onClick={() => handleRemoveMember(m.id)} variant="ghost" className="p-1.5 h-auto text-slate-400 hover:text-red-400">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </Card>
        </div>

        {/* Right Side: Invite Panel */}
        <div className="space-y-6">
          <Card className="space-y-4">
            <h3 className="text-sm font-semibold flex items-center space-x-2">
              <UserPlus className="h-4.5 w-4.5 text-indigo-400" />
              <span>Invite New Member</span>
            </h3>

            {inviteSuccess && (
              <Badge variant="success" className="w-full text-center py-2 rounded-lg text-xs font-mono">
                Invitation Dispatched Successfully!
              </Badge>
            )}

            <form onSubmit={handleInvite} className="space-y-4 font-mono text-xs">
              <div className="space-y-1.5">
                <label className="text-slate-400">Collaborator Email</label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-slate-500">
                    <Mail className="h-4 w-4" />
                  </span>
                  <input
                    type="email"
                    required
                    placeholder="user@company.com"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-10 pr-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500/80"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-400">Workspace RBAC Role</label>
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500/80"
                >
                  <option value="Data Engineer">Data Engineer</option>
                  <option value="Data Analyst">Data Analyst</option>
                  <option value="Data Scientist">Data Scientist</option>
                  <option value="Security Officer">Security Officer</option>
                  <option value="Viewer">Viewer</option>
                </select>
              </div>

              <Button type="submit" variant="primary" className="w-full py-2 flex items-center justify-center">
                <UserPlus className="h-4 w-4 mr-1.5" /> Send Workspace Invite
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}
