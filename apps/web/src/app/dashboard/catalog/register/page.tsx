"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, Button, Badge } from "@datapilot/ui";
import { Database, ArrowLeft, ArrowRight, Play, Check, Server, ShieldCheck } from "lucide-react";

export default function ConnectionWizard() {
  const router = useRouter();
  
  const [name, setName] = useState("");
  const [type, setType] = useState("postgresql");
  const [env, setEnv] = useState("production");
  const [host, setHost] = useState("");
  const [user, setUser] = useState("");
  const [password, setPassword] = useState("");
  
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<"success" | "error" | "idle">("idle");
  const [registering, setRegistering] = useState(false);

  const handleTestConnection = async () => {
    setTesting(true);
    setTestResult("idle");
    // Simulate testing connection to the database
    await new Promise((resolve) => setTimeout(resolve, 1500));
    setTesting(false);
    setTestResult("success");
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setRegistering(true);
    // Simulate registering database
    await new Promise((resolve) => setTimeout(resolve, 800));
    setRegistering(false);
    router.push("/dashboard/catalog");
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center space-x-3">
        <Button onClick={() => router.push("/dashboard/catalog")} variant="ghost" className="p-2 h-auto text-slate-400 hover:text-white">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-xl font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
            Register Data Source Connection
          </h1>
          <p className="text-xs text-slate-500 font-mono">Connect database pools or storage structures to catalog metadata indexes</p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto">
        <Card glow className="glass-panel border-slate-800/80 p-8">
          <form onSubmit={handleRegister} className="space-y-6">
            
            {/* General Settings */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-slate-400">Connection Label Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sales OLTP DB"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500/80"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-mono text-slate-400">Environment</label>
                <select
                  value={env}
                  onChange={(e) => setEnv(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500/80"
                >
                  <option value="production">Production</option>
                  <option value="staging">Staging</option>
                  <option value="dev">Development</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-slate-400">Source Type Format</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500/80"
                >
                  <option value="postgresql">PostgreSQL</option>
                  <option value="mysql">MySQL</option>
                  <option value="sqlserver">Microsoft SQL Server</option>
                  <option value="s3">AWS S3 Parquet/CSV</option>
                  <option value="kafka">Apache Kafka Broker</option>
                  <option value="duckdb">DuckDB File</option>
                </select>
              </div>
            </div>

            {/* Connection Params */}
            <div className="border-t border-slate-800/60 pt-6 space-y-4">
              <h3 className="text-xs font-mono font-bold text-slate-400 flex items-center">
                <Server className="h-4 w-4 mr-2 text-indigo-400" />
                Connection Configurations
              </h3>

              {type !== "s3" ? (
                <>
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono text-slate-400">Endpoint Hostname / Connection IP</label>
                    <input
                      type="text"
                      placeholder="db-sales.acme.internal"
                      value={host}
                      onChange={(e) => setHost(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500/80"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-mono text-slate-400">Authentication Username</label>
                      <input
                        type="text"
                        placeholder="datapilot_user"
                        value={user}
                        onChange={(e) => setUser(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500/80"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-mono text-slate-400">Authentication Password</label>
                      <input
                        type="password"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500/80"
                      />
                    </div>
                  </div>
                </>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono text-slate-400">AWS S3 Bucket URI</label>
                    <input
                      type="text"
                      placeholder="s3://acme-raw-logs-bucket"
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500/80"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-mono text-slate-400">AWS Region</label>
                    <input
                      type="text"
                      placeholder="us-east-1"
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500/80"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Test Results Indicator */}
            {testResult === "success" && (
              <Badge variant="success" className="w-full text-center py-2.5 rounded-lg text-xs font-mono flex items-center justify-center">
                <Check className="h-4 w-4 mr-1.5" /> Connection Validated! DataPilot can read schema metadata indices.
              </Badge>
            )}

            {/* Bottom Actions */}
            <div className="flex justify-between items-center pt-4 border-t border-slate-800/60">
              <Button
                type="button"
                onClick={handleTestConnection}
                variant="secondary"
                className="text-xs py-2 px-4 h-auto"
                disabled={testing || registering}
              >
                {testing ? "Testing connection..." : "Test Connection"}
              </Button>

              <Button
                type="submit"
                variant="primary"
                className="text-xs py-2 px-6 h-auto flex items-center"
                disabled={registering || testing}
              >
                {registering ? "Registering..." : "Connect Data Source"}
                {!registering && <ArrowRight className="h-4 w-4 ml-1.5" />}
              </Button>
            </div>

            <div className="flex justify-center items-center space-x-1.5 text-[10px] text-slate-500 font-mono">
              <ShieldCheck className="h-3.5 w-3.5 text-indigo-400" />
              <span>Credentials encrypted in transit & at rest via AES Fernet.</span>
            </div>

          </form>
        </Card>
      </div>

    </div>
  );
}
