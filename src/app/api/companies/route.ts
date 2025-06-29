import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/server/auth";
import { db } from "@/lib/db";
import { getCompanies as fetchCompanies } from "@/lib/notion";

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";
    const categoryId = searchParams.get("categoryId");
    const tagIds = searchParams.get("tagIds")?.split(",").map(Number) || [];
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const skip = (page - 1) * limit;

    // ساخت شرط‌های جستجو
    const where = {
      AND: [
        {
          OR: [
            { persianName: { contains: search, mode: 'insensitive' as const } },
            { englishName: { contains: search, mode: 'insensitive' as const } },
            { address: { contains: search, mode: 'insensitive' as const } },
            { phoneNumber: { contains: search, mode: 'insensitive' as const } },
            { contact: { firstName: { contains: search, mode: 'insensitive' as const } } },
            { contact: { lastName: { contains: search, mode: 'insensitive' as const } } },
            { contact: { phoneNumber: { contains: search, mode: 'insensitive' as const } } },
          ],
        },
        categoryId ? { categoryId: parseInt(categoryId) } : {},
        tagIds.length > 0 ? {
          tags: {
            some: {
              id: { in: tagIds },
            },
          },
        } : {},
      ],
    };

    // دریافت تعداد کل رکوردها
    const total = await db.company.count({ where });

    // دریافت شرکت‌ها با اطلاعات مرتبط
    const companies = await db.company.findMany({
      where,
      include: {
        category: true,
        tags: true,
        contact: true,
        city: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
      skip,
      take: limit,
    });

    return NextResponse.json({
      companies,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching companies:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { name, description, address, categoryId, tagIds, contact, phoneNumber, postalCode, cityId } = await req.json();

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
        ]
      },
    });

    if (existingCompany) {
      return NextResponse.json(
        { error: "Company with this name already exists" },
        { status: 400 }
      );
    }

    // Create contact first
    const newContact = await db.contact.create({
      data: {
        firstName: contact?.firstName || "",
        lastName: contact?.lastName || "",
        phoneNumber: phoneNumber || "",
      },
    });

    // ایجاد شرکت جدید
    const company = await db.company.create({
      data: {
        persianName: name,
        englishName: name,
        address: address || "",
        categoryId: parseInt(categoryId || "1"),
        contactId: newContact.id,
        postalCode: postalCode || "",
        phoneNumber: phoneNumber || "",
        cityId: parseInt(cityId || "1"),
        tags: tagIds ? {
          connect: tagIds.map((id: number) => ({ id })),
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
  } catch (error) {
    console.error("Error creating company:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function getCompanies() {
  try {
    const companies = await fetchCompanies();
    return NextResponse.json(companies);
  } catch (error) {
    console.error("Error in companies API:", error);
    return NextResponse.json(
      { error: "Failed to fetch companies" },
      { status: 500 }
    );
  }
} 