import { NextResponse } from "next/server";
import { getSettings, getPeople, getEvents, getTransactions, getStats } from "@/lib/db";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const format = searchParams.get("format") || "json";

    const [settings, people, events, transactions, stats] = await Promise.all([
      getSettings(),
      getPeople(),
      getEvents(),
      getTransactions(),
      getStats(),
    ]);

    if (format === "csv") {
      const headers = [
        "ID",
        "Type",
        "Date",
        "Time",
        "Amount (INR)",
        "Title",
        "Person",
        "Giver/Source",
        "Event",
        "Category",
        "Payment Mode",
        "Notes",
      ];
      const rows = transactions.map((t) => [
        t.id,
        t.type,
        t.date,
        t.time || "",
        t.amount,
        `"${(t.title || "").replace(/"/g, '""')}"`,
        `"${(t.person_name || "").replace(/"/g, '""')}"`,
        `"${(t.giver_name || "").replace(/"/g, '""')}"`,
        `"${(t.event_name || "").replace(/"/g, '""')}"`,
        `"${(t.category || "").replace(/"/g, '""')}"`,
        t.payment_mode,
        `"${(t.notes || "").replace(/"/g, '""')}"`,
      ]);

      const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
      return new NextResponse(csvContent, {
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="wedding_funds_${new Date().toISOString().split("T")[0]}.csv"`,
        },
      });
    }

    return NextResponse.json({
      exported_at: new Date().toISOString(),
      stats,
      settings,
      people,
      events,
      transactions,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to export data";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
