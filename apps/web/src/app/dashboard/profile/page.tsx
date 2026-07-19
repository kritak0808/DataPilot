"use client";

import React, { useState } from "react";
import { Card, Button, Badge } from "@datapilot/ui";
import { Key, Shield, User, Globe, Copy, Check, Trash2, Plus } from "lucide-react";

export default function ProfilePage() {
  const [firstName, setFirstName] = useState("John");
  const [lastName, setLastName] = useState("Doe");
  const [bio, setBio] = useState("Senior Staff Data Architect working on the core platform ingestion pipelines.");
  const [timezone, setTimezone] = useState("UTC");
  
  const [keys, setKeys] = useState([
    { id: "key-1", name: "dp_live_default_key", scopes: ["view_datasets"], created: "2026-07-15" },
    { id: "key-2", name: "dp_live_ingest_key", scopes: ["view_datasets", "manage_pipelines"], created: "2026-07-16" }
  ]);
  const [newKeyName, setNewKeyName] = useState("");
  const [generatedKey, setGeneratedKey] = useState("");
  const [copied, setCopied] = useState(false);

  const handleCreateKey = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKeyName.trim()) return;

    const mockKeyString = `dp_live_${Math.random().toString(36).substring(2)}${Math.random().toString(36).substring(2)}`;
    setGeneratedKey(mockKeyString);
    
    setKeys((prev) => [
      ...prev,
      {
        id: `key-${Date.now()}`,
        name: newKeyName,
        scopes: ["view_datasets"],
        created: new Date().toISOString().split("T")[0]
      }
    ]);
    setNewKeyName("");
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDeleteKey = (id: string) => {
    setKeys((prev) => prev.filter((k) => k.id !== id));
  };

  return (
    <div className="space-y-8">
      
      <div>
        <h1 className="text-2xl font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
          User Settings & Security
        </h1>
        <p className="text-xs text-slate-500 font-mono mt-1">Manage personal profile parameters and service authorization keys</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Form: User Profile info */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="space-y-4">
            <h3 className="text-sm font-semibold flex items-center space-x-2">
              <User className="h-4.5 w-4.5 text-indigo-400" />
              <span>Identity Profile Details</span>
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-slate-400">First Name</label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500/80"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-slate-400">Last Name</label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500/80"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-mono text-slate-400">Biography / Core Role</label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500/80 resize-none"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-slate-400 flex items-center">
                  <Globe className="h-3.5 w-3.5 mr-1" /> Timezone
                </label>
                <select
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500/80"
                >
                  <option value="UTC">UTC (GMT+0)</option>
                  <option value="EST">EST (GMT-5)</option>
                  <option value="PST">PST (GMT-8)</option>
                  <option value="IST">IST (GMT+5:30)</option>
                </select>
              </div>
            </div>

            <Button variant="primary" className="text-xs py-2 px-4 h-auto">
              Save Profile Changes
            </Button>
          </Card>

          {/* API Keys Configuration block */}
          <Card className="space-y-6">
            <h3 className="text-sm font-semibold flex items-center space-x-2">
              <Key className="h-4.5 w-4.5 text-indigo-400" />
              <span>Service Authorization Access Keys</span>
            </h3>

            {/* Key Creator */}
            <form onSubmit={handleCreateKey} className="flex gap-2 items-end">
              <div className="flex-1 space-y-1.5">
                <label className="text-xs font-mono text-slate-400">Access Key Label</label>
                <input
                  type="text"
                  placeholder="e.g. dp_live_production_sync"
                  value={newKeyName}
                  onChange={(e) => setNewKeyName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500/80"
                />
              </div>
              <Button type="submit" variant="primary" className="text-xs py-2 px-4 h-auto flex items-center">
                <Plus className="h-4 w-4 mr-1.5" /> Generate Key
              </Button>
            </form>

            {/* Generated Key Modal Indicator */}
            {generatedKey && (
              <div className="bg-violet-950/20 border border-violet-900/40 rounded-lg p-4 space-y-2">
                <p className="text-[10px] font-mono text-violet-300 font-bold uppercase tracking-wider">Secret Key Generated (Copy now, this will not show again):</p>
                <div className="flex items-center justify-between bg-slate-950 p-2 rounded border border-slate-800">
                  <code className="text-xs font-mono text-indigo-300 select-all">{generatedKey}</code>
                  <Button onClick={handleCopy} variant="ghost" className="p-1 h-auto text-slate-400 hover:text-white">
                    {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
                  </Button>
                </div>
              </div>
            )}

            {/* Key List */}
            <div className="divide-y divide-slate-800/60">
              {keys.map((k) => (
                <div key={k.id} className="py-3 flex items-center justify-between text-xs font-mono">
                  <div>
                    <p className="font-semibold text-slate-200">{k.name}</p>
                    <p className="text-[10px] text-slate-500 mt-1">Created: {k.created} • Scopes: {k.scopes.join(", ")}</p>
                  </div>
                  <Button onClick={() => handleDeleteKey(k.id)} variant="ghost" className="p-1.5 h-auto text-slate-400 hover:text-red-400">
                    <Trash2 className="h-4.5 w-4.5" />
                  </Button>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Right Info: Security Policies */}
        <div className="space-y-6">
          <Card className="space-y-4">
            <h3 className="text-sm font-semibold flex items-center space-x-2">
              <Shield className="h-4.5 w-4.5 text-indigo-400" />
              <span>Identity & Security Status</span>
            </h3>
            
            <div className="space-y-3 font-mono text-xs text-slate-400">
              <div className="flex justify-between border-b border-slate-800/40 pb-2">
                <span>Account Status:</span>
                <Badge variant="success">Active</Badge>
              </div>
              <div className="flex justify-between border-b border-slate-800/40 pb-2">
                <span>Password Hashing:</span>
                <span className="text-indigo-400 font-semibold">Argon2id</span>
              </div>
              <div className="flex justify-between border-b border-slate-800/40 pb-2">
                <span>MFA Status:</span>
                <span className="text-amber-400 font-semibold">Not Required</span>
              </div>
            </div>
            
            <div className="pt-2">
              <Button variant="secondary" className="w-full text-xs py-2">
                Update Password
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
