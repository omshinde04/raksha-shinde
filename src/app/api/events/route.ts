import { NextResponse } from "next/server";
import { getEvents, createEvent } from "@/lib/db";

export async function GET() {
  try {
    const events = await getEvents();
    return NextResponse.json(events);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal Server Error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!body.name || !body.name.trim()) {
      return NextResponse.json({ error: "Event name is required" }, { status: 400 });
    }
    const event = await createEvent({
      name: body.name,
      allocated_budget: parseFloat(body.allocated_budget) || 0,
      event_date: body.event_date,
      color: body.color,
      icon: body.icon,
    });
    return NextResponse.json(event, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to create event";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
