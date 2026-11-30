"use client";

import React, { useState, useEffect } from "react";
import { X, Check, Trash2, Edit3 } from "lucide-react";
import type { Person } from "@/lib/db";

interface EditPersonModalProps {
  isOpen: boolean;
  onClose: () => void;
  person: Person | null;
  onSuccess: () => void;
  onDelete: (id: string) => void;
}

export function EditPersonModal({
  isOpen,
  onClose,
  person,
  onSuccess,
  onDelete,
}: EditPersonModalProps) {
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [phone, setPhone] = useState("");
  const [isTreasury, setIsTreasury] = useState(false);
  const [color, setColor] = useState("#D97706");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (person && isOpen) {
      setName(person.name);
      setRole(person.role);
      setPhone(person.phone || "");
      setIsTreasury(person.is_treasury === 1);
      setColor(person.color || "#D97706");
    }
  }, [person?.id, isOpen]);

  if (!isOpen || !person) return null;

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim()) {
      setError("Please enter the person's name");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/people/${person.id}`, {
        method: "PATCH",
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
        throw new Error(data.error || "Failed to update person");
      }

      onSuccess();
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = () => {
    if (confirm(`Are you sure you want to delete ${person.name}?`)) {
      onDelete(person.id);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden border border-amber-900/10 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-stone-900 via-stone-800 to-amber-950 text-white shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center text-amber-300">
              <Edit3 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold tracking-tight">Edit Person Profile</h2>
              <p className="text-xs text-amber-200">व्यक्ति विवरण बदलें</p>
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
              Full Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 text-base text-stone-900 bg-stone-50 border border-stone-200 rounded-xl focus:border-amber-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1.5">
              Role in Wedding
            </label>
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full px-4 py-2.5 text-sm text-stone-900 bg-stone-50 border border-stone-200 rounded-xl focus:border-amber-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1.5">
              Phone Number
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-4 py-2.5 text-sm text-stone-900 bg-stone-50 border border-stone-200 rounded-xl focus:border-amber-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1.5">
              Color Tag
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

          <div className="pt-2 flex items-center gap-3">
            <button
              type="button"
              onClick={handleDelete}
              className="px-4 py-3 rounded-2xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-sm border border-rose-200 flex items-center gap-1.5 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              Delete
            </button>

            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-3 px-6 rounded-2xl bg-gradient-to-r from-amber-700 to-amber-900 hover:from-amber-800 text-white font-bold text-base shadow-lg shadow-amber-900/20 active:scale-[0.99] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                "Saving..."
              ) : (
                <>
                  <Check className="w-5 h-5" />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
