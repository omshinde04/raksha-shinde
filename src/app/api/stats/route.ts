import { NextResponse } from "next/server";
import { getStats } from "@/lib/db";

export async function GET(request: Request) {
  try {
    const _url = new URL(request.url);
    const stats = await getStats();
    return NextResponse.json(stats, {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal Server Error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
