"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Home, Users, Settings, BarChart, Beaker } from "lucide-react";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";

interface Access {
  canRead: boolean;
  canWrite: boolean;
  canDelete: boolean;
  canCreate: boolean;
}

const baseItems = [
  {
    title: "داشبورد",
    href: "/dashboard",
    icon: Home,
  },
  {
    title: "کاربران",
    href: "/users",
    icon: Users,
  },
  {
    title: "گزارش‌ها",
    href: "/reports",
    icon: BarChart,
  },
  {
    title: "تنظیمات",
    href: "/settings",
    icon: Settings,
  },
];

export function MainNav() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const [hasSamplesAccess, setHasSamplesAccess] = useState(false);

  useEffect(() => {
    const checkAccess = async () => {
      console.log("Session status:", status);
      console.log("Session data:", session);

      if (status !== "authenticated" || !session?.user) {
        console.log("User not authenticated");
        setHasSamplesAccess(false);
        return;
      }

      try {
        console.log("Checking access for user:", session.user);
        const response = await fetch("/api/check-access", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ dataType: "Samples" }),
        });

        if (response.ok) {
          const access: Access = await response.json();
          console.log("Access response:", access);
          const hasAccess = access.canRead || session.user.isSuperAdmin;
          console.log("Has access:", hasAccess);
          setHasSamplesAccess(hasAccess);
        } else {
          console.error("Error response:", await response.text());
        }
      } catch (error) {
        console.error("Error checking access:", error);
        setHasSamplesAccess(false);
      }
    };

    checkAccess();
  }, [session, status]);

  const items = [
    ...baseItems.slice(0, 1), // داشبورد
    ...(hasSamplesAccess
      ? [
          {
            title: "نمونه‌ها",
            href: "/samples",
            icon: Beaker,
          },
        ]
      : []),
    ...baseItems.slice(1), // بقیه آیتم‌ها
  ];

  console.log("Current items:", items);
  console.log("Has samples access:", hasSamplesAccess);

  return (
    <nav className="flex items-center space-x-4 lg:space-x-6">
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={cn(
            "flex items-center text-sm font-medium transition-colors hover:text-primary",
            pathname === item.href
              ? "text-primary"
              : "text-muted-foreground"
          )}
        >
          <item.icon className="ml-2 h-4 w-4" />
          {item.title}
        </Link>
      ))}
    </nav>
  );
} 