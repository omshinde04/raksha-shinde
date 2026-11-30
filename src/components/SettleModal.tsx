"use client";

import React, { useState } from "react";
import { X, CheckCircle2, RotateCcw } from "lucide-react";
import { formatINR } from "@/lib/utils";
import type { Person, PaymentMode } from "@/lib/db";

interface SettleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  people: Person[];
  defaultPersonId?: number;
}

export function SettleModal({
  isOpen,
  onClose,
  onSuccess,
  people,
  defaultPersonId,
}: SettleModalProps) {
  const treasuryPerson = people.find((p) => p.is_treasury === 1) || people[0];
  const nonTreasuryPeople = people.filter((p) => p.is_treasury === 0);

  const [personId, setPersonId] = useState<string>(
    defaultPersonId
      ? defaultPersonId.toString()
      : nonTreasuryPeople[0]?.id?.toString() || people[0]?.id?.toString() || ""
  );
  const [returnToId, setReturnToId] = useState<string>(treasuryPerson?.id?.toString() || "");
  const [amount, setAmount] = useState("");
  const [notes, setNotes] = useState("Settled remaining wedding cash");
  const [paymentMode, setPaymentMode] = useState<PaymentMode>("CASH");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedPerson = people.find((p) => p.id === parseInt(personId, 10));

  React.useEffect(() => {
    if (defaultPersonId) {
      setPersonId(defaultPersonId.toString());
    }
  }, [defaultPersonId, isOpen]);

  // When selectedPerson changes, auto-fill remaining cash
  React.useEffect(() => {
    if (selectedPerson && (selectedPerson.cash_in_hand || 0) > 0) {
      setAmount((selectedPerson.cash_in_hand || 0).toString());
    }
  }, [selectedPerson]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsedAmount = parseFloat(amount);
    if (!parsedAmount || parsedAmount <= 0) {
      setError("Please enter a valid amount to settle");
      return;
    }
    if (!personId || !returnToId) {
      setError("Please select who is returning cash and who is receiving");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "SETTLEMENT",
          amount: parsedAmount,
          title: `Cash settlement returned by ${selectedPerson?.name}`,
          person_id: parseInt(personId, 10), // The person returning the money
          giver_id: parseInt(returnToId, 10), // The treasury person receiving it back
          payment_mode: paymentMode,
          notes: notes.trim(),
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to record settlement");
      }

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
      <div className="w-full max-w-lg bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden border border-blue-900/10 max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center text-blue-300">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold tracking-tight">Settle & Return Cash</h2>
              <p className="text-xs text-blue-200">रोकड़ हिसाब चुकता — Balance settlement</p>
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

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5">
          {error && (
            <div className="p-3 text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-xl">
              {error}
            </div>
          )}

          {/* Select Person */}
          <div>
            <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1.5">
              Person Returning Leftover Cash (वापस करने वाले) *
            </label>
            <select
              value={personId}
              onChange={(e) => setPersonId(e.target.value)}
              className="w-full px-4 py-3 text-base text-stone-900 bg-stone-50 border border-stone-200 rounded-xl focus:border-blue-600 focus:bg-white focus:outline-none"
            >
              {people.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.role}) — Remaining in Pocket: {formatINR(p.cash_in_hand || 0)}
                </option>
              ))}
            </select>
          </div>

          {/* Highlight remaining balance */}
          {selectedPerson && (
            <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-blue-900 uppercase tracking-wider">
                  Current Cash in {selectedPerson.name}&apos;s Pocket
                </p>
                <p className="text-2xl font-black text-blue-950 mt-0.5">
                  {formatINR(selectedPerson.cash_in_hand || 0)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAmount((selectedPerson.cash_in_hand || 0).toString())}
                className="px-3 py-1.5 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-xs transition-colors"
              >
                Return All
              </button>
            </div>
          )}

          {/* Amount to return */}
          <div>
            <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1.5">
              Settlement Amount (रुपये वापस) *
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-bold text-blue-700">
                ₹
              </span>
              <input
                type="number"
                inputMode="decimal"
                step="any"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full pl-10 pr-4 py-3.5 text-3xl font-extrabold text-stone-900 bg-blue-50/30 border-2 border-blue-200 rounded-2xl focus:border-blue-600 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* Return To */}
          <div>
            <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1.5">
              Handed Back To (किसको वापस दिया?) *
            </label>
            <select
              value={returnToId}
              onChange={(e) => setReturnToId(e.target.value)}
              className="w-full px-4 py-3 text-base text-stone-900 bg-stone-50 border border-stone-200 rounded-xl focus:border-blue-600 focus:bg-white focus:outline-none"
            >
              {people.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} {p.is_treasury ? "— [Master Treasury / Head]" : ""}
                </option>
              ))}
            </select>
          </div>

          {/* Mode & Note */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1.5">
                Payment Mode
              </label>
              <select
                value={paymentMode}
                onChange={(e) => setPaymentMode(e.target.value as PaymentMode)}
                className="w-full px-3 py-2.5 text-sm text-stone-900 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none"
              >
                <option value="CASH">💵 Cash (हाथ में)</option>
                <option value="UPI">📱 UPI / Bank</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1.5">
                Notes
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-2.5 text-sm text-stone-900 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none"
              />
            </div>
          </div>

          {/* Submit */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-blue-800 to-indigo-800 hover:from-blue-900 hover:to-indigo-900 text-white font-bold text-base shadow-lg shadow-blue-900/20 active:scale-[0.99] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                "Settling..."
              ) : (
                <>
                  <CheckCircle2 className="w-5 h-5" />
                  Confirm Cash Returned & Close Ledger
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
