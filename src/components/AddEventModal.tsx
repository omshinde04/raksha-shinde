"use client";

import React, { useState } from "react";
import { X, CalendarPlus, Check } from "lucide-react";

interface AddEventModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function AddEventModal({ isOpen, onClose, onSuccess }: AddEventModalProps) {
  const [name, setName] = useState("");
  const [budget, setBudget] = useState("");
  const [date, setDate] = useState("");
  const [color, setColor] = useState("#E11D48");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const eventColors = [
    { label: "Rose", hex: "#E11D48" },
    { label: "Amber / Haldi", hex: "#EAB308" },
    { label: "Emerald / Mehendi", hex: "#10B981" },
    { label: "Purple / Sangeet", hex: "#8B5CF6" },
    { label: "Indigo / Reception", hex: "#6366F1" },
    { label: "Orange / Sweets", hex: "#F97316" },
    { label: "Pink / Outfits", hex: "#EC4899" },
    { label: "Cyan / Photo", hex: "#06B6D4" },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim()) {
      setError("Please enter the ceremony / event name");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          allocated_budget: parseFloat(budget) || 0,
          event_date: date,
          color,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to add ceremony");
      }

      setName("");
      setBudget("");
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
      <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden border border-rose-900/10 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-rose-900 via-rose-800 to-amber-950 text-white shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center text-rose-300">
              <CalendarPlus className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold tracking-tight">Add Ceremony / Event</h2>
              <p className="text-xs text-rose-200">कार्यक्रम जोड़ें — Custom wedding function</p>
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

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-xl">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1.5">
              Ceremony Name (कार्यक्रम का नाम) *
            </label>
            <input
              type="text"
              required
              autoFocus
              placeholder="e.g. Ring Ceremony, Tilak, Mayra / Bhaat, Pooja"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 text-base text-stone-900 bg-stone-50 border border-stone-200 rounded-xl focus:border-rose-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1.5">
              Estimated / Allocated Budget (रुपये)
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-bold text-stone-500">
                ₹
              </span>
              <input
                type="number"
                step="any"
                placeholder="e.g. 150000"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 text-base text-stone-900 bg-stone-50 border border-stone-200 rounded-xl focus:border-rose-600 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1.5">
              Event Date (तारीख)
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-4 py-2.5 text-sm text-stone-900 bg-stone-50 border border-stone-200 rounded-xl focus:border-rose-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1.5">
              Badge Color
            </label>
            <div className="flex items-center gap-2">
              {eventColors.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  onClick={() => setColor(c.hex)}
                  className={`w-7 h-7 rounded-full transition-transform ${
                    color === c.hex ? "scale-125 ring-2 ring-stone-900 ring-offset-2" : "hover:scale-110"
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-rose-800 to-rose-950 hover:from-rose-900 text-white font-bold text-base shadow-lg shadow-rose-900/20 active:scale-[0.99] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                "Adding..."
              ) : (
                <>
                  <Check className="w-5 h-5" />
                  Save Ceremony
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
