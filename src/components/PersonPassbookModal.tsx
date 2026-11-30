"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  ArrowDownRight,
  ArrowUpRight,
  RotateCcw,
  Trash2,
  Calendar,
  Wallet,
  Copy,
  Check,
  MessageSquare,
  ArrowLeft,
  ExternalLink,
  Save,
  ChevronDown,
  ChevronUp,
  Edit3,
  FileText,
  Tag,
  Share2,
  Clock,
  User,
} from "lucide-react";
import {
  formatINR,
  formatDate,
  cleanIndianPhoneNumber,
  generatePersonPassbookWhatsApp,
} from "@/lib/utils";
import type { Person, Transaction, WeddingEvent } from "@/lib/db";
import { EditTransactionModal } from "./EditTransactionModal";

interface PersonPassbookModalProps {
  isOpen: boolean;
  onClose: () => void;
  person: Person | null;
  weddingTitle?: string;
  people?: Person[];
  events?: WeddingEvent[];
  onRefresh: () => void;
  onGiveCash: (personId: string) => void;
  onSettle: (personId: string) => void;
  onAddExpense: (personId: string) => void;
}

function WhatsAppIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

export function PersonPassbookModal({
  isOpen,
  onClose,
  person,
  weddingTitle = "Raksha's Wedding",
  people = [],
  events = [],
  onRefresh,
  onGiveCash,
  onSettle,
  onAddExpense,
}: PersonPassbookModalProps) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [filterType, setFilterType] = useState<string>("ALL");
  const [copied, setCopied] = useState(false);

  // Expanded transaction accordion ID
  const [expandedTxId, setExpandedTxId] = useState<string | null>(null);

  // Edit transaction modal state
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);

  // WhatsApp Tab / Drawer state
  const [viewMode, setViewMode] = useState<"list" | "whatsapp">("list");
  const [phoneInput, setPhoneInput] = useState<string>("");
  const [isSavingPhone, setIsSavingPhone] = useState(false);
  const [phoneSaved, setPhoneSaved] = useState(false);

  useEffect(() => {
    if (isOpen && person?.id) {
      loadHistory();
      setPhoneInput(person.phone || "");
      setViewMode("list");
      setCopied(false);
      setPhoneSaved(false);
      setExpandedTxId(null);
    }
  }, [isOpen, person?.id]);

  const loadHistory = async () => {
    if (!person) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/transactions?person_id=${person.id}&t=${Date.now()}`, {
        cache: "no-store",
      });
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

  const handleDelete = async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (
      !confirm(
        "Are you sure you want to delete this transaction entry? This will reverse the balance."
      )
    )
      return;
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

  const handleShareReceiptWhatsApp = (tx: Transaction, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const isExp = tx.type === "EXPENSE";
    const isAdv = tx.type === "FUND_ADVANCE";
    let msg = `🌸 *${weddingTitle.toUpperCase()} — TRANSACTION RECEIPT* 🌸\n\n`;
    msg += `📌 *Item:* ${tx.title}\n`;
    msg += `💰 *Amount:* ${formatINR(tx.amount)} (${isExp ? "Expense" : isAdv ? "Advance" : "Settlement"})\n`;
    if (tx.event_name) msg += `🎉 *Ceremony:* ${tx.event_name}\n`;
    if (tx.category && tx.category !== "General") msg += `🏷️ *Category:* ${tx.category}\n`;
    msg += `👤 *Account:* ${person.name} (${person.role})\n`;
    if (tx.giver_name) msg += `🤝 *Given by:* ${tx.giver_name}\n`;
    msg += `💳 *Payment Mode:* ${tx.payment_mode}\n`;
    msg += `📅 *Date:* ${formatDate(tx.date)}${tx.time ? ` at ${tx.time}` : ""}\n`;
    if (tx.notes && tx.notes.trim()) {
      msg += `📝 *Notes & Location:* ${tx.notes}\n`;
    }
    msg += `\n_Managed by Om Shinde • Wedding Funds PWA_`;

    const encoded = encodeURIComponent(msg);
    const cleaned = cleanIndianPhoneNumber(person.phone);
    if (cleaned) {
      window.open(`https://api.whatsapp.com/send?phone=${cleaned}&text=${encoded}`, "_blank");
    } else {
      window.open(`https://api.whatsapp.com/send?text=${encoded}`, "_blank");
    }
  };

  const formattedWhatsAppText = generatePersonPassbookWhatsApp({
    person,
    transactions,
    weddingTitle,
  });

  const handleCopyWhatsApp = () => {
    navigator.clipboard.writeText(formattedWhatsAppText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleOpenWhatsApp = (targetPhone?: string) => {
    const encoded = encodeURIComponent(formattedWhatsAppText);
    const cleaned = cleanIndianPhoneNumber(
      targetPhone !== undefined ? targetPhone : phoneInput || person.phone
    );
    if (cleaned) {
      window.open(`https://api.whatsapp.com/send?phone=${cleaned}&text=${encoded}`, "_blank");
    } else {
      window.open(`https://api.whatsapp.com/send?text=${encoded}`, "_blank");
    }
  };

  const handleSavePhone = async () => {
    if (!person) return;
    setIsSavingPhone(true);
    try {
      const res = await fetch(`/api/people/${person.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: phoneInput.trim() }),
      });
      if (res.ok) {
        setPhoneSaved(true);
        setTimeout(() => setPhoneSaved(false), 2500);
        onRefresh();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsSavingPhone(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
        <div className="w-full max-w-xl bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden border border-amber-900/10 max-h-[92vh] flex flex-col">
          {/* Header with Person Avatar and Badge */}
          <div className="px-6 py-5 bg-gradient-to-r from-stone-900 via-stone-800 to-amber-950 text-white shrink-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-xl text-white shadow-md shrink-0"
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
                  <p className="text-xs text-stone-300">
                    {person.role} • Wedding Passbook Statement
                  </p>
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

          {/* Action Toolbar */}
          <div className="flex items-center justify-between px-5 py-2.5 bg-stone-100 border-b border-stone-200 text-xs gap-2 shrink-0 overflow-x-auto">
            {viewMode === "list" ? (
              <>
                <div className="flex items-center gap-1.5 shrink-0">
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

                {/* Dedicated WhatsApp Action Button */}
                <button
                  onClick={() => setViewMode("whatsapp")}
                  className="px-3 py-1.5 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold flex items-center gap-1.5 shadow-sm transition-all shrink-0 hover:scale-[1.02] active:scale-[0.98]"
                  title="Send passbook statement on WhatsApp"
                >
                  <WhatsAppIcon className="w-4 h-4 fill-white" />
                  <span>Send on WhatsApp</span>
                </button>
              </>
            ) : (
              <div className="w-full flex items-center justify-between">
                <button
                  onClick={() => setViewMode("list")}
                  className="px-2.5 py-1.5 rounded-lg bg-white border border-stone-300 hover:bg-stone-50 text-stone-700 font-semibold flex items-center gap-1 transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Transactions</span>
                </button>

                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-bold text-emerald-800 flex items-center gap-1">
                    <WhatsAppIcon className="w-3.5 h-3.5 fill-[#25D366]" />
                    WhatsApp Sharing
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* View Mode 1: WhatsApp Passbook Sharing Screen */}
          {viewMode === "whatsapp" ? (
            <div className="p-6 overflow-y-auto space-y-4 flex-1">
              <div className="bg-emerald-50/70 border border-emerald-200/90 rounded-2xl p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-[#25D366] text-white flex items-center justify-center shadow-xs shrink-0">
                      <WhatsAppIcon className="w-5 h-5 fill-white" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-stone-900">
                        Send Statement to {person.name}
                      </h3>
                      <p className="text-xs text-stone-500">
                        Instantly share itemized wedding expenses, advances, and current pocket balance
                      </p>
                    </div>
                  </div>
                </div>

                {/* Recipient Phone Input */}
                <div className="mt-3 pt-3 border-t border-emerald-200/60">
                  <label className="block text-[11px] font-bold text-emerald-950 uppercase tracking-wider mb-1.5">
                    WhatsApp Mobile Number
                  </label>
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-stone-400 text-xs font-semibold">
                        🇮🇳 +91
                      </div>
                      <input
                        type="tel"
                        value={phoneInput}
                        onChange={(e) => setPhoneInput(e.target.value)}
                        placeholder="e.g. 98765 43210"
                        className="w-full pl-16 pr-3 py-2 bg-white rounded-xl border border-emerald-300 text-sm font-semibold text-stone-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 placeholder:text-stone-300"
                      />
                    </div>
                    <button
                      onClick={handleSavePhone}
                      disabled={isSavingPhone || !phoneInput.trim()}
                      className="px-3 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 disabled:opacity-50 text-white font-bold text-xs flex items-center gap-1 transition-all shrink-0"
                      title="Save this number to person profile"
                    >
                      {phoneSaved ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          Saved!
                        </>
                      ) : (
                        <>
                          <Save className="w-3.5 h-3.5" />
                          Save
                        </>
                      )}
                    </button>
                  </div>
                  <p className="text-[10px] text-stone-400 mt-1">
                    Optional: If number is left blank, WhatsApp will prompt you to select any contact or family group.
                  </p>
                </div>
              </div>

              {/* Quick Action Send Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  onClick={() => handleOpenWhatsApp()}
                  className="w-full py-3 px-4 rounded-2xl bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-[0.99]"
                >
                  <WhatsAppIcon className="w-5 h-5 fill-white" />
                  <span>
                    {phoneInput.trim() ? `Send to ${person.name}` : "Send on WhatsApp"}
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                </button>

                <button
                  onClick={handleCopyWhatsApp}
                  className="w-full py-3 px-4 rounded-2xl bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold text-sm transition-all flex items-center justify-center gap-2 border border-stone-200"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-600" />
                      Copied to Clipboard!
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-stone-600" />
                      Copy Passbook Statement
                    </>
                  )}
                </button>
              </div>

              {/* Alternative: Share to Any Group / Contact */}
              {phoneInput.trim() && (
                <button
                  onClick={() => handleOpenWhatsApp("")}
                  className="w-full py-2 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-xs font-semibold flex items-center justify-center gap-1.5 border border-emerald-200 transition-colors"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Or Share to Family WhatsApp Group / Other Contact</span>
                </button>
              )}

              {/* Formatted Message Live Preview */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-bold text-stone-600 uppercase tracking-wider">
                    Live Message Preview:
                  </span>
                  <span className="text-[11px] text-stone-400">
                    {transactions.length} record(s) included
                  </span>
                </div>
                <div className="p-4 rounded-2xl bg-stone-900 text-stone-100 font-mono text-xs whitespace-pre-wrap leading-relaxed max-h-64 overflow-y-auto border border-stone-800 selection:bg-amber-600 selection:text-white shadow-inner">
                  {formattedWhatsAppText}
                </div>
              </div>
            </div>
          ) : (
            /* View Mode 2: Standard Passbook Transactions List */
            <>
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

              {/* Helper text explaining click-to-expand */}
              <div className="px-6 pt-2 pb-0 flex items-center justify-between text-[11px] text-stone-400">
                <span>💡 Tap any transaction below to see where money was spent & notes</span>
                <span>{filtered.length} entries</span>
              </div>

              {/* Transaction Timeline */}
              <div className="p-6 pt-3 overflow-y-auto space-y-3 flex-1">
                {loading ? (
                  <div className="text-center py-10 text-stone-400 text-sm">
                    Loading passbook...
                  </div>
                ) : filtered.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="w-12 h-12 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-2">
                      <Wallet className="w-6 h-6" />
                    </div>
                    <p className="text-sm font-bold text-stone-700">
                      No transactions recorded yet
                    </p>
                    <p className="text-xs text-stone-400 mt-0.5">
                      Use the buttons above to log an expense or allocate cash advance to {person.name}.
                    </p>
                  </div>
                ) : (
                  filtered.map((tx) => {
                    const isExpense = tx.type === "EXPENSE";
                    const isAdvance = tx.type === "FUND_ADVANCE";
                    const isSettlement = tx.type === "SETTLEMENT";
                    const isExpanded = expandedTxId === tx.id;

                    return (
                      <div
                        key={tx.id}
                        onClick={() => setExpandedTxId(isExpanded ? null : tx.id)}
                        className={`rounded-2xl border transition-all cursor-pointer overflow-hidden ${
                          isExpanded
                            ? "bg-amber-50/40 border-amber-400 shadow-md ring-2 ring-amber-400/20"
                            : "bg-stone-50 border-stone-200/80 hover:border-amber-300 hover:bg-stone-50/80"
                        }`}
                      >
                        {/* Summary Header Row */}
                        <div className="p-3.5 flex items-center justify-between gap-3">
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
                              <div className="flex items-center gap-2 text-[11px] text-stone-500 mt-0.5 flex-wrap">
                                <span className="flex items-center gap-0.5">
                                  <Calendar className="w-3 h-3" />
                                  {formatDate(tx.date)}
                                </span>
                                {tx.event_name && (
                                  <span className="px-1.5 py-0.2 rounded-md bg-stone-200 text-stone-700 font-medium truncate max-w-[120px]">
                                    {tx.event_name}
                                  </span>
                                )}
                                <span className="font-semibold text-stone-600">{tx.payment_mode}</span>
                                {tx.notes && (
                                  <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-1.5 py-0.2 rounded">
                                    Notes
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2.5 shrink-0">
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

                            <div className="text-stone-400 hover:text-amber-700 transition-colors pl-1">
                              {isExpanded ? (
                                <ChevronUp className="w-5 h-5 text-amber-700" />
                              ) : (
                                <ChevronDown className="w-5 h-5" />
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Expanded Full Details Panel */}
                        {isExpanded && (
                          <div
                            onClick={(e) => e.stopPropagation()}
                            className="px-4 pb-4 pt-1 border-t border-amber-200/80 bg-white space-y-3 animate-in fade-in slide-in-from-top-1 duration-150"
                          >
                            {/* Where Spent & Notes Box */}
                            <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-3">
                              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-950 mb-1">
                                <FileText className="w-3.5 h-3.5 text-amber-700" />
                                <span>Where Spent & Notes:</span>
                              </div>
                              {tx.notes && tx.notes.trim() ? (
                                <p className="text-xs font-medium text-stone-800 whitespace-pre-wrap leading-relaxed">
                                  {tx.notes}
                                </p>
                              ) : (
                                <p className="text-xs italic text-stone-400">
                                  No specific notes logged. Click &ldquo;Edit Details&rdquo; below to add where this money was spent.
                                </p>
                              )}
                            </div>

                            {/* Details Grid */}
                            <div className="grid grid-cols-2 gap-2 text-xs">
                              {tx.category && (
                                <div className="bg-stone-50 rounded-lg p-2 border border-stone-200/60">
                                  <span className="text-[10px] font-bold text-stone-400 block uppercase flex items-center gap-1">
                                    <Tag className="w-3 h-3" /> Category
                                  </span>
                                  <span className="font-semibold text-stone-800">{tx.category}</span>
                                </div>
                              )}

                              {tx.event_name && (
                                <div className="bg-stone-50 rounded-lg p-2 border border-stone-200/60">
                                  <span className="text-[10px] font-bold text-stone-400 block uppercase">
                                    Ceremony
                                  </span>
                                  <span className="font-semibold text-stone-800">{tx.event_name}</span>
                                </div>
                              )}

                              <div className="bg-stone-50 rounded-lg p-2 border border-stone-200/60">
                                <span className="text-[10px] font-bold text-stone-400 block uppercase flex items-center gap-1">
                                  <Clock className="w-3 h-3" /> Date & Time
                                </span>
                                <span className="font-semibold text-stone-800">
                                  {formatDate(tx.date)} {tx.time ? `• ${tx.time}` : ""}
                                </span>
                              </div>

                              <div className="bg-stone-50 rounded-lg p-2 border border-stone-200/60">
                                <span className="text-[10px] font-bold text-stone-400 block uppercase flex items-center gap-1">
                                  <User className="w-3 h-3" /> Account
                                </span>
                                <span className="font-semibold text-stone-800">
                                  {person.name}
                                  {tx.giver_name && ` (from ${tx.giver_name})`}
                                </span>
                              </div>
                            </div>

                            {/* Action Buttons: Edit, WhatsApp Receipt, Delete */}
                            <div className="flex items-center justify-between pt-2 border-t border-stone-100 gap-2">
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setEditingTx(tx);
                                  }}
                                  className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs flex items-center gap-1.5 transition-colors shadow-xs"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                  <span>Edit Details</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={(e) => handleShareReceiptWhatsApp(tx, e)}
                                  className="px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 font-bold text-xs flex items-center gap-1 transition-colors"
                                  title="Share this receipt on WhatsApp"
                                >
                                  <Share2 className="w-3.5 h-3.5 text-emerald-700" />
                                  <span>Receipt</span>
                                </button>
                              </div>

                              <button
                                type="button"
                                onClick={(e) => handleDelete(tx.id, e)}
                                className="px-2.5 py-1.5 rounded-lg text-rose-600 hover:bg-rose-50 border border-rose-200 text-xs font-bold flex items-center gap-1 transition-colors"
                                title="Delete this entry"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Delete</span>
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              {/* Bottom Floating Bar on Mobile: Quick WhatsApp statement access */}
              <div className="p-3 bg-stone-50 border-t border-stone-200 flex items-center justify-between gap-2 shrink-0">
                <span className="text-xs text-stone-500">
                  Send entire statement to {person.name}?
                </span>
                <button
                  onClick={() => setViewMode("whatsapp")}
                  className="px-3 py-1.5 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold text-xs flex items-center gap-1.5 shadow-xs transition-all hover:scale-[1.02] active:scale-[0.98]"
                >
                  <WhatsAppIcon className="w-3.5 h-3.5 fill-white" />
                  <span>Send on WhatsApp</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Edit Transaction Modal */}
      {editingTx && (
        <EditTransactionModal
          isOpen={!!editingTx}
          onClose={() => setEditingTx(null)}
          transaction={editingTx}
          people={people}
          events={events}
          onSuccess={() => {
            loadHistory();
            onRefresh();
            setEditingTx(null);
          }}
          onDelete={(id) => {
            handleDelete(id);
            setEditingTx(null);
          }}
        />
      )}
    </>
  );
}
