"use client";

import { useSession } from "next-auth/react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Mail, User, Shield } from "lucide-react";

export function UserInfo() {
  const { data: session } = useSession();

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>اطلاعات کاربر</CardTitle>
        <CardDescription>مشخصات حساب کاربری شما</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-2">
          <User className="h-4 w-4 text-muted-foreground" />
          <div>
            <p className="text-sm font-medium">نام کاربری</p>
            <p className="text-sm text-muted-foreground">{session?.user?.username}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <Mail className="h-4 w-4 text-muted-foreground" />
          <div>
            <p className="text-sm font-medium">ایمیل</p>
            <p className="text-sm text-muted-foreground">{session?.user?.email}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Shield className="h-4 w-4 text-muted-foreground" />
          <div>
            <p className="text-sm font-medium">نوع کاربر</p>
            <p className="text-sm text-muted-foreground">
              {session?.user?.isSuperAdmin ? 'مدیر کل' : 'کاربر عادی'}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
} 