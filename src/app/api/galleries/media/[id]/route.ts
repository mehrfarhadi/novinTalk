import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id);

    if (isNaN(id)) {
      return NextResponse.json(
        { error: "شناسه فایل نامعتبر است" },
        { status: 400 }
      );
    }

    await prisma.galleryMedia.delete({
      where: {
        id
      }
    });

    return NextResponse.json({ message: "فایل با موفقیت حذف شد" });
  } catch (error) {
    console.error("Error deleting gallery media:", error);
    return NextResponse.json(
      { error: "خطا در حذف فایل" },
      { status: 500 }
    );
  }
} 