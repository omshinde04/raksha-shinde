import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";

export async function GET(request: Request) {
  const _url = new URL(request.url);
  const start = Date.now();

  if (!process.env.MONGODB_URI) {
    return NextResponse.json(
      {
        connected: false,
        error: "MONGODB_URI is not set in environment variables.",
        timestamp: new Date().toISOString(),
      },
      {
        status: 503,
        headers: { "Cache-Control": "no-store, max-age=0" },
      }
    );
  }

  try {
    const db = await getDb();
    // Run ping command against MongoDB
    const pingResult = await db.command({ ping: 1 });
    const latencyMs = Date.now() - start;

    const collections = await db.listCollections().toArray();
    const collectionNames = collections.map((c) => c.name);

    // Get document counts
    const [peopleCount, eventsCount, transCount] = await Promise.all([
      db.collection("people").countDocuments(),
      db.collection("events").countDocuments(),
      db.collection("transactions").countDocuments(),
    ]);

    return NextResponse.json(
      {
        status: "ok",
        connected: true,
        database: "raksha_wedding",
        ping: pingResult.ok === 1 ? "pong" : "unknown",
        latency: `${latencyMs}ms`,
        collections: collectionNames,
        counts: {
          people: peopleCount,
          events: eventsCount,
          transactions: transCount,
        },
        timestamp: new Date().toISOString(),
      },
      {
        status: 200,
        headers: { "Cache-Control": "no-store, max-age=0" },
      }
    );
  } catch (error: unknown) {
    const latencyMs = Date.now() - start;
    const message = error instanceof Error ? error.message : "Failed to connect to MongoDB";
    return NextResponse.json(
      {
        status: "error",
        connected: false,
        database: "raksha_wedding",
        latency: `${latencyMs}ms`,
        error: message,
        timestamp: new Date().toISOString(),
      },
      {
        status: 503,
        headers: { "Cache-Control": "no-store, max-age=0" },
      }
    );
  }
}
