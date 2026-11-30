"use client";

import React from "react";
import {
  Wallet,
  ArrowDownRight,
  Sparkles,
  TrendingUp,
  BarChart3,
  Share2,
  Calendar,
  Users,
  CreditCard,
  ChevronRight,
  HandCoins,
  ShieldCheck,
} from "lucide-react";
import { formatINR, formatCompactINR, formatDate } from "@/lib/utils";
import type { Settings, Person, WeddingEvent, Transaction } from "@/lib/db";

interface DashboardViewProps {
  settings: Settings;
  total_budget: number;
  total_spent: number;
  remaining_budget: number;
  budget_percentage: number;
  total_cash_in_hands: number;
  people: Person[];
  events: WeddingEvent[];
  transactions: Transaction[];
  onOpenAddExpense: (personId?: string, eventId?: string) => void;
  onOpenGiveAdvance: (personId?: string) => void;
  onOpenSettle: (personId?: string) => void;
  onOpenWhatsAppShare: () => void;
  onOpenSettings: () => void;
  onSelectPerson: (person: Person) => void;
  onNavigateTab: (tab: "overview" | "people" | "events" | "analytics" | "transactions") => void;
}

export function DashboardView({
  settings,
  total_budget,
  total_spent,
  remaining_budget,
  budget_percentage,
  total_cash_in_hands,
  people,
  events,
  transactions,
  onOpenAddExpense,
  onOpenGiveAdvance,
  onOpenSettle,
  onOpenWhatsAppShare,
  onOpenSettings,
  onSelectPerson,
  onNavigateTab,
}: DashboardViewProps) {
  // Days left calculation inside useEffect to avoid SSR date prerender issue
  const [daysLeft, setDaysLeft] = React.useState<number | null>(null);

  React.useEffect(() => {
    if (!settings.wedding_date) return;
    const target = new Date(settings.wedding_date + "T00:00:00").getTime();
    const now = new Date().getTime();
    const diff = Math.ceil((target - now) / (1000 * 60 * 60 * 24));
    setDaysLeft(diff);
  }, [settings.wedding_date]);

  const recentExpenses = transactions.slice(0, 5);
  // Sort people: people with cash in hand first, then treasury, then others
  const sortedPeople = [...people].sort((a, b) => {
    const cashA = a.cash_in_hand || 0;
    const cashB = b.cash_in_hand || 0;
    if (cashA > 0 && cashB <= 0) return -1;
    if (cashB > 0 && cashA <= 0) return 1;
    return a.name.localeCompare(b.name);
  });

  return (
    <div className="space-y-6 pb-24">
      {/* Royal Wedding Hero Card */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-rose-950 via-rose-900 to-amber-950 text-white shadow-xl border border-rose-800/40 p-6 sm:p-8">
        {/* Subtle festive background circles */}
        <div className="absolute -right-12 -top-12 w-64 h-64 rounded-full bg-amber-500/10 blur-2xl pointer-events-none" />
        <div className="absolute -left-12 -bottom-12 w-64 h-64 rounded-full bg-rose-500/10 blur-2xl pointer-events-none" />

        <div className="relative z-10">
          {/* Top Title & Countdown */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-amber-300 text-xs font-bold uppercase tracking-widest flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  शुभ विवाह • Wedding Budget
                </span>
                {daysLeft !== null && daysLeft >= 0 && (
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    {daysLeft === 0 ? "Today is the Wedding! 🎉" : `${daysLeft} days to go`}
                  </span>
                )}
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1 font-serif-title">
                {settings.wedding_title || "Sister's Wedding"}
              </h1>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={onOpenWhatsAppShare}
                className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-1.5 transition-colors border border-white/10"
              >
                <Share2 className="w-4 h-4 text-emerald-400" />
                <span>Share Update</span>
              </button>
              <button
                onClick={onOpenSettings}
                className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-stone-200 text-xs font-semibold transition-colors"
                title="Edit Budget"
              >
                Edit Budget
              </button>
            </div>
          </div>

          {/* Master Budget Highlight Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-2xl bg-black/25 backdrop-blur-xs border border-white/10">
            <div>
              <span className="text-xs text-rose-200/80 font-medium block">Total Wedding Budget</span>
              <p className="text-2xl sm:text-3xl font-black text-white mt-0.5">
                {formatINR(total_budget)}
              </p>
              <span className="text-[11px] text-amber-300">Set by Om (Editable anytime)</span>
            </div>

            <div className="border-t sm:border-t-0 sm:border-l border-white/10 pt-3 sm:pt-0 sm:pl-4">
              <span className="text-xs text-rose-200/80 font-medium block">Total Money Spent</span>
              <p className="text-2xl sm:text-3xl font-black text-rose-300 mt-0.5">
                {formatINR(total_spent)}
              </p>
              <span className="text-[11px] text-stone-300">
                {budget_percentage.toFixed(1)}% of total budget used
              </span>
            </div>

            <div className="border-t sm:border-t-0 sm:border-l border-white/10 pt-3 sm:pt-0 sm:pl-4">
              <span className="text-xs text-emerald-300 font-medium block flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                Remaining Safe Balance
              </span>
              <p
                className={`text-2xl sm:text-3xl font-black mt-0.5 ${
                  remaining_budget >= 0 ? "text-emerald-400" : "text-rose-400"
                }`}
              >
                {formatINR(remaining_budget)}
              </p>
              <span className="text-[11px] text-stone-300">Available to spend</span>
            </div>
          </div>

          {/* Budget Progress Bar */}
          <div className="mt-5 space-y-1.5">
            <div className="flex justify-between text-xs text-stone-300 font-medium">
              <span>Overall Spending Progress</span>
              <span className="font-bold text-amber-300">{budget_percentage.toFixed(1)}%</span>
            </div>
            <div className="w-full h-3 rounded-full bg-white/15 overflow-hidden p-0.5">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  budget_percentage > 90
                    ? "bg-rose-500"
                    : budget_percentage > 70
                    ? "bg-amber-400"
                    : "bg-emerald-400"
                }`}
                style={{ width: `${Math.min(100, Math.max(0, budget_percentage))}%` }}
              />
            </div>
          </div>

          {/* Quick link to Analytics Screen */}
          <button
            onClick={() => onNavigateTab("analytics")}
            className="w-full mt-4 py-2.5 px-4 rounded-2xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 text-xs font-bold flex items-center justify-center gap-2 border border-amber-500/30 transition-all active:scale-[0.99]"
          >
            <BarChart3 className="w-4 h-4 text-amber-400" />
            <span>Open Graphical Breakdown & Visual Analytics (ग्राफ़ देखें) →</span>
          </button>
        </div>
      </div>

      {/* Quick Action Speed Bar */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
        <button
          onClick={() => onOpenAddExpense()}
          className="p-4 rounded-2xl bg-gradient-to-br from-rose-800 to-rose-900 hover:from-rose-900 text-white shadow-md shadow-rose-900/15 flex flex-col items-center justify-center text-center group active:scale-[0.98] transition-all"
        >
          <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
            <ArrowDownRight className="w-5 h-5 text-rose-200" />
          </div>
          <span className="text-xs sm:text-sm font-extrabold tracking-tight">Log Expense</span>
          <span className="text-[10px] text-rose-200 hidden sm:inline mt-0.5">खर्च दर्ज करें</span>
        </button>

        <button
          onClick={() => onOpenGiveAdvance()}
          className="p-4 rounded-2xl bg-gradient-to-br from-emerald-800 to-emerald-900 hover:from-emerald-900 text-white shadow-md shadow-emerald-900/15 flex flex-col items-center justify-center text-center group active:scale-[0.98] transition-all"
        >
          <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
            <HandCoins className="w-5 h-5 text-emerald-200" />
          </div>
          <span className="text-xs sm:text-sm font-extrabold tracking-tight">Give Advance</span>
          <span className="text-[10px] text-emerald-200 hidden sm:inline mt-0.5">रुपये सौंपें</span>
        </button>

        <button
          onClick={() => onOpenSettle()}
          className="p-4 rounded-2xl bg-gradient-to-br from-blue-800 to-indigo-900 hover:from-blue-900 text-white shadow-md shadow-blue-900/15 flex flex-col items-center justify-center text-center group active:scale-[0.98] transition-all"
        >
          <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
            <Wallet className="w-5 h-5 text-blue-200" />
          </div>
          <span className="text-xs sm:text-sm font-extrabold tracking-tight">Settle Cash</span>
          <span className="text-[10px] text-blue-200 hidden sm:inline mt-0.5">रोकड़ चुकता</span>
        </button>
      </div>

      {/* Family Wallets & Cash in Hand Cards */}
      <div className="p-5 rounded-3xl bg-white border border-stone-200 shadow-sm">
        <div className="flex items-center justify-between mb-3.5">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-stone-900">Family Wallets (परिवार व रोकड़)</h3>
              <p className="text-[11px] text-stone-500">All registered people ({people.length}) & cash balances</p>
            </div>
          </div>
          <div className="text-right">
            <span className="text-xs text-stone-500 font-medium">Floating Cash</span>
            <p className="text-base font-extrabold text-amber-900">{formatINR(total_cash_in_hands)}</p>
          </div>
        </div>

        {sortedPeople.length === 0 ? (
          <div className="p-4 rounded-2xl bg-stone-50 text-center text-xs text-stone-500">
            No people registered yet. Click below or go to People tab to add someone.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
            {sortedPeople.map((p) => {
              const inHand = p.cash_in_hand || 0;
              const isTreasury = p.is_treasury === 1;

              return (
                <div
                  key={p.id}
                  onClick={() => onSelectPerson(p)}
                  className="p-3 rounded-2xl bg-stone-50 hover:bg-amber-50/60 border border-stone-200/80 hover:border-amber-300 transition-all cursor-pointer flex items-center justify-between group"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-xs font-bold shrink-0 shadow-xs"
                      style={{ backgroundColor: p.color || "#D97706" }}
                    >
                      {p.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="text-xs font-bold text-stone-900 truncate">{p.name}</p>
                        {isTreasury && (
                          <span className="text-[9px] font-extrabold px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                            Treasury
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-stone-500 truncate">{p.role}</p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span
                      className={`text-xs font-extrabold block ${
                        inHand > 0
                          ? "text-amber-900"
                          : inHand < 0
                          ? "text-rose-700"
                          : "text-stone-400"
                      }`}
                    >
                      {formatINR(inHand)}
                    </span>
                    <span
                      className={`text-[9px] font-bold px-1.5 py-0.2 rounded-full ${
                        inHand > 0
                          ? "text-emerald-700 bg-emerald-50"
                          : "text-stone-500 bg-stone-100"
                      }`}
                    >
                      {inHand > 0 ? "In Pocket" : isTreasury ? "Treasury" : "₹0 Balance"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Top Ceremonies & Events Spending */}
      <div className="p-5 rounded-3xl bg-white border border-stone-200 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-stone-900">Ceremony Breakdown (कार्यक्रम खर्च)</h3>
            <p className="text-[11px] text-stone-500">Where the money is being spent</p>
          </div>
          <button
            onClick={() => onNavigateTab("events")}
            className="text-xs font-bold text-amber-800 hover:text-amber-950 flex items-center gap-0.5"
          >
            View All ({events.length})
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {events.slice(0, 6).map((e) => {
            const pct = e.allocated_budget > 0 ? ((e.total_spent || 0) / e.allocated_budget) * 100 : 0;
            return (
              <div
                key={e.id}
                onClick={() => onNavigateTab("events")}
                className="p-3.5 rounded-2xl bg-stone-50/70 border border-stone-200/80 hover:border-stone-300 transition-all cursor-pointer"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: e.color || "#E11D48" }}
                    />
                    <span className="text-xs font-bold text-stone-900 truncate">{e.name}</span>
                  </div>
                  <span className="text-xs font-black text-rose-900">
                    {formatINR(e.total_spent || 0)}
                  </span>
                </div>

                <div className="w-full h-1.5 rounded-full bg-stone-200 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${Math.min(100, pct)}%`,
                      backgroundColor: e.color || "#E11D48",
                    }}
                  />
                </div>

                <div className="flex justify-between text-[10px] text-stone-500 mt-1">
                  <span>{e.expense_count || 0} bills</span>
                  <span>Est: {formatCompactINR(e.allocated_budget)}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Transactions List */}
      <div className="p-5 rounded-3xl bg-white border border-stone-200 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-stone-900">Recent Transactions (हाल का हिसाब)</h3>
            <p className="text-[11px] text-stone-500">Latest expenses and cash transfers</p>
          </div>
          <button
            onClick={() => onNavigateTab("transactions")}
            className="text-xs font-bold text-amber-800 hover:text-amber-950 flex items-center gap-0.5"
          >
            All Logs ({transactions.length})
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {recentExpenses.length === 0 ? (
          <div className="p-8 text-center text-stone-400 text-xs">
            No transactions yet. Click &quot;Log Expense&quot; to add the first bill.
          </div>
        ) : (
          <div className="divide-y divide-stone-100">
            {recentExpenses.map((tx) => (
              <div key={tx.id} className="py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs shrink-0 ${
                      tx.type === "EXPENSE"
                        ? "bg-rose-100 text-rose-700"
                        : tx.type === "FUND_ADVANCE"
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-blue-100 text-blue-700"
                    }`}
                  >
                    {tx.type === "EXPENSE" ? (
                      <ArrowDownRight className="w-4 h-4" />
                    ) : tx.type === "FUND_ADVANCE" ? (
                      <HandCoins className="w-4 h-4" />
                    ) : (
                      <Wallet className="w-4 h-4" />
                    )}
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs font-bold text-stone-900 truncate">{tx.title}</p>
                    <p className="text-[10px] text-stone-500">
                      {formatDate(tx.date)} • {tx.person_name || "Family"} • {tx.payment_mode}
                      {tx.event_name && ` • ${tx.event_name}`}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span
                    className={`text-xs font-extrabold ${
                      tx.type === "EXPENSE"
                        ? "text-rose-700"
                        : tx.type === "FUND_ADVANCE"
                        ? "text-emerald-700"
                        : "text-blue-700"
                    }`}
                  >
                    {tx.type === "EXPENSE" ? "-" : "+"}
                    {formatINR(tx.amount)}
                  </span>
                  <span className="text-[9px] block text-stone-400 uppercase font-medium">
                    {tx.type === "EXPENSE" ? "Expense" : tx.type === "FUND_ADVANCE" ? "Advance" : "Settled"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
