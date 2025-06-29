import { NextRequest, NextResponse } from 'next/server';

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const body = await request.json();

    // Validate allowed fields
    const allowedFields = ['isRead', 'status', 'priority', 'notes', 'assignedTo'];
    const updateData: any = {};

    allowedFields.forEach(field => {
      if (body[field] !== undefined) {
        updateData[field] = body[field];
      }
    });

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { error: 'هیچ فیلد معتبری برای بروزرسانی ارسال نشده' },
        { status: 400 }
      );
    }

    // Update in Strapi
    const strapiResponse = await fetch(`${process.env.STRAPI_URL}/api/contact-messages/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.STRAPI_TOKEN}`,
      },
      body: JSON.stringify({
        data: updateData
      }),
    });

    if (!strapiResponse.ok) {
      throw new Error('خطا در بروزرسانی پیام');
    }

    const result = await strapiResponse.json();

    return NextResponse.json({
      success: true,
      message: 'پیام با موفقیت بروزرسانی شد',
      data: result.data
    });

  } catch (error) {
    console.error('Update message API error:', error);
    return NextResponse.json(
      { error: 'خطا در بروزرسانی پیام' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    // Delete from Strapi
    const strapiResponse = await fetch(`${process.env.STRAPI_URL}/api/contact-messages/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${process.env.STRAPI_TOKEN}`,
      },
    });

    if (!strapiResponse.ok) {
      throw new Error('خطا در حذف پیام');
    }

    return NextResponse.json({
      success: true,
      message: 'پیام با موفقیت حذف شد'
    });

  } catch (error) {
    console.error('Delete message API error:', error);
    return NextResponse.json(
      { error: 'خطا در حذف پیام' },
      { status: 500 }
    );
  }
} 