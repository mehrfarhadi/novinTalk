import Link from "next/link";
import { Home, Database, Users } from "lucide-react";
import { useSession } from "next-auth/react";

export function Sidebar() {
  const { data: session } = useSession();

  return (
    <div className="flex h-full flex-col gap-2">
      <div className="flex-1 overflow-auto py-2">
        <nav className="grid items-start px-2 text-sm font-medium">
          <Link
            href="/dashboard"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-gray-500 transition-all hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-50"
          >
            <Home className="h-4 w-4" />
            داشبورد
          </Link>
          <Link
            href="/dashboard/data"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-gray-500 transition-all hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-50"
          >
            <Database className="h-4 w-4" />
            داده‌ها
          </Link>
          {session?.user?.isSuperAdmin && (
            <Link
              href="/dashboard/users"
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-gray-500 transition-all hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-50"
            >
              <Users className="h-4 w-4" />
              مدیریت کاربران
            </Link>
          )}
        </nav>
      </div>
    </div>
  );
} 