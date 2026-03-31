import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    // Delete all extractions related to this site first
    await prisma.extraction.deleteMany({
      where: { siteId: id }
    });

    // Delete all logs related to this site
    await prisma.log.deleteMany({
      where: { siteId: id }
    });

    // Delete the site
    await prisma.site.deleteMany({
      where: { id }
    });

    return NextResponse.json({ message: "Site deleted successfully" }, {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "DELETE, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
      },
    });
  } catch (error: any) {
    console.error("CRITICAL DELETE ERROR:", error);
    return NextResponse.json({ 
      error: "Failed to delete site", 
      details: error.message,
      stack: error.stack 
    }, { 
      status: 500,
      headers: {
        "Access-Control-Allow-Origin": "*",
      }
    });
  }
}

export async function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}
