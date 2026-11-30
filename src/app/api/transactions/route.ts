import { NextResponse } from "next/server";
import { getTransactions, createTransaction, TransactionType, PaymentMode } from "@/lib/db";


export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const person_id = searchParams.get("person_id") ? parseInt(searchParams.get("person_id")!, 10) : undefined;
    const event_id = searchParams.get("event_id") ? parseInt(searchParams.get("event_id")!, 10) : undefined;
    const type = (searchParams.get("type") as TransactionType) || undefined;
    const payment_mode = (searchParams.get("payment_mode") as PaymentMode) || undefined;
    const search = searchParams.get("search") || undefined;
    const limit = searchParams.get("limit") ? parseInt(searchParams.get("limit")!, 10) : undefined;

    const list = getTransactions({
      person_id,
      event_id,
      type,
      payment_mode,
      search,
      limit,
    });

    return NextResponse.json(list);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal Server Error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const amount = parseFloat(body.amount);
    if (!amount || isNaN(amount) || amount <= 0) {
      return NextResponse.json({ error: "Please provide a valid amount greater than 0" }, { status: 400 });
    }
    if (!body.title || !body.title.trim()) {
      return NextResponse.json({ error: "Title/Description is required" }, { status: 400 });
    }
    if (!body.person_id) {
      return NextResponse.json({ error: "Person is required" }, { status: 400 });
    }

    const transaction = createTransaction({
      type: body.type || "EXPENSE",
      amount,
      title: body.title,
      person_id: parseInt(body.person_id, 10),
      giver_id: body.giver_id ? parseInt(body.giver_id, 10) : null,
      event_id: body.event_id ? parseInt(body.event_id, 10) : null,
      category: body.category || "General",
      payment_mode: body.payment_mode || "CASH",
      date: body.date,
      time: body.time,
      notes: body.notes,
    });

    return NextResponse.json(transaction, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to record transaction";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
