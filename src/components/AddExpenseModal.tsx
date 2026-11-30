"use client";

import React, { useState } from "react";
import { X, Plus, Sparkles, Check } from "lucide-react";
import { formatINR } from "@/lib/utils";
import type { Person, WeddingEvent, PaymentMode } from "@/lib/db";

interface AddExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  people: Person[];
  events: WeddingEvent[];
  defaultPersonId?: number;
  defaultEventId?: number;
}

export function AddExpenseModal({
  isOpen,
  onClose,
  onSuccess,
  people,
  events,
  defaultPersonId,
  defaultEventId,
}: AddExpenseModalProps) {
  const [amount, setAmount] = useState("");
  const [title, setTitle] = useState("");
  const [personId, setPersonId] = useState<string>(
    defaultPersonId ? defaultPersonId.toString() : people[0]?.id?.toString() || ""
  );
  const [eventId, setEventId] = useState<string>(
    defaultEventId ? defaultEventId.toString() : events[0]?.id?.toString() || ""
  );
  const [category, setCategory] = useState("General");
  const [paymentMode, setPaymentMode] = useState<PaymentMode>("CASH");
  const [date, setDate] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Sync defaults when modal opens
  React.useEffect(() => {
    if (isOpen && !date) {
      setDate(new Date().toISOString().split("T")[0]);
    }
    if (defaultPersonId) setPersonId(defaultPersonId.toString());
    else if (people.length > 0 && !personId) setPersonId(people[0].id.toString());

    if (defaultEventId) setEventId(defaultEventId.toString());
    else if (events.length > 0 && !eventId) setEventId(events[0].id.toString());
  }, [isOpen, defaultPersonId, defaultEventId, people, events, date, personId, eventId]);

  if (!isOpen) return null;

  const quickAmounts = [500, 1000, 2000, 5000, 10000, 25000];
  const commonCategories = [
    "General",
    "Decor & Flowers",
    "Food & Sweets",
    "Transport / Fuel",
    "Tips & Shagun",
    "Attire / Makeup",
    "Groceries & Pooja",
    "Sound & Lighting",
  ];

  const handleAddPreset = (val: number) => {
    const cur = parseFloat(amount) || 0;
    setAmount((cur + val).toString());
  };

  const selectedPerson = people.find((p) => p.id === parseInt(personId, 10));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsedAmount = parseFloat(amount);
    if (!parsedAmount || parsedAmount <= 0) {
      setError("Please enter a valid amount");
      return;
    }
    if (!title.trim()) {
      setError("Please enter what the money was spent on");
      return;
    }
    if (!personId) {
      setError("Please select who paid this expense");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "EXPENSE",
          amount: parsedAmount,
          title: title.trim(),
          person_id: parseInt(personId, 10),
          event_id: eventId ? parseInt(eventId, 10) : null,
          category,
          payment_mode: paymentMode,
          date,
          notes: notes.trim(),
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to record expense");
      }

      // Reset & close
      setAmount("");
      setTitle("");
      setNotes("");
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
      <div className="w-full max-w-lg bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden border border-amber-900/10 max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-rose-900 via-rose-800 to-amber-900 text-white shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center text-amber-300">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold tracking-tight">Log Wedding Expense</h2>
              <p className="text-xs text-rose-200">खर्च दर्ज करें — Instant auto-deduct</p>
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

        {/* Scrollable Form */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5">
          {error && (
            <div className="p-3 text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-xl">
              {error}
            </div>
          )}

          {/* Amount input with big visual prominence */}
          <div>
            <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1.5">
              Expense Amount (रुपये) *
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-bold text-amber-700">
                ₹
              </span>
              <input
                type="number"
                inputMode="decimal"
                step="any"
                required
                autoFocus
                placeholder="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full pl-10 pr-4 py-3.5 text-3xl font-extrabold text-stone-900 bg-amber-50/50 border-2 border-amber-200 rounded-2xl focus:border-amber-600 focus:bg-white focus:outline-none transition-all placeholder:text-stone-300"
              />
            </div>

            {/* Quick amount chips */}
            <div className="flex flex-wrap gap-1.5 mt-2.5">
              {quickAmounts.map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => handleAddPreset(val)}
                  className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-stone-100 hover:bg-amber-100 text-stone-700 hover:text-amber-900 border border-stone-200/60 transition-colors"
                >
                  +{val >= 1000 ? `${val / 1000}k` : val}
                </button>
              ))}
            </div>
          </div>

          {/* Title / Description */}
          <div>
            <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1.5">
              What was this spent on? (खर्च का विवरण) *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Haldi flowers, Sweets boxes, Auto fare"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-3 text-base text-stone-900 bg-stone-50 border border-stone-200 rounded-xl focus:border-amber-600 focus:bg-white focus:outline-none transition-all"
            />
          </div>

          {/* Who spent it? (Person selector) */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-stone-500 uppercase tracking-wider">
                Who Paid? (किसके हाथ से गया?) *
              </label>
              {selectedPerson && selectedPerson.is_treasury === 0 && (
                <span className="text-xs font-medium text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
                  Cash in hand: {formatINR(selectedPerson.cash_in_hand || 0)}
                </span>
              )}
            </div>
            <select
              required
              value={personId}
              onChange={(e) => setPersonId(e.target.value)}
              className="w-full px-4 py-3 text-base text-stone-900 bg-stone-50 border border-stone-200 rounded-xl focus:border-amber-600 focus:bg-white focus:outline-none transition-all"
            >
              {people.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.role}) {p.is_treasury ? "— [Master Treasury]" : `— [Pocket: ${formatINR(p.cash_in_hand || 0)}]`}
                </option>
              ))}
            </select>
          </div>

          {/* Ceremony / Event & Category grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1.5">
                Ceremony / Event (कार्यक्रम)
              </label>
              <select
                value={eventId}
                onChange={(e) => setEventId(e.target.value)}
                className="w-full px-3 py-2.5 text-sm text-stone-900 bg-stone-50 border border-stone-200 rounded-xl focus:border-amber-600 focus:bg-white focus:outline-none"
              >
                {events.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1.5">
                Payment Mode (माध्यम)
              </label>
              <select
                value={paymentMode}
                onChange={(e) => setPaymentMode(e.target.value as PaymentMode)}
                className="w-full px-3 py-2.5 text-sm text-stone-900 bg-stone-50 border border-stone-200 rounded-xl focus:border-amber-600 focus:bg-white focus:outline-none"
              >
                <option value="CASH">💵 Cash (नकद)</option>
                <option value="UPI">📱 UPI (GPay / PhonePe / Paytm)</option>
                <option value="BANK_TRANSFER">🏦 Bank Transfer (NEFT/IMPS)</option>
                <option value="CARD">💳 Card</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
          </div>

          {/* Quick Category Chips */}
          <div>
            <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1.5">
              Category
            </label>
            <div className="flex flex-wrap gap-1.5">
              {commonCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-2.5 py-1 text-xs rounded-lg transition-all ${
                    category === cat
                      ? "bg-rose-900 text-white font-semibold shadow-xs"
                      : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Date & Note */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1.5">
                Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2.5 text-sm text-stone-900 bg-stone-50 border border-stone-200 rounded-xl focus:border-amber-600 focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1.5">
                Note / Vendor Details (Optional)
              </label>
              <input
                type="text"
                placeholder="Vendor phone, bill no, or remarks"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-2.5 text-sm text-stone-900 bg-stone-50 border border-stone-200 rounded-xl focus:border-amber-600 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* Submit button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-rose-800 via-rose-700 to-amber-700 hover:from-rose-900 hover:to-amber-800 text-white font-bold text-base shadow-lg shadow-rose-900/20 active:scale-[0.99] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                "Recording..."
              ) : (
                <>
                  <Check className="w-5 h-5" />
                  Save Expense & Auto-Deduct
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
