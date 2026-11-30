"use client";

import React, { useState } from "react";
import { LayoutDashboard, Users, Calendar, ReceiptText, Plus, ArrowDownRight, HandCoins, RotateCcw, X } from "lucide-react";

interface BottomNavProps {
  activeTab: "overview" | "people" | "events" | "transactions";
  onTabChange: (tab: "overview" | "people" | "events" | "transactions") => void;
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
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs animate-in fade-in"
        />
      )}

      {/* Speed Dial Floating Action Items */}
      {speedDialOpen && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 flex flex-col items-center gap-3 animate-in slide-in-from-bottom-5 duration-200">
          <button
            onClick={() => {
              setSpeedDialOpen(false);
              onOpenAddExpense();
            }}
            className="flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-rose-700 text-white font-bold text-xs shadow-xl hover:bg-rose-800 transition-all active:scale-95 border border-rose-600"
          >
            <ArrowDownRight className="w-4 h-4" />
            <span>Log Expense (खर्च)</span>
          </button>

          <button
            onClick={() => {
              setSpeedDialOpen(false);
              onOpenGiveAdvance();
            }}
            className="flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-emerald-700 text-white font-bold text-xs shadow-xl hover:bg-emerald-800 transition-all active:scale-95 border border-emerald-600"
          >
            <HandCoins className="w-4 h-4" />
            <span>Give Advance (रुपये सौंपें)</span>
          </button>

          <button
            onClick={() => {
              setSpeedDialOpen(false);
              onOpenSettle();
            }}
            className="flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-blue-700 text-white font-bold text-xs shadow-xl hover:bg-blue-800 transition-all active:scale-95 border border-blue-600"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Settle Cash (रोकड़ चुकता)</span>
          </button>
        </div>
      )}

      {/* Bottom Bar Container */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-stone-200/80 shadow-lg px-2 sm:px-6 py-2">
        <div className="max-w-md mx-auto flex items-center justify-between relative">
          {/* Tab: Overview */}
          <button
            onClick={() => onTabChange("overview")}
            className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors ${
              activeTab === "overview" ? "text-amber-800 font-bold" : "text-stone-400 hover:text-stone-700"
            }`}
          >
            <LayoutDashboard className={`w-5 h-5 ${activeTab === "overview" ? "scale-110" : ""}`} />
            <span className="text-[10px] mt-1">Overview</span>
          </button>

          {/* Tab: People */}
          <button
            onClick={() => onTabChange("people")}
            className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors ${
              activeTab === "people" ? "text-amber-800 font-bold" : "text-stone-400 hover:text-stone-700"
            }`}
          >
            <Users className={`w-5 h-5 ${activeTab === "people" ? "scale-110" : ""}`} />
            <span className="text-[10px] mt-1">People</span>
          </button>

          {/* Central Floating Plus Button */}
          <div className="flex-1 flex justify-center -mt-6">
            <button
              onClick={() => setSpeedDialOpen(!speedDialOpen)}
              className={`w-13 h-13 rounded-full flex items-center justify-center text-white shadow-xl ring-4 ring-white transition-all transform active:scale-90 ${
                speedDialOpen
                  ? "bg-stone-900 rotate-45"
                  : "bg-gradient-to-tr from-rose-800 via-rose-700 to-amber-600 hover:scale-105"
              }`}
              title="Quick Action"
            >
              <Plus className="w-7 h-7" />
            </button>
          </div>

          {/* Tab: Events */}
          <button
            onClick={() => onTabChange("events")}
            className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors ${
              activeTab === "events" ? "text-amber-800 font-bold" : "text-stone-400 hover:text-stone-700"
            }`}
          >
            <Calendar className={`w-5 h-5 ${activeTab === "events" ? "scale-110" : ""}`} />
            <span className="text-[10px] mt-1">Events</span>
          </button>

          {/* Tab: Transactions */}
          <button
            onClick={() => onTabChange("transactions")}
            className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors ${
              activeTab === "transactions" ? "text-amber-800 font-bold" : "text-stone-400 hover:text-stone-700"
            }`}
          >
            <ReceiptText className={`w-5 h-5 ${activeTab === "transactions" ? "scale-110" : ""}`} />
            <span className="text-[10px] mt-1">Ledger</span>
          </button>
        </div>
      </nav>
    </>
  );
}
