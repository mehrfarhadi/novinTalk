import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    // Test database connection
    const contactForms = await prisma.contactForm.findMany({
      orderBy: {
        createdAt: 'desc'
      }
    });

    // Get total count
    const totalCount = await prisma.contactForm.count();

    return NextResponse.json({
      success: true,
      totalCount,
      contactForms,
      message: `Found ${totalCount} contact forms in database`
    });
  } catch (error) {
    console.error("Test contact API error:", error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error',
        message: 'Database connection or query failed'
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, phone, message } = body;

    // Create a test contact form
    const testContactForm = await prisma.contactForm.create({
      data: {
        name: name || 'تست سیستم',
        phone: phone || '09123456789',
        message: message || 'این یک پیام تستی است',
        pageName: 'test',
        isContacted: false
      }
    });

    return NextResponse.json({
      success: true,
      message: 'Test contact form created successfully',
      contactForm: testContactForm
    });
  } catch (error) {
    console.error("Test contact creation error:", error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error',
        message: 'Failed to create test contact form'
      },
      { status: 500 }
    );
  }
} 