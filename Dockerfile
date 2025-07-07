# استیج اول: نصب dependencies
FROM node:18-alpine AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

# کپی فایل‌های package
COPY package.json package-lock.json ./
RUN npm ci --only=production --legacy-peer-deps

# استیج دوم: ساخت پروژه
FROM node:18-alpine AS builder
WORKDIR /app

# کپی dependencies از استیج قبلی
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# تولید Prisma client
RUN npx prisma generate

# ساخت پروژه با skip کردن env validation
ENV SKIP_ENV_VALIDATION=1
RUN npm run build

# استیج سوم: اجرای production
FROM node:18-alpine AS runner
WORKDIR /app

# اضافه کردن کاربر non-root برای امنیت
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# کپی فایل‌های ضروری
COPY --from=builder /app/next.config.cjs ./
COPY --from=builder /app/public ./public
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/prisma ./prisma

# کپی فایل‌های build شده
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

# تنظیم مجوزها
USER nextjs

# پورت
EXPOSE 3000

# متغیرهای محیطی
ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# اجرای برنامه
CMD ["node", "server.js"] 