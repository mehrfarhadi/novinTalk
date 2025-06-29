import { PrismaClient, Prisma } from '@prisma/client'

const prisma = new PrismaClient()

async function seedDevices() {
  try {
    console.log('شروع ایجاد داده‌های نمونه دستگاه‌های لیزر...')

    // ایجاد متریال‌های نمونه
    const materials = await Promise.all([
      prisma.material.upsert({
        where: { id: 1 },
        update: {},
        create: {
          materialName: 'فولاد ضد زنگ'
        }
      }),
      prisma.material.upsert({
        where: { id: 2 },
        update: {},
        create: {
          materialName: 'آلومینیوم'
        }
      }),
      prisma.material.upsert({
        where: { id: 3 },
        update: {},
        create: {
          materialName: 'مس'
        }
      }),
      prisma.material.upsert({
        where: { id: 4 },
        update: {},
        create: {
          materialName: 'برنج'
        }
      }),
      prisma.material.upsert({
        where: { id: 5 },
        update: {},
        create: {
          materialName: 'پلاستیک ABS'
        }
      }),
      prisma.material.upsert({
        where: { id: 6 },
        update: {},
        create: {
          materialName: 'چوب'
        }
      }),
      prisma.material.upsert({
        where: { id: 7 },
        update: {},
        create: {
          materialName: 'شیشه'
        }
      }),
      prisma.material.upsert({
        where: { id: 8 },
        update: {},
        create: {
          materialName: 'کربن فایبر'
        }
      })
    ])

    // ایجاد دستگاه‌های نمونه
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
          voltage: '220V/380V',
          applications: {
            create: [
              { application: 'برش فلزات' },
              { application: 'حکاکی فلزات' },
              { application: 'جوشکاری' }
            ]
          }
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
          voltage: '220V',
          applications: {
            create: [
              { application: 'برش چوب' },
              { application: 'حکاکی پلاستیک' },
              { application: 'برش پارچه' }
            ]
          }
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
          voltage: '380V',
          applications: {
            create: [
              { application: 'جوشکاری' },
              { application: 'برش فلزات ضخیم' },
              { application: 'سوراخکاری' }
            ]
          }
        }
      })
    ])

    // ایجاد مدل‌های دستگاه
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

    // ایجاد توان‌های لیزر
    const laserPowers = await Promise.all([
      prisma.laserPower.upsert({
        where: { id: 1 },
        update: {},
        create: {
          modelId: 1,
          powerWatt: 1000,
          sourceType: 'fiber',
          prices: {
            create: {
              price: new Prisma.Decimal(1500000000) // 1.5 میلیارد تومان
            }
          }
        }
      }),
      prisma.laserPower.upsert({
        where: { id: 2 },
        update: {},
        create: {
          modelId: 2,
          powerWatt: 2000,
          sourceType: 'fiber',
          prices: {
            create: {
              price: new Prisma.Decimal(2500000000) // 2.5 میلیارد تومان
            }
          }
        }
      }),
      prisma.laserPower.upsert({
        where: { id: 3 },
        update: {},
        create: {
          modelId: 3,
          powerWatt: 60,
          sourceType: 'co2',
          prices: {
            create: {
              price: new Prisma.Decimal(800000000) // 800 میلیون تومان
            }
          }
        }
      }),
      prisma.laserPower.upsert({
        where: { id: 4 },
        update: {},
        create: {
          modelId: 4,
          powerWatt: 3000,
          sourceType: 'yag',
          prices: {
            create: {
              price: new Prisma.Decimal(3500000000) // 3.5 میلیارد تومان
            }
          }
        }
      })
    ])

    // ایجاد قابلیت‌های متریال
    await Promise.all([
      // فولاد ضد زنگ - توان 1000W
      prisma.materialCapability.create({
        data: {
          laserPowerId: 1,
          materialId: 1,
          minThickness: 0.5,
          maxThickness: 8
        }
      }),
      // فولاد ضد زنگ - توان 2000W
      prisma.materialCapability.create({
        data: {
          laserPowerId: 2,
          materialId: 1,
          minThickness: 0.5,
          maxThickness: 15
        }
      }),
      // آلومینیوم - توان 1000W
      prisma.materialCapability.create({
        data: {
          laserPowerId: 1,
          materialId: 2,
          minThickness: 0.5,
          maxThickness: 6
        }
      }),
      // آلومینیوم - توان 2000W
      prisma.materialCapability.create({
        data: {
          laserPowerId: 2,
          materialId: 2,
          minThickness: 0.5,
          maxThickness: 12
        }
      }),
      // مس - توان 2000W
      prisma.materialCapability.create({
        data: {
          laserPowerId: 2,
          materialId: 3,
          minThickness: 0.5,
          maxThickness: 8
        }
      }),
      // برنج - توان 1000W
      prisma.materialCapability.create({
        data: {
          laserPowerId: 1,
          materialId: 4,
          minThickness: 0.5,
          maxThickness: 6
        }
      }),
      // پلاستیک ABS - توان CO2
      prisma.materialCapability.create({
        data: {
          laserPowerId: 3,
          materialId: 5,
          minThickness: 1,
          maxThickness: 20
        }
      }),
      // چوب - توان CO2
      prisma.materialCapability.create({
        data: {
          laserPowerId: 3,
          materialId: 6,
          minThickness: 1,
          maxThickness: 25
        }
      }),
      // شیشه - توان CO2
      prisma.materialCapability.create({
        data: {
          laserPowerId: 3,
          materialId: 7,
          minThickness: 1,
          maxThickness: 10
        }
      }),
      // کربن فایبر - توان YAG
      prisma.materialCapability.create({
        data: {
          laserPowerId: 4,
          materialId: 8,
          minThickness: 0.5,
          maxThickness: 5
        }
      })
    ])

    // ایجاد لنز و هد
    await Promise.all([
      prisma.lensHead.create({
        data: {
          modelId: 1,
          headModel: 'Raycus Cutting Head',
          lensSize: '2.5 inch'
        }
      }),
      prisma.lensHead.create({
        data: {
          modelId: 2,
          headModel: 'Raycus Cutting Head Pro',
          lensSize: '3 inch'
        }
      }),
      prisma.lensHead.create({
        data: {
          modelId: 3,
          headModel: 'Epilog CO2 Head',
          lensSize: '2 inch'
        }
      }),
      prisma.lensHead.create({
        data: {
          modelId: 4,
          headModel: 'Trumpf YAG Head',
          lensSize: '4 inch'
        }
      })
    ])

    // ایجاد سیستم‌های خنک‌کننده
    await Promise.all([
      prisma.coolingSystem.create({
        data: {
          modelId: 1,
          type: 'آب خنک',
          coolingTemperatureMin: 15,
          coolingTemperatureMax: 25
        }
      }),
      prisma.coolingSystem.create({
        data: {
          modelId: 2,
          type: 'آب خنک',
          coolingTemperatureMin: 15,
          coolingTemperatureMax: 25
        }
      }),
      prisma.coolingSystem.create({
        data: {
          modelId: 3,
          type: 'هوا خنک',
          coolingTemperatureMin: 20,
          coolingTemperatureMax: 30
        }
      }),
      prisma.coolingSystem.create({
        data: {
          modelId: 4,
          type: 'آب خنک',
          coolingTemperatureMin: 10,
          coolingTemperatureMax: 20
        }
      })
    ])

    // ایجاد گازهای مصرفی
    await Promise.all([
      prisma.consumableGas.create({
        data: {
          modelId: 1,
          gasType: 'نیتروژن'
        }
      }),
      prisma.consumableGas.create({
        data: {
          modelId: 1,
          gasType: 'اکسیژن'
        }
      }),
      prisma.consumableGas.create({
        data: {
          modelId: 2,
          gasType: 'نیتروژن'
        }
      }),
      prisma.consumableGas.create({
        data: {
          modelId: 2,
          gasType: 'اکسیژن'
        }
      }),
      prisma.consumableGas.create({
        data: {
          modelId: 3,
          gasType: 'هوا فشرده'
        }
      }),
      prisma.consumableGas.create({
        data: {
          modelId: 4,
          gasType: 'هلیوم'
        }
      })
    ])

    // ایجاد عملکرد
    await Promise.all([
      prisma.performance.create({
        data: {
          modelId: 1,
          maxSpeed: 120,
          acceleration: 2.5
        }
      }),
      prisma.performance.create({
        data: {
          modelId: 2,
          maxSpeed: 100,
          acceleration: 2.0
        }
      }),
      prisma.performance.create({
        data: {
          modelId: 3,
          maxSpeed: 150,
          acceleration: 3.0
        }
      }),
      prisma.performance.create({
        data: {
          modelId: 4,
          maxSpeed: 80,
          acceleration: 1.5
        }
      })
    ])

    console.log('داده‌های نمونه دستگاه‌های لیزر با موفقیت ایجاد شد!')
  } catch (error) {
    console.error('خطا در ایجاد داده‌های نمونه:', error)
  } finally {
    await prisma.$disconnect()
  }
}

seedDevices() 
