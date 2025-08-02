# استیج اول: نصب dependencies
FROM node:18-alpine AS deps
RUN apk add --no-cache libc6-compat openssl
WORKDIR /app

# کپی فایل‌های package
COPY package.json package-lock.json ./
# کپی دایرکتوری prisma برای اجرای صحیح postinstall
COPY prisma ./prisma
RUN npm ci --legacy-peer-deps

# استیج دوم: ساخت پروژه
FROM node:18-alpine AS builder
RUN apk add --no-cache libc6-compat openssl
WORKDIR /app

# کپی dependencies از استیج قبلی
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# تولید Prisma client
RUN npx prisma generate

# تعریف متغیرهای محیطی برای build
ENV SKIP_ENV_VALIDATION=1
# ساخت پروژه
RUN npm run build

# استیج سوم: اجرای production
FROM node:18-alpine AS runner
RUN apk add --no-cache libc6-compat openssl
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
COPY --from=builder --chown=nextjs:nodejs /app/.next ./.next
COPY --from=builder --chown=nextjs:nodejs /app/node_modules ./node_modules

# ایجاد دایرکتوری uploads و تنظیم permissions
RUN mkdir -p /app/public/uploads && \
    chown -R nextjs:nodejs /app/public/uploads && \
    chmod -R 755 /app/public/uploads

# تنظیم permissions برای Prisma و کل node_modules
RUN chown -R nextjs:nodejs /app/node_modules && \
    chmod -R 755 /app/node_modules

# کپی و تنظیم entrypoint قبل از تغییر کاربر
COPY ./entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

# حالا کاربر را تغییر می‌دهیم
USER nextjs

# پورت
EXPOSE 3000

# متغیرهای محیطی
ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"
ENV NEXT_PUBLIC_STRAPI_API_URL="https://strapi.dglaser.ir"

ENTRYPOINT ["/entrypoint.sh"]
CMD ["npm", "start"]