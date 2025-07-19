import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    
    if (!id) {
      return NextResponse.json(
        { error: 'شناسه نظر الزامی است' },
        { status: 400 }
      );
    }

    // Check if comment exists
    const comment = await prisma.comment.findUnique({
      where: { id: parseInt(id) },
    });

    if (!comment) {
      return NextResponse.json(
        { error: 'نظر یافت نشد' },
        { status: 404 }
      );
    }

    // Delete the comment and all its replies
    await prisma.comment.deleteMany({
      where: {
        OR: [
          { id: parseInt(id) },
          { parentId: parseInt(id) }
        ]
      }
    });

    return NextResponse.json({
      success: true,
      message: 'نظر با موفقیت حذف شد'
    });
  } catch (error) {
    console.error('Error deleting comment:', error);
    return NextResponse.json(
      { error: 'خطا در حذف نظر' },
      { status: 500 }
    );
  }
} 