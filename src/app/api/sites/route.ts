import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const sites = await prisma.site.findMany({
      orderBy: { name: "asc" }
    });
    return NextResponse.json(sites, {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
      },
    });
  } catch (error) {
    console.error("Failed to fetch sites:", error);
    return NextResponse.json({ error: "Failed to fetch sites" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { name, url } = await request.json();
    if (!name || !url) {
      return NextResponse.json({ error: "Missing name or url" }, { status: 400 });
    }

    // Auto-generate template for OmniBees
    let urlTemplate = url;
    let instructions = "extraia todos os produtos";
    let config = "{}";

    if (url.includes("book.omnibees.com")) {
      const baseUrl = url.split('&CheckIn=')[0].split('&CheckOut=')[0];
      urlTemplate = `${baseUrl}&CheckIn={checkin}&CheckOut={checkout}&version=4`;
      instructions = "OmniBees. Encontre todos os blocos de quartos e extraia o preco total. O dashboard vai pegar o menor valor.";
      // Leave config as "{}" to trigger Gemini detection
    }

    const site = await prisma.site.create({
      data: {
        name,
        url,
        urlTemplate,
        instructions,
        config,
      },
    });

    return NextResponse.json(site);
  } catch (error) {
    console.error("Failed to create site:", error);
    return NextResponse.json({ error: "Failed to create site" }, { status: 500 });
  }
}
