import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/server/auth";
import { db } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const products = await db.product.findMany({
      where: {
        userId: session.user.id,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
          },
        },
        category: {
          select: {
            id: true,
            name: true,
          },
        },
        gallery: {
          take: 1,
          select: {
            id: true,
            imageAddress: true,
            alt: true,
          },
        },
        specifications: {
          select: {
            id: true,
            name: true,
            price: true,
          },
        },
        tags: {
          include: {
            tag: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
        _count: {
          select: {
            comments: true,
            gallery: true,
            specifications: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({ products });
  } catch (error) {
    console.error("Error fetching products:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const {
      name,
      description,
      image,
      slug,
      categoryId,
      gallery = [],
      specifications = [],
      videos = [],
      tagIds = [],
    } = body;

    if (!name || !categoryId) {
      return NextResponse.json(
        { error: "Name and category are required" },
        { status: 400 }
      );
    }

    const product = await db.product.create({
      data: {
        name,
        description,
        image,
        slug,
        userId: session.user.id,
        categoryId: parseInt(categoryId),
        gallery: gallery.length > 0 ? {
          create: gallery.map((item: any) => ({
            imageAddress: item.imageAddress,
            alt: item.alt,
          })),
        } : undefined,
        specifications: specifications.length > 0 ? {
          create: specifications.map((spec: any) => ({
            name: spec.name,
            price: BigInt(spec.price || 0),
          })),
        } : undefined,
        videos: videos.length > 0 ? {
          create: videos.map((video: any) => ({
            name: video.name,
            address: video.address,
            alt: video.alt,
          })),
        } : undefined,
        tags: tagIds.length > 0 ? {
          create: tagIds.map((tagId: number) => ({
            tagId,
          })),
        } : undefined,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
          },
        },
        category: {
          select: {
            id: true,
            name: true,
          },
        },
        gallery: true,
        specifications: true,
        videos: true,
        tags: {
          include: {
            tag: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
        _count: {
          select: {
            comments: true,
            gallery: true,
            specifications: true,
          },
        },
      },
    });

    return NextResponse.json(product, { status: 201 });
  } catch (error) {
    console.error("Error creating product:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
