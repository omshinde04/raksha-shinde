"use client";

import React, { useState } from "react";
import { X, ArrowRight, HandCoins, Check } from "lucide-react";
import { formatINR } from "@/lib/utils";
import type { Person, PaymentMode } from "@/lib/db";

interface GiveAdvanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  people: Person[];
  defaultReceiverId?: number;
}

export function GiveAdvanceModal({
  isOpen,
  onClose,
  onSuccess,
  people,
  defaultReceiverId,
}: GiveAdvanceModalProps) {
  const treasuryPerson = people.find((p) => p.is_treasury === 1) || people[0];
  const [giverId, setGiverId] = useState<string>(treasuryPerson?.id?.toString() || "");
  const [receiverId, setReceiverId] = useState<string>(
    defaultReceiverId
      ? defaultReceiverId.toString()
      : people.find((p) => p.is_treasury === 0)?.id?.toString() || people[0]?.id?.toString() || ""
  );
  const [amount, setAmount] = useState("");
  const [title, setTitle] = useState("Cash Advance given");
  const [paymentMode, setPaymentMode] = useState<PaymentMode>("CASH");
  const [date, setDate] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  React.useEffect(() => {
    if (isOpen && !date) {
      setDate(new Date().toISOString().split("T")[0]);
    }
    if (treasuryPerson && !giverId) {
      setGiverId(treasuryPerson.id.toString());
    }
    if (defaultReceiverId) {
      setReceiverId(defaultReceiverId.toString());
    } else if (!receiverId && people.length > 0) {
      const nonTreasury = people.find((p) => p.is_treasury === 0);
      setReceiverId(nonTreasury ? nonTreasury.id.toString() : people[0].id.toString());
    }
  }, [isOpen, defaultReceiverId, people, treasuryPerson, giverId, receiverId, date]);

  if (!isOpen) return null;

  const quickAmounts = [10000, 25000, 50000, 100000, 200000];

  const handleAddPreset = (val: number) => {
    const cur = parseFloat(amount) || 0;
    setAmount((cur + val).toString());
  };

  const receiver = people.find((p) => p.id === parseInt(receiverId, 10));
  const giver = people.find((p) => p.id === parseInt(giverId, 10));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsedAmount = parseFloat(amount);
    if (!parsedAmount || parsedAmount <= 0) {
      setError("Please enter a valid advance amount");
      return;
    }
    if (!giverId || !receiverId) {
      setError("Please select both giver and receiver");
      return;
    }
    if (giverId === receiverId) {
      setError("Giver and receiver cannot be the same person");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "FUND_ADVANCE",
          amount: parsedAmount,
          title: title.trim() || `Cash given to ${receiver?.name}`,
          person_id: parseInt(receiverId, 10), // The person who received it
          giver_id: parseInt(giverId, 10), // The person who handed it
          payment_mode: paymentMode,
          date,
          notes: notes.trim(),
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to give cash advance");
      }

      setAmount("");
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
      <div className="w-full max-w-lg bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden border border-emerald-900/10 max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-emerald-900 via-emerald-800 to-teal-900 text-white shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center text-emerald-300">
              <HandCoins className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold tracking-tight">Give Cash Advance</h2>
              <p className="text-xs text-emerald-200">रुपये सौंपें — Hand over wedding funds</p>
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

          {/* Transfer visual card */}
          <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 flex items-center justify-between gap-3">
            <div className="flex-1">
              <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider block mb-1">
                From (देने वाले)
              </span>
              <select
                value={giverId}
                onChange={(e) => setGiverId(e.target.value)}
                className="w-full text-sm font-semibold bg-white border border-emerald-300 rounded-xl px-2.5 py-1.5 text-stone-800 focus:outline-none focus:border-emerald-600"
              >
                {people.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} {p.is_treasury ? "⭐" : ""}
                  </option>
                ))}
              </select>
            </div>

            <div className="w-8 h-8 rounded-full bg-emerald-200 flex items-center justify-center text-emerald-800 shrink-0 mt-4">
              <ArrowRight className="w-4 h-4" />
            </div>

            <div className="flex-1">
              <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider block mb-1">
                To (लेने वाले)
              </span>
              <select
                value={receiverId}
                onChange={(e) => setReceiverId(e.target.value)}
                className="w-full text-sm font-semibold bg-white border border-emerald-300 rounded-xl px-2.5 py-1.5 text-stone-800 focus:outline-none focus:border-emerald-600"
              >
                {people
                  .filter((p) => p.id.toString() !== giverId)
                  .map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
              </select>
            </div>
          </div>

          {/* Amount input */}
          <div>
            <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1.5">
              Advance Amount (रुपये) *
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-bold text-emerald-700">
                ₹
              </span>
              <input
                type="number"
                inputMode="decimal"
                step="any"
                required
                autoFocus
                placeholder="1,00,000"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full pl-10 pr-4 py-3.5 text-3xl font-extrabold text-stone-900 bg-emerald-50/40 border-2 border-emerald-200 rounded-2xl focus:border-emerald-600 focus:bg-white focus:outline-none transition-all placeholder:text-stone-300"
              />
            </div>

            {/* Quick amount chips */}
            <div className="flex flex-wrap gap-1.5 mt-2.5">
              {quickAmounts.map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => handleAddPreset(val)}
                  className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-stone-100 hover:bg-emerald-100 text-stone-700 hover:text-emerald-900 border border-stone-200/60 transition-colors"
                >
                  +{val >= 100000 ? `₹${val / 100000} Lakh` : `₹${val / 1000}k`}
                </button>
              ))}
            </div>
          </div>

          {/* Title / Purpose */}
          <div>
            <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1.5">
              Purpose / Description *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Cash given to Om for Haldi & Decor"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-3 text-base text-stone-900 bg-stone-50 border border-stone-200 rounded-xl focus:border-emerald-600 focus:bg-white focus:outline-none transition-all"
            />
          </div>

          {/* Mode & Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1.5">
                Payment Mode
              </label>
              <select
                value={paymentMode}
                onChange={(e) => setPaymentMode(e.target.value as PaymentMode)}
                className="w-full px-3 py-2.5 text-sm text-stone-900 bg-stone-50 border border-stone-200 rounded-xl focus:border-emerald-600 focus:bg-white focus:outline-none"
              >
                <option value="CASH">💵 Cash in hand (हाथ में नकद)</option>
                <option value="UPI">📱 UPI Transfer</option>
                <option value="BANK_TRANSFER">🏦 Bank Transfer</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1.5">
                Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2.5 text-sm text-stone-900 bg-stone-50 border border-stone-200 rounded-xl focus:border-emerald-600 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* Optional notes */}
          <div>
            <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1.5">
              Additional Notes (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. To be used for tent vendors only"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2.5 text-sm text-stone-900 bg-stone-50 border border-stone-200 rounded-xl focus:border-emerald-600 focus:bg-white focus:outline-none"
            />
          </div>

          {/* Submit */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-emerald-800 to-teal-800 hover:from-emerald-900 hover:to-teal-900 text-white font-bold text-base shadow-lg shadow-emerald-900/20 active:scale-[0.99] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                "Allocating..."
              ) : (
                <>
                  <Check className="w-5 h-5" />
                  Confirm Cash Allocation
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
