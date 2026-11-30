"use client";

import React, { useState } from "react";
import { X, Settings as SettingsIcon, Check, IndianRupee } from "lucide-react";
import { formatINR } from "@/lib/utils";
import type { Settings } from "@/lib/db";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: Settings;
  onSuccess: () => void;
}

export function SettingsModal({ isOpen, onClose, settings, onSuccess }: SettingsModalProps) {
  const [weddingTitle, setWeddingTitle] = useState(settings?.wedding_title || "Raksha's Wedding");
  const [brideName, setBrideName] = useState(settings?.bride_name || "Raksha");
  const [groomName, setGroomName] = useState(settings?.groom_name || "");
  const [totalBudget, setTotalBudget] = useState(settings?.total_budget?.toString() || "2500000");
  const [weddingDate, setWeddingDate] = useState(settings?.wedding_date || "2026-12-15");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  React.useEffect(() => {
    if (settings) {
      setWeddingTitle(settings.wedding_title || "Raksha's Wedding");
      setBrideName(settings.bride_name || "Raksha");
      setGroomName(settings.groom_name || "");
      setTotalBudget(settings.total_budget?.toString() || "2500000");
      setWeddingDate(settings.wedding_date || "2026-12-15");
    }
  }, [settings, isOpen]);

  if (!isOpen) return null;

  const budgetPresets = [
    { label: "₹15 Lakh", val: 1500000 },
    { label: "₹20 Lakh", val: 2000000 },
    { label: "₹25 Lakh", val: 2500000 },
    { label: "₹30 Lakh", val: 3000000 },
    { label: "₹40 Lakh", val: 4000000 },
    { label: "₹50 Lakh", val: 5000000 },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const budgetNum = parseFloat(totalBudget);
    if (isNaN(budgetNum) || budgetNum < 0) {
      setError("Please enter a valid total budget");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          wedding_title: weddingTitle.trim(),
          bride_name: brideName.trim(),
          groom_name: groomName.trim(),
          total_budget: budgetNum,
          wedding_date: weddingDate,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to update settings");
      }

      onSuccess();
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden border border-stone-200 flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-stone-900 via-stone-800 to-amber-950 text-white shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center text-amber-300">
              <SettingsIcon className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold tracking-tight">Wedding Budget Settings</h2>
              <p className="text-xs text-stone-300">कुल बजट व विवाह विवरण — Customize anytime</p>
            </div>
          </div>
          <button
            onClick={onClose}
            type="button"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5">
          {error && (
            <div className="p-3 text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-xl">
              {error}
            </div>
          )}

          {/* Master Budget Input */}
          <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200">
            <label className="block text-xs font-bold text-amber-900 uppercase tracking-wider mb-1.5">
              Overall Total Wedding Budget (कुल बजट) *
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-bold text-amber-700">
                ₹
              </span>
              <input
                type="number"
                step="any"
                required
                value={totalBudget}
                onChange={(e) => setTotalBudget(e.target.value)}
                className="w-full pl-10 pr-4 py-3 text-2xl font-extrabold text-stone-900 bg-white border border-amber-300 rounded-xl focus:border-amber-600 focus:outline-none"
              />
            </div>
            <p className="text-xs font-semibold text-amber-800 mt-1">
              Formatted: {formatINR(parseFloat(totalBudget) || 0)}
            </p>

            {/* Presets */}
            <div className="flex flex-wrap gap-1.5 mt-2.5">
              {budgetPresets.map((bp) => (
                <button
                  key={bp.val}
                  type="button"
                  onClick={() => setTotalBudget(bp.val.toString())}
                  className={`px-2.5 py-1 text-xs font-bold rounded-lg border transition-all ${
                    parseFloat(totalBudget) === bp.val
                      ? "bg-amber-700 text-white border-amber-700"
                      : "bg-white hover:bg-amber-100 text-stone-700 border-amber-200"
                  }`}
                >
                  {bp.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1.5">
              Wedding Title
            </label>
            <input
              type="text"
              required
              value={weddingTitle}
              onChange={(e) => setWeddingTitle(e.target.value)}
              className="w-full px-4 py-2.5 text-base text-stone-900 bg-stone-50 border border-stone-200 rounded-xl focus:border-amber-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1.5">
                Bride&apos;s Name (वधू)
              </label>
              <input
                type="text"
                value={brideName}
                onChange={(e) => setBrideName(e.target.value)}
                placeholder="Raksha"
                className="w-full px-4 py-2.5 text-sm text-stone-900 bg-stone-50 border border-stone-200 rounded-xl focus:border-amber-600 focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1.5">
                Groom&apos;s Name (वर - Optional)
              </label>
              <input
                type="text"
                value={groomName}
                onChange={(e) => setGroomName(e.target.value)}
                placeholder="Groom Name"
                className="w-full px-4 py-2.5 text-sm text-stone-900 bg-stone-50 border border-stone-200 rounded-xl focus:border-amber-600 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1.5">
              Wedding Date (विवाह तिथि)
            </label>
            <input
              type="date"
              value={weddingDate}
              onChange={(e) => setWeddingDate(e.target.value)}
              className="w-full px-4 py-2.5 text-sm text-stone-900 bg-stone-50 border border-stone-200 rounded-xl focus:border-amber-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-stone-900 to-amber-950 hover:bg-stone-800 text-white font-bold text-base shadow-lg shadow-stone-900/20 active:scale-[0.99] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                "Saving..."
              ) : (
                <>
                  <Check className="w-5 h-5" />
                  Save Wedding Settings
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
