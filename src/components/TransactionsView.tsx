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
} from "lucide-react";
import { formatINR, formatDate } from "@/lib/utils";
import type { Transaction, Person, WeddingEvent } from "@/lib/db";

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

  const filtered = transactions.filter((t) => {
    if (typeFilter !== "ALL" && t.type !== typeFilter) return false;
    if (personFilter !== "ALL" && t.person_id.toString() !== personFilter && t.giver_id?.toString() !== personFilter)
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
      if (!matchTitle && !matchPerson && !matchGiver && !matchEvent && !matchNotes) return false;
    }

    return true;
  });

  const totalFilteredAmount = filtered.reduce((acc, t) => {
    if (t.type === "EXPENSE") return acc + t.amount;
    return acc;
  }, 0);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this transaction? This will reverse the balance."))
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
            Search, filter, and audit all bills, advances, and settlements
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          className="px-3.5 py-2 rounded-2xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs flex items-center gap-1.5 border border-stone-300 transition-colors"
        >
          <Download className="w-4 h-4 text-emerald-700" />
          <span>Export Excel / CSV</span>
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="p-4 rounded-3xl bg-white border border-stone-200/90 shadow-xs space-y-3">
        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by vendor, item, note, or person..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-amber-600"
          />
        </div>

        {/* Filters Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
          <div>
            <label className="text-[10px] font-bold text-stone-400 uppercase block mb-1">
              Type
            </label>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full px-2.5 py-2 bg-stone-50 border border-stone-200 rounded-xl font-medium text-stone-700 focus:outline-none"
            >
              <option value="ALL">All Types</option>
              <option value="EXPENSE">Expenses Only</option>
              <option value="FUND_ADVANCE">Advances Only</option>
              <option value="SETTLEMENT">Settlements Only</option>
            </select>
          </div>

          <div>
            <label className="text-[10px] font-bold text-stone-400 uppercase block mb-1">
              Person
            </label>
            <select
              value={personFilter}
              onChange={(e) => setPersonFilter(e.target.value)}
              className="w-full px-2.5 py-2 bg-stone-50 border border-stone-200 rounded-xl font-medium text-stone-700 focus:outline-none"
            >
              <option value="ALL">All People</option>
              {people.map((p) => (
                <option key={p.id} value={p.id.toString()}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[10px] font-bold text-stone-400 uppercase block mb-1">
              Ceremony
            </label>
            <select
              value={eventFilter}
              onChange={(e) => setEventFilter(e.target.value)}
              className="w-full px-2.5 py-2 bg-stone-50 border border-stone-200 rounded-xl font-medium text-stone-700 focus:outline-none"
            >
              <option value="ALL">All Ceremonies</option>
              {events.map((e) => (
                <option key={e.id} value={e.id.toString()}>
                  {e.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[10px] font-bold text-stone-400 uppercase block mb-1">
              Payment Mode
            </label>
            <select
              value={modeFilter}
              onChange={(e) => setModeFilter(e.target.value)}
              className="w-full px-2.5 py-2 bg-stone-50 border border-stone-200 rounded-xl font-medium text-stone-700 focus:outline-none"
            >
              <option value="ALL">All Modes</option>
              <option value="CASH">Cash</option>
              <option value="UPI">UPI</option>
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

              return (
                <div
                  key={tx.id}
                  className="p-4 sm:p-5 flex items-center justify-between gap-3 hover:bg-stone-50 transition-colors group"
                >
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

                      {tx.notes && (
                        <p className="text-xs text-stone-400 mt-1 italic">&ldquo;{tx.notes}&rdquo;</p>
                      )}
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

                    <button
                      onClick={() => handleDelete(tx.id)}
                      className="opacity-0 group-hover:opacity-100 p-2 rounded-xl text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition-all"
                      title="Delete record"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
