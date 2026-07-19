"use client";

import React, { useState } from "react";
import { Card, Button, Badge } from "@datapilot/ui";
import { Building, Settings, CreditCard, Paintbrush, Globe, Shield, RefreshCw } from "lucide-react";

export default function OrganizationPage() {
  const [name, setName] = useState("Acme Analytics Inc.");
  const [slug, setSlug] = useState("acme-analytics");
  const [description, setDescription] = useState("Enterprise analytics workspace for data pipelines and AI telemetry.");
  const [region, setRegion] = useState("us-east-1");
  const [plan, setPlan] = useState("enterprise");
  
  const [primaryColor, setPrimaryColor] = useState("#4f46e5");
  const [secondaryColor, setSecondaryColor] = useState("#0f172a");

  return (
    <div className="space-y-8">
      
      <div>
        <h1 className="text-2xl font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
          Organization Settings
        </h1>
        <p className="text-xs text-slate-500 font-mono mt-1">Configure workspace parameters, custom branding, and subscription billing profiles</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Side: General Profile & Branding */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="space-y-4">
            <h3 className="text-sm font-semibold flex items-center space-x-2">
              <Building className="h-4.5 w-4.5 text-indigo-400" />
              <span>Workspace Profile details</span>
            </h3>

            <div className="space-y-1.5">
              <label className="text-xs font-mono text-slate-400">Organization Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500/80"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-mono text-slate-400">Workspace Slug</label>
              <input
                type="text"
                value={slug}
                disabled
                className="w-full bg-slate-900/50 border border-slate-800/80 rounded-lg px-3 py-2 text-xs text-slate-500 focus:outline-none cursor-not-allowed font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-mono text-slate-400">Workspace Description</label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500/80 resize-none"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-slate-400 flex items-center">
                  <Globe className="h-3.5 w-3.5 mr-1" /> Cloud Target Region
                </label>
                <select
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500/80"
                >
                  <option value="us-east-1">AWS US East (N. Virginia)</option>
                  <option value="us-west-2">AWS US West (Oregon)</option>
                  <option value="eu-central-1">AWS Europe (Frankfurt)</option>
                </select>
              </div>
            </div>

            <Button variant="primary" className="text-xs py-2 px-4 h-auto">
              Save Profile Settings
            </Button>
          </Card>

          {/* Custom Branding Panel */}
          <Card className="space-y-4">
            <h3 className="text-sm font-semibold flex items-center space-x-2">
              <Paintbrush className="h-4.5 w-4.5 text-indigo-400" />
              <span>Workspace Custom Branding Customizers</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-mono text-slate-400 block">Primary Theme Color</label>
                <div className="flex items-center space-x-3">
                  <input
                    type="color"
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    className="h-8 w-12 bg-slate-900 border border-slate-800 rounded cursor-pointer"
                  />
                  <code className="text-xs font-mono text-slate-300">{primaryColor}</code>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-mono text-slate-400 block">Console Dashboard background</label>
                <div className="flex items-center space-x-3">
                  <input
                    type="color"
                    value={secondaryColor}
                    onChange={(e) => setSecondaryColor(e.target.value)}
                    className="h-8 w-12 bg-slate-900 border border-slate-800 rounded cursor-pointer"
                  />
                  <code className="text-xs font-mono text-slate-300">{secondaryColor}</code>
                </div>
              </div>
            </div>

            <Button variant="secondary" className="text-xs py-2 px-4 h-auto">
              Apply Branding Theme
            </Button>
          </Card>
        </div>

        {/* Right Column: Billing Plan status */}
        <div className="space-y-6">
          <Card className="space-y-4">
            <h3 className="text-sm font-semibold flex items-center space-x-2">
              <CreditCard className="h-4.5 w-4.5 text-indigo-400" />
              <span>Subscription & Billing Profile</span>
            </h3>
            
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/80 space-y-2 font-mono text-xs">
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Current Plan:</span>
                <Badge variant="success">Enterprise Tier</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Next Invoice:</span>
                <span className="text-slate-200">August 1, 2026</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Estimated Cost:</span>
                <span className="text-slate-200 font-bold">$1,240.00 / Mo</span>
              </div>
            </div>

            <div className="space-y-2 text-xs text-slate-400 font-mono">
              <label className="block font-semibold">Change subscription plan</label>
              <select
                value={plan}
                onChange={(e) => setPlan(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500/80"
              >
                <option value="trial">Free Trial Mode</option>
                <option value="developer">Developer Plan ($29/mo)</option>
                <option value="pro">Pro Scale Plan ($299/mo)</option>
                <option value="enterprise">Enterprise Custom SLA</option>
              </select>
            </div>

            <Button variant="glass" className="w-full text-xs py-2 flex items-center justify-center">
              <RefreshCw className="h-3.5 w-3.5 mr-1.5" /> Modify Billing Profile
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
}
