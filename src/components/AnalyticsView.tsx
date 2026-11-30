"use client";

import React, { useState } from "react";
import {
  PieChart,
  BarChart3,
  TrendingUp,
  Wallet,
  Calendar,
  CreditCard,
  ShieldCheck,
  Sparkles,
  ArrowDownRight,
  Users,
} from "lucide-react";
import { formatINR, formatCompactINR } from "@/lib/utils";
import type { Settings, Person, WeddingEvent, Transaction } from "@/lib/db";

interface AnalyticsViewProps {
  settings: Settings;
  total_budget: number;
  total_spent: number;
  remaining_budget: number;
  budget_percentage: number;
  total_cash_in_hands: number;
  people: Person[];
  events: WeddingEvent[];
  transactions: Transaction[];
  payment_mode_stats: { payment_mode: string; total: number; count: number }[];
  onNavigateTab: (tab: "overview" | "people" | "events" | "analytics" | "transactions") => void;
}

export function AnalyticsView({
  settings,
  total_budget,
  total_spent,
  remaining_budget,
  budget_percentage,
  total_cash_in_hands,
  people,
  events,
  transactions,
  payment_mode_stats,
  onNavigateTab,
}: AnalyticsViewProps) {
  const [selectedChartTab, setSelectedChartTab] = useState<"ceremonies" | "payment" | "custody" | "categories">("ceremonies");

  // Category breakdown calculation
  const categoryMap = new Map<string, number>();
  transactions
    .filter((t) => t.type === "EXPENSE")
    .forEach((t) => {
      const cat = t.category || "General";
      categoryMap.set(cat, (categoryMap.get(cat) || 0) + t.amount);
    });
  const categoryStats = Array.from(categoryMap.entries())
    .map(([category, amount]) => ({
      category,
      amount,
      percentage: total_spent > 0 ? (amount / total_spent) * 100 : 0,
    }))
    .sort((a, b) => b.amount - a.amount);

  // Floating cash custody breakdown (who holds what % of family cash)
  const holdersWithCash = people
    .filter((p) => p.is_treasury === 0 && (p.cash_in_hand || 0) > 0)
    .sort((a, b) => (b.cash_in_hand || 0) - (a.cash_in_hand || 0));

  // Payment mode total calculation
  const totalPaymentModeSpent = payment_mode_stats.reduce((acc, m) => acc + m.total, 0);

  // SVG circular gauge calculation
  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  const clampedBudgetPct = Math.min(100, Math.max(0, budget_percentage));
  const strokeDashoffset = circumference - (clampedBudgetPct / 100) * circumference;

  return (
    <div className="space-y-6 pb-28">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-bold text-amber-800 uppercase tracking-wider">
            <BarChart3 className="w-4 h-4 text-amber-700" />
            <span>चित्रात्मक विश्लेषण • Graphical Analytics</span>
          </div>
          <h2 className="text-2xl font-black text-stone-900 tracking-tight font-serif-title mt-0.5">
            Wedding Financial Insights & Charts
          </h2>
          <p className="text-xs text-stone-500">
            Real-time graphical breakdown of budget burn, ceremony spending, and cash custody
          </p>
        </div>

        {/* Quick Filter Pill Switcher */}
        <div className="flex items-center gap-1 p-1 bg-white border border-stone-200/90 rounded-2xl shadow-xs text-xs">
          {[
            { id: "ceremonies", label: "Ceremonies" },
            { id: "payment", label: "Payment Modes" },
            { id: "custody", label: "Cash Custody" },
            { id: "categories", label: "Categories" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSelectedChartTab(tab.id as typeof selectedChartTab)}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all ${
                selectedChartTab === tab.id
                  ? "bg-amber-800 text-white shadow-xs"
                  : "text-stone-600 hover:text-stone-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* 1. MASTER CIRCULAR GAUGE & CASH FLOW SUMMARY */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 bg-gradient-to-br from-stone-900 via-stone-850 to-amber-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-amber-900/30 relative overflow-hidden">
        <div className="absolute -right-16 -top-16 w-64 h-64 rounded-full bg-amber-500/10 blur-3xl pointer-events-none" />
        <div className="absolute -left-16 -bottom-16 w-64 h-64 rounded-full bg-rose-500/10 blur-3xl pointer-events-none" />

        {/* Circular Gauge Diagram */}
        <div className="md:col-span-5 flex flex-col items-center justify-center p-2 relative z-10">
          <div className="relative w-48 h-48 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 200 200">
              {/* Background Track */}
              <circle
                cx="100"
                cy="100"
                r={radius}
                className="text-white/10"
                strokeWidth="16"
                stroke="currentColor"
                fill="transparent"
              />
              {/* Progress Track */}
              <circle
                cx="100"
                cy="100"
                r={radius}
                className="transition-all duration-1000 ease-out"
                strokeWidth="16"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                stroke="url(#budgetGradient)"
                fill="transparent"
              />
              <defs>
                <linearGradient id="budgetGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#F59E0B" />
                  <stop offset="50%" stopColor="#E11D48" />
                  <stop offset="100%" stopColor="#BE123C" />
                </linearGradient>
              </defs>
            </svg>

            {/* Inner Metrics Center */}
            <div className="absolute flex flex-col items-center justify-center text-center">
              <span className="text-3xl font-black text-white">{budget_percentage.toFixed(1)}%</span>
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                Budget Used
              </span>
              <span className="text-[10px] text-stone-300 mt-0.5">
                {formatCompactINR(total_spent)} of {formatCompactINR(total_budget)}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-center gap-4 mt-3 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
              <span className="text-stone-300">Spent: {formatCompactINR(total_spent)}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
              <span className="text-stone-300">Remaining: {formatCompactINR(remaining_budget)}</span>
            </div>
          </div>
        </div>

        {/* Financial Health Pillars */}
        <div className="md:col-span-7 flex flex-col justify-center space-y-4 relative z-10 border-t md:border-t-0 md:border-l border-white/10 pt-4 md:pt-0 md:pl-6">
          <div>
            <span className="text-xs font-semibold text-rose-300 uppercase tracking-wider flex items-center gap-1">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Budget Health Status
            </span>
            <p className="text-lg font-bold text-white mt-1">
              {budget_percentage < 70
                ? "🟢 Safe Spending Zone (Budget well within limits)"
                : budget_percentage < 90
                ? "🟡 Caution Zone (Over 70% budget committed)"
                : "🔴 High Burn Warning (Approaching maximum budget)"}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
              <span className="text-[10px] font-bold text-stone-300 uppercase block">Total Budget</span>
              <p className="text-xl font-extrabold text-white mt-0.5">{formatINR(total_budget)}</p>
              <span className="text-[10px] text-amber-300">Managed by Om</span>
            </div>

            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
              <span className="text-[10px] font-bold text-stone-300 uppercase block">Safe Remaining</span>
              <p
                className={`text-xl font-extrabold mt-0.5 ${
                  remaining_budget >= 0 ? "text-emerald-400" : "text-rose-400"
                }`}
              >
                {formatINR(remaining_budget)}
              </p>
              <span className="text-[10px] text-stone-300">Uncommitted Cushion</span>
            </div>

            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
              <span className="text-[10px] font-bold text-stone-300 uppercase block">Floating Cash</span>
              <p className="text-xl font-extrabold text-amber-400 mt-0.5">{formatINR(total_cash_in_hands)}</p>
              <span className="text-[10px] text-stone-300">Held by family members</span>
            </div>

            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
              <span className="text-[10px] font-bold text-stone-300 uppercase block">Total Bills Paid</span>
              <p className="text-xl font-extrabold text-white mt-0.5">
                {transactions.filter((t) => t.type === "EXPENSE").length}
              </p>
              <span className="text-[10px] text-stone-300">Across all ceremonies</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. DYNAMIC ACTIVE CHART VIEW */}
      {selectedChartTab === "ceremonies" && (
        <div className="p-6 rounded-3xl bg-white border border-stone-200/90 shadow-xs space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-extrabold text-stone-900 tracking-tight">
                Ceremony-wise Expenditure vs Target Budget (कार्यक्रम खर्च तुलना)
              </h3>
              <p className="text-xs text-stone-500">
                Visual comparative horizontal bar chart for every wedding function
              </p>
            </div>
            <button
              onClick={() => onNavigateTab("events")}
              className="text-xs font-bold text-amber-800 hover:text-amber-950"
            >
              Manage Events →
            </button>
          </div>

          {events.length === 0 ? (
            <div className="p-10 text-center text-xs text-stone-400">No ceremonies configured yet.</div>
          ) : (
            <div className="space-y-4">
              {events.map((event) => {
                const spent = event.total_spent || 0;
                const budget = event.allocated_budget || 0;
                const maxVal = Math.max(budget, spent, 100000);
                const spentPct = (spent / maxVal) * 100;
                const budgetPct = (budget / maxVal) * 100;
                const burnRate = budget > 0 ? (spent / budget) * 100 : 0;

                return (
                  <div key={event.id} className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200/70 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-3.5 h-3.5 rounded-full shrink-0 ring-2 ring-white"
                          style={{ backgroundColor: event.color || "#E11D48" }}
                        />
                        <span className="text-sm font-bold text-stone-900 truncate">{event.name}</span>
                        <span className="text-[10px] font-semibold text-stone-400 hidden sm:inline">
                          ({event.expense_count || 0} bills)
                        </span>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-sm font-extrabold text-rose-800">{formatINR(spent)}</span>
                        {budget > 0 && (
                          <span className="text-[11px] text-stone-500 block">
                            Target: {formatCompactINR(budget)} ({burnRate.toFixed(0)}%)
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Dual comparison bar */}
                    <div className="space-y-1">
                      {/* Actual Spent Bar */}
                      <div className="w-full h-3 rounded-full bg-stone-200/80 overflow-hidden relative">
                        <div
                          className="h-full rounded-full transition-all duration-700"
                          style={{
                            width: `${Math.min(100, spentPct)}%`,
                            backgroundColor: event.color || "#E11D48",
                          }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {selectedChartTab === "payment" && (
        <div className="p-6 rounded-3xl bg-white border border-stone-200/90 shadow-xs space-y-5">
          <div>
            <h3 className="text-base font-extrabold text-stone-900 tracking-tight">
              Payment Mode Breakdown (माध्यम अनुसार खर्च)
            </h3>
            <p className="text-xs text-stone-500">
              Understand how much money was paid in Cash in hand vs Online UPI / Bank transfer
            </p>
          </div>

          {payment_mode_stats.length === 0 ? (
            <div className="p-10 text-center text-xs text-stone-400">
              No expenses recorded yet to show payment mode distribution.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {payment_mode_stats.map((m) => {
                const pct = totalPaymentModeSpent > 0 ? (m.total / totalPaymentModeSpent) * 100 : 0;
                const isCash = m.payment_mode === "CASH";
                const isUpi = m.payment_mode === "UPI";
                const isBank = m.payment_mode === "BANK_TRANSFER";

                return (
                  <div
                    key={m.payment_mode}
                    className="p-5 rounded-3xl bg-stone-50 border border-stone-200/80 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`w-10 h-10 rounded-2xl flex items-center justify-center font-bold text-sm ${
                              isCash
                                ? "bg-amber-100 text-amber-800"
                                : isUpi
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-blue-100 text-blue-800"
                            }`}
                          >
                            {isCash ? "💵" : isUpi ? "📱" : "🏦"}
                          </div>
                          <div>
                            <h4 className="text-sm font-bold text-stone-900">
                              {isCash
                                ? "Cash in Hand (नकद)"
                                : isUpi
                                ? "Online UPI (GPay/PhonePe)"
                                : isBank
                                ? "Bank Transfer (NEFT/IMPS)"
                                : m.payment_mode}
                            </h4>
                            <p className="text-[11px] text-stone-500">{m.count} transactions</p>
                          </div>
                        </div>

                        <span className="text-base font-black text-stone-900">{pct.toFixed(1)}%</span>
                      </div>

                      <p className="text-2xl font-black text-stone-900 mb-2">{formatINR(m.total)}</p>
                    </div>

                    <div className="w-full h-2 rounded-full bg-stone-200 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ${
                          isCash ? "bg-amber-600" : isUpi ? "bg-emerald-600" : "bg-blue-600"
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {selectedChartTab === "custody" && (
        <div className="p-6 rounded-3xl bg-white border border-stone-200/90 shadow-xs space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-extrabold text-stone-900 tracking-tight">
                Family Cash Custody Share (परिवार के पास रोकड़ वितरण)
              </h3>
              <p className="text-xs text-stone-500">
                Visual distribution of all floating cash currently held in pocket by family members
              </p>
            </div>
            <div className="text-right">
              <span className="text-xs text-stone-500 font-medium">Total Floating</span>
              <p className="text-base font-extrabold text-amber-900">{formatINR(total_cash_in_hands)}</p>
            </div>
          </div>

          {holdersWithCash.length === 0 ? (
            <div className="p-10 text-center text-xs text-stone-400">
              No family members currently have cash in hand. All advances are settled or none handed out yet.
            </div>
          ) : (
            <div className="space-y-3">
              {holdersWithCash.map((p) => {
                const inHand = p.cash_in_hand || 0;
                const sharePct = total_cash_in_hands > 0 ? (inHand / total_cash_in_hands) * 100 : 0;

                return (
                  <div key={p.id} className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-10 h-10 rounded-2xl flex items-center justify-center text-white text-sm font-bold shadow-xs shrink-0"
                          style={{ backgroundColor: p.color || "#D97706" }}
                        >
                          {p.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-stone-900">{p.name}</p>
                          <p className="text-[11px] text-stone-500">{p.role}</p>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="text-base font-black text-amber-900">{formatINR(inHand)}</span>
                        <span className="text-[11px] text-stone-500 block">
                          {sharePct.toFixed(1)}% of total cash float
                        </span>
                      </div>
                    </div>

                    <div className="w-full h-2.5 rounded-full bg-stone-200 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{
                          width: `${sharePct}%`,
                          backgroundColor: p.color || "#D97706",
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {selectedChartTab === "categories" && (
        <div className="p-6 rounded-3xl bg-white border border-stone-200/90 shadow-xs space-y-5">
          <div>
            <h3 className="text-base font-extrabold text-stone-900 tracking-tight">
              Expense Category Distribution (खर्च वर्ग अनुसार)
            </h3>
            <p className="text-xs text-stone-500">
              How funds are divided across Flowers, Food, Attire, Logistics, and Shagun
            </p>
          </div>

          {categoryStats.length === 0 ? (
            <div className="p-10 text-center text-xs text-stone-400">
              No categorized expenses logged yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {categoryStats.map((c, idx) => {
                const colors = ["#E11D48", "#F59E0B", "#10B981", "#6366F1", "#8B5CF6", "#EC4899", "#06B6D4"];
                const color = colors[idx % colors.length];

                return (
                  <div key={c.category} className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-bold text-stone-900 truncate">{c.category}</span>
                      <span className="text-xs font-black text-stone-700">{c.percentage.toFixed(1)}%</span>
                    </div>

                    <p className="text-lg font-black text-rose-900 mb-2">{formatINR(c.amount)}</p>

                    <div className="w-full h-1.5 rounded-full bg-stone-200 overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${c.percentage}%`,
                          backgroundColor: color,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
