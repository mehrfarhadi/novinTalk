import { db } from "@/server/db";
import { auth } from "@/server/auth";
import { NextResponse } from "next/server";
import { getAllSamples, createSample, updateSample, deleteSample } from "@/lib/notion";

// دریافت لیست نمونه‌ها
export async function GET() {
  const session = await auth();

  if (!session?.user) {
    return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 403 });
  }

  try {
    // بررسی دسترسی کاربر
    const dataAccess = await db.dataAccess.findUnique({
      where: {
        userId_dataType: {
          userId: session.user.id,
          dataType: "Samples",
        },
      },
    });

    if (!dataAccess?.canRead && !session.user.isSuperAdmin) {
      return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 403 });
    }

    const samples = await getAllSamples();
    return NextResponse.json(samples);
  } catch (error) {
    console.error("Error fetching samples:", error);
    return NextResponse.json(
      { error: "خطا در دریافت لیست نمونه‌ها" },
      { status: 500 }
    );
  }
}

// ایجاد نمونه جدید
export async function POST(req: Request) {
  const session = await auth();

  if (!session?.user) {
    return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 403 });
  }

  try {
    // بررسی دسترسی کاربر
    const dataAccess = await db.dataAccess.findUnique({
      where: {
        userId_dataType: {
          userId: session.user.id,
          dataType: "Samples",
        },
      },
    });

    if (!dataAccess?.canCreate && !session.user.isSuperAdmin) {
      return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 403 });
    }

    const data = await req.json();
    const sample = await createSample(data);
    return NextResponse.json(sample);
  } catch (error) {
    console.error("Error creating sample:", error);
    return NextResponse.json(
      { error: "خطا در ایجاد نمونه" },
      { status: 500 }
    );
  }
}

// بروزرسانی نمونه
export async function PUT(req: Request) {
  const session = await auth();

  if (!session?.user) {
    return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 403 });
  }

  try {
    // بررسی دسترسی کاربر
    const dataAccess = await db.dataAccess.findUnique({
      where: {
        userId_dataType: {
          userId: session.user.id,
          dataType: "Samples",
        },
      },
    });

    if (!dataAccess?.canWrite && !session.user.isSuperAdmin) {
      return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 403 });
    }

    const { id, ...data } = await req.json();
    const sample = await updateSample(id, data);
    return NextResponse.json(sample);
  } catch (error) {
    console.error("Error updating sample:", error);
    return NextResponse.json(
      { error: "خطا در بروزرسانی نمونه" },
      { status: 500 }
    );
  }
}

// حذف نمونه
export async function DELETE(req: Request) {
  const session = await auth();

  if (!session?.user) {
    return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 403 });
  }

  try {
    // بررسی دسترسی کاربر
    const dataAccess = await db.dataAccess.findUnique({
      where: {
        userId_dataType: {
          userId: session.user.id,
          dataType: "Samples",
        },
      },
    });

    if (!dataAccess?.canDelete && !session.user.isSuperAdmin) {
      return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 403 });
    }

    const { id } = await req.json();
    await deleteSample(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting sample:", error);
    return NextResponse.json(
      { error: "خطا در حذف نمونه" },
      { status: 500 }
    );
  }
} 