import { prisma } from './prisma'
import bcrypt from 'bcryptjs'

export async function initializeDatabase() {
  try {
    console.log('🔍 Checking for admin user...')
    
    // Check if admin user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: 'hadi@gmail.com' }
    });

    if (existingUser) {
      console.log('✅ Admin user already exists with email: hadi@gmail.com');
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

    console.log('✅ Admin user created successfully:', {
      id: adminUser.id,
      name: adminUser.name,
      email: adminUser.email,
      username: adminUser.username,
      isSuperAdmin: adminUser.isSuperAdmin,
    });
    
    return adminUser;
  } catch (error) {
    console.error('❌ Error creating admin user:', error);
    // Don't throw error to prevent app from crashing
    return null;
  }
} 