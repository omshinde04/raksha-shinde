"use client";

import React, { useState } from "react";
import { X, UserPlus, Check } from "lucide-react";

interface AddPersonModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function AddPersonModal({ isOpen, onClose, onSuccess }: AddPersonModalProps) {
  const [name, setName] = useState("");
  const [role, setRole] = useState("Family Member");
  const [phone, setPhone] = useState("");
  const [isTreasury, setIsTreasury] = useState(false);
  const [color, setColor] = useState("#D97706");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const colorPalette = [
    { label: "Amber", hex: "#D97706" },
    { label: "Rose", hex: "#E11D48" },
    { label: "Emerald", hex: "#059669" },
    { label: "Indigo", hex: "#4F46E5" },
    { label: "Violet", hex: "#7C3AED" },
    { label: "Cyan", hex: "#0891B2" },
    { label: "Orange", hex: "#EA580C" },
    { label: "Slate", hex: "#475569" },
  ];

  const commonRoles = [
    "Brother / Manager",
    "Uncle / Mama Ji",
    "Uncle / Chacha Ji",
    "Cousin",
    "Aunt / Chachi / Mami",
    "Friend / Coordinator",
    "Sister / Sister-in-law",
    "Driver / Logistics",
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim()) {
      setError("Please enter the person's name");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/people", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          role: role.trim(),
          phone: phone.trim(),
          is_treasury: isTreasury ? 1 : 0,
          color,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to add person");
      }

      setName("");
      setPhone("");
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
      <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden border border-amber-900/10 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-stone-900 via-amber-950 to-stone-900 text-white shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center text-amber-300">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold tracking-tight">Add New Person / Wallet</h2>
              <p className="text-xs text-amber-200">नया व्यक्ति जोड़ें — Track cash for anyone</p>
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
              Full Name (नाम) *
            </label>
            <input
              type="text"
              required
              autoFocus
              placeholder="e.g. Mama Ji (Suresh), Cousin Rahul, Vikrant"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 text-base text-stone-900 bg-stone-50 border border-stone-200 rounded-xl focus:border-amber-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1.5">
              Role in Wedding (भूमिका)
            </label>
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full px-4 py-2.5 text-sm text-stone-900 bg-stone-50 border border-stone-200 rounded-xl focus:border-amber-600 focus:bg-white focus:outline-none mb-1.5"
            />
            <div className="flex flex-wrap gap-1">
              {commonRoles.slice(0, 4).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  className="text-[11px] px-2 py-0.5 rounded-md bg-stone-100 hover:bg-stone-200 text-stone-600"
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1.5">
              Phone Number (Optional)
            </label>
            <input
              type="tel"
              placeholder="+91 98765 43210"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-4 py-2.5 text-sm text-stone-900 bg-stone-50 border border-stone-200 rounded-xl focus:border-amber-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1.5">
              Avatar Color Tag
            </label>
            <div className="flex items-center gap-2">
              {colorPalette.map((c) => (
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

          {/* Toggle for Treasury (Dad / Master fund source) */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-stone-50 border border-stone-200">
            <div>
              <p className="text-xs font-bold text-stone-800">Is this a Master Treasury?</p>
              <p className="text-[11px] text-stone-500">
                (Like Dad / Parents who originate the master funds)
              </p>
            </div>
            <input
              type="checkbox"
              checked={isTreasury}
              onChange={(e) => setIsTreasury(e.target.checked)}
              className="w-5 h-5 accent-amber-600 rounded"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-amber-700 to-amber-900 hover:from-amber-800 hover:to-amber-950 text-white font-bold text-base shadow-lg shadow-amber-900/20 active:scale-[0.99] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                "Creating..."
              ) : (
                <>
                  <Check className="w-5 h-5" />
                  Save Person Profile
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
