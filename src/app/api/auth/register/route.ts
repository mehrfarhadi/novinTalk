import { db } from "@/server/db";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { username, email, password, name } = await req.json();

    // Check if user already exists
    const existingUser = await db.user.findFirst({
      where: {
        OR: [
          { username: username },
          { email: email || undefined },
        ],
      },
    });

    if (existingUser) {
      return NextResponse.json(
        { message: "Username or email already exists" },
        { status: 400 }
      );
    }

    // Create new user
    const user = await db.user.create({
      data: {
        username,
        email,
        password,
        name,
        isSuperAdmin: false, // Default to false
      },
    });

    // Remove password from response
    const { password: _, ...userWithoutPassword } = user;

    return NextResponse.json(userWithoutPassword, { status: 201 });
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { message: "Something went wrong" },
      { status: 500 }
    );
  }
} 