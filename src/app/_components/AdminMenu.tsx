"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";
import { Users, Shield } from "lucide-react";

export function AdminMenu() {
  const { data: session, status } = useSession();

  console.log("AdminMenu Session:", { session, status, isSuperAdmin: session?.user?.isSuperAdmin });

  if (!session?.user?.isSuperAdmin) {
    return null;
  }

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-semibold text-muted-foreground">مدیریت سیستم</h3>
      <nav className="flex flex-col space-y-1">
        <Link
          href="/users"
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground"
        >
          <Users className="h-4 w-4" />
          مدیریت کاربران
        </Link>
        <Link
          href="/permissions"
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground"
        >
          <Shield className="h-4 w-4" />
          مدیریت دسترسی‌ها
        </Link>
      </nav>
    </div>
  );
} 