import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// Stats routes need to be dynamic for real-time data
export const dynamic = 'force-dynamic';

// GET /api/products/stats - دریافت آمار محصولات
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    // آمار کلی
    const [totalProducts, totalCategories, recentProducts] = await Promise.all([
      prisma.product.count({
        where: { userId },
      }),
      prisma.productCategory.count({
        where: { userId },
      }),
      prisma.product.findMany({
        where: { userId },
        include: {
          category: {
            select: {
              name: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
        take: 5,
      }),
    ]);

    return NextResponse.json({
      totalProducts,
      totalCategories,
      recentProducts,
    });
  } catch (error) {
    console.error("خطا در دریافت آمار محصولات:", error);
    return NextResponse.json(
      { error: "خطا در دریافت آمار محصولات" },
      { status: 500 }
    );
  }
}
