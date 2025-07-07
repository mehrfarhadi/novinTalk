import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/server/auth";
import { db } from "@/lib/db";

// This API needs to be dynamic for session-based access check
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);

  if (!session?.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
  }

    const { dataType } = await req.json();

    if (!dataType) {
      return NextResponse.json(
        { error: "Data type is required" },
        { status: 400 }
      );
    }

    // Super admin has access to everything
    if (session.user.isSuperAdmin) {
      return NextResponse.json({
        canRead: true,
        canWrite: true,
        canDelete: true,
        canCreate: true,
      });
    }

    // Check user's permissions
    const permission = await db.permission.findUnique({
      where: {
        userId_dataType: {
          userId: session.user.id,
          dataType,
        },
      },
    });

    if (!permission) {
      return NextResponse.json({
        canRead: false,
        canWrite: false,
        canDelete: false,
        canCreate: false,
      });
    }

    return NextResponse.json({
      canRead: permission.canRead,
      canWrite: permission.canWrite,
      canDelete: permission.canDelete,
      canCreate: permission.canCreate,
    });
  } catch (error) {
    console.error("Error checking access:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
} 