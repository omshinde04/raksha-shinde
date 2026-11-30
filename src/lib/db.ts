import { ObjectId } from "mongodb";
import { getDb } from "./mongodb";

export interface Settings {
  id: string;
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
  id: string;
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
  id: string;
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
  id: string;
  type: TransactionType;
  amount: number;
  title: string;
  person_id: string;
  giver_id?: string | null;
  event_id?: string | null;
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

function toObjectId(id: string | number): ObjectId | string {
  try {
    return new ObjectId(id.toString());
  } catch {
    return id.toString();
  }
}

// ---------------- Initialize Default Data if Empty ----------------

let hasInitialized = false;

export async function ensureInitialized() {
  if (hasInitialized) return;
  const db = await getDb();

  // 1. Settings
  const settingsCount = await db.collection("settings").countDocuments();
  if (settingsCount === 0) {
    await db.collection("settings").insertOne({
      _id: "settings" as unknown as ObjectId,
      wedding_title: "Raksha's Wedding",
      bride_name: "Raksha",
      groom_name: "",
      wedding_date: "2026-12-15",
      total_budget: 2500000,
      currency_symbol: "₹",
      notes: "Managed by Om Shinde",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
  }

  // 2. People
  const peopleCount = await db.collection("people").countDocuments();
  if (peopleCount === 0) {
    await db.collection("people").insertMany([
      {
        name: "Dad",
        role: "Master Treasury / Head",
        phone: "",
        is_treasury: 1,
        color: "#059669",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      {
        name: "Om",
        role: "Wedding Funds Manager",
        phone: "",
        is_treasury: 0,
        color: "#D97706",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    ]);
  }

  // 3. Events
  const eventsCount = await db.collection("events").countDocuments();
  if (eventsCount === 0) {
    const defaults = [
      { name: "Haldi Ceremony", allocated_budget: 150000, color: "#EAB308", icon: "Sun", created_at: new Date().toISOString() },
      { name: "Mehendi Ceremony", allocated_budget: 150000, color: "#10B981", icon: "Sparkles", created_at: new Date().toISOString() },
      { name: "Sangeet & DJ Night", allocated_budget: 350000, color: "#8B5CF6", icon: "Music", created_at: new Date().toISOString() },
      { name: "Wedding Mandap Ceremony", allocated_budget: 600000, color: "#E11D48", icon: "Heart", created_at: new Date().toISOString() },
      { name: "Reception Dinner", allocated_budget: 400000, color: "#6366F1", icon: "Utensils", created_at: new Date().toISOString() },
      { name: "Catering & Sweets", allocated_budget: 500000, color: "#F97316", icon: "Coffee", created_at: new Date().toISOString() },
      { name: "Outfits & Jewelry", allocated_budget: 200000, color: "#EC4899", icon: "ShoppingBag", created_at: new Date().toISOString() },
      { name: "Photo & Video", allocated_budget: 100000, color: "#06B6D4", icon: "Camera", created_at: new Date().toISOString() },
      { name: "General & Miscellaneous", allocated_budget: 50000, color: "#64748B", icon: "Package", created_at: new Date().toISOString() },
    ];
    await db.collection("events").insertMany(defaults);
  }

  hasInitialized = true;
}

// ---------------- Settings Queries ----------------

export async function getSettings(): Promise<Settings> {
  await ensureInitialized();
  const db = await getDb();
  const doc = await db.collection("settings").findOne({ _id: "settings" as unknown as ObjectId });
  if (!doc) {
    return {
      id: "settings",
      wedding_title: "Raksha's Wedding",
      bride_name: "Raksha",
      groom_name: "",
      wedding_date: "2026-12-15",
      total_budget: 2500000,
      currency_symbol: "₹",
      notes: "Managed by Om Shinde",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
  }
  return {
    id: doc._id.toString(),
    wedding_title: doc.wedding_title || "Raksha's Wedding",
    bride_name: doc.bride_name || "Raksha",
    groom_name: doc.groom_name || "",
    wedding_date: doc.wedding_date || "2026-12-15",
    total_budget: doc.total_budget || 2500000,
    currency_symbol: doc.currency_symbol || "₹",
    notes: doc.notes || "",
    created_at: doc.created_at || new Date().toISOString(),
    updated_at: doc.updated_at || new Date().toISOString(),
  };
}

export async function updateSettings(data: Partial<Settings>): Promise<Settings> {
  await ensureInitialized();
  const db = await getDb();
  const updateData: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };
  if (data.wedding_title !== undefined) updateData.wedding_title = data.wedding_title;
  if (data.bride_name !== undefined) updateData.bride_name = data.bride_name;
  if (data.groom_name !== undefined) updateData.groom_name = data.groom_name;
  if (data.wedding_date !== undefined) updateData.wedding_date = data.wedding_date;
  if (data.total_budget !== undefined) updateData.total_budget = parseFloat(data.total_budget as unknown as string) || 0;
  if (data.currency_symbol !== undefined) updateData.currency_symbol = data.currency_symbol;
  if (data.notes !== undefined) updateData.notes = data.notes;

  await db.collection("settings").updateOne(
    { _id: "settings" as unknown as ObjectId },
    { $set: updateData },
    { upsert: true }
  );

  return getSettings();
}

// ---------------- People Queries ----------------

export async function getPeople(): Promise<Person[]> {
  await ensureInitialized();
  const db = await getDb();
  const rawPeople = await db.collection("people").find().sort({ is_treasury: -1, name: 1 }).toArray();

  // Compute live balances from transactions collection
  const pipeline = [
    {
      $group: {
        _id: "$person_id",
        received: {
          $sum: { $cond: [{ $eq: ["$type", "FUND_ADVANCE"] }, "$amount", 0] },
        },
        spent: {
          $sum: { $cond: [{ $eq: ["$type", "EXPENSE"] }, "$amount", 0] },
        },
        returned: {
          $sum: { $cond: [{ $eq: ["$type", "SETTLEMENT"] }, "$amount", 0] },
        },
      },
    },
  ];

  const balances = await db.collection("transactions").aggregate(pipeline).toArray();
  const balanceMap = new Map<string, { received: number; spent: number; returned: number }>();
  for (const b of balances) {
    balanceMap.set(b._id?.toString(), {
      received: b.received || 0,
      spent: b.spent || 0,
      returned: b.returned || 0,
    });
  }

  return rawPeople.map((p) => {
    const pid = p._id.toString();
    const b = balanceMap.get(pid) || { received: 0, spent: 0, returned: 0 };
    return {
      id: pid,
      name: p.name,
      role: p.role || "Family Member",
      phone: p.phone || "",
      is_treasury: p.is_treasury ? 1 : 0,
      color: p.color || "#D97706",
      created_at: p.created_at || new Date().toISOString(),
      updated_at: p.updated_at || new Date().toISOString(),
      total_received: b.received,
      total_spent: b.spent,
      total_returned: b.returned,
      cash_in_hand: b.received - b.spent - b.returned,
    };
  });
}

export async function createPerson(data: {
  name: string;
  role?: string;
  phone?: string;
  is_treasury?: number;
  color?: string;
}): Promise<Person> {
  await ensureInitialized();
  const db = await getDb();
  const doc = {
    name: data.name.trim(),
    role: data.role?.trim() || "Family Member",
    phone: data.phone?.trim() || "",
    is_treasury: data.is_treasury ? 1 : 0,
    color: data.color || "#D97706",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  const res = await db.collection("people").insertOne(doc);
  return {
    id: res.insertedId.toString(),
    ...doc,
    total_received: 0,
    total_spent: 0,
    total_returned: 0,
    cash_in_hand: 0,
  };
}

export async function updatePerson(id: string, data: Partial<Person>): Promise<Person> {
  await ensureInitialized();
  const db = await getDb();
  const query = { _id: toObjectId(id) as ObjectId };
  const update: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };
  if (data.name !== undefined) update.name = data.name.trim();
  if (data.role !== undefined) update.role = data.role.trim();
  if (data.phone !== undefined) update.phone = data.phone.trim();
  if (data.is_treasury !== undefined) update.is_treasury = data.is_treasury ? 1 : 0;
  if (data.color !== undefined) update.color = data.color;

  await db.collection("people").updateOne(query, { $set: update });
  const people = await getPeople();
  const updated = people.find((p) => p.id === id);
  if (!updated) throw new Error("Person not found");
  return updated;
}

export async function deletePerson(id: string): Promise<void> {
  await ensureInitialized();
  const db = await getDb();
  // Check if transactions exist
  const transCount = await db.collection("transactions").countDocuments({
    $or: [{ person_id: id }, { giver_id: id }],
  });
  if (transCount > 0) {
    throw new Error(`Cannot delete this person because they have ${transCount} recorded transaction(s). Settle or delete their transactions first.`);
  }
  await db.collection("people").deleteOne({ _id: toObjectId(id) as ObjectId });
}

// ---------------- Events Queries ----------------

export async function getEvents(): Promise<WeddingEvent[]> {
  await ensureInitialized();
  const db = await getDb();
  const rawEvents = await db.collection("events").find().sort({ _id: 1 }).toArray();

  const pipeline = [
    { $match: { type: "EXPENSE", event_id: { $ne: null } } },
    {
      $group: {
        _id: "$event_id",
        total_spent: { $sum: "$amount" },
        expense_count: { $sum: 1 },
      },
    },
  ];

  const spents = await db.collection("transactions").aggregate(pipeline).toArray();
  const spentMap = new Map<string, { total_spent: number; expense_count: number }>();
  for (const s of spents) {
    spentMap.set(s._id?.toString(), {
      total_spent: s.total_spent || 0,
      expense_count: s.expense_count || 0,
    });
  }

  return rawEvents.map((e) => {
    const eid = e._id.toString();
    const s = spentMap.get(eid) || { total_spent: 0, expense_count: 0 };
    return {
      id: eid,
      name: e.name,
      allocated_budget: e.allocated_budget || 0,
      event_date: e.event_date || "",
      color: e.color || "#E11D48",
      icon: e.icon || "Sparkles",
      created_at: e.created_at || new Date().toISOString(),
      total_spent: s.total_spent,
      expense_count: s.expense_count,
    };
  });
}

export async function createEvent(data: {
  name: string;
  allocated_budget?: number;
  event_date?: string;
  color?: string;
  icon?: string;
}): Promise<WeddingEvent> {
  await ensureInitialized();
  const db = await getDb();
  const doc = {
    name: data.name.trim(),
    allocated_budget: data.allocated_budget || 0,
    event_date: data.event_date || "",
    color: data.color || "#E11D48",
    icon: data.icon || "Sparkles",
    created_at: new Date().toISOString(),
  };
  const res = await db.collection("events").insertOne(doc);
  return {
    id: res.insertedId.toString(),
    ...doc,
    total_spent: 0,
    expense_count: 0,
  };
}

export async function updateEvent(id: string, data: Partial<WeddingEvent>): Promise<WeddingEvent> {
  await ensureInitialized();
  const db = await getDb();
  const query = { _id: toObjectId(id) as ObjectId };
  const update: Record<string, unknown> = {};
  if (data.name !== undefined) update.name = data.name.trim();
  if (data.allocated_budget !== undefined) update.allocated_budget = parseFloat(data.allocated_budget as unknown as string) || 0;
  if (data.event_date !== undefined) update.event_date = data.event_date;
  if (data.color !== undefined) update.color = data.color;
  if (data.icon !== undefined) update.icon = data.icon;

  await db.collection("events").updateOne(query, { $set: update });
  const events = await getEvents();
  const updated = events.find((e) => e.id === id);
  if (!updated) throw new Error("Event not found");
  return updated;
}

export async function deleteEvent(id: string): Promise<void> {
  await ensureInitialized();
  const db = await getDb();
  await db.collection("events").deleteOne({ _id: toObjectId(id) as ObjectId });
}

// ---------------- Transactions Queries ----------------

export async function getTransactions(options?: {
  person_id?: string;
  event_id?: string;
  type?: TransactionType | string;
  payment_mode?: PaymentMode | string;
  search?: string;
  limit?: number;
}): Promise<Transaction[]> {
  await ensureInitialized();
  const db = await getDb();

  const filter: Record<string, unknown> = {};

  if (options?.person_id && options.person_id !== "ALL") {
    filter.$or = [{ person_id: options.person_id }, { giver_id: options.person_id }];
  }

  if (options?.event_id && options.event_id !== "ALL") {
    filter.event_id = options.event_id;
  }

  if (options?.type && options.type !== "ALL") {
    filter.type = options.type;
  }

  if (options?.payment_mode && options.payment_mode !== "ALL") {
    filter.payment_mode = options.payment_mode;
  }

  if (options?.search && options.search.trim() !== "") {
    const term = options.search.trim();
    filter.$or = [
      { title: { $regex: term, $options: "i" } },
      { notes: { $regex: term, $options: "i" } },
      { category: { $regex: term, $options: "i" } },
    ];
  }

  let cursor = db.collection("transactions").find(filter).sort({ date: -1, _id: -1 });
  if (options?.limit) {
    cursor = cursor.limit(options.limit);
  }

  const raw = await cursor.toArray();

  // Load people and events to resolve names and colors
  const [people, events] = await Promise.all([
    db.collection("people").find().toArray(),
    db.collection("events").find().toArray(),
  ]);

  const peopleMap = new Map<string, string>();
  for (const p of people) {
    peopleMap.set(p._id.toString(), p.name);
  }

  const eventMap = new Map<string, { name: string; color: string }>();
  for (const e of events) {
    eventMap.set(e._id.toString(), { name: e.name, color: e.color });
  }

  return raw.map((t) => {
    const tid = t._id.toString();
    const pid = t.person_id?.toString();
    const gid = t.giver_id?.toString();
    const eid = t.event_id?.toString();
    const ev = eid ? eventMap.get(eid) : null;

    return {
      id: tid,
      type: t.type,
      amount: t.amount,
      title: t.title,
      person_id: pid,
      giver_id: gid || null,
      event_id: eid || null,
      category: t.category || "General",
      payment_mode: t.payment_mode || "CASH",
      date: t.date,
      time: t.time || "",
      notes: t.notes || "",
      created_at: t.created_at || new Date().toISOString(),
      updated_at: t.updated_at || new Date().toISOString(),
      person_name: pid ? peopleMap.get(pid) || "Unknown" : "",
      giver_name: gid ? peopleMap.get(gid) || "" : "",
      event_name: ev ? ev.name : "",
      event_color: ev ? ev.color : "",
    };
  });
}

export async function createTransaction(data: {
  type: TransactionType;
  amount: number;
  title: string;
  person_id: string;
  giver_id?: string | null;
  event_id?: string | null;
  category?: string;
  payment_mode?: PaymentMode;
  date?: string;
  time?: string;
  notes?: string;
}): Promise<Transaction> {
  await ensureInitialized();
  const db = await getDb();

  const now = new Date();
  const date = data.date || now.toISOString().split("T")[0];
  const time = data.time || now.toTimeString().slice(0, 5);

  const doc = {
    type: data.type,
    amount: data.amount,
    title: data.title.trim(),
    person_id: data.person_id.toString(),
    giver_id: data.giver_id ? data.giver_id.toString() : null,
    event_id: data.event_id ? data.event_id.toString() : null,
    category: data.category?.trim() || "General",
    payment_mode: data.payment_mode || "CASH",
    date,
    time,
    notes: data.notes?.trim() || "",
    created_at: now.toISOString(),
    updated_at: now.toISOString(),
  };

  const res = await db.collection("transactions").insertOne(doc);

  // Return formatted transaction
  const list = await getTransactions({ search: data.title, limit: 1 });
  const found = list.find((t) => t.id === res.insertedId.toString());
  if (found) return found;

  return {
    id: res.insertedId.toString(),
    ...doc,
  };
}

export async function deleteTransaction(id: string): Promise<void> {
  await ensureInitialized();
  const db = await getDb();
  await db.collection("transactions").deleteOne({ _id: toObjectId(id) as ObjectId });
}

export async function updateTransaction(
  id: string,
  data: Partial<{
    type: TransactionType;
    amount: number;
    title: string;
    person_id: string;
    giver_id: string | null;
    event_id: string | null;
    category: string;
    payment_mode: PaymentMode;
    date: string;
    time: string;
    notes: string;
  }>
): Promise<Transaction> {
  await ensureInitialized();
  const db = await getDb();
  const query = { _id: toObjectId(id) as ObjectId };
  const update: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if (data.title !== undefined) update.title = data.title.trim();
  if (data.amount !== undefined) update.amount = parseFloat(data.amount as unknown as string) || 0;
  if (data.type !== undefined) update.type = data.type;
  if (data.person_id !== undefined) update.person_id = data.person_id.toString();
  if (data.giver_id !== undefined) update.giver_id = data.giver_id ? data.giver_id.toString() : null;
  if (data.event_id !== undefined) update.event_id = data.event_id ? data.event_id.toString() : null;
  if (data.category !== undefined) update.category = data.category.trim();
  if (data.payment_mode !== undefined) update.payment_mode = data.payment_mode;
  if (data.date !== undefined) update.date = data.date;
  if (data.time !== undefined) update.time = data.time;
  if (data.notes !== undefined) update.notes = data.notes.trim();

  await db.collection("transactions").updateOne(query, { $set: update });
  const list = await getTransactions({ search: data.title });
  const found = list.find((t) => t.id === id);
  if (found) return found;

  const t = await db.collection("transactions").findOne(query);
  if (!t) throw new Error("Transaction not found");
  return {
    id: t._id.toString(),
    type: t.type,
    amount: t.amount,
    title: t.title,
    person_id: t.person_id,
    giver_id: t.giver_id,
    event_id: t.event_id,
    category: t.category,
    payment_mode: t.payment_mode,
    date: t.date,
    time: t.time,
    notes: t.notes,
    created_at: t.created_at,
    updated_at: t.updated_at,
  };
}

// ---------------- Aggregated Statistics ----------------

export async function getStats() {
  await ensureInitialized();
  const [settings, people, events, db] = await Promise.all([
    getSettings(),
    getPeople(),
    getEvents(),
    getDb(),
  ]);

  // Aggregate expenses
  const expRes = await db
    .collection("transactions")
    .aggregate([
      { $match: { type: "EXPENSE" } },
      { $group: { _id: null, total_spent: { $sum: "$amount" } } },
    ])
    .toArray();
  const total_spent = expRes[0]?.total_spent || 0;
  const remaining_budget = settings.total_budget - total_spent;
  const budget_percentage = settings.total_budget > 0 ? (total_spent / settings.total_budget) * 100 : 0;

  // Aggregate advances
  const advRes = await db
    .collection("transactions")
    .aggregate([
      { $match: { type: "FUND_ADVANCE" } },
      { $group: { _id: null, total_advances: { $sum: "$amount" } } },
    ])
    .toArray();
  const total_advances = advRes[0]?.total_advances || 0;

  // Aggregate settlements
  const retRes = await db
    .collection("transactions")
    .aggregate([
      { $match: { type: "SETTLEMENT" } },
      { $group: { _id: null, total_returned: { $sum: "$amount" } } },
    ])
    .toArray();
  const total_returned = retRes[0]?.total_returned || 0;

  // Total cash floating in family pockets (non-treasury people)
  const total_cash_in_hands = people
    .filter((p) => p.is_treasury === 0)
    .reduce((acc, p) => acc + (p.cash_in_hand || 0), 0);

  // Payment mode stats
  const modeStats = await db
    .collection("transactions")
    .aggregate([
      { $match: { type: "EXPENSE" } },
      { $group: { _id: "$payment_mode", total: { $sum: "$amount" }, count: { $sum: 1 } } },
    ])
    .toArray();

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
    payment_mode_stats: modeStats.map((m) => ({
      payment_mode: m._id,
      total: m.total,
      count: m.count,
    })),
  };
}
