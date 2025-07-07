import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/server/auth";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";

// This API needs to be dynamic for user session
export const dynamic = 'force-dynamic';

// GET /api/products - دریافت لیست محصولات
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const search = searchParams.get("search") || "";
    const categoryId = searchParams.get("categoryId");

    const skip = (page - 1) * limit;

    let where: Prisma.ProductWhereInput = {
      userId: session.user.id
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: Prisma.QueryMode.insensitive } },
        { description: { contains: search, mode: Prisma.QueryMode.insensitive } }
      ]
    }

    if (categoryId) {
      where.categoryId = parseInt(categoryId)
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: {
          category: true,
          gallery: true,
          specifications: true,
          tags: {
            include: {
              tag: true
            }
          },
          _count: {
            select: {
              comments: true,
              gallery: true
            }
          }
        },
        skip,
        take: limit,
        orderBy: { createdAt: "desc" }
      }),
      prisma.product.count({ where })
    ]);

    return NextResponse.json({
      products,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error("Error fetching products:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// POST /api/products - ایجاد محصول جدید
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { 
      name, 
      description, 
      image, 
      slug, 
      categoryId, 
      specifications = [], 
      gallery = [], 
      videos = [], 
      tags = [] 
    } = body;

    // Validate required fields
    if (!name || !categoryId) {
      return NextResponse.json({ 
        error: "Name and category are required" 
      }, { status: 400 });
    }

    // Check if slug already exists
    if (slug) {
      const existingProduct = await prisma.product.findUnique({
        where: { slug }
      });
      if (existingProduct) {
        return NextResponse.json({ 
          error: "Slug already exists" 
        }, { status: 400 });
      }
    }

    // Create product with related data
    const product = await prisma.product.create({
      data: {
        name,
        description,
        image,
        slug,
        userId: session.user.id,
        categoryId: parseInt(categoryId),
        
        // Create specifications
        specifications: {
          create: specifications.map((spec: any) => ({
            name: spec.name,
            price: BigInt(spec.price)
          }))
        },
        
        // Create gallery
        gallery: {
          create: gallery.map((img: any) => ({
            name: img.name,
            imageAddress: img.imageAddress,
            alt: img.alt
          }))
        },
        
        // Create videos
        videos: {
          create: videos.map((video: any) => ({
            name: video.name,
            address: video.address,
            alt: video.alt
          }))
        },
        
        // Connect tags
        tags: {
          create: tags.map((tagId: number) => ({
            tagId
          }))
        }
      },
      include: {
        category: true,
        gallery: true,
        specifications: true,
        videos: true,
        tags: {
          include: {
            tag: true
          }
        }
      }
    });

    return NextResponse.json(product, { status: 201 });
  } catch (error) {
    console.error("Error creating product:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
