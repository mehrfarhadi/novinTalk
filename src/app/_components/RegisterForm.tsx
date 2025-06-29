"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { hash } from "bcryptjs";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Loader2, UserPlus } from "lucide-react";

export function RegisterForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsLoading(true);

    const formData = new FormData(event.currentTarget);
    const username = formData.get("username") as string;
    const email = formData.get("email") as string;
    const name = formData.get("name") as string;
    const password = formData.get("password") as string;

    try {
      const hashedPassword = await hash(password, 12);
      
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, name, password: hashedPassword }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "ثبت نام با خطا مواجه شد");
      }

      router.push("/login?registered=true");
    } catch (error) {
      setError(error instanceof Error ? error.message : "ثبت نام با خطا مواجه شد");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted">
      <Card className="w-full max-w-md shadow-2xl rounded-2xl">
        <CardHeader className="space-y-1 text-right">
          <CardTitle className="text-2xl flex items-center gap-2 justify-end">
            <UserPlus size={24} /> ایجاد حساب کاربری
          </CardTitle>
          <CardDescription>
            اطلاعات خود را برای ثبت نام وارد کنید
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <Alert variant="destructive" className="text-right">
                <AlertTitle>خطا</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Input id="username" name="username" placeholder="نام کاربری" required className="text-right" />
              <Input id="email" name="email" type="email" placeholder="ایمیل" required className="text-right" />
              <Input id="name" name="name" placeholder="نام و نام خانوادگی (اختیاری)" className="text-right" />
              <Input id="password" name="password" type="password" placeholder="رمز عبور" required className="text-right" />
            </div>
            
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="animate-spin ml-2 h-4 w-4" /> در حال ثبت نام...
                </>
              ) : (
                <>ثبت نام</>
              )}
            </Button>
          </form>
        </CardContent>

        <CardFooter className="flex justify-center text-right">
          <span className="text-muted-foreground text-sm">
            قبلاً ثبت نام کرده‌اید؟ <a href="/login" className="underline hover:text-primary">ورود</a>
          </span>
        </CardFooter>
      </Card>
    </div>
  );
}

