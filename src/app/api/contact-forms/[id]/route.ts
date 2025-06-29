import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id);
    const body = await request.json();
    const { isContacted } = body;

    if (isNaN(id)) {
      return NextResponse.json(
        { error: "شناسه پیام نامعتبر است" },
        { status: 400 }
      );
    }

    const contactForm = await prisma.contactForm.update({
      where: { id },
      data: {
        isContacted: isContacted
      }
    });

    return NextResponse.json(contactForm);
  } catch (error) {
    console.error("Error updating contact form:", error);
    return NextResponse.json(
      { error: "خطا در به‌روزرسانی پیام" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id);

    if (isNaN(id)) {
      return NextResponse.json(
        { error: "شناسه پیام نامعتبر است" },
        { status: 400 }
      );
    }

    await prisma.contactForm.delete({
      where: { id }
    });

    return NextResponse.json({ message: "پیام با موفقیت حذف شد" });
  } catch (error) {
    console.error("Error deleting contact form:", error);
    return NextResponse.json(
      { error: "خطا در حذف پیام" },
      { status: 500 }
    );
  }
} 