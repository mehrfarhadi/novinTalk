import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Home, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md text-center">
        <CardHeader>
          <div className="mx-auto w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
            <span className="text-2xl font-bold text-muted-foreground">404</span>
          </div>
          <CardTitle className="text-2xl">صفحه یافت نشد</CardTitle>
          <CardDescription>
            صفحه‌ای که به دنبال آن هستید وجود ندارد یا منتقل شده است.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-2">
            <Button asChild className="flex-1">
              <Link href="/">
                <Home className="h-4 w-4 ml-2" />
                صفحه اصلی
              </Link>
            </Button>
            <Button variant="outline" asChild className="flex-1">
              <Link href="/products">
                <ArrowLeft className="h-4 w-4 ml-2" />
                محصولات
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
} 