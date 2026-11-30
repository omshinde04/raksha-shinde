"use client";

import React, { useState, useEffect } from "react";
import { X, ArrowDownRight, ArrowUpRight, RotateCcw, Share2, Trash2, Calendar, Wallet } from "lucide-react";
import { formatINR, formatDate } from "@/lib/utils";
import type { Person, Transaction } from "@/lib/db";

interface PersonPassbookModalProps {
  isOpen: boolean;
  onClose: () => void;
  person: Person | null;
  onRefresh: () => void;
  onGiveCash: (personId: string) => void;
  onSettle: (personId: string) => void;
  onAddExpense: (personId: string) => void;
}

export function PersonPassbookModal({
  isOpen,
  onClose,
  person,
  onRefresh,
  onGiveCash,
  onSettle,
  onAddExpense,
}: PersonPassbookModalProps) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [filterType, setFilterType] = useState<string>("ALL");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen && person?.id) {
      loadHistory();
    }
  }, [isOpen, person?.id]);

  const loadHistory = async () => {
    if (!person) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/transactions?person_id=${person.id}&t=${Date.now()}`, { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setTransactions(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !person) return null;

  const filtered = transactions.filter((t) => {
    if (filterType === "ALL") return true;
    return t.type === filterType;
  });

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this transaction entry? This will reverse the balance.")) return;
    try {
      const res = await fetch(`/api/transactions/${id}`, { method: "DELETE" });
      if (res.ok) {
        loadHistory();
        onRefresh();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleShareWhatsApp = () => {
    let msg = `🌸 *Wedding Passbook: ${person.name} (${person.role})* 🌸\n\n`;
    msg += `💵 *Total Cash Received:* ${formatINR(person.total_received || 0)}\n`;
    msg += `🧾 *Total Spent on Wedding:* ${formatINR(person.total_spent || 0)}\n`;
    msg += `↩️ *Total Returned:* ${formatINR(person.total_returned || 0)}\n`;
    msg += `✨ *CURRENT CASH IN HAND:* ${formatINR(person.cash_in_hand || 0)}\n\n`;

    msg += `📝 *ITEMIZED EXPENSES:*\n`;
    transactions
      .filter((t) => t.type === "EXPENSE")
      .forEach((t) => {
        msg += `• ${formatDate(t.date)}: ${t.title} - ${formatINR(t.amount)} (${t.event_name || "General"})\n`;
      });

    msg += `\n_Managed by Om Shinde_`;

    navigator.clipboard.writeText(msg);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="w-full max-w-xl bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden border border-amber-900/10 max-h-[92vh] flex flex-col">
        {/* Header with Person Avatar and Badge */}
        <div className="px-6 py-5 bg-gradient-to-r from-stone-900 via-stone-800 to-amber-950 text-white shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-xl text-white shadow-md"
                style={{ backgroundColor: person.color || "#D97706" }}
              >
                {person.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-bold tracking-tight">{person.name}</h2>
                  {person.is_treasury === 1 && (
                    <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      Treasury
                    </span>
                  )}
                </div>
                <p className="text-xs text-stone-300">{person.role} • Personal Wedding Passbook</p>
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

          {/* Quick Balance Metrics Bar */}
          <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-white/10">
            <div className="bg-white/5 rounded-xl p-2.5 text-center">
              <span className="text-[10px] font-semibold text-stone-300 block uppercase">Received</span>
              <span className="text-sm font-bold text-emerald-400">
                {formatINR(person.total_received || 0)}
              </span>
            </div>
            <div className="bg-white/5 rounded-xl p-2.5 text-center">
              <span className="text-[10px] font-semibold text-stone-300 block uppercase">Spent</span>
              <span className="text-sm font-bold text-rose-400">
                {formatINR(person.total_spent || 0)}
              </span>
            </div>
            <div className="bg-amber-500/20 border border-amber-500/30 rounded-xl p-2.5 text-center">
              <span className="text-[10px] font-semibold text-amber-300 block uppercase">In Pocket</span>
              <span className="text-sm font-extrabold text-amber-200">
                {formatINR(person.cash_in_hand || 0)}
              </span>
            </div>
          </div>
        </div>

        {/* Action Buttons Toolbar */}
        <div className="flex items-center justify-between px-6 py-2.5 bg-stone-100 border-b border-stone-200 text-xs gap-2 shrink-0 overflow-x-auto">
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => {
                onClose();
                onAddExpense(person.id);
              }}
              className="px-2.5 py-1.5 rounded-lg bg-rose-700 hover:bg-rose-800 text-white font-semibold flex items-center gap-1 shadow-xs transition-colors shrink-0"
            >
              + Expense
            </button>
            <button
              onClick={() => {
                onClose();
                onGiveCash(person.id);
              }}
              className="px-2.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold flex items-center gap-1 shadow-xs transition-colors shrink-0"
            >
              + Give Cash
            </button>
            {(person.cash_in_hand || 0) > 0 && (
              <button
                onClick={() => {
                  onClose();
                  onSettle(person.id);
                }}
                className="px-2.5 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white font-semibold flex items-center gap-1 shadow-xs transition-colors shrink-0"
              >
                Settle Cash
              </button>
            )}
          </div>

          <button
            onClick={handleShareWhatsApp}
            className="px-2.5 py-1.5 rounded-lg bg-white border border-stone-300 hover:bg-stone-50 text-stone-700 font-semibold flex items-center gap-1 shadow-xs transition-colors shrink-0"
          >
            <Share2 className="w-3.5 h-3.5 text-emerald-600" />
            {copied ? "Copied! ✓" : "Share WhatsApp"}
          </button>
        </div>

        {/* Filter Tabs */}
        <div className="flex px-6 pt-3 gap-2 border-b border-stone-200 shrink-0">
          {[
            { id: "ALL", label: "All Records" },
            { id: "EXPENSE", label: "Expenses" },
            { id: "FUND_ADVANCE", label: "Advances" },
            { id: "SETTLEMENT", label: "Settlements" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterType(tab.id)}
              className={`pb-2.5 text-xs font-bold border-b-2 transition-all ${
                filterType === tab.id
                  ? "border-amber-600 text-amber-900"
                  : "border-transparent text-stone-400 hover:text-stone-700"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Transaction Timeline */}
        <div className="p-6 overflow-y-auto space-y-3 flex-1">
          {loading ? (
            <div className="text-center py-10 text-stone-400 text-sm">Loading passbook...</div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-12 h-12 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-2">
                <Wallet className="w-6 h-6" />
              </div>
              <p className="text-sm font-bold text-stone-700">No transactions recorded yet</p>
              <p className="text-xs text-stone-400 mt-0.5">
                Use the buttons above to log an expense or allocate cash advance to {person.name}.
              </p>
            </div>
          ) : (
            filtered.map((tx) => {
              const isExpense = tx.type === "EXPENSE";
              const isAdvance = tx.type === "FUND_ADVANCE";
              const isSettlement = tx.type === "SETTLEMENT";

              return (
                <div
                  key={tx.id}
                  className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200/80 hover:border-amber-300 transition-all flex items-center justify-between gap-3 group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        isExpense
                          ? "bg-rose-100 text-rose-700"
                          : isAdvance
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-blue-100 text-blue-700"
                      }`}
                    >
                      {isExpense && <ArrowDownRight className="w-5 h-5" />}
                      {isAdvance && <ArrowUpRight className="w-5 h-5" />}
                      {isSettlement && <RotateCcw className="w-5 h-5" />}
                    </div>

                    <div className="min-w-0">
                      <p className="text-sm font-bold text-stone-900 truncate">{tx.title}</p>
                      <div className="flex items-center gap-2 text-[11px] text-stone-500 mt-0.5">
                        <span className="flex items-center gap-0.5">
                          <Calendar className="w-3 h-3" />
                          {formatDate(tx.date)}
                        </span>
                        {tx.event_name && (
                          <span className="px-1.5 py-0.2 rounded-md bg-stone-200 text-stone-700 font-medium">
                            {tx.event_name}
                          </span>
                        )}
                        <span className="font-semibold text-stone-600">{tx.payment_mode}</span>
                      </div>
                      {tx.notes && <p className="text-xs text-stone-400 mt-1 italic">&ldquo;{tx.notes}&rdquo;</p>}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <p
                        className={`text-base font-extrabold ${
                          isExpense
                            ? "text-rose-700"
                            : isAdvance
                            ? "text-emerald-700"
                            : "text-blue-700"
                        }`}
                      >
                        {isExpense ? "-" : "+"}
                        {formatINR(tx.amount)}
                      </p>
                      <span className="text-[10px] font-bold text-stone-400 uppercase">
                        {isExpense ? "Expense" : isAdvance ? "Advance" : "Settled"}
                      </span>
                    </div>

                    <button
                      onClick={() => handleDelete(tx.id)}
                      className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition-all"
                      title="Delete entry"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
