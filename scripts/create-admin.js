import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function createAdminUser() {
  try {
    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: 'hadi@gmail.com' }
    });

    if (existingUser) {
      console.log('User already exists with email: hadi@gmail.com');
      return;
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
  } catch (error) {
    console.error('Error creating admin user:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createAdminUser(); 