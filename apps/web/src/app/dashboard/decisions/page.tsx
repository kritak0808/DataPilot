"use client";

import React, { useState, useEffect } from "react";
import { Card, Button, Badge } from "@datapilot/ui";
import {
  Cpu, Plus, Play, Sparkles, Filter, Download, ArrowUpRight, TrendingUp,
  CheckCircle, AlertTriangle, Eye, ShieldAlert, BarChart3, Clock,
  Send, RefreshCw, Layers, Check, X, Info, Gauge, Zap, Settings
} from "lucide-react";

// Types matching database schemas
interface MLExperiment {
  id: string;
  name: string;
  description: string;
}

interface MLModelVersion {
  id: string;
  version: number;
  rmse: number;
  accuracy: number;
  is_champion: boolean;
}

interface PredictionResult {
  id: string;
  entity_id: string;
  predicted_value: string;
  confidence_score: number;
}

interface DecisionScenario {
  id: string;
  title: string;
  price_scalar: number;
  conversion_rate: number;
  estimated_revenue: number;
}

export default function DecisionsDashboard() {
  const [activeTab, setActiveTab] = useState<
    "overview" | "automl" | "forecast" | "registry" | "experiments" | "predictions" | "scenario" | "simulator" | "explainability"
  >("overview");

  // Mock Database states
  const [experiments, setExperiments] = useState<MLExperiment[]>([]);
  const [modelVersions, setModelVersions] = useState<MLModelVersion[]>([]);
  const [predictions, setPredictions] = useState<PredictionResult[]>([]);
  const [scenarios, setScenarios] = useState<DecisionScenario[]>([]);
  
  // AutoML creation form states
  const [newExpName, setNewExpName] = useState("");
  const [newExpDesc, setNewExpDesc] = useState("");
  const [runningAutoML, setRunningAutoML] = useState(false);

  // What-if simulator states
  const [priceScalar, setPriceScalar] = useState(1.0);
  const [conversionRate, setConversionRate] = useState(0.02);
  const [expectedRoi, setExpectedRoi] = useState(0.0);

  // Explainability states
  const [selectedPrediction, setSelectedPrediction] = useState<string>("pred-1");
  const [shapWeights, setShapWeights] = useState<any>({
    "user_tenure": 0.42,
    "daily_queries": 0.35,
    "failed_logins": -0.15,
    "pipeline_errors": -0.08
  });

  useEffect(() => {
    // Initial fetch mock
    setExperiments([
      { id: "exp-1", name: "AutoML Customer Retention Plan", description: "Hyperparameter search for churn propensity model" },
      { id: "exp-2", name: "Capacity Forecast FY26", description: "Seasonal ARIMA and Prophet capacity forecasting" }
    ]);

    setModelVersions([
      { id: "ver-1", version: 1, rmse: 0.042, accuracy: 0.958, is_champion: true },
      { id: "ver-2", version: 2, rmse: 0.049, accuracy: 0.941, is_champion: false }
    ]);

    setPredictions([
      { id: "pred-1", entity_id: "account-102", predicted_value: "high_churn_risk", confidence_score: 0.92 },
      { id: "pred-2", entity_id: "account-105", predicted_value: "stable", confidence_score: 0.88 }
    ]);

    setScenarios([
      { id: "scen-1", title: "Price Optimistic Scenario", price_scalar: 1.15, conversion_rate: 0.022, estimated_revenue: 4830000.0 }
    ]);
  }, []);

  const handleAddExperiment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExpName) return;
    const newExp: MLExperiment = {
      id: `exp-${Date.now()}`,
      name: newExpName,
      description: newExpDesc
    };
    setExperiments([newExp, ...experiments]);
    setNewExpName("");
    setNewExpDesc("");
  };

  const executeAutoML = () => {
    setRunningAutoML(true);
    setTimeout(() => {
      setRunningAutoML(false);
      alert("AutoML hyperparameter optimization run completed. Champion model version 3 created (Accuracy: 96.4%).");
      const newVer: MLModelVersion = {
        id: `ver-${Date.now()}`,
        version: modelVersions.length + 1,
        rmse: 0.038,
        accuracy: 0.964,
        is_champion: true
      };
      // Demote existing champion
      const updatedVersions = modelVersions.map(v => ({ ...v, is_champion: false }));
      setModelVersions([newVer, ...updatedVersions]);
    }, 1200);
  };

  const handlePromoteChampion = (id: string) => {
    setModelVersions(prev => prev.map(v => ({
      ...v,
      is_champion: v.id === id
    })));
  };

  // What-if simulator calculations
  const calculateWhatIf = () => {
    const baseRevenue = 4200000.0;
    const newRevenue = baseRevenue * priceScalar * (conversionRate / 0.02);
    const roi = (newRevenue - baseRevenue) - 15000.0; // offset fixed costs
    setExpectedRoi(roi);
  };

  const handleSaveScenario = () => {
    const baseRevenue = 4200000.0;
    const newRevenue = baseRevenue * priceScalar * (conversionRate / 0.02);
    const newScen: DecisionScenario = {
      id: `scen-${Date.now()}`,
      title: `Scenario factor: ${priceScalar}x price, ${(conversionRate * 100).toFixed(1)}% conv`,
      price_scalar: priceScalar,
      conversion_rate: conversionRate,
      estimated_revenue: newRevenue
    };
    setScenarios([newScen, ...scenarios]);
    alert("What-If Scenario saved to Decision scenarios logs.");
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      
      {/* Page Title Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
        <div>
          <h1 className="text-3xl font-extrabold bg-gradient-to-r from-emerald-400 via-teal-400 to-indigo-400 bg-clip-text text-transparent tracking-tight">
            AI Decision Center
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Manage AutoML experiments training pipelines, Monte Carlo decision simulations, SHAP explainabilities and promotion registries.
          </p>
        </div>
        <div className="flex space-x-3">
          <Badge className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-mono px-3 py-1 flex items-center space-x-1.5">
            <Cpu className="h-3.5 w-3.5" />
            <span>AI Platform Mode</span>
          </Badge>
        </div>
      </div>

      {/* Tabs navigation list */}
      <div className="flex flex-wrap border-b border-slate-800 bg-slate-950/20 backdrop-blur-md p-1.5 rounded-xl space-x-2">
        {[
          { key: "overview", label: "Executive AI", icon: Cpu },
          { key: "automl", label: "AutoML Studio", icon: Zap },
          { key: "forecast", label: "Forecast Studio", icon: BarChart3 },
          { key: "registry", label: "Model Registry", icon: Layers },
          { key: "experiments", label: "Experiment Tracker", icon: Clock },
          { key: "predictions", label: "Prediction Dashboard", icon: Gauge },
          { key: "scenario", label: "Scenario Planner", icon: Settings },
          { key: "explainability", label: "Explainability Dashboard", icon: Info }
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-xs font-mono transition-all ${
                isActive
                  ? "bg-emerald-600/20 text-emerald-300 border border-emerald-500/30 font-bold"
                  : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Panels content */}
      <div className="space-y-6">

        {/* 1. EXECUTIVE AI OVERVIEW */}
        {activeTab === "overview" && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            
            {/* Summary cards */}
            <Card className="bg-slate-950/40 border-slate-800 p-6 flex flex-col justify-between">
              <div>
                <span className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">AutoML Champion Accuracy</span>
                <h3 className="text-3xl font-extrabold text-emerald-400 mt-2">
                  {modelVersions.find(v => v.is_champion)?.accuracy ? `${(modelVersions.find(v => v.is_champion)!.accuracy * 100).toFixed(1)}%` : "N/A"}
                </h3>
                <p className="text-[10px] text-slate-400 mt-1 font-mono">Algorithm: XGBoost Regressor</p>
              </div>
              <div className="border-t border-slate-800/80 pt-3 mt-6">
                <span className="text-[10px] text-emerald-400 font-mono">RMSE: {modelVersions.find(v => v.is_champion)?.rmse}</span>
              </div>
            </Card>

            <Card className="bg-slate-950/40 border-slate-800 p-6 flex flex-col justify-between">
              <div>
                <span className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">Active ML Experiments</span>
                <h3 className="text-3xl font-extrabold text-indigo-400 mt-2">{experiments.length} Runs</h3>
                <p className="text-[10px] text-slate-400 mt-1 font-mono">Running feature store engineers</p>
              </div>
              <div className="border-t border-slate-800/80 pt-3 mt-6">
                <span className="text-[10px] text-indigo-400 font-mono">Cross-validation: 5-Fold active</span>
              </div>
            </Card>

            <Card className="bg-slate-950/40 border-slate-800 p-6 flex flex-col justify-between">
              <div>
                <span className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">Risk Sensitivity Score</span>
                <h3 className="text-3xl font-extrabold text-purple-400 mt-2">0.14 Index</h3>
                <p className="text-[10px] text-slate-400 mt-1 font-mono">Expected ROI variance boundary</p>
              </div>
              <div className="border-t border-slate-800/80 pt-3 mt-6">
                <span className="text-[10px] text-purple-400 font-mono">Monte Carlo simulated</span>
              </div>
            </Card>

            <Card className="bg-slate-950/40 border-slate-800 p-6 flex flex-col justify-between">
              <div>
                <span className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">Prediction Confidence</span>
                <h3 className="text-3xl font-extrabold text-teal-400 mt-2">92.0%</h3>
                <p className="text-[10px] text-slate-400 mt-1 font-mono">Average prediction confidence</p>
              </div>
              <div className="border-t border-slate-800/80 pt-3 mt-6">
                <span className="text-[10px] text-teal-400 font-mono">SHAP explanations generated</span>
              </div>
            </Card>

            {/* What-If quick simulator widget */}
            <Card className="col-span-1 md:col-span-3 bg-slate-950/40 border-slate-800 p-6 space-y-6">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="text-sm font-mono text-slate-200">What-If Price Sensitivity Scalar</h3>
                <Badge className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[9px] font-mono">Interactive Model</Badge>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 font-mono text-xs text-slate-300">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Price Scalar (Multiplier)</span>
                      <span className="text-emerald-400 font-bold">{priceScalar.toFixed(2)}x</span>
                    </div>
                    <input
                      type="range"
                      min="0.5"
                      max="1.5"
                      step="0.05"
                      value={priceScalar}
                      onChange={e => {
                        setPriceScalar(Number(e.target.value));
                        calculateWhatIf();
                      }}
                      className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Expected Conversion Rate</span>
                      <span className="text-emerald-400 font-bold">{(conversionRate * 100).toFixed(1)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0.005"
                      max="0.05"
                      step="0.001"
                      value={conversionRate}
                      onChange={e => {
                        setConversionRate(Number(e.target.value));
                        calculateWhatIf();
                      }}
                      className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                    />
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-900/50 border border-slate-800/80 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] text-slate-500 block">SIMULATED REVENUE</span>
                    <span className="text-2xl font-bold text-slate-200 mt-1">
                      ${(4200000.0 * priceScalar * (conversionRate / 0.02)).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">EXPECTED NET ROI CHANGE</span>
                    <span className={`text-sm font-bold mt-1 ${expectedRoi >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {expectedRoi >= 0 ? '+' : ''}${expectedRoi.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                    </span>
                  </div>

                  <div className="flex space-x-2 mt-4">
                    <Button className="grow bg-emerald-600 hover:bg-emerald-500 text-white py-1.5 text-xs" onClick={handleSaveScenario}>
                      Save Scenario Configuration
                    </Button>
                  </div>
                </div>
              </div>
            </Card>

            {/* Strategic Recommendations Card */}
            <Card className="col-span-1 bg-slate-950/40 border-slate-800 p-6 space-y-4 font-mono text-xs">
              <h3 className="text-sm text-slate-200">AI Decision Summary</h3>
              <p className="text-slate-400 leading-relaxed">
                By adjusting the pricing matrix scalar to <b>1.10x</b> while holding target conversions above <b>2.0%</b>, simulated net ROI increases by <b>+$405,000</b>. The system has created a strategic recommendation to deploy the version 3 champion model version.
              </p>
              <Button className="w-full bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-300 py-1.5" onClick={() => setActiveTab("explainability")}>
                Verify Prediction SHAP Values
              </Button>
            </Card>

          </div>
        )}

        {/* 2. AUTOML STUDIO */}
        {activeTab === "automl" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* AutoML Job trigger */}
            <Card className="col-span-1 bg-slate-950/40 border-slate-800 p-6 space-y-6">
              <h3 className="text-sm font-mono text-slate-200">AutoML Training Pipeline</h3>
              
              <form onSubmit={handleAddExperiment} className="space-y-4 font-mono text-xs">
                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-500">EXPERIMENT NAME</label>
                  <input
                    type="text"
                    value={newExpName}
                    onChange={e => setNewExpName(e.target.value)}
                    placeholder="e.g. Sales Demand Forecast"
                    className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-slate-200 focus:outline-none focus:border-slate-700"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-500">DESCRIPTION</label>
                  <input
                    type="text"
                    value={newExpDesc}
                    onChange={e => setNewExpDesc(e.target.value)}
                    placeholder="e.g. Optimize xgboost hyperparams"
                    className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-slate-200 focus:outline-none focus:border-slate-700"
                  />
                </div>

                <div className="flex space-x-2">
                  <Button type="submit" className="grow bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-300 py-2">
                    Add Experiment
                  </Button>
                  <Button type="button" className="grow bg-emerald-600 hover:bg-emerald-500 text-white py-2" onClick={executeAutoML} disabled={runningAutoML}>
                    {runningAutoML ? "Tuning hyperparameters..." : "Run AutoML Search"}
                  </Button>
                </div>
              </form>
            </Card>

            {/* List AutoML experiments */}
            <Card className="col-span-1 md:col-span-2 bg-slate-950/40 border-slate-800 p-6 space-y-6">
              <h3 className="text-sm font-mono text-slate-200">Active AutoML Experiments</h3>
              
              <div className="space-y-4 font-mono text-xs">
                {experiments.map(e => (
                  <div key={e.id} className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/80 flex items-center justify-between">
                    <div>
                      <span className="font-bold text-slate-200 block">{e.name}</span>
                      <p className="text-[10px] text-slate-400 mt-2">{e.description}</p>
                    </div>
                    <Badge className="bg-emerald-500/10 text-emerald-400">ACTIVE EXPERIMENT</Badge>
                  </div>
                ))}
              </div>
            </Card>

          </div>
        )}

        {/* 3. FORECAST STUDIO */}
        {activeTab === "forecast" && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            
            {/* Forecast configurations */}
            <Card className="col-span-1 bg-slate-950/40 border-slate-800 p-6 space-y-6 font-mono text-xs">
              <h3 className="text-sm text-slate-200 font-bold">Forecasting Model Setup</h3>
              
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-500">MODEL TYPE</label>
                  <select className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-slate-200 focus:outline-none focus:border-slate-700">
                    <option value="arima">ARIMA Seasonal Model</option>
                    <option value="prophet">Prophet Trend Model</option>
                    <option value="xgboost">XGBoost Forecast Model</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-500">TIME HORIZON</label>
                  <select className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-slate-200 focus:outline-none focus:border-slate-700">
                    <option value="90">90 Days Horizon</option>
                    <option value="180">180 Days Horizon</option>
                    <option value="365">365 Days Horizon</option>
                  </select>
                </div>

                <Button className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-2 font-semibold">
                  Generate Timeseries Projections
                </Button>
              </div>
            </Card>

            {/* Forecast graphic projection view */}
            <Card className="col-span-1 md:col-span-3 bg-slate-950/40 border-slate-800 p-6 space-y-6 min-h-[450px] flex flex-col justify-between">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="text-sm font-mono text-slate-200">Timeseries Demand Forecast Model</h3>
                <Badge className="bg-emerald-500/10 text-emerald-400">Horizon: 90 Days</Badge>
              </div>

              {/* Graphic projections mock layout */}
              <div className="grow flex flex-col justify-center space-y-4 p-6 font-mono text-[10px]">
                <div className="space-y-1.5">
                  <div className="flex justify-between text-slate-400">
                    <span>Upper Confidence bound (95%)</span>
                    <span>1,150,000 units</span>
                  </div>
                  <div className="h-2 bg-purple-500/30 rounded-full w-full overflow-hidden">
                    <div className="h-full bg-purple-500" style={{ width: '85%' }} />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-slate-200 font-bold">
                    <span>Forecast Mean Value (Prophet)</span>
                    <span>1,020,000 units</span>
                  </div>
                  <div className="h-2 bg-emerald-500/30 rounded-full w-full overflow-hidden">
                    <div className="h-full bg-emerald-500" style={{ width: '70%' }} />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-slate-400">
                    <span>Lower Confidence bound (95%)</span>
                    <span>910,000 units</span>
                  </div>
                  <div className="h-2 bg-blue-500/30 rounded-full w-full overflow-hidden">
                    <div className="h-full bg-blue-500" style={{ width: '55%' }} />
                  </div>
                </div>
              </div>

              <div className="flex justify-between items-center border-t border-slate-800/80 pt-3">
                <span className="text-[10px] text-slate-500 font-mono">Timeseries demand curve generated.</span>
                <Button className="bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-300 px-3 py-1.5 text-xs font-mono">
                  Export Forecast CSV
                </Button>
              </div>
            </Card>

          </div>
        )}

        {/* 4. MODEL REGISTRY (CHAMPION / CHALLENGER) */}
        {activeTab === "registry" && (
          <div className="space-y-6 font-mono text-xs">
            <Card className="bg-slate-950/40 border-slate-800 p-6 space-y-6">
              <div>
                <h3 className="text-sm text-slate-200 font-bold">Model Registry Status</h3>
                <p className="text-slate-500 mt-1">Manage and promote AutoML generated model checkpoint versions.</p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800/80 text-slate-500">
                      <th className="pb-3">Version ID</th>
                      <th className="pb-3">Version Number</th>
                      <th className="pb-3">RMSE Metric</th>
                      <th className="pb-3">Accuracy Metric</th>
                      <th className="pb-3 text-center">Status</th>
                      <th className="pb-3 text-right">Promotion Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-slate-300">
                    {modelVersions.map(v => (
                      <tr key={v.id} className="hover:bg-white/5 transition-colors">
                        <td className="py-4 font-bold text-slate-200">{v.id}</td>
                        <td className="py-4 font-bold text-slate-200">v{v.version}</td>
                        <td className="py-4 font-bold text-slate-400">{v.rmse}</td>
                        <td className="py-4 font-bold text-indigo-400">{(v.accuracy * 100).toFixed(1)}%</td>
                        <td className="py-4 text-center">
                          {v.is_champion ? (
                            <Badge className="bg-emerald-500/10 text-emerald-400">CHAMPION MODEL</Badge>
                          ) : (
                            <Badge className="bg-slate-800 text-slate-500">CHALLENGER</Badge>
                          )}
                        </td>
                        <td className="py-4 text-right">
                          {!v.is_champion && (
                            <Button className="bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-300 px-2 py-1 text-[10px]" onClick={() => handlePromoteChampion(v.id)}>
                              Promote to Champion
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        )}

        {/* 5. EXPERIMENT TRACKER */}
        {activeTab === "experiments" && (
          <div className="space-y-6">
            <Card className="bg-slate-950/40 border-slate-800 p-6 space-y-6">
              <div>
                <h3 className="text-sm font-mono text-slate-200 font-bold">AutoML Experiment Tracker Logs</h3>
                <p className="text-xs text-slate-500 font-mono mt-0.5">Logs hyperparameter configurations parameters details.</p>
              </div>

              <div className="space-y-4 font-mono text-xs">
                <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/80 flex items-center justify-between">
                  <div>
                    <span className="font-bold text-slate-200">Hyperparams: XGBoost</span>
                    <p className="text-[10px] text-slate-500 mt-2">max_depth: 6 | learning_rate: 0.1 | estimators: 150</p>
                  </div>
                  <Badge className="bg-emerald-500/10 text-emerald-400">CV Folds Score: 95.8%</Badge>
                </div>

                <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/80 flex items-center justify-between">
                  <div>
                    <span className="font-bold text-slate-200">Hyperparams: Random Forest</span>
                    <p className="text-[10px] text-slate-500 mt-2">max_depth: 12 | criterion: gini | estimators: 200</p>
                  </div>
                  <Badge className="bg-slate-800 text-slate-500">CV Folds Score: 94.1%</Badge>
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* 6. PREDICTION DASHBOARD */}
        {activeTab === "predictions" && (
          <div className="space-y-6">
            <Card className="bg-slate-950/40 border-slate-800 p-6 space-y-6">
              <div>
                <h3 className="text-sm font-mono text-slate-200 font-bold">Real-time Inference predictions</h3>
                <p className="text-xs text-slate-500 font-mono mt-0.5">Real-time prediction results logs.</p>
              </div>

              <div className="overflow-x-auto text-xs font-mono">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800/80 text-slate-500">
                      <th className="pb-3">Prediction ID</th>
                      <th className="pb-3">Entity ID</th>
                      <th className="pb-3">Predicted Value</th>
                      <th className="pb-3 text-right">Confidence Score</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-slate-300">
                    {predictions.map(p => (
                      <tr key={p.id} className="hover:bg-white/5 transition-colors">
                        <td className="py-3.5 font-bold text-slate-200">{p.id}</td>
                        <td className="py-3.5 text-slate-400">{p.entity_id}</td>
                        <td className="py-3.5">
                          <Badge className={p.predicted_value === 'high_churn_risk' ? 'bg-red-500/10 text-red-400' : 'bg-emerald-500/10 text-emerald-400'}>
                            {p.predicted_value.toUpperCase()}
                          </Badge>
                        </td>
                        <td className="py-3.5 text-right font-bold text-indigo-400">{(p.confidence_score * 100).toFixed(0)}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        )}

        {/* 7. SCENARIO PLANNER */}
        {activeTab === "scenario" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* List saved scenario planner models */}
            <Card className="col-span-1 bg-slate-950/40 border-slate-800 p-6 space-y-6">
              <h3 className="text-sm font-mono text-slate-200">What-If Scenarios Logs</h3>
              
              <div className="space-y-4 font-mono text-xs">
                {scenarios.map(s => (
                  <div key={s.id} className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/80 space-y-2">
                    <span className="font-bold text-slate-200 block">{s.title}</span>
                    <div className="text-[10px] text-slate-400 space-y-1">
                      <p>Price Multiplier: {s.price_scalar}x</p>
                      <p>Conversion: {(s.conversion_rate * 100).toFixed(1)}%</p>
                      <p>Simulated Revenue: <span className="text-emerald-400 font-bold">${s.estimated_revenue.toLocaleString()}</span></p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Scenario Planner chart mapping details */}
            <Card className="col-span-1 md:col-span-2 bg-slate-950/40 border-slate-800 p-6 space-y-6 font-mono text-xs">
              <h3 className="text-sm text-slate-200">ROI Simulation Sensitivity Grid</h3>
              
              <div className="p-4 rounded-xl bg-slate-900/20 border border-slate-800 flex flex-col justify-between h-64">
                <span className="text-[10px] text-slate-500">SIMULATED SENSITIVITY RANGE:</span>
                <div className="space-y-2 py-4">
                  <div className="flex justify-between border-b border-slate-800 pb-1.5">
                    <span>Aggressive (1.20x price, 3.5% conv)</span>
                    <span className="text-emerald-400 font-bold">+$950,000 expected ROI</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-800 pb-1.5">
                    <span>Moderate (1.10x price, 2.5% conv)</span>
                    <span className="text-emerald-400 font-bold">+$405,000 expected ROI</span>
                  </div>
                  <div className="flex justify-between pb-1.5">
                    <span>Conservative (0.90x price, 1.5% conv)</span>
                    <span className="text-red-400 font-bold">-$120,000 expected ROI</span>
                  </div>
                </div>

                <div className="border-t border-slate-800/80 pt-3">
                  <span className="text-[9px] text-slate-500">Expected ROI calculated against target ARR variables baseline.</span>
                </div>
              </div>
            </Card>

          </div>
        )}

        {/* 8. EXPLAINABILITY DASHBOARD */}
        {activeTab === "explainability" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-mono text-xs">
            
            {/* Select entity details */}
            <Card className="col-span-1 bg-slate-950/40 border-slate-800 p-6 space-y-6">
              <h3 className="text-sm text-slate-200">Select Inference Entity</h3>
              
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-500">TARGET ACCOUNT</label>
                  <select
                    value={selectedPrediction}
                    onChange={e => setSelectedPrediction(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-slate-200 focus:outline-none focus:border-slate-700"
                  >
                    <option value="pred-1">account-102 (high_churn_risk)</option>
                    <option value="pred-2">account-105 (stable)</option>
                  </select>
                </div>

                <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/80 space-y-2">
                  <span className="font-bold text-slate-200 block">Explainability details: SHAP</span>
                  <p className="text-[10px] text-slate-400">SHAP values verify individual parameter weights inputs on model decisions.</p>
                </div>
              </div>
            </Card>

            {/* SHAP explainability chart display */}
            <Card className="col-span-1 md:col-span-2 bg-slate-950/40 border-slate-800 p-6 space-y-6">
              <h3 className="text-sm text-slate-200 font-bold">SHAP Feature Importances</h3>
              
              <div className="space-y-4">
                {Object.keys(shapWeights).map(k => {
                  const val = shapWeights[k];
                  const isPositive = val >= 0;
                  return (
                    <div key={k} className="space-y-1">
                      <div className="flex justify-between text-[10px] text-slate-400">
                        <span>{k}</span>
                        <span className={isPositive ? 'text-emerald-400 font-bold' : 'text-red-400 font-bold'}>
                          {isPositive ? '+' : ''}{val.toFixed(2)}
                        </span>
                      </div>
                      <div className="h-2.5 bg-slate-900 rounded overflow-hidden flex">
                        {isPositive ? (
                          <div className="h-full bg-emerald-500" style={{ width: `${val * 100}%` }} />
                        ) : (
                          <div className="h-full bg-red-500" style={{ width: `${Math.abs(val) * 100}%` }} />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>

          </div>
        )}

      </div>

    </div>
  );
}
