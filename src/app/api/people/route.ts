import { NextResponse } from "next/server";
import { getPeople, createPerson } from "@/lib/db";

export async function GET() {
  try {
    const people = await getPeople();
    return NextResponse.json(people);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal Server Error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!body.name || !body.name.trim()) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }
    const person = await createPerson({
      name: body.name,
      role: body.role,
      phone: body.phone,
      is_treasury: body.is_treasury ? 1 : 0,
      color: body.color,
    });
    return NextResponse.json(person, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to create person";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
