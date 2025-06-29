import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/server/auth";
import { db } from "@/lib/db";

// دریافت همه دسترسی‌ها
export async function GET() {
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

    const permissions = await db.permission.findMany({
      include: {
        user: {
          select: {
            id: true,
            username: true,
            name: true,
          },
        },
      },
    });

    return NextResponse.json(permissions);
  } catch (error) {
    console.error("Error fetching permissions:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// ایجاد دسترسی جدید
export async function POST(req: Request) {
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

    const { userId, dataType } = await req.json();

    if (!userId || !dataType) {
      return NextResponse.json(
        { error: "User ID and data type are required" },
        { status: 400 }
      );
    }

    // بررسی وجود دسترسی مشابه
    const existingPermission = await db.permission.findFirst({
      where: {
        userId,
        dataType,
      },
    });

    if (existingPermission) {
      return NextResponse.json(
        { error: "Permission already exists for this user and data type" },
        { status: 400 }
      );
    }

    // ایجاد دسترسی جدید
    const permission = await db.permission.create({
      data: {
        userId,
        dataType,
        canRead: false,
        canWrite: false,
        canDelete: false,
        canCreate: false,
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            name: true,
          },
        },
      },
    });

    return NextResponse.json(permission);
  } catch (error) {
    console.error("Error creating permission:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
} 