import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from '@/lib/prisma';

// Force dynamic rendering to prevent static generation errors
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const search = searchParams.get("search") || "";

    const skip = (page - 1) * limit;

    let where: Prisma.MaterialWhereInput = {};

    if (search) {
      where.materialName = { contains: search, mode: Prisma.QueryMode.insensitive };
    }

    const [materials, total] = await Promise.all([
      prisma.material.findMany({
        where,
        include: {
          capabilities: {
            include: {
              model: {
                include: {
                  device: true
                }
              }
            }
          },
          _count: {
            select: {
              capabilities: true
            }
          }
        },
        skip,
        take: limit,
        orderBy: { materialName: "asc" }
      }),
      prisma.material.count({ where })
    ]);

    const pages = Math.ceil(total / limit);

    return NextResponse.json({
      materials,
      pagination: {
        page,
        limit,
        total,
        pages
      }
    });
  } catch (error) {
    console.error("Error fetching materials:", error);
    return NextResponse.json({ error: "خطا در دریافت متریال‌ها" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { materialName } = body;

    if (!materialName) {
      return NextResponse.json({
        error: "نام متریال الزامی است"
      }, { status: 400 });
    }

    // Check if material already exists
    const existingMaterial = await prisma.material.findFirst({
      where: { materialName }
    });

    if (existingMaterial) {
      return NextResponse.json({
        error: "متریال با این نام قبلاً وجود دارد"
      }, { status: 400 });
    }

    const material = await prisma.material.create({
      data: {
        materialName
      },
      include: {
        capabilities: {
          include: {
            model: {
              include: {
                device: true
              }
            }
          }
        }
      }
    });

    return NextResponse.json(material, { status: 201 });
  } catch (error) {
    console.error("Error creating material:", error);
    
    // Check for specific Prisma errors
    if (error instanceof Error) {
      if (error.message.includes('Unique constraint')) {
        return NextResponse.json({ 
          error: "متریال با این نام قبلاً وجود دارد" 
        }, { status: 400 });
      }
    }
    
    return NextResponse.json({ 
      error: "خطا در ایجاد متریال",
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
} 