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


async function main() {
  try {
    console.log('🌱 Starting database seeding...')
    
    // First create admin user
    await createAdminUser()
    
    // Then seed devices
    
    console.log('✅ Database seeding completed successfully!')
  } catch (error) {
    console.error('❌ Database seeding failed:', error)
    process.exit(1)
  } finally {
    await prisma.$disconnect()
  }
}

main() 