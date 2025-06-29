import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const contactForms = await prisma.contactForm.findMany({
      orderBy: {
        createdAt: 'desc'
      }
    });

    return NextResponse.json(contactForms);
  } catch (error) {
    console.error("Error fetching contact forms:", error);
    return NextResponse.json(
      { error: "خطا در بارگذاری پیام‌های تماس" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, phone, message, pageName } = body;

    if (!phone && !email) {
      return NextResponse.json(
        { error: "شماره تلفن یا ایمیل الزامی است" },
        { status: 400 }
      );
    }

    const contactForm = await prisma.contactForm.create({
      data: {
        name,
        email,
        phone,
        message,
        pageName,
        isContacted: false
      }
    });

    return NextResponse.json(contactForm);
  } catch (error) {
    console.error("Error creating contact form:", error);
    return NextResponse.json(
      { error: "خطا در ثبت پیام تماس" },
      { status: 500 }
    );
  }
} 