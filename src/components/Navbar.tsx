"use client";

import React from "react";
import { Sparkles, Settings as SettingsIcon, Share2, Download } from "lucide-react";
import { DbStatusBadge } from "./DbStatusBadge";
import type { Settings } from "@/lib/db";

interface NavbarProps {
  settings: Settings;
  onOpenSettings: () => void;
  onOpenWhatsAppShare: () => void;
}

export function Navbar({ settings, onOpenSettings, onOpenWhatsAppShare }: NavbarProps) {
  const handleExport = () => {
    window.location.href = "/api/export?format=csv";
  };

  return (
    <header className="sticky top-0 z-30 bg-[#FBF9F5]/90 backdrop-blur-md border-b border-stone-200/80 px-4 sm:px-8 py-3">
      <div className="max-w-5xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-rose-800 to-amber-700 flex items-center justify-center text-amber-300 shadow-sm">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] uppercase font-extrabold text-amber-800 tracking-wider">
                विवाह बजट • PWA
              </span>
            </div>
            <h1 className="text-base font-extrabold text-stone-900 tracking-tight font-serif-title leading-tight">
              {settings.wedding_title || "Sister's Wedding"}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <DbStatusBadge />

          <button
            onClick={onOpenWhatsAppShare}
            className="p-2 sm:px-3 sm:py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold flex items-center gap-1.5 transition-colors"
            title="Share WhatsApp Summary"
          >
            <Share2 className="w-4 h-4 text-emerald-600" />
            <span className="hidden sm:inline">WhatsApp</span>
          </button>

          <button
            onClick={handleExport}
            className="p-2 sm:px-3 sm:py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 border border-stone-200 text-xs font-bold flex items-center gap-1.5 transition-colors"
            title="Export CSV"
          >
            <Download className="w-4 h-4 text-stone-600" />
            <span className="hidden sm:inline">Export</span>
          </button>

          <button
            onClick={onOpenSettings}
            className="p-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 border border-stone-200 transition-colors"
            title="Budget Settings"
          >
            <SettingsIcon className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
