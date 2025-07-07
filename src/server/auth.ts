import NextAuth from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { db } from "@/lib/db";
import Credentials from "next-auth/providers/credentials";
import { compare } from "bcryptjs";
import type { User } from "@prisma/client";
import type { DefaultSession, AuthOptions } from "next-auth";
import type { JWT } from "next-auth/jwt";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      username: string;
      isSuperAdmin: boolean;
    } & DefaultSession["user"]
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    username: string;
    isSuperAdmin: boolean;
  }
}

export const authOptions: AuthOptions = {
  adapter: PrismaAdapter(db) as any,
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.username || !credentials?.password) {
          console.log("Missing credentials");
          return null;
        }

        try {
          const user = await db.user.findUnique({
            where: { username: credentials.username }
          });

          if (!user || !user.username) {
            console.log("User not found:", credentials.username);
            return null;
          }

          if (!user.password) {
            console.log("User has no password:", credentials.username);
            return null;
          }

          const isPasswordValid = await compare(credentials.password, user.password);

          if (!isPasswordValid) {
            console.log("Invalid password for user:", credentials.username);
            return null;
          }

          console.log("Authorize - User authenticated:", user.username);
          return {
            id: user.id,
            username: user.username,
            isSuperAdmin: user.isSuperAdmin,
            email: user.email || undefined,
            name: user.name || undefined,
          };
        } catch (error) {
          console.error("Auth error:", error);
          return null;
        }
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        console.log("JWT Callback - User:", user);
        token.id = user.id;
        token.username = (user as any).username;
        token.isSuperAdmin = (user as any).isSuperAdmin;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        console.log("Session Callback - Token:", token);
        session.user.id = token.id;
        session.user.username = token.username;
        session.user.isSuperAdmin = token.isSuperAdmin;
      }
      return session;
    }
  },
  debug: true,
};

export const { auth, signIn, signOut } = NextAuth(authOptions); 