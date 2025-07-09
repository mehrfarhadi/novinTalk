#!/bin/sh
# تنظیم permission برای uploads directory
if [ -d "/app/public/uploads" ]; then
    chown -R nextjs:nodejs /app/public/uploads 2>/dev/null || true
    chmod -R 755 /app/public/uploads 2>/dev/null || true
fi

# اجرای دستور اصلی
exec "$@"