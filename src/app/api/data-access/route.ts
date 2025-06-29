import { db } from "@/server/db";
import { auth } from "@/server/auth";
import { NextResponse } from "next/server";

// دریافت دسترسی‌های داده یک کاربر
export async function GET() {
  const session = await auth();

  if (!session?.user?.isSuperAdmin) {
    return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 403 });
  }

  try {
    const dataAccess = await db.dataAccess.findMany({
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

    return NextResponse.json(dataAccess);
  } catch (error) {
    return NextResponse.json(
      { error: "خطا در دریافت لیست دسترسی‌های داده" },
      { status: 500 }
    );
  }
}

// ایجاد یا بروزرسانی دسترسی داده
export async function POST(req: Request) {
  const session = await auth();

  if (!session?.user?.isSuperAdmin) {
    return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 403 });
  }

  try {
    const { userId, dataType, canRead, canWrite, canDelete, canCreate } = await req.json();

    if (!userId || !dataType) {
      return NextResponse.json(
        { error: "شناسه کاربر و نوع داده الزامی است" },
        { status: 400 }
      );
    }

    const dataAccess = await db.dataAccess.upsert({
      where: {
        userId_dataType: {
          userId: userId,
          dataType: dataType,
        },
      },
      update: {
        canRead,
        canWrite,
        canDelete,
        canCreate,
      },
      create: {
        userId: userId,
        dataType: dataType,
        canRead,
        canWrite,
        canDelete,
        canCreate,
      },
    });

    return NextResponse.json(dataAccess);
  } catch (error) {
    console.error("Error in data-access POST:", error);
    return NextResponse.json(
      { error: "خطا در ایجاد یا بروزرسانی دسترسی داده" },
      { status: 500 }
    );
  }
}

// حذف دسترسی داده
export async function DELETE(req: Request) {
  const session = await auth();

  if (!session?.user?.isSuperAdmin) {
    return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 403 });
  }

  try {
    const { userId, dataType } = await req.json();

    await db.dataAccess.delete({
      where: {
        userId_dataType: {
          userId,
          dataType,
        },
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: "خطا در حذف دسترسی داده" },
      { status: 500 }
    );
  }
} 