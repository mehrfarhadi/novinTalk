import { PrismaClient, Prisma } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function createAdminUser() {
  try {
    console.log('Checking for admin user...')
    
    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: 'hadi@gmail.com' }
    });

    if (existingUser) {
      console.log('Admin user already exists with email: hadi@gmail.com');
      return existingUser;
    }

    // Hash password
    const hashedPassword = await bcrypt.hash('138080_bkb', 12);

    // Create admin user
    const adminUser = await prisma.user.create({
      data: {
        name: 'hadi',
        email: 'hadi@gmail.com',
        username: 'hadi',
        password: hashedPassword,
        isSuperAdmin: true,
      },
    });

    console.log('Admin user created successfully:', {
      id: adminUser.id,
      name: adminUser.name,
      email: adminUser.email,
      username: adminUser.username,
      isSuperAdmin: adminUser.isSuperAdmin,
    });
    
    return adminUser;
  } catch (error) {
    console.error('Error creating admin user:', error);
    throw error;
  }
}


async function seedDeviceTypes() {
  try {
    console.log('Seeding device types...')

    // 1. برش لیزر
    const laserCutting = await prisma.deviceType.upsert({
      where: { name: 'برش لیزر' },
      update: {},
      create: {
        name: 'برش لیزر',
        description: 'دستگاه‌های برش لیزر',
      },
    })

    // 1.1 برش لیزر فلزات
    const metalCutting = await prisma.deviceType.upsert({
      where: { name: 'تمام محصولات برش لیزر فلزات' },
      update: {},
      create: {
        name: 'تمام محصولات برش لیزر فلزات',
        parentId: laserCutting.id,
      },
    })

    const metalCuttingTypes = [
      'دستگاه لیزر برش آلومینیوم',
      'دستگاه لیزر برش آهن',
      'دستگاه لیزر برش استیل',
      'دستگاه لیزر برش برنج',
      'دستگاه لیزر برش فولاد',
      'دستگاه لیزر برش مس',
      'دستگاه لیزر برش ورق گالوانیزه',
    ]

    for (const typeName of metalCuttingTypes) {
      await prisma.deviceType.upsert({
        where: { name: typeName },
        update: {},
        create: {
          name: typeName,
          parentId: metalCutting.id,
        },
      })
    }

    // 1.2 برش لیزر غیر فلزات
    const nonMetalCutting = await prisma.deviceType.upsert({
      where: { name: 'تمام محصولات برش لیزر غیر فلزات' },
      update: {},
      create: {
        name: 'تمام محصولات برش لیزر غیر فلزات',
        parentId: laserCutting.id,
      },
    })

    const nonMetalCuttingTypes = [
      'دستگاه برش لیزری پارچه',
      'دستگاه برش لیزری پلاستیک',
      'دستگاه برش لیزری پلکسی',
      'دستگاه برش لیزری شیشه',
      'دستگاه برش لیزری کاغذ',
      'دستگاه برش لیزری مقوا',
      'دستگاه برش لیزری نمد',
      'لیزر برش و حکاکی CO2',
    ]

    for (const typeName of nonMetalCuttingTypes) {
      await prisma.deviceType.upsert({
        where: { name: typeName },
        update: {},
        create: {
          name: typeName,
          parentId: nonMetalCutting.id,
        },
      })
    }

    // 2. جوش لیزر
    const laserWelding = await prisma.deviceType.upsert({
      where: { name: 'جوش لیزر' },
      update: {},
      create: {
        name: 'جوش لیزر',
        description: 'دستگاه‌های جوش لیزر',
      },
    })

    const allWelding = await prisma.deviceType.upsert({
      where: { name: 'تمام محصولات جوش لیزر' },
      update: {},
      create: {
        name: 'تمام محصولات جوش لیزر',
        parentId: laserWelding.id,
      },
    })

    const weldingTypes = [
      'دستگاه جوش لیزر آلومینیوم',
      'دستگاه جوش لیزر آهن',
      'دستگاه جوش لیزر استیل',
      'دستگاه جوش لیزر برنج',
      'دستگاه جوش لیزر فولاد',
      'دستگاه جوش لیزر گالوانیزه',
      'دستگاه جوش لیزر مس',
    ]

    for (const typeName of weldingTypes) {
      await prisma.deviceType.upsert({
        where: { name: typeName },
        update: {},
        create: {
          name: typeName,
          parentId: allWelding.id,
        },
      })
    }

    // 3. حکاکی
    const engraving = await prisma.deviceType.upsert({
      where: { name: 'حکاکی' },
      update: {},
      create: {
        name: 'حکاکی',
        description: 'دستگاه‌های حکاکی لیزر',
      },
    })

    const allEngraving = await prisma.deviceType.upsert({
      where: { name: 'تمام محصولات لیزر حکاکی' },
      update: {},
      create: {
        name: 'تمام محصولات لیزر حکاکی',
        parentId: engraving.id,
      },
    })

    const engravingTypes = [
      'دستگاه لیزر حکاکی آلومینیوم',
      'دستگاه لیزر حکاکی آهن',
      'دستگاه لیزر حکاکی استیل',
      'دستگاه لیزر حکاکی برنج',
      'دستگاه لیزر حکاکی پارچه',
      'دستگاه لیزر حکاکی پلاستیک',
      'دستگاه لیزر حکاکی پلکسی',
      'دستگاه لیزر حکاکی چرم',
      'دستگاه لیزر حکاکی سنگ',
      'دستگاه لیزر حکاکی شیشه',
      'دستگاه لیزر حکاکی فولاد',
      'دستگاه لیزر حکاکی کاغذ',
      'دستگاه لیزر حکاکی مس',
      'دستگاه لیزر حکاکی مقوا',
      'دستگاه لیزر حکاکی نمد',
      'دستگاه لیزر حکاکی ورق گالوانیزه',
      'دستگاه لیزر فایبر مارکینگ',
      'دستگاه لیزر حکاکی CO2',
      'دستگاه لیزر حکاکی UV',
      'دستگاه لیزر حکاکی فایبر',
    ]

    for (const typeName of engravingTypes) {
      await prisma.deviceType.upsert({
        where: { name: typeName },
        update: {},
        create: {
          name: typeName,
          parentId: allEngraving.id,
        },
      })
    }

    // 4. قطعات یدکی
    const spareParts = await prisma.deviceType.upsert({
      where: { name: 'قطعات یدکی' },
      update: {},
      create: {
        name: 'قطعات یدکی',
        description: 'قطعات یدکی دستگاه‌های لیزر',
      },
    })

    const allSpareParts = await prisma.deviceType.upsert({
      where: { name: 'تمام قطعات' },
      update: {},
      create: {
        name: 'تمام قطعات',
        parentId: spareParts.id,
      },
    })

    // قطعات یدکی دستگاه لیزر فایبر
    const fiberParts = await prisma.deviceType.upsert({
      where: { name: 'قطعات یدکی دستگاه لیزر فایبر' },
      update: {},
      create: {
        name: 'قطعات یدکی دستگاه لیزر فایبر',
        parentId: allSpareParts.id,
      },
    })

    const fiberPartTypes = [
      'اتصالات',
      'دستگاه چیلر لیزر فایبر',
      'ست کنترلر',
      'سرامیک لیزر',
      'سنسور',
      'سورس لیزر',
      'شیر برقی',
      'فیلتر',
      'کاور ریل',
      'محافظ لنز',
      'مکنده لیزر فایبر',
      'موتور درایور لیزر فایبر',
      'نازل دستگاه لیزر فایبر',
      'هد لیزر فایبر',
      'لنز دستگاه لیزر فایبر',
    ]

    for (const typeName of fiberPartTypes) {
      await prisma.deviceType.upsert({
        where: { name: typeName },
        update: {},
        create: {
          name: typeName,
          parentId: fiberParts.id,
        },
      })
    }

    // قطعات دستگاه جوش لیزر
    const weldingParts = await prisma.deviceType.upsert({
      where: { name: 'قطعات دستگاه جوش لیزر' },
      update: {},
      create: {
        name: 'قطعات دستگاه جوش لیزر',
        parentId: allSpareParts.id,
      },
    })

    const weldingPartTypes = [
      'محافظ هد لیزر جوشکاری',
      'نازل جوش لیزر',
    ]

    for (const typeName of weldingPartTypes) {
      await prisma.deviceType.upsert({
        where: { name: typeName },
        update: {},
        create: {
          name: typeName,
          parentId: weldingParts.id,
        },
      })
    }

    // قطعات دستگاه چاپ
    await prisma.deviceType.upsert({
      where: { name: 'قطعات دستگاه چاپ' },
      update: {},
      create: {
        name: 'قطعات دستگاه چاپ',
        parentId: allSpareParts.id,
      },
    })

    // قطعات دستگاه لیزر حکاکی
    const engravingParts = await prisma.deviceType.upsert({
      where: { name: 'قطعات دستگاه لیزر حکاکی' },
      update: {},
      create: {
        name: 'قطعات دستگاه لیزر حکاکی',
        parentId: allSpareParts.id,
      },
    })

    const engravingPartTypes = [
      'پاور لیزر حکاکی',
      'گالوو',
      'لنز لیزر حکاکی',
    ]

    for (const typeName of engravingPartTypes) {
      await prisma.deviceType.upsert({
        where: { name: typeName },
        update: {},
        create: {
          name: typeName,
          parentId: engravingParts.id,
        },
      })
    }

    // قطعات دستگاه وایرکات
    await prisma.deviceType.upsert({
      where: { name: 'قطعات دستگاه وایرکات' },
      update: {},
      create: {
        name: 'قطعات دستگاه وایرکات',
        parentId: allSpareParts.id,
      },
    })

    // قطعات یدکی دستگاه چیلر
    await prisma.deviceType.upsert({
      where: { name: 'قطعات یدکی دستگاه چیلر' },
      update: {},
      create: {
        name: 'قطعات یدکی دستگاه چیلر',
        parentId: allSpareParts.id,
      },
    })

    // قطعات یدکی دستگاه لیزر CO2
    const co2Parts = await prisma.deviceType.upsert({
      where: { name: 'قطعات یدکی CO2 دستگاه لیزر' },
      update: {},
      create: {
        name: 'قطعات یدکی CO2 دستگاه لیزر',
        parentId: allSpareParts.id,
      },
    })

    const co2PartTypes = [
      'CO2 پاور لیزر',
      'پاور ولتاژ بالا',
      'CO2 پنل و کنترلر لیزر',
      'تسمه',
      'CO2 دستگاه چیلر لیزر',
      'CO2 لنز لیزر',
      'CO2 موتور درایور لیزر',
      'تیوب لیزر',
      'آینه دستگاه لیزر',
    ]

    for (const typeName of co2PartTypes) {
      await prisma.deviceType.upsert({
        where: { name: typeName },
        update: {},
        create: {
          name: typeName,
          parentId: co2Parts.id,
        },
      })
    }

    console.log('✅ Device types seeded successfully!')
  } catch (error) {
    console.error('Error seeding device types:', error)
    throw error
  }
}

async function main() {
  try {
    console.log('🌱 Starting database seeding...')

    // First create admin user
    await createAdminUser()

    // Then seed device types
    await seedDeviceTypes()

    console.log('✅ Database seeding completed successfully!')
  } catch (error) {
    console.error('❌ Database seeding failed:', error)
    process.exit(1)
  } finally {
    await prisma.$disconnect()
  }
}

main() 