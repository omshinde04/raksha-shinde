"use client";

import React, { useState } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  RotateCcw,
  Search,
  Download,
  Trash2,
  Calendar,
  Filter,
  ChevronDown,
  ChevronUp,
  FileText,
  Tag,
  Clock,
  User,
  Edit3,
  Share2,
} from "lucide-react";
import { formatINR, formatDate, cleanIndianPhoneNumber } from "@/lib/utils";
import type { Transaction, Person, WeddingEvent } from "@/lib/db";
import { EditTransactionModal } from "./EditTransactionModal";

interface TransactionsViewProps {
  transactions: Transaction[];
  people: Person[];
  events: WeddingEvent[];
  selectedEventId?: string;
  selectedPersonId?: string;
  onRefresh: () => void;
}

export function TransactionsView({
  transactions,
  people,
  events,
  selectedEventId,
  selectedPersonId,
  onRefresh,
}: TransactionsViewProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("ALL");
  const [personFilter, setPersonFilter] = useState<string>(
    selectedPersonId ? selectedPersonId.toString() : "ALL"
  );
  const [eventFilter, setEventFilter] = useState<string>(
    selectedEventId ? selectedEventId.toString() : "ALL"
  );
  const [modeFilter, setModeFilter] = useState<string>("ALL");

  const [expandedTxId, setExpandedTxId] = useState<string | null>(null);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);

  const filtered = transactions.filter((t) => {
    if (typeFilter !== "ALL" && t.type !== typeFilter) return false;
    if (
      personFilter !== "ALL" &&
      t.person_id.toString() !== personFilter &&
      t.giver_id?.toString() !== personFilter
    )
      return false;
    if (eventFilter !== "ALL" && t.event_id?.toString() !== eventFilter) return false;
    if (modeFilter !== "ALL" && t.payment_mode !== modeFilter) return false;

    if (searchTerm.trim() !== "") {
      const q = searchTerm.toLowerCase();
      const matchTitle = t.title.toLowerCase().includes(q);
      const matchPerson = t.person_name?.toLowerCase().includes(q);
      const matchGiver = t.giver_name?.toLowerCase().includes(q);
      const matchEvent = t.event_name?.toLowerCase().includes(q);
      const matchNotes = t.notes?.toLowerCase().includes(q);
      const matchCategory = t.category?.toLowerCase().includes(q);
      if (!matchTitle && !matchPerson && !matchGiver && !matchEvent && !matchNotes && !matchCategory)
        return false;
    }

    return true;
  });

  const totalFilteredAmount = filtered.reduce((acc, t) => {
    if (t.type === "EXPENSE") return acc + t.amount;
    return acc;
  }, 0);

  const handleDelete = async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (
      !confirm(
        "Are you sure you want to delete this transaction? This will reverse the account balance."
      )
    )
      return;
    try {
      const res = await fetch(`/api/transactions/${id}`, { method: "DELETE" });
      if (res.ok) {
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
    let msg = `🌸 *WEDDING TRANSACTION RECEIPT* 🌸\n\n`;
    msg += `📌 *Item:* ${tx.title}\n`;
    msg += `💰 *Amount:* ${formatINR(tx.amount)} (${isExp ? "Expense" : isAdv ? "Advance" : "Settlement"})\n`;
    if (tx.event_name) msg += `🎉 *Ceremony:* ${tx.event_name}\n`;
    if (tx.category && tx.category !== "General") msg += `🏷️ *Category:* ${tx.category}\n`;
    msg += `👤 *Account:* ${tx.person_name || "Family"}\n`;
    if (tx.giver_name) msg += `🤝 *Given by:* ${tx.giver_name}\n`;
    msg += `💳 *Payment Mode:* ${tx.payment_mode}\n`;
    msg += `📅 *Date:* ${formatDate(tx.date)}${tx.time ? ` at ${tx.time}` : ""}\n`;
    if (tx.notes && tx.notes.trim()) {
      msg += `📝 *Notes & Location:* ${tx.notes}\n`;
    }
    msg += `\n_Managed by Om Shinde • Wedding Funds PWA_`;

    const encoded = encodeURIComponent(msg);
    window.open(`https://api.whatsapp.com/send?text=${encoded}`, "_blank");
  };

  const handleExportCSV = () => {
    window.location.href = "/api/export?format=csv";
  };

  return (
    <div className="space-y-5 pb-24">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-stone-900 tracking-tight font-serif-title">
            All Wedding Ledger Logs (हिसाब किताब)
          </h2>
          <p className="text-xs text-stone-500">
            Search, filter, audit, and tap any entry to see full notes & where money was spent
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          className="px-3.5 py-2 rounded-xl bg-white border border-stone-200 hover:bg-stone-50 text-stone-700 font-bold text-xs flex items-center gap-1.5 shadow-2xs transition-colors"
        >
          <Download className="w-3.5 h-3.5 text-stone-600" />
          <span>Export Excel/CSV</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-stone-200/90 shadow-xs space-y-4">
        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by title, notes, where spent, person name, or category..."
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-stone-50 border border-stone-200 text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all placeholder:text-stone-400"
          />
        </div>

        {/* Filter Selects Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {/* Type Filter */}
          <div>
            <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-wider mb-1">
              Type
            </label>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-xs font-semibold text-stone-800 focus:outline-none focus:ring-2 focus:ring-amber-500"
            >
              <option value="ALL">All Types</option>
              <option value="EXPENSE">Expenses Only</option>
              <option value="FUND_ADVANCE">Advances Only</option>
              <option value="SETTLEMENT">Settlements Only</option>
            </select>
          </div>

          {/* Person Filter */}
          <div>
            <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-wider mb-1">
              Family Member
            </label>
            <select
              value={personFilter}
              onChange={(e) => setPersonFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-xs font-semibold text-stone-800 focus:outline-none focus:ring-2 focus:ring-amber-500"
            >
              <option value="ALL">All People</option>
              {people.map((p) => (
                <option key={p.id} value={p.id.toString()}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          {/* Ceremony Filter */}
          <div>
            <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-wider mb-1">
              Ceremony
            </label>
            <select
              value={eventFilter}
              onChange={(e) => setEventFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-xs font-semibold text-stone-800 focus:outline-none focus:ring-2 focus:ring-amber-500"
            >
              <option value="ALL">All Ceremonies</option>
              {events.map((e) => (
                <option key={e.id} value={e.id.toString()}>
                  {e.name}
                </option>
              ))}
            </select>
          </div>

          {/* Payment Mode */}
          <div>
            <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-wider mb-1">
              Payment Mode
            </label>
            <select
              value={modeFilter}
              onChange={(e) => setModeFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-xs font-semibold text-stone-800 focus:outline-none focus:ring-2 focus:ring-amber-500"
            >
              <option value="ALL">All Modes</option>
              <option value="CASH">Cash</option>
              <option value="UPI">UPI / Online</option>
              <option value="BANK_TRANSFER">Bank Transfer</option>
              <option value="CARD">Card</option>
            </select>
          </div>
        </div>

        {/* Filter Summary */}
        <div className="flex items-center justify-between pt-2 border-t border-stone-100 text-xs text-stone-500">
          <span>
            Showing <strong className="text-stone-900">{filtered.length}</strong> record(s)
          </span>
          <span>
            Total Expenses in view:{" "}
            <strong className="text-rose-700 font-black">{formatINR(totalFilteredAmount)}</strong>
          </span>
        </div>
      </div>

      {/* Transactions List */}
      <div className="bg-white rounded-3xl border border-stone-200/90 shadow-xs overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center text-stone-400 text-xs">
            No matching transaction records found. Try adjusting your filters.
          </div>
        ) : (
          <div className="divide-y divide-stone-100">
            {filtered.map((tx) => {
              const isExpense = tx.type === "EXPENSE";
              const isAdvance = tx.type === "FUND_ADVANCE";
              const isSettlement = tx.type === "SETTLEMENT";
              const isExpanded = expandedTxId === tx.id;

              return (
                <div
                  key={tx.id}
                  onClick={() => setExpandedTxId(isExpanded ? null : tx.id)}
                  className={`transition-colors cursor-pointer ${
                    isExpanded ? "bg-amber-50/40" : "hover:bg-stone-50"
                  }`}
                >
                  {/* Summary Row */}
                  <div className="p-4 sm:p-5 flex items-center justify-between gap-3 group">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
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
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-bold text-stone-900 truncate">{tx.title}</p>
                          {tx.event_name && (
                            <span
                              className="hidden sm:inline text-[10px] font-bold px-2 py-0.5 rounded-full text-white shrink-0"
                              style={{ backgroundColor: tx.event_color || "#E11D48" }}
                            >
                              {tx.event_name}
                            </span>
                          )}
                          {tx.notes && (
                            <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-1.5 py-0.2 rounded shrink-0">
                              Notes
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-stone-500 mt-1">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-stone-400" />
                            {formatDate(tx.date)}
                          </span>
                          <span>•</span>
                          <span className="font-semibold text-stone-700">
                            {isAdvance
                              ? `${tx.giver_name || "Treasury"} ➔ ${tx.person_name}`
                              : isSettlement
                              ? `${tx.person_name} ➔ ${tx.giver_name || "Treasury"}`
                              : `Paid by ${tx.person_name || "Family"}`}
                          </span>
                          <span>•</span>
                          <span className="px-1.5 py-0.2 rounded-md bg-stone-100 text-stone-600 font-medium text-[11px]">
                            {tx.payment_mode}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right">
                        <p
                          className={`text-base sm:text-lg font-black ${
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
                        <span className="text-[10px] font-bold text-stone-400 uppercase block">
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
                      className="px-5 pb-5 pt-1 border-t border-amber-200/80 bg-stone-50/60 space-y-3"
                    >
                      {/* Where Spent & Notes Box */}
                      <div className="bg-amber-50/80 border border-amber-200 rounded-2xl p-3.5">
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
                            No specific notes logged. Click &ldquo;Edit Details&rdquo; below to record location/notes.
                          </p>
                        )}
                      </div>

                      {/* Details Grid */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                        {tx.category && (
                          <div className="bg-white rounded-xl p-2.5 border border-stone-200/80">
                            <span className="text-[10px] font-bold text-stone-400 block uppercase flex items-center gap-1">
                              <Tag className="w-3 h-3" /> Category
                            </span>
                            <span className="font-semibold text-stone-800">{tx.category}</span>
                          </div>
                        )}

                        {tx.event_name && (
                          <div className="bg-white rounded-xl p-2.5 border border-stone-200/80">
                            <span className="text-[10px] font-bold text-stone-400 block uppercase">
                              Ceremony
                            </span>
                            <span className="font-semibold text-stone-800">{tx.event_name}</span>
                          </div>
                        )}

                        <div className="bg-white rounded-xl p-2.5 border border-stone-200/80">
                          <span className="text-[10px] font-bold text-stone-400 block uppercase flex items-center gap-1">
                            <Clock className="w-3 h-3" /> Date & Time
                          </span>
                          <span className="font-semibold text-stone-800">
                            {formatDate(tx.date)} {tx.time ? `• ${tx.time}` : ""}
                          </span>
                        </div>

                        <div className="bg-white rounded-xl p-2.5 border border-stone-200/80">
                          <span className="text-[10px] font-bold text-stone-400 block uppercase flex items-center gap-1">
                            <User className="w-3 h-3" /> Account
                          </span>
                          <span className="font-semibold text-stone-800">
                            {tx.person_name}
                            {tx.giver_name && ` (from ${tx.giver_name})`}
                          </span>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex items-center justify-between pt-2 border-t border-stone-200/70 gap-2">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingTx(tx);
                            }}
                            className="px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs flex items-center gap-1.5 transition-colors shadow-xs"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Edit Details</span>
                          </button>

                          <button
                            type="button"
                            onClick={(e) => handleShareReceiptWhatsApp(tx, e)}
                            className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 font-bold text-xs flex items-center gap-1 transition-colors"
                            title="Share this receipt on WhatsApp"
                          >
                            <Share2 className="w-3.5 h-3.5 text-emerald-700" />
                            <span>WhatsApp Receipt</span>
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => handleDelete(tx.id, e)}
                          className="px-3 py-1.5 rounded-xl text-rose-600 hover:bg-rose-50 border border-rose-200 text-xs font-bold flex items-center gap-1 transition-colors"
                          title="Delete this record"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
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
            onRefresh();
            setEditingTx(null);
          }}
          onDelete={(id) => {
            handleDelete(id);
            setEditingTx(null);
          }}
        />
      )}
    </div>
  );
}
