import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const galleries = await prisma.gallery.findMany({
      include: {
        media: {
          orderBy: {
            order: 'asc'
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return NextResponse.json(galleries);
  } catch (error) {
    console.error("Error fetching galleries:", error);
    return NextResponse.json(
      { error: "خطا در بارگذاری گالری‌ها" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, description, category } = body;

    if (!title) {
      return NextResponse.json(
        { error: "عنوان گالری الزامی است" },
        { status: 400 }
      );
    }

    const gallery = await prisma.gallery.create({
      data: {
        title,
        description,
        category,
        isActive: true
      },
      include: {
        media: true
      }
    });

    return NextResponse.json(gallery);
  } catch (error) {
    console.error("Error creating gallery:", error);
    return NextResponse.json(
      { error: "خطا در ایجاد گالری" },
      { status: 500 }
    );
  }
} 