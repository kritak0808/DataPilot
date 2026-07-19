"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, Button, Badge } from "@datapilot/ui";
import { Activity, Mail, Lock, User, Building, Compass, ArrowRight } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [orgName, setOrgName] = useState("");
  const [slug, setSlug] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      if (password.length < 8) {
        throw new Error("Password must be at least 8 characters.");
      }
      if (slug.length < 3) {
        throw new Error("Workspace slug must be at least 3 characters.");
      }
      
      await new Promise((resolve) => setTimeout(resolve, 800));
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center p-4 bg-[radial-gradient(circle_at_top,#0f1225,#030409)]">
      <div className="w-full max-w-lg space-y-6 my-8">
        <div className="text-center space-y-2">
          <div className="inline-flex bg-indigo-600/10 border border-indigo-500/20 p-3 rounded-2xl text-indigo-400 mb-2">
            <Activity className="h-8 w-8 animate-pulse" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
            Create your Workspace
          </h1>
          <p className="text-sm text-slate-400">
            Register your enterprise organization profile and admin identity
          </p>
        </div>

        <Card className="glass-panel border-slate-800/80 shadow-2xl p-8" glow>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <Badge variant="error" className="w-full text-center py-2 rounded-lg text-xs font-mono">
                {error}
              </Badge>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-400 font-mono">First Name</label>
                <div className="relative">
                  <span className="absolute left-3 top-3 text-slate-500">
                    <User className="h-4 w-4" />
                  </span>
                  <input
                    type="text"
                    required
                    placeholder="Alice"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full bg-slate-950/60 border border-slate-800 rounded-lg pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500/80 transition-colors"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-400 font-mono">Last Name</label>
                <div className="relative">
                  <span className="absolute left-3 top-3 text-slate-500">
                    <User className="h-4 w-4" />
                  </span>
                  <input
                    type="text"
                    required
                    placeholder="Smith"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full bg-slate-950/60 border border-slate-800 rounded-lg pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500/80 transition-colors"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400 font-mono">Email Address</label>
              <div className="relative">
                <span className="absolute left-3 top-3 text-slate-500">
                  <Mail className="h-4 w-4" />
                </span>
                <input
                  type="email"
                  required
                  placeholder="alice@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-950/60 border border-slate-800 rounded-lg pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500/80 transition-colors"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400 font-mono">Organization Name</label>
              <div className="relative">
                <span className="absolute left-3 top-3 text-slate-500">
                  <Building className="h-4 w-4" />
                </span>
                <input
                  type="text"
                  required
                  placeholder="Acme Analytics Inc."
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                  className="w-full bg-slate-950/60 border border-slate-800 rounded-lg pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500/80 transition-colors"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400 font-mono">Workspace Slug</label>
              <div className="relative">
                <span className="absolute left-3 top-3 text-slate-500">
                  <Compass className="h-4 w-4" />
                </span>
                <input
                  type="text"
                  required
                  placeholder="acme-analytics"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                  className="w-full bg-slate-950/60 border border-slate-800 rounded-lg pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500/80 transition-colors font-mono"
                />
              </div>
              <p className="text-[10px] text-slate-500 font-mono mt-1">Your dashboard: https://{slug || "slug"}.datapilot.ai</p>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400 font-mono">Password (min 8 chars)</label>
              <div className="relative">
                <span className="absolute left-3 top-3 text-slate-500">
                  <Lock className="h-4 w-4" />
                </span>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-950/60 border border-slate-800 rounded-lg pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500/80 transition-colors"
                />
              </div>
            </div>

            <Button type="submit" variant="primary" className="w-full py-2.5 mt-4 flex items-center justify-center text-sm font-semibold" disabled={isLoading}>
              {isLoading ? "Provisioning..." : "Create Tenant Workspace"}
              {!isLoading && <ArrowRight className="h-4 w-4 ml-1.5" />}
            </Button>
          </form>
        </Card>

        <div className="text-center text-xs text-slate-500 font-mono">
          <span>Already registered? <a href="/auth/login" className="text-indigo-400 hover:underline">Sign in instead</a></span>
        </div>
      </div>
    </main>
  );
}
