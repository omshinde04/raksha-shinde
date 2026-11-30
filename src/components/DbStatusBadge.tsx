"use client";

import React, { useState, useEffect } from "react";
import { Database, CheckCircle2, AlertCircle, RefreshCw, X, Server } from "lucide-react";

interface HealthData {
  status: string;
  connected: boolean;
  database?: string;
  latency?: string;
  collections?: string[];
  counts?: {
    people: number;
    events: number;
    transactions: number;
  };
  error?: string;
}

export function DbStatusBadge() {
  const [health, setHealth] = useState<HealthData | null>(null);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const checkHealth = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/health?t=${Date.now()}`, { cache: "no-store" });
      const data = await res.json();
      setHealth(data);
    } catch {
      setHealth({
        status: "error",
        connected: false,
        error: "Server unreachable",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkHealth();
    // Check every 60 seconds
    const interval = setInterval(checkHealth, 60000);
    return () => clearInterval(interval);
  }, []);

  const isConnected = health?.connected === true;

  return (
    <>
      {/* Clickable Status Pill in Header */}
      <button
        type="button"
        onClick={() => setIsModalOpen(true)}
        className={`px-2.5 py-1 rounded-full text-[11px] font-bold flex items-center gap-1.5 transition-all shadow-xs border ${
          loading
            ? "bg-amber-50 text-amber-700 border-amber-200"
            : isConnected
            ? "bg-emerald-50 text-emerald-800 border-emerald-200/80 hover:bg-emerald-100"
            : "bg-rose-50 text-rose-800 border-rose-200 hover:bg-rose-100"
        }`}
        title="Click to check MongoDB connection status"
      >
        <span
          className={`w-2 h-2 rounded-full shrink-0 ${
            loading
              ? "bg-amber-500 animate-pulse"
              : isConnected
              ? "bg-emerald-500 animate-pulse"
              : "bg-rose-500"
          }`}
        />
        <Database className="w-3 h-3 text-stone-500" />
        <span className="hidden sm:inline">
          {loading ? "Checking DB..." : isConnected ? "MongoDB Connected" : "DB Disconnected"}
        </span>
        {isConnected && health?.latency && (
          <span className="text-[9px] text-emerald-600 hidden md:inline">({health.latency})</span>
        )}
      </button>

      {/* Diagnostics Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="w-full max-w-sm bg-white rounded-3xl shadow-2xl overflow-hidden border border-stone-200">
            {/* Header */}
            <div
              className={`px-5 py-4 text-white flex items-center justify-between ${
                isConnected
                  ? "bg-gradient-to-r from-emerald-800 to-teal-900"
                  : "bg-gradient-to-r from-rose-900 to-stone-900"
              }`}
            >
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-white/15 flex items-center justify-center">
                  <Server className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h3 className="text-sm font-bold tracking-tight">Database Health Status</h3>
                  <p className="text-[11px] text-white/80">MongoDB Atlas Connection</p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Content */}
            <div className="p-5 space-y-4">
              <div
                className={`p-3.5 rounded-2xl border flex items-center gap-3 ${
                  isConnected
                    ? "bg-emerald-50/70 border-emerald-200 text-emerald-900"
                    : "bg-rose-50 border-rose-200 text-rose-900"
                }`}
              >
                {isConnected ? (
                  <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
                ) : (
                  <AlertCircle className="w-6 h-6 text-rose-600 shrink-0" />
                )}
                <div>
                  <p className="text-xs font-black uppercase tracking-wide">
                    {isConnected ? "Connection Active & Verified" : "Connection Failed"}
                  </p>
                  <p className="text-xs mt-0.5">
                    {isConnected
                      ? `Successfully connected to cluster with latency: ${health?.latency || "fast"}`
                      : health?.error || "Unable to reach database"}
                  </p>
                </div>
              </div>

              {/* Details table */}
              <div className="space-y-2 text-xs">
                <div className="flex justify-between py-1.5 border-b border-stone-100">
                  <span className="text-stone-500 font-medium">Database Name:</span>
                  <span className="font-bold text-stone-900 font-mono">raksha_wedding</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-stone-100">
                  <span className="text-stone-500 font-medium">Ping Response:</span>
                  <span className="font-bold text-stone-900">{health?.latency || "—"}</span>
                </div>
                {health?.counts && (
                  <>
                    <div className="flex justify-between py-1.5 border-b border-stone-100">
                      <span className="text-stone-500 font-medium">People Records:</span>
                      <span className="font-bold text-emerald-700">{health.counts.people}</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-stone-100">
                      <span className="text-stone-500 font-medium">Ceremonies:</span>
                      <span className="font-bold text-rose-700">{health.counts.events}</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-stone-100">
                      <span className="text-stone-500 font-medium">Total Transactions:</span>
                      <span className="font-bold text-amber-700">{health.counts.transactions}</span>
                    </div>
                  </>
                )}
              </div>

              {/* Refresh Button */}
              <button
                type="button"
                onClick={checkHealth}
                disabled={loading}
                className="w-full py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
                {loading ? "Testing Connection..." : "Ping Database Again"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
