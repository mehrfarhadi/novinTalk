#!/bin/sh

# تنظیم permission برای uploads directory
if [ -d "/app/public/uploads" ]; then
    chown -R nextjs:nodejs /app/public/uploads 2>/dev/null || true
    chmod -R 755 /app/public/uploads 2>/dev/null || true
else
    # اگر دایرکتوری وجود ندارد، آن را ایجاد کن
    mkdir -p /app/public/uploads
    chown -R nextjs:nodejs /app/public/uploads 2>/dev/null || true
    chmod -R 755 /app/public/uploads 2>/dev/null || true
fi

# اطمینان از وجود زیردایرکتوری‌های مورد نیاز
mkdir -p /app/public/uploads/devices
mkdir -p /app/public/uploads/galleries
mkdir -p /app/public/uploads/device-types
mkdir -p /app/public/uploads/general

# تنظیم permissions برای همه زیردایرکتوری‌ها
chown -R nextjs:nodejs /app/public/uploads 2>/dev/null || true
chmod -R 755 /app/public/uploads 2>/dev/null || true

# اجرای دستور اصلی
exec "$@"