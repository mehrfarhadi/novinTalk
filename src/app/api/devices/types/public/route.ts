import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/devices/types/public - دریافت لیست انواع دستگاه‌ها (عمومی)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const includeChildren = searchParams.get('includeChildren') === 'true';
    const parentId = searchParams.get('parentId');

    let where: any = {};
    
    if (parentId) {
      where.parentId = parentId === 'null' ? null : parseInt(parentId);
    }

    const deviceTypes = await prisma.deviceType.findMany({
      where,
      include: {
        parent: true,
        ...(includeChildren && {
          children: {
            include: {
              _count: {
                select: {
                  devices: true,
                  children: true
                }
              }
            }
          }
        }),
        _count: {
          select: {
            devices: true,
            children: true
          }
        }
      },
      orderBy: [
        { name: 'asc' }
      ]
    });

    return NextResponse.json(deviceTypes);
  } catch (error) {
    console.error("Error fetching device types:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
} 