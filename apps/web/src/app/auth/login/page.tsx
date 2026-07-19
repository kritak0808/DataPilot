"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, Button, Badge } from "@datapilot/ui";
import { Activity, Mail, Lock, ShieldCheck, ArrowRight } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      // In production: call fetch("/api/v1/auth/login")
      // In this Phase 2 mock environment, let's validate and route to dashboard
      if (!email.includes("@")) {
        throw new Error("Invalid email address format.");
      }
      if (password.length < 8) {
        throw new Error("Password must be at least 8 characters.");
      }
      
      // Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 800));
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "An unexpected login error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center p-4 bg-[radial-gradient(circle_at_top,#0f1225,#030409)]">
      <div className="w-full max-w-md space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex bg-indigo-600/10 border border-indigo-500/20 p-3 rounded-2xl text-indigo-400 mb-2">
            <Activity className="h-8 w-8 animate-pulse" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
            Welcome to DataPilot AI
          </h1>
          <p className="text-sm text-slate-400">
            Sign in to manage your enterprise data operating system
          </p>
        </div>

        {/* Login Card */}
        <Card className="glass-panel border-slate-800/80 shadow-2xl p-8" glow>
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <Badge variant="error" className="w-full text-center py-2 rounded-lg text-xs font-mono">
                {error}
              </Badge>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400 font-mono">Email Address</label>
              <div className="relative">
                <span className="absolute left-3 top-3 text-slate-500">
                  <Mail className="h-4 w-4" />
                </span>
                <input
                  type="email"
                  required
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-950/60 border border-slate-800 rounded-lg pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500/80 transition-colors"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-xs font-semibold text-slate-400 font-mono">Password</label>
                <a href="/auth/forgot-password" className="text-xs text-indigo-400 hover:text-indigo-300 font-mono">
                  Forgot?
                </a>
              </div>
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

            <div className="flex items-center justify-between text-xs text-slate-400 py-1 font-mono">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input type="checkbox" className="rounded bg-slate-950 border-slate-800 text-indigo-600 focus:ring-0" />
                <span>Remember me for 30 days</span>
              </label>
            </div>

            <Button type="submit" variant="primary" className="w-full py-2.5 mt-2 flex items-center justify-center text-sm font-semibold" disabled={isLoading}>
              {isLoading ? "Signing in..." : "Sign In"}
              {!isLoading && <ArrowRight className="h-4 w-4 ml-1.5" />}
            </Button>
          </form>
        </Card>

        {/* Form Footer */}
        <div className="flex items-center justify-between text-xs text-slate-500 font-mono px-2">
          <span>Need an account? <a href="/auth/register" className="text-indigo-400 hover:underline">Register tenant</a></span>
          <div className="flex items-center space-x-1">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
            <span>SOC2 Compliant</span>
          </div>
        </div>
      </div>
    </main>
  );
}
