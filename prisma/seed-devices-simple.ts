import { PrismaClient, Prisma } from '@prisma/client'

const prisma = new PrismaClient()

async function seedDevicesSimple() {
  try {
    console.log('شروع ایجاد داده‌های نمونه دستگاه‌های لیزر...')

    // ابتدا متریال‌ها را ایجاد می‌کنیم
    console.log('ایجاد متریال‌ها...')
    const materials = await Promise.all([
      prisma.material.upsert({
        where: { id: 1 },
        update: {},
        create: { materialName: 'فولاد ضد زنگ' }
      }),
      prisma.material.upsert({
        where: { id: 2 },
        update: {},
        create: { materialName: 'آلومینیوم' }
      }),
      prisma.material.upsert({
        where: { id: 3 },
        update: {},
        create: { materialName: 'مس' }
      }),
      prisma.material.upsert({
        where: { id: 4 },
        update: {},
        create: { materialName: 'برنج' }
      }),
      prisma.material.upsert({
        where: { id: 5 },
        update: {},
        create: { materialName: 'پلاستیک ABS' }
      }),
      prisma.material.upsert({
        where: { id: 6 },
        update: {},
        create: { materialName: 'چوب' }
      }),
      prisma.material.upsert({
        where: { id: 7 },
        update: {},
        create: { materialName: 'شیشه' }
      }),
      prisma.material.upsert({
        where: { id: 8 },
        update: {},
        create: { materialName: 'کربن فایبر' }
      })
    ])
    console.log(`${materials.length} متریال ایجاد شد`)

    // سپس دستگاه‌ها را ایجاد می‌کنیم
    console.log('ایجاد دستگاه‌ها...')
    const devices = await Promise.all([
      prisma.device.upsert({
        where: { id: 1 },
        update: {},
        create: {
          name: 'دستگاه لیزر فیبر Raycus',
          type: 'fiber',
          description: 'دستگاه لیزر فیبر با کیفیت بالا برای برش و حکاکی فلزات',
          weight: 1200,
          length: 200,
          width: 150,
          height: 180,
          voltage: '220V/380V'
        }
      }),
      prisma.device.upsert({
        where: { id: 2 },
        update: {},
        create: {
          name: 'دستگاه لیزر CO2 Epilog',
          type: 'co2',
          description: 'دستگاه لیزر CO2 برای برش و حکاکی مواد غیرفلزی',
          weight: 800,
          length: 180,
          width: 120,
          height: 150,
          voltage: '220V'
        }
      }),
      prisma.device.upsert({
        where: { id: 3 },
        update: {},
        create: {
          name: 'دستگاه لیزر YAG Trumpf',
          type: 'yag',
          description: 'دستگاه لیزر YAG برای جوشکاری و برش فلزات ضخیم',
          weight: 2000,
          length: 250,
          width: 200,
          height: 220,
          voltage: '380V'
        }
      })
    ])
    console.log(`${devices.length} دستگاه ایجاد شد`)

    // کاربردهای دستگاه‌ها را اضافه می‌کنیم
    console.log('اضافه کردن کاربردهای دستگاه‌ها...')
    await Promise.all([
      prisma.deviceModelApplication.createMany({
        data: [
          { deviceModelId: 1, application: 'برش فلزات' },
          { deviceModelId: 1, application: 'حکاکی فلزات' },
          { deviceModelId: 1, application: 'جوشکاری' },
          { deviceModelId: 2, application: 'برش فلزات' },
          { deviceModelId: 2, application: 'حکاکی فلزات' },
          { deviceModelId: 2, application: 'جوشکاری' },
          { deviceModelId: 3, application: 'برش چوب' },
          { deviceModelId: 3, application: 'حکاکی پلاستیک' },
          { deviceModelId: 3, application: 'برش پارچه' },
          { deviceModelId: 4, application: 'جوشکاری' },
          { deviceModelId: 4, application: 'برش فلزات ضخیم' },
          { deviceModelId: 4, application: 'سوراخکاری' }
        ],
        skipDuplicates: true
      })
    ])

    // مدل‌های دستگاه را ایجاد می‌کنیم
    console.log('ایجاد مدل‌های دستگاه...')
    const deviceModels = await Promise.all([
      prisma.deviceModel.upsert({
        where: { id: 1 },
        update: {},
        create: {
          deviceId: 1,
          modelName: 'Raycus RFL-1000W',
          workTemperatureMin: 10,
          workTemperatureMax: 35,
          humidityMin: 20,
          humidityMax: 80,
          laserWavelength: '1064nm',
          coolingType: 'آب خنک',
          additionalSpecs: 'سیستم کنترل CNC پیشرفته',
          powerWatt: 1000,
          sourceType: 'fiber',
          price: new Prisma.Decimal(1500000000)
        }
      }),
      prisma.deviceModel.upsert({
        where: { id: 2 },
        update: {},
        create: {
          deviceId: 1,
          modelName: 'Raycus RFL-2000W',
          workTemperatureMin: 10,
          workTemperatureMax: 35,
          humidityMin: 20,
          humidityMax: 80,
          laserWavelength: '1064nm',
          coolingType: 'آب خنک',
          additionalSpecs: 'سیستم کنترل CNC پیشرفته با قابلیت برش ضخامت بالا',
          powerWatt: 2000,
          sourceType: 'fiber',
          price: new Prisma.Decimal(2500000000)
        }
      }),
      prisma.deviceModel.upsert({
        where: { id: 3 },
        update: {},
        create: {
          deviceId: 2,
          modelName: 'Epilog Fusion Pro 48',
          workTemperatureMin: 15,
          workTemperatureMax: 30,
          humidityMin: 30,
          humidityMax: 70,
          laserWavelength: '10600nm',
          coolingType: 'هوا خنک',
          additionalSpecs: 'میز کار 48×36 اینچ',
          powerWatt: 60,
          sourceType: 'co2',
          price: new Prisma.Decimal(800000000)
        }
      }),
      prisma.deviceModel.upsert({
        where: { id: 4 },
        update: {},
        create: {
          deviceId: 3,
          modelName: 'Trumpf TruLaser 3030',
          workTemperatureMin: 5,
          workTemperatureMax: 40,
          humidityMin: 15,
          humidityMax: 85,
          laserWavelength: '1064nm',
          coolingType: 'آب خنک',
          additionalSpecs: 'سیستم جوشکاری پیشرفته',
          powerWatt: 3000,
          sourceType: 'yag',
          price: new Prisma.Decimal(3500000000)
        }
      })
    ])
    console.log(`${deviceModels.length} مدل دستگاه ایجاد شد`)

    // قابلیت‌های متریال را اضافه می‌کنیم
    console.log('اضافه کردن قابلیت‌های متریال...')
    await Promise.all([
      prisma.materialCapability.createMany({
        data: [
          { modelId: 1, materialId: 1, minThickness: 0.5, maxThickness: 8 },
          { modelId: 2, materialId: 1, minThickness: 0.5, maxThickness: 15 },
          { modelId: 1, materialId: 2, minThickness: 0.5, maxThickness: 6 },
          { modelId: 2, materialId: 2, minThickness: 0.5, maxThickness: 12 },
          { modelId: 2, materialId: 3, minThickness: 0.5, maxThickness: 8 },
          { modelId: 1, materialId: 4, minThickness: 0.5, maxThickness: 6 },
          { modelId: 3, materialId: 5, minThickness: 1, maxThickness: 20 },
          { modelId: 3, materialId: 6, minThickness: 1, maxThickness: 25 },
          { modelId: 3, materialId: 7, minThickness: 1, maxThickness: 10 },
          { modelId: 4, materialId: 8, minThickness: 0.5, maxThickness: 5 }
        ],
        skipDuplicates: true
      })
    ])

    console.log('داده‌های نمونه دستگاه‌های لیزر با موفقیت ایجاد شد!')
  } catch (error) {
    console.error('خطا در ایجاد داده‌های نمونه:', error)
  } finally {
    await prisma.$disconnect()
  }
}

seedDevicesSimple() 