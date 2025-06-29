import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id);
    const body = await request.json();
    const { title, description, category } = body;

    if (isNaN(id)) {
      return NextResponse.json(
        { error: "شناسه گالری نامعتبر است" },
        { status: 400 }
      );
    }

    if (!title) {
      return NextResponse.json(
        { error: "عنوان گالری الزامی است" },
        { status: 400 }
      );
    }

    const gallery = await prisma.gallery.update({
      where: { id },
      data: {
        title,
        description,
        category,
      },
      include: {
        media: true
      }
    });

    return NextResponse.json(gallery);
  } catch (error) {
    console.error("Error updating gallery:", error);
    return NextResponse.json(
      { error: "خطا در ویرایش گالری" },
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
        { error: "شناسه گالری نامعتبر است" },
        { status: 400 }
      );
    }

    // Delete all media in the gallery first
    await prisma.galleryMedia.deleteMany({
      where: {
        galleryId: id
      }
    });

    // Then delete the gallery
    await prisma.gallery.delete({
      where: {
        id
      }
    });

    return NextResponse.json({ message: "گالری با موفقیت حذف شد" });
  } catch (error) {
    console.error("Error deleting gallery:", error);
    return NextResponse.json(
      { error: "خطا در حذف گالری" },
      { status: 500 }
    );
  }
} 