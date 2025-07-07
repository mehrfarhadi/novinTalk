import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/server/auth";
import { db } from "@/lib/db";

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    if (!session.user.isSuperAdmin) {
      return NextResponse.json(
        { error: "Forbidden" },
        { status: 403 }
      );
    }

    const { name } = await req.json();

    if (!name) {
      return NextResponse.json(
        { error: "City name is required" },
        { status: 400 }
      );
    }

    // بررسی وجود شهر مشابه
    const existingCity = await db.city.findFirst({
      where: {
        name: {
          equals: name,
          mode: 'insensitive',
        },
        id: {
          not: parseInt(params.id),
        },
      },
    });

    if (existingCity) {
      return NextResponse.json(
        { error: "City with this name already exists" },
        { status: 400 }
      );
    }

    // به‌روزرسانی شهر
    const city = await db.city.update({
      where: {
        id: parseInt(params.id),
      },
      data: {
        name,
      },
    });

    return NextResponse.json(city);
  } catch (error) {
    console.error("Error updating city:", error);
    
    if (error && typeof error === 'object' && 'code' in error && error.code === "P2025") {
      return NextResponse.json(
        { error: "City not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    if (!session.user.isSuperAdmin) {
      return NextResponse.json(
        { error: "Forbidden" },
        { status: 403 }
      );
    }

    // بررسی استفاده از شهر در شرکت‌ها
    const companiesUsingCity = await db.company.findFirst({
      where: {
        cityId: parseInt(params.id),
      },
    });

    if (companiesUsingCity) {
      return NextResponse.json(
        { error: "Cannot delete city that is being used by companies" },
        { status: 400 }
      );
    }

    // حذف شهر
    await db.city.delete({
      where: {
        id: parseInt(params.id),
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting city:", error);
    
    if (error && typeof error === 'object' && 'code' in error && error.code === "P2025") {
      return NextResponse.json(
        { error: "City not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
} 