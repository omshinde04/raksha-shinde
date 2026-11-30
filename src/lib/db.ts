import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

export interface Settings {
  id: number;
  wedding_title: string;
  bride_name: string;
  groom_name: string;
  wedding_date: string;
  total_budget: number;
  currency_symbol: string;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface Person {
  id: number;
  name: string;
  role: string;
  phone?: string;
  is_treasury: number; // 1 for master source (e.g. Dad), 0 for spenders
  color: string;
  created_at: string;
  updated_at: string;
  // Computed fields
  total_received?: number;
  total_spent?: number;
  total_returned?: number;
  cash_in_hand?: number;
}

export interface WeddingEvent {
  id: number;
  name: string;
  allocated_budget: number;
  event_date?: string;
  color: string;
  icon?: string;
  created_at: string;
  // Computed fields
  total_spent?: number;
  expense_count?: number;
}

export type TransactionType = "EXPENSE" | "FUND_ADVANCE" | "SETTLEMENT";
export type PaymentMode = "CASH" | "UPI" | "BANK_TRANSFER" | "CARD" | "OTHER";

export interface Transaction {
  id: number;
  type: TransactionType;
  amount: number;
  title: string;
  person_id: number; // For EXPENSE: who spent it. For FUND_ADVANCE: who received the cash. For SETTLEMENT: who returned cash.
  giver_id?: number | null; // For FUND_ADVANCE: who gave it (e.g. Dad). For SETTLEMENT: who received it back.
  event_id?: number | null; // For EXPENSE: which program/event.
  category?: string;
  payment_mode: PaymentMode;
  date: string;
  time?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  // Joined fields
  person_name?: string;
  giver_name?: string;
  event_name?: string;
  event_color?: string;
}

function getDbPath(): string {
  // On Vercel / AWS Lambda serverless environments, process.cwd() is read-only
  if (process.env.VERCEL === "1" || !!process.env.AWS_LAMBDA_FUNCTION_NAME) {
    const tmpDir = path.join("/tmp", "data");
    if (!fs.existsSync(tmpDir)) {
      try {
        fs.mkdirSync(tmpDir, { recursive: true });
      } catch (e) {
        console.error("Error creating tmp directory:", e);
      }
    }
    return path.join(tmpDir, "wedding.db");
  }

  const localDir = path.join(process.cwd(), "data");
  if (!fs.existsSync(localDir)) {
    fs.mkdirSync(localDir, { recursive: true });
  }
  return path.join(localDir, "wedding.db");
}

// Singleton connection across Next.js reloads
declare global {
  // eslint-disable-next-line no-var
  var __wedding_db: Database.Database | undefined;
}

export function getDatabase(): Database.Database {
  if (!global.__wedding_db) {
    const dbPath = getDbPath();
    const db = new Database(dbPath);
    db.pragma("journal_mode = WAL");
    db.pragma("foreign_keys = ON");
    initSchema(db);
    global.__wedding_db = db;
  }
  return global.__wedding_db;
}

function initSchema(db: Database.Database) {
  // 1. Settings Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      wedding_title TEXT NOT NULL DEFAULT 'Sister''s Wedding Funds',
      bride_name TEXT NOT NULL DEFAULT 'Raksha',
      groom_name TEXT NOT NULL DEFAULT '',
      wedding_date TEXT NOT NULL DEFAULT '2026-12-15',
      total_budget REAL NOT NULL DEFAULT 2500000,
      currency_symbol TEXT NOT NULL DEFAULT '₹',
      notes TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
    );
  `);

  // Insert default settings if empty
  const hasSettings = db.prepare("SELECT COUNT(*) as count FROM settings").get() as { count: number };
  if (hasSettings.count === 0) {
    db.prepare(`
      INSERT INTO settings (id, wedding_title, bride_name, groom_name, wedding_date, total_budget, currency_symbol, notes)
      VALUES (1, 'Raksha''s Wedding', 'Raksha', '', '2026-12-15', 2500000, '₹', 'Managed by Om Shinde')
    `).run();
  }

  // 2. People Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS people (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      role TEXT NOT NULL DEFAULT 'Family Member',
      phone TEXT DEFAULT '',
      is_treasury INTEGER NOT NULL DEFAULT 0,
      color TEXT NOT NULL DEFAULT '#E11D48',
      created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
    );
  `);

  // Insert default people if empty (Dad as Treasury, Om as Funds Manager)
  const hasPeople = db.prepare("SELECT COUNT(*) as count FROM people").get() as { count: number };
  if (hasPeople.count === 0) {
    const insertPerson = db.prepare(
      "INSERT INTO people (name, role, is_treasury, color) VALUES (?, ?, ?, ?)"
    );
    insertPerson.run("Dad", "Master Treasury / Head", 1, "#059669"); // Emerald
    insertPerson.run("Om", "Wedding Funds Manager", 0, "#D97706"); // Amber
  }

  // 3. Events Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      allocated_budget REAL NOT NULL DEFAULT 0,
      event_date TEXT DEFAULT '',
      color TEXT NOT NULL DEFAULT '#E11D48',
      icon TEXT DEFAULT 'Sparkles',
      created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
    );
  `);

  // Seed default Indian Wedding events if empty
  const hasEvents = db.prepare("SELECT COUNT(*) as count FROM events").get() as { count: number };
  if (hasEvents.count === 0) {
    const insertEvent = db.prepare(
      "INSERT INTO events (name, allocated_budget, color, icon) VALUES (?, ?, ?, ?)"
    );
    const defaults = [
      { name: "Haldi Ceremony", budget: 150000, color: "#EAB308", icon: "Sun" },
      { name: "Mehendi Ceremony", budget: 150000, color: "#10B981", icon: "Sparkles" },
      { name: "Sangeet & DJ Night", budget: 350000, color: "#8B5CF6", icon: "Music" },
      { name: "Wedding Mandap Ceremony", budget: 600000, color: "#E11D48", icon: "Heart" },
      { name: "Reception Dinner", budget: 400000, color: "#6366F1", icon: "Utensils" },
      { name: "Catering & Sweets", budget: 500000, color: "#F97316", icon: "Coffee" },
      { name: "Outfits & Jewelry", budget: 200000, color: "#EC4899", icon: "ShoppingBag" },
      { name: "Photo & Video", budget: 100000, color: "#06B6D4", icon: "Camera" },
      { name: "General & Miscellaneous", budget: 50000, color: "#64748B", icon: "Package" },
    ];
    for (const item of defaults) {
      insertEvent.run(item.name, item.budget, item.color, item.icon);
    }
  }

  // 4. Transactions Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL CHECK (type IN ('EXPENSE', 'FUND_ADVANCE', 'SETTLEMENT')),
      amount REAL NOT NULL CHECK (amount > 0),
      title TEXT NOT NULL,
      person_id INTEGER NOT NULL REFERENCES people(id) ON DELETE RESTRICT,
      giver_id INTEGER REFERENCES people(id) ON DELETE SET NULL,
      event_id INTEGER REFERENCES events(id) ON DELETE SET NULL,
      category TEXT DEFAULT 'General',
      payment_mode TEXT NOT NULL DEFAULT 'CASH' CHECK (payment_mode IN ('CASH', 'UPI', 'BANK_TRANSFER', 'CARD', 'OTHER')),
      date TEXT NOT NULL,
      time TEXT DEFAULT '',
      notes TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
    );
    CREATE INDEX IF NOT EXISTS idx_trans_person ON transactions(person_id);
    CREATE INDEX IF NOT EXISTS idx_trans_event ON transactions(event_id);
    CREATE INDEX IF NOT EXISTS idx_trans_date ON transactions(date);
    CREATE INDEX IF NOT EXISTS idx_trans_type ON transactions(type);
  `);
}

// ---------------- Helper Database Query Functions ----------------

export function getSettings(): Settings {
  const db = getDatabase();
  return db.prepare("SELECT * FROM settings WHERE id = 1").get() as Settings;
}

export function updateSettings(data: Partial<Settings>): Settings {
  const db = getDatabase();
  const current = getSettings();
  const updated: Settings = {
    ...current,
    ...data,
    updated_at: new Date().toISOString(),
  };

  db.prepare(`
    UPDATE settings
    SET wedding_title = ?, bride_name = ?, groom_name = ?, wedding_date = ?,
        total_budget = ?, currency_symbol = ?, notes = ?, updated_at = datetime('now', 'localtime')
    WHERE id = 1
  `).run(
    updated.wedding_title,
    updated.bride_name,
    updated.groom_name,
    updated.wedding_date,
    updated.total_budget,
    updated.currency_symbol,
    updated.notes
  );

  return getSettings();
}

export function getPeople(): Person[] {
  const db = getDatabase();
  const people = db.prepare("SELECT * FROM people ORDER BY is_treasury DESC, name ASC").all() as Person[];

  // Compute live balances for each person
  const balancesStmt = db.prepare(`
    SELECT
      person_id,
      SUM(CASE WHEN type = 'FUND_ADVANCE' THEN amount ELSE 0 END) as received,
      SUM(CASE WHEN type = 'EXPENSE' THEN amount ELSE 0 END) as spent,
      SUM(CASE WHEN type = 'SETTLEMENT' THEN amount ELSE 0 END) as returned
    FROM transactions
    GROUP BY person_id
  `).all() as { person_id: number; received: number; spent: number; returned: number }[];

  const balanceMap = new Map<number, { received: number; spent: number; returned: number }>();
  for (const b of balancesStmt) {
    balanceMap.set(b.person_id, b);
  }

  return people.map((p) => {
    const b = balanceMap.get(p.id) || { received: 0, spent: 0, returned: 0 };
    return {
      ...p,
      total_received: b.received,
      total_spent: b.spent,
      total_returned: b.returned,
      // For treasury or regular person: cash in hand = received advances - expenses - returned
      cash_in_hand: b.received - b.spent - b.returned,
    };
  });
}

export function createPerson(data: { name: string; role?: string; phone?: string; is_treasury?: number; color?: string }): Person {
  const db = getDatabase();
  const info = db.prepare(`
    INSERT INTO people (name, role, phone, is_treasury, color)
    VALUES (?, ?, ?, ?, ?)
  `).run(
    data.name.trim(),
    data.role?.trim() || "Family Member",
    data.phone?.trim() || "",
    data.is_treasury ? 1 : 0,
    data.color || "#D97706"
  );

  return db.prepare("SELECT * FROM people WHERE id = ?").get(info.lastInsertRowid) as Person;
}

export function updatePerson(id: number, data: Partial<Person>): Person {
  const db = getDatabase();
  const current = db.prepare("SELECT * FROM people WHERE id = ?").get(id) as Person;
  if (!current) throw new Error("Person not found");

  const updated = { ...current, ...data };
  db.prepare(`
    UPDATE people
    SET name = ?, role = ?, phone = ?, is_treasury = ?, color = ?, updated_at = datetime('now', 'localtime')
    WHERE id = ?
  `).run(
    updated.name.trim(),
    updated.role.trim(),
    updated.phone || "",
    updated.is_treasury ? 1 : 0,
    updated.color,
    id
  );

  return db.prepare("SELECT * FROM people WHERE id = ?").get(id) as Person;
}

export function deletePerson(id: number) {
  const db = getDatabase();
  // Check if transactions exist
  const transCount = (db.prepare("SELECT COUNT(*) as count FROM transactions WHERE person_id = ? OR giver_id = ?").get(id, id) as { count: number }).count;
  if (transCount > 0) {
    throw new Error(`Cannot delete this person because they have ${transCount} recorded transaction(s). Settle or reassign them first.`);
  }
  db.prepare("DELETE FROM people WHERE id = ?").run(id);
}

export function getEvents(): WeddingEvent[] {
  const db = getDatabase();
  const events = db.prepare("SELECT * FROM events ORDER BY id ASC").all() as WeddingEvent[];

  const spentStmt = db.prepare(`
    SELECT
      event_id,
      SUM(amount) as total_spent,
      COUNT(id) as expense_count
    FROM transactions
    WHERE type = 'EXPENSE' AND event_id IS NOT NULL
    GROUP BY event_id
  `).all() as { event_id: number; total_spent: number; expense_count: number }[];

  const spentMap = new Map<number, { total_spent: number; expense_count: number }>();
  for (const s of spentStmt) {
    spentMap.set(s.event_id, s);
  }

  return events.map((e) => {
    const s = spentMap.get(e.id) || { total_spent: 0, expense_count: 0 };
    return {
      ...e,
      total_spent: s.total_spent,
      expense_count: s.expense_count,
    };
  });
}

export function createEvent(data: { name: string; allocated_budget?: number; event_date?: string; color?: string; icon?: string }): WeddingEvent {
  const db = getDatabase();
  const info = db.prepare(`
    INSERT INTO events (name, allocated_budget, event_date, color, icon)
    VALUES (?, ?, ?, ?, ?)
  `).run(
    data.name.trim(),
    data.allocated_budget || 0,
    data.event_date || "",
    data.color || "#E11D48",
    data.icon || "Sparkles"
  );
  return db.prepare("SELECT * FROM events WHERE id = ?").get(info.lastInsertRowid) as WeddingEvent;
}

export function updateEvent(id: number, data: Partial<WeddingEvent>): WeddingEvent {
  const db = getDatabase();
  const current = db.prepare("SELECT * FROM events WHERE id = ?").get(id) as WeddingEvent;
  if (!current) throw new Error("Event not found");

  const updated = { ...current, ...data };
  db.prepare(`
    UPDATE events
    SET name = ?, allocated_budget = ?, event_date = ?, color = ?, icon = ?
    WHERE id = ?
  `).run(
    updated.name.trim(),
    updated.allocated_budget,
    updated.event_date || "",
    updated.color,
    updated.icon || "Sparkles",
    id
  );
  return db.prepare("SELECT * FROM events WHERE id = ?").get(id) as WeddingEvent;
}

export function deleteEvent(id: number) {
  const db = getDatabase();
  db.prepare("DELETE FROM events WHERE id = ?").run(id);
}

export function getTransactions(options?: {
  person_id?: number;
  event_id?: number;
  type?: TransactionType;
  payment_mode?: PaymentMode;
  search?: string;
  limit?: number;
}): Transaction[] {
  const db = getDatabase();
  let query = `
    SELECT
      t.*,
      p.name as person_name,
      g.name as giver_name,
      e.name as event_name,
      e.color as event_color
    FROM transactions t
    LEFT JOIN people p ON t.person_id = p.id
    LEFT JOIN people g ON t.giver_id = g.id
    LEFT JOIN events e ON t.event_id = e.id
    WHERE 1=1
  `;
  const params: unknown[] = [];

  if (options?.person_id) {
    query += " AND (t.person_id = ? OR t.giver_id = ?)";
    params.push(options.person_id, options.person_id);
  }

  if (options?.event_id) {
    query += " AND t.event_id = ?";
    params.push(options.event_id);
  }

  if (options?.type) {
    query += " AND t.type = ?";
    params.push(options.type);
  }

  if (options?.payment_mode) {
    query += " AND t.payment_mode = ?";
    params.push(options.payment_mode);
  }

  if (options?.search && options.search.trim() !== "") {
    query += " AND (t.title LIKE ? OR t.notes LIKE ? OR t.category LIKE ?)";
    const term = `%${options.search.trim()}%`;
    params.push(term, term, term);
  }

  query += " ORDER BY t.date DESC, t.id DESC";

  if (options?.limit) {
    query += " LIMIT ?";
    params.push(options.limit);
  }

  return db.prepare(query).all(...params) as Transaction[];
}

export function createTransaction(data: {
  type: TransactionType;
  amount: number;
  title: string;
  person_id: number;
  giver_id?: number | null;
  event_id?: number | null;
  category?: string;
  payment_mode?: PaymentMode;
  date?: string;
  time?: string;
  notes?: string;
}): Transaction {
  const db = getDatabase();
  const date = data.date || new Date().toISOString().split("T")[0];
  const time = data.time || new Date().toTimeString().slice(0, 5);

  const info = db.prepare(`
    INSERT INTO transactions (type, amount, title, person_id, giver_id, event_id, category, payment_mode, date, time, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    data.type,
    data.amount,
    data.title.trim(),
    data.person_id,
    data.giver_id || null,
    data.event_id || null,
    data.category?.trim() || "General",
    data.payment_mode || "CASH",
    date,
    time,
    data.notes?.trim() || ""
  );

  return db.prepare(`
    SELECT
      t.*,
      p.name as person_name,
      g.name as giver_name,
      e.name as event_name,
      e.color as event_color
    FROM transactions t
    LEFT JOIN people p ON t.person_id = p.id
    LEFT JOIN people g ON t.giver_id = g.id
    LEFT JOIN events e ON t.event_id = e.id
    WHERE t.id = ?
  `).get(info.lastInsertRowid) as Transaction;
}

export function deleteTransaction(id: number) {
  const db = getDatabase();
  db.prepare("DELETE FROM transactions WHERE id = ?").run(id);
}

export function getStats() {
  const settings = getSettings();
  const people = getPeople();
  const events = getEvents();
  const db = getDatabase();

  // Total wedding expense
  const expenseRow = db.prepare("SELECT COALESCE(SUM(amount), 0) as total_spent FROM transactions WHERE type = 'EXPENSE'").get() as { total_spent: number };
  const total_spent = expenseRow.total_spent;
  const remaining_budget = settings.total_budget - total_spent;
  const budget_percentage = settings.total_budget > 0 ? (total_spent / settings.total_budget) * 100 : 0;

  // Total cash advances distributed
  const advanceRow = db.prepare("SELECT COALESCE(SUM(amount), 0) as total_advances FROM transactions WHERE type = 'FUND_ADVANCE'").get() as { total_advances: number };
  const total_advances = advanceRow.total_advances;

  // Total settlements returned
  const returnRow = db.prepare("SELECT COALESCE(SUM(amount), 0) as total_returned FROM transactions WHERE type = 'SETTLEMENT'").get() as { total_returned: number };
  const total_returned = returnRow.total_returned;

  // Total cash currently floating in people's hands
  const total_cash_in_hands = people
    .filter((p) => p.is_treasury === 0)
    .reduce((acc, p) => acc + (p.cash_in_hand || 0), 0);

  // Breakdown by payment mode
  const modeStats = db.prepare(`
    SELECT payment_mode, SUM(amount) as total, COUNT(id) as count
    FROM transactions
    WHERE type = 'EXPENSE'
    GROUP BY payment_mode
  `).all() as { payment_mode: string; total: number; count: number }[];

  return {
    settings,
    total_budget: settings.total_budget,
    total_spent,
    remaining_budget,
    budget_percentage,
    total_advances,
    total_returned,
    total_cash_in_hands,
    people,
    events,
    payment_mode_stats: modeStats,
  };
}
