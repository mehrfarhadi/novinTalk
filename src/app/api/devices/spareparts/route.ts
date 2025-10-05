import { NextRequest, NextResponse } from "next/server";
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    // Fetch all devices marked as spare parts
    const spareParts = await prisma.device.findMany({
      where: {
        isSparepart: true
      },
      select: {
        id: true,
        name: true,
        description: true,
        image: true,
        slug: true
      },
      orderBy: {
        name: 'asc'
      }
    });

    return NextResponse.json(spareParts);
  } catch (error) {
    console.error("Error fetching spare parts:", error);
    return NextResponse.json({
      error: "خطا در دریافت قطعات یدکی",
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
