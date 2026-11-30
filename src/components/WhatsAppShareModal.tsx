"use client";

import React, { useState } from "react";
import { X, Copy, Check, MessageSquare } from "lucide-react";
import { generateWhatsAppSummary } from "@/lib/utils";
import type { Settings, Person, WeddingEvent, Transaction } from "@/lib/db";

interface WhatsAppShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: Settings;
  total_budget: number;
  total_spent: number;
  remaining_budget: number;
  people: Person[];
  events: WeddingEvent[];
  recentExpenses: Transaction[];
}

export function WhatsAppShareModal({
  isOpen,
  onClose,
  settings,
  total_budget,
  total_spent,
  remaining_budget,
  people,
  events,
  recentExpenses,
}: WhatsAppShareModalProps) {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const text = generateWhatsAppSummary({
    settings,
    total_budget,
    total_spent,
    remaining_budget,
    people,
    events,
    recentExpenses,
  });

  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleOpenWhatsApp = () => {
    const encoded = encodeURIComponent(text);
    window.open(`https://api.whatsapp.com/send?text=${encoded}`, "_blank");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden border border-emerald-900/10 flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-emerald-800 via-teal-800 to-emerald-950 text-white shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center text-emerald-300">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold tracking-tight">WhatsApp Wedding Summary</h2>
              <p className="text-xs text-emerald-200">हिसाब शेयर करें — 1-click family group update</p>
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

        <div className="p-6 overflow-y-auto space-y-4">
          <p className="text-xs text-stone-500">
            Preview of message ready to send to Dad or family WhatsApp group:
          </p>

          {/* Formatted Message Preview */}
          <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 font-mono text-xs whitespace-pre-wrap text-stone-800 leading-relaxed max-h-72 overflow-y-auto">
            {text}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <button
              onClick={handleCopy}
              className="w-full py-3 px-4 rounded-2xl bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold text-sm transition-all flex items-center justify-center gap-2"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600" />
                  Copied to Clipboard!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  Copy Text
                </>
              )}
            </button>

            <button
              onClick={handleOpenWhatsApp}
              className="w-full py-3 px-4 rounded-2xl bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2"
            >
              <MessageSquare className="w-4 h-4 fill-white" />
              Open WhatsApp
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
