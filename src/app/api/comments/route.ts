import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// Force dynamic rendering to prevent static generation errors
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const productId = searchParams.get('productId');
    const repairId = searchParams.get('repairId');

    if (!productId && !repairId) {
      return NextResponse.json(
        { error: 'شناسه محصول یا تعمیر الزامی است' },
        { status: 400 }
      );
    }

    const whereClause: any = {};
    if (productId) {
      whereClause.productId = parseInt(productId);
    }
    if (repairId) {
      whereClause.repairId = parseInt(repairId);
    }

    // Only get parent comments (not replies)
    whereClause.parentId = null;

    const comments = await prisma.comment.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            name: true,
            image: true,
          },
        },
        replies: {
          include: {
            user: {
              select: {
                name: true,
                image: true,
              },
            },
          },
          orderBy: {
            createdAt: 'asc',
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json({
      comments,
      success: true,
    });
  } catch (error) {
    console.error('Error fetching comments:', error);
    return NextResponse.json(
      { error: 'خطا در دریافت نظرات' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { content, sender, email, rating, productId, repairId, parentId } = body;

    // Validation
    if (!content?.trim() || !sender?.trim() || !email?.trim()) {
      return NextResponse.json(
        { error: 'تمام فیلدها الزامی هستند' },
        { status: 400 }
      );
    }

    if (!productId && !repairId) {
      return NextResponse.json(
        { error: 'شناسه محصول یا تعمیر الزامی است' },
        { status: 400 }
      );
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'ایمیل معتبر نیست' },
        { status: 400 }
      );
    }

    // If this is a reply, validate parent comment exists
    if (parentId) {
      const parentComment = await prisma.comment.findUnique({
        where: { id: parseInt(parentId) },
      });
      if (!parentComment) {
        return NextResponse.json(
          { error: 'نظر والد یافت نشد' },
          { status: 400 }
        );
      }
    }

    // Create comment
    const comment = await prisma.comment.create({
      data: {
        content: content.trim(),
        sender: sender.trim(),
        email: email.trim(),
        rating: rating || null,
        productId: productId ? parseInt(productId) : null,
        repairId: repairId ? parseInt(repairId) : null,
        parentId: parentId ? parseInt(parentId) : null,
        userId: null, // Anonymous comments don't have a user
        isAdmin: false,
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
        replies: {
          include: {
            user: {
              select: {
                name: true,
                image: true,
              },
            },
          },
        },
      },
    });

    return NextResponse.json({
      comment: commentWithIncludes,
      message: parentId ? 'پاسخ با موفقیت ثبت شد' : 'نظر با موفقیت ثبت شد',
      success: true,
    });
  } catch (error) {
    console.error('Error creating comment:', error);
    return NextResponse.json(
      { error: 'خطا در ثبت نظر' },
      { status: 500 }
    );
  }
} 