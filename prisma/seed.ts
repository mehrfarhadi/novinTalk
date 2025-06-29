import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  try {
    // ایجاد کاربر نمونه
    const hashedPassword = await bcrypt.hash('123456', 10);
    
    const user = await prisma.user.upsert({
      where: { email: 'admin@example.com' },
      update: {},
      create: {
        name: 'مدیر سایت',
        email: 'admin@example.com',
        password: hashedPassword,
        emailVerified: new Date(),
      },
    });

    console.log('کاربر نمونه ایجاد شد:', user.email);

    // ایجاد دسته‌بندی‌های محصولات
    const categories = await Promise.all([
      prisma.productCategory.upsert({
        where: { id: 1 },
        update: {},
        create: {
          name: 'الکترونیک',
          userId: user.id,
        },
      }),
      prisma.productCategory.upsert({
        where: { id: 2 },
        update: {},
        create: {
          name: 'پوشاک',
          userId: user.id,
        },
      }),
      prisma.productCategory.upsert({
        where: { id: 3 },
        update: {},
        create: {
          name: 'خانه و آشپزخانه',
          userId: user.id,
        },
      }),
    ]);

    console.log('دسته‌بندی‌های محصولات ایجاد شد');

    // ایجاد محصولات نمونه
    const products = await Promise.all([
      prisma.product.upsert({
        where: { id: 1 },
        update: {},
        create: {
          name: 'گوشی هوشمند سامسونگ Galaxy S23',
          description: '<p>گوشی هوشمند پیشرفته سامسونگ با صفحه‌نمایش AMOLED و دوربین 50 مگاپیکسلی</p><ul><li>صفحه‌نمایش 6.1 اینچی</li><li>دوربین سه‌گانه</li><li>باتری 3900 میلی‌آمپر ساعت</li></ul>',
          slug: 'samsung-galaxy-s23',
          image: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=300&h=300&fit=crop',
          userId: user.id,
          categoryId: categories[0].id,
        },
      }),
      prisma.product.upsert({
        where: { id: 2 },
        update: {},
        create: {
          name: 'لپ‌تاپ ایسوس VivoBook',
          description: '<p>لپ‌تاپ قدرتمند ایسوس برای کار روزانه و سرگرمی</p><ul><li>پردازنده Intel Core i5</li><li>رم 8 گیگابایت</li><li>هارد SSD 256 گیگابایت</li></ul>',
          slug: 'asus-vivobook',
          image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=300&h=300&fit=crop',
          userId: user.id,
          categoryId: categories[0].id,
        },
      }),
      prisma.product.upsert({
        where: { id: 3 },
        update: {},
        create: {
          name: 'تی‌شرت مردانه کتان',
          description: '<p>تی‌شرت راحت و با کیفیت از جنس کتان طبیعی</p><ul><li>جنس 100% کتان</li><li>قابل شستشو در ماشین</li><li>مناسب فصل تابستان</li></ul>',
          slug: 'mens-cotton-tshirt',
          image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=300&h=300&fit=crop',
          userId: user.id,
          categoryId: categories[1].id,
        },
      }),
      prisma.product.upsert({
        where: { id: 4 },
        update: {},
        create: {
          name: 'قابلمه استیل 5 تکه',
          description: '<p>ست قابلمه استیل ضد زنگ برای آشپزخانه مدرن</p><ul><li>جنس استیل 18/10</li><li>مناسب تمام اجاق‌ها</li><li>قابل شستشو در ماشین ظرفشویی</li></ul>',
          slug: 'steel-cookware-set',
          image: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=300&h=300&fit=crop',
          userId: user.id,
          categoryId: categories[2].id,
        },
      }),
    ]);

    console.log('محصولات نمونه ایجاد شد');

    // ایجاد مشخصات محصولات
    await Promise.all([
      // مشخصات گوشی
      prisma.productSpecification.create({
        data: {
          name: 'مدل پایه - 128GB',
          price: '25000000',
          productId: products[0].id,
        },
      }),
      prisma.productSpecification.create({
        data: {
          name: 'مدل پیشرفته - 256GB',
          price: '28000000',
          productId: products[0].id,
        },
      }),
      // مشخصات لپ‌تاپ
      prisma.productSpecification.create({
        data: {
          name: 'مدل استاندارد - i5/8GB/256GB',
          price: '35000000',
          productId: products[1].id,
        },
      }),
      prisma.productSpecification.create({
        data: {
          name: 'مدل حرفه‌ای - i7/16GB/512GB',
          price: '45000000',
          productId: products[1].id,
        },
      }),
      // مشخصات تی‌شرت
      prisma.productSpecification.create({
        data: {
          name: 'سایز Medium',
          price: '150000',
          productId: products[2].id,
        },
      }),
      prisma.productSpecification.create({
        data: {
          name: 'سایز Large',
          price: '150000',
          productId: products[2].id,
        },
      }),
      // مشخصات قابلمه
      prisma.productSpecification.create({
        data: {
          name: 'ست 5 تکه',
          price: '2500000',
          productId: products[3].id,
        },
      }),
    ]);

    console.log('مشخصات محصولات ایجاد شد');

    // ایجاد تگ‌ها
    const tags = await Promise.all([
      prisma.productTag.upsert({
        where: { id: 1 },
        update: {},
        create: { 
          name: 'جدید',
          userId: user.id,
        },
      }),
      prisma.productTag.upsert({
        where: { id: 2 },
        update: {},
        create: { 
          name: 'پرفروش',
          userId: user.id,
        },
      }),
      prisma.productTag.upsert({
        where: { id: 3 },
        update: {},
        create: { 
          name: 'تخفیف‌دار',
          userId: user.id,
        },
      }),
    ]);

    // اتصال تگ‌ها به محصولات
    await Promise.all([
      prisma.productTagRelation.create({
        data: {
          productId: products[0].id,
          tagId: tags[0].id,
        },
      }),
      prisma.productTagRelation.create({
        data: {
          productId: products[0].id,
          tagId: tags[1].id,
        },
      }),
      prisma.productTagRelation.create({
        data: {
          productId: products[1].id,
          tagId: tags[1].id,
        },
      }),
      prisma.productTagRelation.create({
        data: {
          productId: products[2].id,
          tagId: tags[2].id,
        },
      }),
    ]);

    console.log('تگ‌ها به محصولات اتصال داده شد');

    console.log('✅ تمام داده‌های نمونه با موفقیت ایجاد شد!');
  } catch (error) {
    console.error('❌ خطا در ایجاد داده‌های نمونه:', error);
    throw error;
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  }); 