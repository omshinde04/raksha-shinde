import { NextResponse } from "next/server";
import { getSettings, updateSettings } from "@/lib/db";


export async function GET() {
  try {
    const settings = getSettings();
    return NextResponse.json(settings);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal Server Error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    if (body.total_budget !== undefined) {
      body.total_budget = parseFloat(body.total_budget) || 0;
    }
    const updated = updateSettings(body);
    return NextResponse.json(updated);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal Server Error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
