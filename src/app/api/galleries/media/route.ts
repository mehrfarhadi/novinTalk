import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { galleryId, mediaUrl, mediaType, altText, order } = body;

    if (!galleryId || !mediaUrl || !mediaType) {
      return NextResponse.json(
        { error: "شناسه گالری، آدرس فایل و نوع فایل الزامی است" },
        { status: 400 }
      );
    }

    // Validate media type
    if (!['image', 'video'].includes(mediaType)) {
      return NextResponse.json(
        { error: "نوع فایل باید image یا video باشد" },
        { status: 400 }
      );
    }

    const media = await prisma.galleryMedia.create({
      data: {
        galleryId: parseInt(galleryId),
        mediaUrl,
        mediaType,
        altText,
        order: order || 0,
        isActive: true
      }
    });

    return NextResponse.json(media);
  } catch (error) {
    console.error("Error creating gallery media:", error);
    return NextResponse.json(
      { error: "خطا در ایجاد فایل گالری" },
      { status: 500 }
    );
  }
} 