import { prisma } from "@/lib/prisma";
import { runScraper, queueCalendarBatch } from "@/app/actions/scrape";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { siteId, days, startDate } = await req.json();
    const finalDays = Math.min(days || 30, 31);
    const dateObj = startDate ? new Date(startDate) : undefined;

    if (!siteId) {
      return NextResponse.json({ error: "siteId is required" }, { status: 400 });
    }

    if (days || startDate) {
      // Trigger batch in queue
      queueCalendarBatch(siteId, finalDays, dateObj); // Run sequentially in background
      return NextResponse.json({ message: "Batch scraping queued" }, {
        headers: { "Access-Control-Allow-Origin": "*" }
      });
    } else {
      // Trigger single
      runScraper(siteId); // Run in background
      return NextResponse.json({ message: "Scraping started" }, {
        headers: { "Access-Control-Allow-Origin": "*" }
      });
    }
  } catch (error) {
    console.error("Error triggering scrape:", error);
    return NextResponse.json(
      { error: "Failed to fetch extractions" },
      { 
        status: 500,
        headers: { "Access-Control-Allow-Origin": "*" }
      }
    );
  }
}

export async function OPTIONS() {
  return NextResponse.json({}, {
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}
