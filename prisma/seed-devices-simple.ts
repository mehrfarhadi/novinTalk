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
      prisma.deviceApplication.createMany({
        data: [
          { deviceId: 1, application: 'برش فلزات' },
          { deviceId: 1, application: 'حکاکی فلزات' },
          { deviceId: 1, application: 'جوشکاری' },
          { deviceId: 2, application: 'برش چوب' },
          { deviceId: 2, application: 'حکاکی پلاستیک' },
          { deviceId: 2, application: 'برش پارچه' },
          { deviceId: 3, application: 'جوشکاری' },
          { deviceId: 3, application: 'برش فلزات ضخیم' },
          { deviceId: 3, application: 'سوراخکاری' }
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
          additionalSpecs: 'سیستم کنترل CNC پیشرفته'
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
          additionalSpecs: 'سیستم کنترل CNC پیشرفته با قابلیت برش ضخامت بالا'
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
          additionalSpecs: 'میز کار 48×36 اینچ'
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
          additionalSpecs: 'سیستم جوشکاری پیشرفته'
        }
      })
    ])
    console.log(`${deviceModels.length} مدل دستگاه ایجاد شد`)

    // توان‌های لیزر را ایجاد می‌کنیم
    console.log('ایجاد توان‌های لیزر...')
    const laserPowers = await Promise.all([
      prisma.laserPower.upsert({
        where: { id: 1 },
        update: {},
        create: {
          modelId: 1,
          powerWatt: 1000,
          sourceType: 'fiber'
        }
      }),
      prisma.laserPower.upsert({
        where: { id: 2 },
        update: {},
        create: {
          modelId: 2,
          powerWatt: 2000,
          sourceType: 'fiber'
        }
      }),
      prisma.laserPower.upsert({
        where: { id: 3 },
        update: {},
        create: {
          modelId: 3,
          powerWatt: 60,
          sourceType: 'co2'
        }
      }),
      prisma.laserPower.upsert({
        where: { id: 4 },
        update: {},
        create: {
          modelId: 4,
          powerWatt: 3000,
          sourceType: 'yag'
        }
      })
    ])
    console.log(`${laserPowers.length} توان لیزر ایجاد شد`)

    // قیمت‌ها را اضافه می‌کنیم
    console.log('اضافه کردن قیمت‌ها...')
    await Promise.all([
      prisma.price.createMany({
        data: [
          { laserPowerId: 1, price: new Prisma.Decimal(1500000000) },
          { laserPowerId: 2, price: new Prisma.Decimal(2500000000) },
          { laserPowerId: 3, price: new Prisma.Decimal(800000000) },
          { laserPowerId: 4, price: new Prisma.Decimal(3500000000) }
        ],
        skipDuplicates: true
      })
    ])

    // قابلیت‌های متریال را اضافه می‌کنیم
    console.log('اضافه کردن قابلیت‌های متریال...')
    await Promise.all([
      prisma.materialCapability.createMany({
        data: [
          { laserPowerId: 1, materialId: 1, minThickness: 0.5, maxThickness: 8 },
          { laserPowerId: 2, materialId: 1, minThickness: 0.5, maxThickness: 15 },
          { laserPowerId: 1, materialId: 2, minThickness: 0.5, maxThickness: 6 },
          { laserPowerId: 2, materialId: 2, minThickness: 0.5, maxThickness: 12 },
          { laserPowerId: 2, materialId: 3, minThickness: 0.5, maxThickness: 8 },
          { laserPowerId: 1, materialId: 4, minThickness: 0.5, maxThickness: 6 },
          { laserPowerId: 3, materialId: 5, minThickness: 1, maxThickness: 20 },
          { laserPowerId: 3, materialId: 6, minThickness: 1, maxThickness: 25 },
          { laserPowerId: 3, materialId: 7, minThickness: 1, maxThickness: 10 },
          { laserPowerId: 4, materialId: 8, minThickness: 0.5, maxThickness: 5 }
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