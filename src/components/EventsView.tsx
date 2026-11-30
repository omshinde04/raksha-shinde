"use client";

import React, { useState } from "react";
import { CalendarPlus, ArrowDownRight, Filter, Calendar, Edit2 } from "lucide-react";
import { formatINR, formatCompactINR, formatDate } from "@/lib/utils";
import type { WeddingEvent } from "@/lib/db";

interface EventsViewProps {
  events: WeddingEvent[];
  onOpenAddEvent: () => void;
  onEditEvent: (event: WeddingEvent) => void;
  onAddExpenseForEvent: (eventId: string) => void;
  onFilterByEvent: (eventId: string) => void;
}

export function EventsView({
  events,
  onOpenAddEvent,
  onEditEvent,
  onAddExpenseForEvent,
  onFilterByEvent,
}: EventsViewProps) {
  const [searchTerm, setSearchTerm] = useState("");

  const filtered = events.filter((e) =>
    e.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-5 pb-24">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-stone-900 tracking-tight font-serif-title">
            Wedding Ceremonies & Events (कार्यक्रम बजट)
          </h2>
          <p className="text-xs text-stone-500">
            Track expenses allocated and spent per ceremony
          </p>
        </div>

        <button
          onClick={onOpenAddEvent}
          className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-rose-800 to-rose-950 hover:from-rose-900 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-rose-900/15 active:scale-95 transition-all"
        >
          <CalendarPlus className="w-4 h-4" />
          <span>+ Add Ceremony</span>
        </button>
      </div>

      {/* Search Bar */}
      <div>
        <input
          type="text"
          placeholder="Search ceremonies (e.g. Haldi, Sangeet, Catering, Reception)..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full px-4 py-2.5 text-sm bg-white border border-stone-200 rounded-2xl focus:outline-none focus:border-rose-600 shadow-xs"
        />
      </div>

      {/* Grid of Event Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((event) => {
          const spent = event.total_spent || 0;
          const budget = event.allocated_budget || 0;
          const pct = budget > 0 ? (spent / budget) * 100 : 0;

          return (
            <div
              key={event.id}
              className="bg-white rounded-3xl border border-stone-200/90 shadow-xs hover:shadow-md transition-all p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-4 h-4 rounded-full shrink-0 ring-4 ring-stone-100"
                      style={{ backgroundColor: event.color || "#E11D48" }}
                    />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h3 className="text-base font-bold text-stone-900 leading-tight">
                          {event.name}
                        </h3>
                        <button
                          onClick={() => onEditEvent(event)}
                          className="p-1 rounded-md text-stone-400 hover:text-rose-700 hover:bg-stone-100 transition-colors"
                          title="Edit Ceremony Details"
                        >
                          <Edit2 className="w-3 h-3" />
                        </button>
                      </div>
                      {event.event_date && (
                        <p className="text-[11px] text-stone-500 flex items-center gap-1 mt-0.5">
                          <Calendar className="w-3 h-3" />
                          {formatDate(event.event_date)}
                        </p>
                      )}
                    </div>
                  </div>

                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-stone-100 text-stone-600">
                    {event.expense_count || 0} bills
                  </span>
                </div>

                {/* Amount details */}
                <div className="my-3 p-3 rounded-2xl bg-stone-50 border border-stone-100">
                  <div className="flex justify-between items-baseline mb-1">
                    <span className="text-[11px] font-semibold text-stone-500 uppercase">
                      Total Spent
                    </span>
                    <span className="text-lg font-black text-rose-900">
                      {formatINR(spent)}
                    </span>
                  </div>

                  {budget > 0 && (
                    <div className="flex justify-between text-[11px] text-stone-500">
                      <span>Target Budget</span>
                      <span className="font-semibold text-stone-700">{formatINR(budget)}</span>
                    </div>
                  )}

                  {budget > 0 && (
                    <div className="w-full h-2 rounded-full bg-stone-200 overflow-hidden mt-2">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${Math.min(100, pct)}%`,
                          backgroundColor: event.color || "#E11D48",
                        }}
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 border-t border-stone-100 flex items-center justify-between gap-2">
                <button
                  onClick={() => onFilterByEvent(event.id)}
                  className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs flex items-center gap-1 transition-colors"
                >
                  <Filter className="w-3 h-3 text-stone-600" />
                  View Bills
                </button>

                <button
                  onClick={() => onAddExpenseForEvent(event.id)}
                  className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-800 font-bold text-xs flex items-center gap-1 transition-colors border border-rose-200"
                >
                  <ArrowDownRight className="w-3.5 h-3.5" />
                  + Log Expense
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
