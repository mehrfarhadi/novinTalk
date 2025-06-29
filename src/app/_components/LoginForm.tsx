"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn, useSession } from "next-auth/react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Loader2, LogIn } from "lucide-react";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, status } = useSession();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    console.log("LoginForm - Session status:", status);
    console.log("LoginForm - Session data:", session);

    if (status === "authenticated" && session?.user) {
      console.log("LoginForm - User is authenticated, redirecting to dashboard");
      const callbackUrl = searchParams.get("callbackUrl") || "/dashboard";
      router.push(callbackUrl);
    }
  }, [status, session, router, searchParams]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsLoading(true);

    const formData = new FormData(event.currentTarget);
    const username = formData.get("username") as string;
    const password = formData.get("password") as string;

    if (!username || !password) {
      setError("لطفاً نام کاربری و رمز عبور را وارد کنید");
      setIsLoading(false);
      return;
    }

    console.log("LoginForm - Attempting login with username:", username);

    try {
      const result = await signIn("credentials", {
        username,
        password,
        redirect: false
      });

      console.log("LoginForm - SignIn result:", result);

      if (result?.error) {
        console.error("LoginForm - SignIn error:", result.error);
        setError(result.error === "CredentialsSignin" 
          ? "نام کاربری یا رمز عبور اشتباه است" 
          : result.error);
        return;
      }

      if (result?.ok) {
        console.log("LoginForm - Login successful, session should be updated");
        // Let the useEffect handle the redirect
      }
    } catch (error) {
      console.error("LoginForm - Unexpected error:", error);
      setError("خطای غیرمنتظره رخ داد. لطفاً دوباره تلاش کنید");
    } finally {
      setIsLoading(false);
    }
  }

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted">
        <Card className="w-full max-w-md shadow-2xl rounded-2xl">
          <CardContent className="flex items-center justify-center p-6">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted">
      <Card className="w-full max-w-md shadow-2xl rounded-2xl">
        <CardHeader className="space-y-1 text-right">
          <CardTitle className="text-2xl flex items-center gap-2 justify-end">
            <LogIn size={24} /> ورود به سیستم
          </CardTitle>
          <CardDescription>
            اطلاعات خود را برای ورود وارد کنید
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
              <Input 
                id="username" 
                name="username" 
                placeholder="نام کاربری" 
                required 
                className="text-right"
                disabled={isLoading}
              />
              <Input 
                id="password" 
                name="password" 
                type="password" 
                placeholder="رمز عبور" 
                required 
                className="text-right"
                disabled={isLoading}
              />
            </div>
            
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="animate-spin ml-2 h-4 w-4" /> در حال ورود...
                </>
              ) : (
                <>ورود</>
              )}
            </Button>
          </form>
        </CardContent>

        <CardFooter className="flex justify-center text-right">
          <span className="text-muted-foreground text-sm">
            حساب کاربری ندارید؟ <a href="/register" className="underline hover:text-primary">ثبت نام</a>
          </span>
        </CardFooter>
      </Card>
    </div>
  );
} 