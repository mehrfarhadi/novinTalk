import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/server/auth";
import { db } from "@/lib/db";

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { name, address, categoryId, tagIds, contact, phoneNumber, postalCode, cityId } = await req.json();

    if (!name) {
      return NextResponse.json(
        { error: "Company name is required" },
        { status: 400 }
      );
    }

    // بررسی وجود شرکت مشابه
    const existingCompany = await db.company.findFirst({
      where: {
        OR: [
          { persianName: { equals: name, mode: 'insensitive' } },
          { englishName: { equals: name, mode: 'insensitive' } }
        ],
        id: {
          not: parseInt(params.id),
        },
      },
    });

    if (existingCompany) {
      return NextResponse.json(
        { error: "Company with this name already exists" },
        { status: 400 }
      );
    }

    // Get existing company to update contact
    const existingCompanyToUpdate = await db.company.findUnique({
      where: { id: parseInt(params.id) },
      include: { contact: true }
    });

    if (!existingCompanyToUpdate) {
      return NextResponse.json(
        { error: "Company not found" },
        { status: 404 }
      );
    }

    // Update contact
    await db.contact.update({
      where: { id: existingCompanyToUpdate.contactId },
      data: {
        firstName: contact?.firstName || existingCompanyToUpdate.contact.firstName,
        lastName: contact?.lastName || existingCompanyToUpdate.contact.lastName,
        phoneNumber: phoneNumber || existingCompanyToUpdate.contact.phoneNumber,
      },
    });

    // به‌روزرسانی شرکت
    const company = await db.company.update({
      where: {
        id: parseInt(params.id),
      },
      data: {
        persianName: name,
        englishName: name,
        address: address || "",
        categoryId: parseInt(categoryId || "1"),
        postalCode: postalCode || "",
        phoneNumber: phoneNumber || "",
        cityId: parseInt(cityId || "1"),
        tags: tagIds ? {
          set: tagIds.map((id: number) => ({ id })),
        } : undefined,
      },
      include: {
        category: true,
        tags: true,
        contact: true,
        city: true,
      },
    });

    return NextResponse.json(company);
  } catch (error: unknown) {
    console.error("Error updating company:", error);
    
    if (error instanceof Error) {
      if (error.message.includes("Record to update does not exist")) {
        return NextResponse.json(
          { error: "Company not found" },
          { status: 404 }
        );
      }
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // بررسی دسترسی
    const company = await db.company.findUnique({
      where: {
        id: parseInt(params.id),
      },
    });

    if (!company) {
      return NextResponse.json(
        { error: "Company not found" },
        { status: 404 }
      );
    }

    // فقط سوپر ادمین یا مالک شرکت می‌تواند آن را حذف کند
    if (!session.user.isSuperAdmin) {
      return NextResponse.json(
        { error: "Forbidden" },
        { status: 403 }
      );
    }

    // حذف شرکت
    await db.company.delete({
      where: {
        id: parseInt(params.id),
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting company:", error);
    
    if (error && typeof error === 'object' && 'code' in error && error.code === "P2025") {
      return NextResponse.json(
        { error: "Company not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
} 