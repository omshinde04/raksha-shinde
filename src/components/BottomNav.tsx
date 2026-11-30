"use client";

import React, { useState } from "react";
import {
  LayoutDashboard,
  Users,
  Calendar,
  ReceiptText,
  BarChart3,
  Plus,
  ArrowDownRight,
  HandCoins,
  RotateCcw,
} from "lucide-react";

interface BottomNavProps {
  activeTab: "overview" | "people" | "events" | "analytics" | "transactions";
  onTabChange: (tab: "overview" | "people" | "events" | "analytics" | "transactions") => void;
  onOpenAddExpense: () => void;
  onOpenGiveAdvance: () => void;
  onOpenSettle: () => void;
}

export function BottomNav({
  activeTab,
  onTabChange,
  onOpenAddExpense,
  onOpenGiveAdvance,
  onOpenSettle,
}: BottomNavProps) {
  const [speedDialOpen, setSpeedDialOpen] = useState(false);

  return (
    <>
      {/* Speed dial backdrop */}
      {speedDialOpen && (
        <div
          onClick={() => setSpeedDialOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs animate-in fade-in"
        />
      )}

      {/* Speed Dial Floating Action Items */}
      {speedDialOpen && (
        <div className="fixed bottom-22 right-4 sm:right-8 z-50 flex flex-col items-end gap-2.5 animate-in slide-in-from-bottom-5 duration-200">
          <button
            onClick={() => {
              setSpeedDialOpen(false);
              onOpenAddExpense();
            }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-rose-700 hover:bg-rose-800 text-white font-bold text-xs shadow-2xl transition-all active:scale-95 border border-rose-500"
          >
            <ArrowDownRight className="w-4 h-4" />
            <span>Log Expense (खर्च)</span>
          </button>

          <button
            onClick={() => {
              setSpeedDialOpen(false);
              onOpenGiveAdvance();
            }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs shadow-2xl transition-all active:scale-95 border border-emerald-500"
          >
            <HandCoins className="w-4 h-4" />
            <span>Give Advance (रुपये सौंपें)</span>
          </button>

          <button
            onClick={() => {
              setSpeedDialOpen(false);
              onOpenSettle();
            }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs shadow-2xl transition-all active:scale-95 border border-blue-500"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Settle Cash (रोकड़ चुकता)</span>
          </button>
        </div>
      )}

      {/* Floating Action Button on Bottom Right */}
      <button
        onClick={() => setSpeedDialOpen(!speedDialOpen)}
        className={`fixed bottom-18 sm:bottom-20 right-4 sm:right-8 z-40 w-13 h-13 rounded-full flex items-center justify-center text-white shadow-2xl ring-4 ring-white/90 transition-all transform active:scale-90 ${
          speedDialOpen
            ? "bg-stone-900 rotate-45"
            : "bg-gradient-to-tr from-rose-800 via-rose-700 to-amber-600 hover:scale-105"
        }`}
        title="Quick Action"
      >
        <Plus className="w-6 h-6" />
      </button>

      {/* Bottom Bar Container with 5 Core Tabs */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-stone-200/90 shadow-lg px-2 sm:px-6 py-2">
        <div className="max-w-lg mx-auto flex items-center justify-between">
          {/* Tab: Overview */}
          <button
            onClick={() => onTabChange("overview")}
            className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors ${
              activeTab === "overview" ? "text-amber-800 font-extrabold" : "text-stone-400 hover:text-stone-700"
            }`}
          >
            <LayoutDashboard className={`w-5 h-5 ${activeTab === "overview" ? "scale-110 text-amber-800" : ""}`} />
            <span className="text-[10px] mt-1">Overview</span>
          </button>

          {/* Tab: People */}
          <button
            onClick={() => onTabChange("people")}
            className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors ${
              activeTab === "people" ? "text-amber-800 font-extrabold" : "text-stone-400 hover:text-stone-700"
            }`}
          >
            <Users className={`w-5 h-5 ${activeTab === "people" ? "scale-110 text-amber-800" : ""}`} />
            <span className="text-[10px] mt-1">People</span>
          </button>

          {/* Tab: Analytics (Graphs) */}
          <button
            onClick={() => onTabChange("analytics")}
            className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors ${
              activeTab === "analytics" ? "text-amber-800 font-extrabold" : "text-stone-400 hover:text-stone-700"
            }`}
          >
            <BarChart3 className={`w-5 h-5 ${activeTab === "analytics" ? "scale-110 text-amber-800" : ""}`} />
            <span className="text-[10px] mt-1">Graphs</span>
          </button>

          {/* Tab: Events */}
          <button
            onClick={() => onTabChange("events")}
            className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors ${
              activeTab === "events" ? "text-amber-800 font-extrabold" : "text-stone-400 hover:text-stone-700"
            }`}
          >
            <Calendar className={`w-5 h-5 ${activeTab === "events" ? "scale-110 text-amber-800" : ""}`} />
            <span className="text-[10px] mt-1">Events</span>
          </button>

          {/* Tab: Transactions */}
          <button
            onClick={() => onTabChange("transactions")}
            className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors ${
              activeTab === "transactions" ? "text-amber-800 font-extrabold" : "text-stone-400 hover:text-stone-700"
            }`}
          >
            <ReceiptText className={`w-5 h-5 ${activeTab === "transactions" ? "scale-110 text-amber-800" : ""}`} />
            <span className="text-[10px] mt-1">Ledger</span>
          </button>
        </div>
      </nav>
    </>
  );
}
