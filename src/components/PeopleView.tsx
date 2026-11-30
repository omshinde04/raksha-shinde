"use client";

import React, { useState } from "react";
import { UserPlus, Wallet, ArrowDownRight, HandCoins, RotateCcw, Phone, Shield, Edit2 } from "lucide-react";
import { formatINR } from "@/lib/utils";
import type { Person } from "@/lib/db";

interface PeopleViewProps {
  people: Person[];
  onOpenAddPerson: () => void;
  onSelectPerson: (person: Person) => void;
  onEditPerson: (person: Person) => void;
  onGiveCash: (personId: string) => void;
  onAddExpense: (personId: string) => void;
  onSettle: (personId: string) => void;
  onRefresh: () => void;
}

export function PeopleView({
  people,
  onOpenAddPerson,
  onSelectPerson,
  onEditPerson,
  onGiveCash,
  onAddExpense,
  onSettle,
}: PeopleViewProps) {
  const [searchTerm, setSearchTerm] = useState("");

  const filtered = people.filter(
    (p) =>
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-5 pb-24">
      {/* Top Bar with Add Person */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-stone-900 tracking-tight font-serif-title">
            Family Wallets & Cash Ledger (परिवार व रोकड़)
          </h2>
          <p className="text-xs text-stone-500">
            Manage who holds wedding cash and see everyone&apos;s live balance
          </p>
        </div>

        <button
          onClick={onOpenAddPerson}
          className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-amber-700 to-amber-900 hover:from-amber-800 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-amber-900/15 active:scale-95 transition-all"
        >
          <UserPlus className="w-4 h-4" />
          <span>+ Add Person / Wallet</span>
        </button>
      </div>

      {/* Search Input */}
      <div>
        <input
          type="text"
          placeholder="Search by person name or role (e.g. Mama, Om, Dad, Rohit)..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full px-4 py-2.5 text-sm bg-white border border-stone-200 rounded-2xl focus:outline-none focus:border-amber-600 shadow-xs"
        />
      </div>

      {/* Grid of People Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((person) => {
          const cashInHand = person.cash_in_hand || 0;
          const isTreasury = person.is_treasury === 1;

          return (
            <div
              key={person.id}
              className="bg-white rounded-3xl border border-stone-200/90 shadow-xs hover:shadow-md transition-all p-5 flex flex-col justify-between group"
            >
              {/* Header Info */}
              <div>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-12 h-12 rounded-2xl flex items-center justify-center text-white text-lg font-black shadow-xs shrink-0 cursor-pointer"
                      style={{ backgroundColor: person.color || "#D97706" }}
                      onClick={() => onSelectPerson(person)}
                    >
                      {person.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h3
                          onClick={() => onSelectPerson(person)}
                          className="text-base font-bold text-stone-900 cursor-pointer hover:text-amber-800 transition-colors"
                        >
                          {person.name}
                        </h3>
                        {isTreasury && (
                          <span className="text-[10px] font-extrabold uppercase px-2 py-0.2 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-0.5">
                            <Shield className="w-2.5 h-2.5" />
                            Treasury
                          </span>
                        )}
                        <button
                          onClick={() => onEditPerson(person)}
                          className="p-1 rounded-md text-stone-400 hover:text-amber-700 hover:bg-stone-100 transition-colors"
                          title="Edit Person Details"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-xs text-stone-500">{person.role}</p>
                      {person.phone && (
                        <p className="text-[11px] text-stone-400 flex items-center gap-1 mt-0.5">
                          <Phone className="w-2.5 h-2.5" />
                          {person.phone}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Cash in Hand Pill */}
                  <div className="text-right">
                    <span className="text-[10px] uppercase font-bold text-stone-400 block">
                      Cash in Hand
                    </span>
                    <span
                      className={`text-lg font-black ${
                        cashInHand > 0
                          ? "text-amber-900"
                          : cashInHand < 0
                          ? "text-rose-700"
                          : "text-stone-400"
                      }`}
                    >
                      {formatINR(cashInHand)}
                    </span>
                  </div>
                </div>

                {/* Received vs Spent Stats Grid */}
                <div className="grid grid-cols-2 gap-2 p-3 rounded-2xl bg-stone-50 border border-stone-100 text-xs mb-4">
                  <div>
                    <span className="text-[10px] font-semibold text-stone-400 block uppercase">
                      Total Given / Advance
                    </span>
                    <span className="font-bold text-emerald-700">
                      {formatINR(person.total_received || 0)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-semibold text-stone-400 block uppercase">
                      Total Spent on Wedding
                    </span>
                    <span className="font-bold text-rose-700">
                      {formatINR(person.total_spent || 0)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 border-t border-stone-100 flex items-center justify-between gap-2">
                <button
                  onClick={() => onSelectPerson(person)}
                  className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs flex items-center gap-1 transition-colors"
                >
                  <Wallet className="w-3.5 h-3.5 text-amber-700" />
                  Passbook
                </button>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => onAddExpense(person.id)}
                    className="px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-800 font-bold text-xs flex items-center gap-1 transition-colors border border-rose-200/60"
                    title="Log expense under this person"
                  >
                    <ArrowDownRight className="w-3.5 h-3.5" />
                    + Spend
                  </button>
                  <button
                    onClick={() => onGiveCash(person.id)}
                    className="px-2.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center gap-1 transition-colors border border-emerald-200/60"
                    title="Give cash advance to this person"
                  >
                    <HandCoins className="w-3.5 h-3.5" />
                    + Advance
                  </button>
                  {cashInHand > 0 && !isTreasury && (
                    <button
                      onClick={() => onSettle(person.id)}
                      className="px-2.5 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-800 font-bold text-xs flex items-center gap-1 transition-colors border border-blue-200/60"
                      title="Settle leftover cash"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Settle
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
