"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Navbar } from "@/components/Navbar";
import { BottomNav } from "@/components/BottomNav";
import { DashboardView } from "@/components/DashboardView";
import { PeopleView } from "@/components/PeopleView";
import { EventsView } from "@/components/EventsView";
import { TransactionsView } from "@/components/TransactionsView";
import { AddExpenseModal } from "@/components/AddExpenseModal";
import { GiveAdvanceModal } from "@/components/GiveAdvanceModal";
import { SettleModal } from "@/components/SettleModal";
import { PersonPassbookModal } from "@/components/PersonPassbookModal";
import { AddPersonModal } from "@/components/AddPersonModal";
import { AddEventModal } from "@/components/AddEventModal";
import { SettingsModal } from "@/components/SettingsModal";
import { WhatsAppShareModal } from "@/components/WhatsAppShareModal";
import type { Settings, Person, WeddingEvent, Transaction } from "@/lib/db";

export default function Home() {
  const [activeTab, setActiveTab] = useState<"overview" | "people" | "events" | "transactions">("overview");

  // App Data
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState<Settings>({
    id: 1,
    wedding_title: "Raksha's Wedding",
    bride_name: "Raksha",
    groom_name: "",
    wedding_date: "2026-12-15",
    total_budget: 2500000,
    currency_symbol: "₹",
    notes: "",
    created_at: "",
    updated_at: "",
  });
  const [people, setPeople] = useState<Person[]>([]);
  const [events, setEvents] = useState<WeddingEvent[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [stats, setStats] = useState({
    total_budget: 2500000,
    total_spent: 0,
    remaining_budget: 2500000,
    budget_percentage: 0,
    total_advances: 0,
    total_returned: 0,
    total_cash_in_hands: 0,
  });

  // Modals & Selected items
  const [isAddExpenseOpen, setIsAddExpenseOpen] = useState(false);
  const [expensePersonId, setExpensePersonId] = useState<number | undefined>();
  const [expenseEventId, setExpenseEventId] = useState<number | undefined>();

  const [isGiveAdvanceOpen, setIsGiveAdvanceOpen] = useState(false);
  const [advanceReceiverId, setAdvanceReceiverId] = useState<number | undefined>();

  const [isSettleOpen, setIsSettleOpen] = useState(false);
  const [settlePersonId, setSettlePersonId] = useState<number | undefined>();

  const [selectedPersonForPassbook, setSelectedPersonForPassbook] = useState<Person | null>(null);
  const [isPassbookOpen, setIsPassbookOpen] = useState(false);

  const [isAddPersonOpen, setIsAddPersonOpen] = useState(false);
  const [isAddEventOpen, setIsAddEventOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isWhatsAppOpen, setIsWhatsAppOpen] = useState(false);

  // Filters passed to Transactions view
  const [filterEventId, setFilterEventId] = useState<number | undefined>();
  const [filterPersonId, setFilterPersonId] = useState<number | undefined>();

  // Fetch all live data
  const fetchData = useCallback(async () => {
    try {
      const [statsRes, transRes] = await Promise.all([
        fetch(`/api/stats?t=${Date.now()}`, { cache: "no-store" }),
        fetch(`/api/transactions?t=${Date.now()}`, { cache: "no-store" }),
      ]);

      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setSettings(statsData.settings);
        setPeople(statsData.people);
        setEvents(statsData.events);
        setStats({
          total_budget: statsData.total_budget,
          total_spent: statsData.total_spent,
          remaining_budget: statsData.remaining_budget,
          budget_percentage: statsData.budget_percentage,
          total_advances: statsData.total_advances,
          total_returned: statsData.total_returned,
          total_cash_in_hands: statsData.total_cash_in_hands,
        });

        // Update selectedPersonForPassbook if open
        if (selectedPersonForPassbook) {
          const fresh = statsData.people.find((p: Person) => p.id === selectedPersonForPassbook.id);
          if (fresh) setSelectedPersonForPassbook(fresh);
        }
      }

      if (transRes.ok) {
        const transData = await transRes.json();
        setTransactions(transData);
      }
    } catch (e) {
      console.error("Failed to load wedding funds data", e);
    } finally {
      setLoading(false);
    }
  }, [selectedPersonForPassbook]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Modal Handlers
  const handleOpenAddExpense = (personId?: number, eventId?: number) => {
    setExpensePersonId(personId);
    setExpenseEventId(eventId);
    setIsAddExpenseOpen(true);
  };

  const handleOpenGiveAdvance = (receiverId?: number) => {
    setAdvanceReceiverId(receiverId);
    setIsGiveAdvanceOpen(true);
  };

  const handleOpenSettle = (personId?: number) => {
    setSettlePersonId(personId);
    setIsSettleOpen(true);
  };

  const handleSelectPerson = (person: Person) => {
    setSelectedPersonForPassbook(person);
    setIsPassbookOpen(true);
  };

  const handleFilterByEvent = (eventId: number) => {
    setFilterEventId(eventId);
    setFilterPersonId(undefined);
    setActiveTab("transactions");
  };

  return (
    <div className="min-h-screen bg-festive-pattern flex flex-col selection:bg-amber-200">
      {/* Top Navbar */}
      <Navbar
        settings={settings}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenWhatsAppShare={() => setIsWhatsAppOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 pt-5">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 text-stone-400">
            <div className="w-10 h-10 border-4 border-amber-600 border-t-transparent rounded-full animate-spin mb-3" />
            <p className="text-sm font-semibold text-stone-600">Loading Wedding Ledger...</p>
          </div>
        ) : (
          <>
            {activeTab === "overview" && (
              <DashboardView
                settings={settings}
                total_budget={stats.total_budget}
                total_spent={stats.total_spent}
                remaining_budget={stats.remaining_budget}
                budget_percentage={stats.budget_percentage}
                total_cash_in_hands={stats.total_cash_in_hands}
                people={people}
                events={events}
                transactions={transactions}
                onOpenAddExpense={handleOpenAddExpense}
                onOpenGiveAdvance={handleOpenGiveAdvance}
                onOpenSettle={handleOpenSettle}
                onOpenWhatsAppShare={() => setIsWhatsAppOpen(true)}
                onOpenSettings={() => setIsSettingsOpen(true)}
                onSelectPerson={handleSelectPerson}
                onNavigateTab={(tab) => {
                  setFilterEventId(undefined);
                  setFilterPersonId(undefined);
                  setActiveTab(tab);
                }}
              />
            )}

            {activeTab === "people" && (
              <PeopleView
                people={people}
                onOpenAddPerson={() => setIsAddPersonOpen(true)}
                onSelectPerson={handleSelectPerson}
                onGiveCash={(pid) => handleOpenGiveAdvance(pid)}
                onAddExpense={(pid) => handleOpenAddExpense(pid)}
                onSettle={(pid) => handleOpenSettle(pid)}
                onRefresh={fetchData}
              />
            )}

            {activeTab === "events" && (
              <EventsView
                events={events}
                onOpenAddEvent={() => setIsAddEventOpen(true)}
                onAddExpenseForEvent={(eid) => handleOpenAddExpense(undefined, eid)}
                onFilterByEvent={handleFilterByEvent}
              />
            )}

            {activeTab === "transactions" && (
              <TransactionsView
                transactions={transactions}
                people={people}
                events={events}
                selectedEventId={filterEventId}
                selectedPersonId={filterPersonId}
                onRefresh={fetchData}
              />
            )}
          </>
        )}
      </main>

      {/* Mobile & Desktop Bottom Navigation */}
      <BottomNav
        activeTab={activeTab}
        onTabChange={(tab) => {
          setFilterEventId(undefined);
          setFilterPersonId(undefined);
          setActiveTab(tab);
        }}
        onOpenAddExpense={() => handleOpenAddExpense()}
        onOpenGiveAdvance={() => handleOpenGiveAdvance()}
        onOpenSettle={() => handleOpenSettle()}
      />

      {/* Modals */}
      <AddExpenseModal
        isOpen={isAddExpenseOpen}
        onClose={() => setIsAddExpenseOpen(false)}
        onSuccess={fetchData}
        people={people}
        events={events}
        defaultPersonId={expensePersonId}
        defaultEventId={expenseEventId}
      />

      <GiveAdvanceModal
        isOpen={isGiveAdvanceOpen}
        onClose={() => setIsGiveAdvanceOpen(false)}
        onSuccess={fetchData}
        people={people}
        defaultReceiverId={advanceReceiverId}
      />

      <SettleModal
        isOpen={isSettleOpen}
        onClose={() => setIsSettleOpen(false)}
        onSuccess={fetchData}
        people={people}
        defaultPersonId={settlePersonId}
      />

      <PersonPassbookModal
        isOpen={isPassbookOpen}
        onClose={() => setIsPassbookOpen(false)}
        person={selectedPersonForPassbook}
        onRefresh={fetchData}
        onGiveCash={(pid) => handleOpenGiveAdvance(pid)}
        onSettle={(pid) => handleOpenSettle(pid)}
        onAddExpense={(pid) => handleOpenAddExpense(pid)}
      />

      <AddPersonModal
        isOpen={isAddPersonOpen}
        onClose={() => setIsAddPersonOpen(false)}
        onSuccess={fetchData}
      />

      <AddEventModal
        isOpen={isAddEventOpen}
        onClose={() => setIsAddEventOpen(false)}
        onSuccess={fetchData}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onSuccess={fetchData}
      />

      <WhatsAppShareModal
        isOpen={isWhatsAppOpen}
        onClose={() => setIsWhatsAppOpen(false)}
        settings={settings}
        total_budget={stats.total_budget}
        total_spent={stats.total_spent}
        remaining_budget={stats.remaining_budget}
        people={people}
        events={events}
        recentExpenses={transactions.filter((t) => t.type === "EXPENSE")}
      />
    </div>
  );
}
