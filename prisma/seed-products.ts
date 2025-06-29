import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seedProducts() {
  try {
    // فرض کنیم یک کاربر با ID مشخص داریم
    const user = await prisma.user.findFirst();
    
    if (!user) {
      console.log('هیچ کاربری یافت نشد. ابتدا کاربر ایجاد کنید.');
      return;
    }

    // ایجاد دسته‌بندی‌های نمونه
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

    // ایجاد محصولات نمونه
    const products = await Promise.all([
      prisma.product.upsert({
        where: { id: 1 },
        update: {},
        create: {
          name: 'گوشی هوشمند سامسونگ',
          description: 'گوشی هوشمند با کیفیت بالا و امکانات پیشرفته',
          slug: 'samsung-smartphone',
          image: 'https://via.placeholder.com/300x300?text=Samsung+Phone',
          userId: user.id,
          categoryId: categories[0].id,
        },
      }),
      prisma.product.upsert({
        where: { id: 2 },
        update: {},
        create: {
          name: 'لپ‌تاپ ایسوس',
          description: 'لپ‌تاپ قدرتمند برای کار و بازی',
          slug: 'asus-laptop',
          image: 'https://via.placeholder.com/300x300?text=Asus+Laptop',
          userId: user.id,
          categoryId: categories[0].id,
        },
      }),
      prisma.product.upsert({
        where: { id: 3 },
        update: {},
        create: {
          name: 'تی‌شرت مردانه',
          description: 'تی‌شرت با کیفیت و راحت',
          slug: 'mens-tshirt',
          image: 'https://via.placeholder.com/300x300?text=T-Shirt',
          userId: user.id,
          categoryId: categories[1].id,
        },
      }),
    ]);

    // ایجاد مشخصات نمونه
    await Promise.all([
      prisma.productSpecification.create({
        data: {
          key: 'رنگ',
          value: 'مشکی',
          productId: products[0].id,
        },
      }),
      prisma.productSpecification.create({
        data: {
          key: 'حافظه',
          value: '128GB',
          productId: products[0].id,
        },
      }),
      prisma.productSpecification.create({
        data: {
          key: 'پردازنده',
          value: 'Intel Core i7',
          productId: products[1].id,
        },
      }),
      prisma.productSpecification.create({
        data: {
          key: 'رم',
          value: '16GB',
          productId: products[1].id,
        },
      }),
    ]);

    console.log('داده‌های نمونه محصولات با موفقیت ایجاد شد!');
  } catch (error) {
    console.error('خطا در ایجاد داده‌های نمونه:', error);
  } finally {
    await prisma.$disconnect();
  }
}

seedProducts();
