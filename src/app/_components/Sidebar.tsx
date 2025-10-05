"use client";

import Link from "next/link";
import NextImage from "next/image";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { useTheme } from "next-themes";
import { LayoutDashboard, Users, FileText, Settings, Shield, MessageSquare, MapPin, Tag, Layers, Building2, Smartphone, Image } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useEffect, useState } from "react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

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
    icon: LayoutDashboard,
  },
  {
    title: "پیام‌های تماس",
    href: "/contact-forms",
    icon: MessageSquare,
  },
  {
    title: "محصولات",
    href: "/devices",
    icon: Smartphone,
  },
  {
    title: "گالری",
    href: "/gallery",
    icon: Image,
  },
  {
    title: "کاربران",
    href: "/users",
    icon: Users,
  },
  {
    title: "تنظیمات",
    href: "/settings",
    icon: Settings,
  },
] as const;

export function Sidebar() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const [isBasicInfoOpen, setIsBasicInfoOpen] = useState(false);

  const basicInfoItems = [
    {
      title: "شهرها",
      href: "/basic-info/cities",
      icon: MapPin,
    },
    {
      title: "دسته‌بندی‌ها",
      href: "/basic-info/categories",
      icon: Layers,
    },
    {
      title: "تگ‌ها",
      href: "/basic-info/tags",
      icon: Tag,
    },
  ];

  const items = baseItems;

  return (
    <div className="flex h-full flex-col gap-2">
      <div className="flex-1 overflow-auto py-2">
        <nav className="grid items-start gap-2 px-2">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
                "group flex items-center rounded-md px-3 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground",
                pathname === item.href ? "bg-accent" : "transparent"
            )}
          >
              <item.icon className="ml-2 h-4 w-4" />
              <span>{item.title}</span>
          </Link>
        ))}

          {session?.user?.isSuperAdmin && (
            <Collapsible
              open={isBasicInfoOpen}
              onOpenChange={setIsBasicInfoOpen}
              className="space-y-2"
            >
              <CollapsibleTrigger asChild>
                <Button
                  variant="ghost"
                  className="w-full justify-start"
                >
                  <Building2 className="ml-2 h-4 w-4" />
                  <span>اطلاعات پایه</span>
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent className="space-y-1">
                {basicInfoItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "group flex items-center rounded-md px-3 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground",
                      pathname === item.href ? "bg-accent" : "transparent"
                    )}
                  >
                    <item.icon className="ml-2 h-4 w-4" />
                    <span>{item.title}</span>
                  </Link>
                ))}
              </CollapsibleContent>
            </Collapsible>
          )}
        
        {session?.user?.isSuperAdmin && (
          <Link
            href="/permissions"
            className={cn(
                "group flex items-center rounded-md px-3 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground",
                pathname === "/permissions" ? "bg-accent" : "transparent"
            )}
          >
              <Users className="ml-2 h-4 w-4" />
              <span>مدیریت دسترسی‌ها</span>
          </Link>
        )}
      </nav>
      </div>
    </div>
  );
} 