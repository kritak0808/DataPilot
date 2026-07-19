"use client";

import React, { useState } from "react";
import { Card, Button, Badge } from "@datapilot/ui";
import { Activity, Mail, ArrowLeft, Send } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    // Simulate API request
    await new Promise((resolve) => setTimeout(resolve, 800));
    setIsLoading(false);
    setSubmitted(true);
  };

  return (
    <main className="min-h-screen flex items-center justify-center p-4 bg-[radial-gradient(circle_at_top,#0f1225,#030409)]">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex bg-indigo-600/10 border border-indigo-500/20 p-3 rounded-2xl text-indigo-400 mb-2">
            <Activity className="h-8 w-8" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
            Recover Password
          </h1>
          <p className="text-sm text-slate-400">
            We will email you a secure link to reset your account password
          </p>
        </div>

        <Card className="glass-panel border-slate-800/80 shadow-2xl p-8" glow>
          {!submitted ? (
            <form onSubmit={handleSubmit} className="space-y-5">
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

              <Button type="submit" variant="primary" className="w-full py-2.5 flex items-center justify-center text-sm font-semibold" disabled={isLoading}>
                {isLoading ? "Sending link..." : "Send Reset Link"}
                {!isLoading && <Send className="h-4 w-4 ml-1.5" />}
              </Button>
            </form>
          ) : (
            <div className="text-center space-y-4 py-4">
              <Badge variant="success" className="px-4 py-1.5 rounded-full text-xs font-mono">
                Email Dispatched
              </Badge>
              <p className="text-sm text-slate-300 leading-relaxed">
                If an account exists for <strong className="text-slate-100">{email}</strong>, a recovery link will arrive shortly. Please check spam filters if it does not appear in 5 minutes.
              </p>
            </div>
          )}
        </Card>

        <div className="text-center font-mono text-xs">
          <a href="/auth/login" className="inline-flex items-center text-slate-400 hover:text-white transition-colors">
            <ArrowLeft className="h-3.5 w-3.5 mr-1.5" /> Back to Sign In
          </a>
        </div>
      </div>
    </main>
  );
}
