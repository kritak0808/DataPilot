"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, Button, Badge } from "@datapilot/ui";
import { Activity, Lock, ArrowRight, ShieldCheck } from "lucide-react";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setIsLoading(true);
    // Simulate API request
    await new Promise((resolve) => setTimeout(resolve, 800));
    setIsLoading(false);
    setSuccess(true);
  };

  return (
    <main className="min-h-screen flex items-center justify-center p-4 bg-[radial-gradient(circle_at_top,#0f1225,#030409)]">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex bg-indigo-600/10 border border-indigo-500/20 p-3 rounded-2xl text-indigo-400 mb-2">
            <Activity className="h-8 w-8" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
            Reset Password
          </h1>
          <p className="text-sm text-slate-400">
            Set your new strong account credentials below
          </p>
        </div>

        <Card className="glass-panel border-slate-800/80 shadow-2xl p-8" glow>
          {!success ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <Badge variant="error" className="w-full text-center py-2 rounded-lg text-xs font-mono">
                  {error}
                </Badge>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-400 font-mono">New Password</label>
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

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-400 font-mono">Confirm Password</label>
                <div className="relative">
                  <span className="absolute left-3 top-3 text-slate-500">
                    <Lock className="h-4 w-4" />
                  </span>
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full bg-slate-950/60 border border-slate-800 rounded-lg pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500/80 transition-colors"
                  />
                </div>
              </div>

              <Button type="submit" variant="primary" className="w-full py-2.5 mt-2 flex items-center justify-center text-sm font-semibold" disabled={isLoading}>
                {isLoading ? "Saving password..." : "Reset Password"}
                {!isLoading && <ArrowRight className="h-4 w-4 ml-1.5" />}
              </Button>
            </form>
          ) : (
            <div className="text-center space-y-4 py-4">
              <Badge variant="success" className="px-4 py-1.5 rounded-full text-xs font-mono">
                Update Confirmed
              </Badge>
              <p className="text-sm text-slate-300">
                Your password has been successfully updated.
              </p>
              <Button onClick={() => router.push("/auth/login")} variant="primary" className="w-full py-2 flex items-center justify-center text-sm font-semibold">
                Proceed to Login <ArrowRight className="h-4 w-4 ml-1.5" />
              </Button>
            </div>
          )}
        </Card>
      </div>
    </main>
  );
}
