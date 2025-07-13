import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center">
        <h2 className="text-2xl font-bold mb-4">صفحه یافت نشد</h2>
        <p className="text-muted-foreground mb-8">
          صفحه‌ای که به دنبال آن هستید وجود ندارد.
        </p>
        <Link href="/">
          <Button>
            بازگشت به صفحه اصلی
          </Button>
        </Link>
      </div>
    </div>
  )
} 