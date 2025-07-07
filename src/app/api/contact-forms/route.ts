import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendContactFormNotification } from "@/lib/email";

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

    // Send email notification to admin (async, don't wait for it)
    sendContactFormNotification({
      id: contactForm.id,
      name: contactForm.name || undefined,
      phone: contactForm.phone || undefined,
      email: contactForm.email || undefined,
      message: contactForm.message || undefined,
      pageName: contactForm.pageName || undefined,
      createdAt: contactForm.createdAt,
    }).then((result) => {
      if (result.success) {
        console.log(`Email notification sent for contact form #${contactForm.id}`);
      } else {
        console.log(`Failed to send email notification for contact form #${contactForm.id}:`, result.message);
      }
    }).catch((error) => {
      console.error(`Error sending email notification for contact form #${contactForm.id}:`, error);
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