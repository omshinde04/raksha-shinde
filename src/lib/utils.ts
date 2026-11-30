import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { Person, WeddingEvent, Transaction, Settings } from "./db";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatINR(amount: number): string {
  if (isNaN(amount) || amount === null || amount === undefined) return "₹0";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatCompactINR(amount: number): string {
  if (isNaN(amount) || amount === 0) return "₹0";
  const abs = Math.abs(amount);
  const sign = amount < 0 ? "-" : "";

  if (abs >= 10000000) {
    return `${sign}₹${(abs / 10000000).toFixed(2).replace(/\.00$/, "")} Cr`;
  }
  if (abs >= 100000) {
    return `${sign}₹${(abs / 100000).toFixed(2).replace(/\.00$/, "")} Lakh`;
  }
  if (abs >= 1000) {
    return `${sign}₹${(abs / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  }
  return `${sign}₹${abs}`;
}

export function formatDate(dateStr: string): string {
  if (!dateStr) return "";
  try {
    const d = new Date(dateStr + "T00:00:00");
    return d.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
}

export function generateWhatsAppSummary({
  settings,
  total_budget,
  total_spent,
  remaining_budget,
  people,
  events,
  recentExpenses,
}: {
  settings: Settings;
  total_budget: number;
  total_spent: number;
  remaining_budget: number;
  people: Person[];
  events: WeddingEvent[];
  recentExpenses?: Transaction[];
}): string {
  const dateStr = new Date().toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const percentage = total_budget > 0 ? ((total_spent / total_budget) * 100).toFixed(1) : "0";

  let msg = `🌸 *${settings.wedding_title} — Budget Update* 🌸\n`;
  msg += `📅 *Date:* ${dateStr}\n\n`;

  msg += `💰 *OVERALL WEDDING BUDGET:*\n`;
  msg += `• Total Budget: ${formatINR(total_budget)}\n`;
  msg += `• Total Spent: ${formatINR(total_spent)} (${percentage}%)\n`;
  msg += `• Safe Balance Left: ${formatINR(remaining_budget)}\n\n`;

  // People with cash in hand
  const activeHolders = people.filter((p) => (p.cash_in_hand || 0) > 0 && p.is_treasury === 0);
  if (activeHolders.length > 0) {
    msg += `👥 *CASH IN HAND WITH FAMILY:*\n`;
    activeHolders.forEach((p) => {
      msg += `• ${p.name}: ${formatINR(p.cash_in_hand || 0)}\n`;
    });
    msg += `\n`;
  } else if (people.length > 0) {
    msg += `👥 *REGISTERED WALLETS:*\n`;
    people.forEach((p) => {
      msg += `• ${p.name} (${p.role}): ${formatINR(p.cash_in_hand || 0)}\n`;
    });
    msg += `\n`;
  }

  // Top events spending
  const topEvents = [...events]
    .filter((e) => (e.total_spent || 0) > 0)
    .sort((a, b) => (b.total_spent || 0) - (a.total_spent || 0))
    .slice(0, 5);

  if (topEvents.length > 0) {
    msg += `🎉 *TOP CEREMONIES SPENDING:*\n`;
    topEvents.forEach((e) => {
      msg += `• ${e.name}: ${formatINR(e.total_spent || 0)}\n`;
    });
    msg += `\n`;
  }

  // Recent expenses
  if (recentExpenses && recentExpenses.length > 0) {
    msg += `📝 *LATEST EXPENSES:*\n`;
    recentExpenses.slice(0, 4).forEach((tx) => {
      msg += `• ${tx.title} - ${formatINR(tx.amount)} (by ${tx.person_name || "Family"})\n`;
    });
    msg += `\n`;
  }

  msg += `_Updated via Wedding PWA Manager_ ✨`;

  return msg;
}
