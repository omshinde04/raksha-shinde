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

export function cleanIndianPhoneNumber(phone?: string | null): string {
  if (!phone) return "";
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 12 && digits.startsWith("91")) return digits;
  if (digits.length > 10 && digits.startsWith("0")) return `91${digits.slice(1)}`;
  return digits;
}

export function generatePersonPassbookWhatsApp({
  person,
  transactions,
  weddingTitle = "Raksha's Wedding",
}: {
  person: Person;
  transactions: Transaction[];
  weddingTitle?: string;
}): string {
  const now = new Date();
  const dateStr = now.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const timeStr = now.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  const cashInHand = person.cash_in_hand || 0;
  const totalReceived = person.total_received || 0;
  const totalSpent = person.total_spent || 0;
  const totalReturned = person.total_returned || 0;

  let msg = `🌸 *${weddingTitle.toUpperCase()}* 🌸\n`;
  msg += `📖 *PASSBOOK STATEMENT: ${person.name.toUpperCase()}*\n`;
  if (person.role) msg += `🏷️ *Role:* ${person.role}\n`;
  msg += `📅 *Date:* ${dateStr} at ${timeStr}\n`;
  msg += `━━━━━━━━━━━━━━━━━━━━━\n\n`;

  msg += `💰 *ACCOUNT SUMMARY:*\n`;
  msg += `• Total Cash Received: ${formatINR(totalReceived)}\n`;
  msg += `• Total Spent on Wedding: ${formatINR(totalSpent)}\n`;
  if (totalReturned > 0) {
    msg += `• Cash Returned / Settled: ${formatINR(totalReturned)}\n`;
  }
  msg += `\n✨ *CURRENT CASH IN HAND:* *${formatINR(cashInHand)}*\n`;

  if (cashInHand === 0) {
    msg += `📊 *Status:* ✅ Fully Settled (हिशोब पूर्ण)\n`;
  } else if (cashInHand > 0) {
    msg += `📊 *Status:* ⚠️ ${formatINR(cashInHand)} remaining in pocket (हिशोब बाकी)\n`;
  } else {
    msg += `📊 *Status:* ℹ️ Balance: ${formatINR(cashInHand)}\n`;
  }

  msg += `━━━━━━━━━━━━━━━━━━━━━\n\n`;

  const expenses = transactions.filter((t) => t.type === "EXPENSE");
  const advances = transactions.filter((t) => t.type === "FUND_ADVANCE");
  const settlements = transactions.filter((t) => t.type === "SETTLEMENT");

  if (expenses.length > 0) {
    msg += `🧾 *ITEMIZED EXPENSES (${expenses.length}):*\n`;
    expenses.forEach((t, i) => {
      const eventPart = t.event_name ? ` (${t.event_name})` : "";
      msg += `${i + 1}. ${formatDate(t.date)}: *${formatINR(t.amount)}* - ${t.title}${eventPart} [${t.payment_mode}]\n`;
    });
    msg += `\n`;
  }

  if (advances.length > 0) {
    msg += `💵 *CASH ADVANCES RECEIVED (${advances.length}):*\n`;
    advances.forEach((t, i) => {
      msg += `${i + 1}. ${formatDate(t.date)}: *+${formatINR(t.amount)}* - ${t.title} [${t.payment_mode}]\n`;
    });
    msg += `\n`;
  }

  if (settlements.length > 0) {
    msg += `↩️ *SETTLEMENTS RETURNED (${settlements.length}):*\n`;
    settlements.forEach((t, i) => {
      msg += `${i + 1}. ${formatDate(t.date)}: *${formatINR(t.amount)}* - ${t.title}\n`;
    });
    msg += `\n`;
  }

  msg += `━━━━━━━━━━━━━━━━━━━━━\n`;
  msg += `_Statement generated via Wedding Funds PWA_\n`;
  msg += `_Managed by Om Shinde_ 🙏`;

  return msg;
}
