import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { content, parentId, productId, repairId } = body;

    // Validation
    if (!content?.trim()) {
      return NextResponse.json(
        { error: 'محتوا الزامی است' },
        { status: 400 }
      );
    }

    if (!parentId) {
      return NextResponse.json(
        { error: 'شناسه نظر والد الزامی است' },
        { status: 400 }
      );
    }

    if (!productId && !repairId) {
      return NextResponse.json(
        { error: 'شناسه محصول یا تعمیر الزامی است' },
        { status: 400 }
      );
    }

    // Validate parent comment exists
    const parentComment = await prisma.comment.findUnique({
      where: { id: parseInt(parentId) },
    });
    if (!parentComment) {
      return NextResponse.json(
        { error: 'نظر والد یافت نشد' },
        { status: 400 }
      );
    }

    // Create admin reply
    const comment = await prisma.comment.create({
      data: {
        content: content.trim(),
        sender: 'ادمین نوین تاک',
        email: 'admin@novintalk.com',
        rating: null, // Admin replies don't have ratings
        productId: productId ? parseInt(productId) : null,
        repairId: repairId ? parseInt(repairId) : null,
        parentId: parseInt(parentId),
        userId: null, // Admin replies don't have a specific user
        isAdmin: true,
      },
    });

    // Fetch the comment with includes after creation
    const commentWithIncludes = await prisma.comment.findUnique({
      where: { id: comment.id },
      include: {
        user: {
          select: {
            name: true,
            image: true,
          },
        },
      },
    });

    return NextResponse.json({
      comment: commentWithIncludes,
      message: 'پاسخ ادمین با موفقیت ثبت شد',
      success: true,
    });
  } catch (error) {
    console.error('Error creating admin reply:', error);
    return NextResponse.json(
      { error: 'خطا در ثبت پاسخ ادمین' },
      { status: 500 }
    );
  }
} 