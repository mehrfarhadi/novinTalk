import { NextRequest, NextResponse } from 'next/server';

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    // Update isRead status in Strapi
    const strapiResponse = await fetch(`${process.env.STRAPI_URL}/api/contact-messages/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.STRAPI_TOKEN}`,
      },
      body: JSON.stringify({
        data: {
          isRead: true
        }
      }),
    });

    if (!strapiResponse.ok) {
      throw new Error('خطا در بروزرسانی پیام');
    }

    return NextResponse.json({
      success: true,
      message: 'پیام به عنوان خوانده شده علامت‌گذاری شد'
    });

  } catch (error) {
    console.error('Mark as read API error:', error);
    return NextResponse.json(
      { error: 'خطا در بروزرسانی پیام' },
      { status: 500 }
    );
  }
} 