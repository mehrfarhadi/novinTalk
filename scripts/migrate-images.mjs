import { PrismaClient } from '@prisma/client';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';

const prisma = new PrismaClient();

async function migrateImages() {
  try {
    console.log('Starting image migration...');

    // Migrate device images
    const devices = await prisma.device.findMany({
      where: {
        image: {
          not: null
        }
      }
    });

    console.log(`Found ${devices.length} devices with images`);

    for (const device of devices) {
      if (device.image && device.image.startsWith('data:image/')) {
        try {
          // Extract base64 data
          const base64Data = device.image.split(',')[1];
          const buffer = Buffer.from(base64Data, 'base64');
          
          // Determine file extension
          const mimeType = device.image.match(/data:(.*?);/)?.[1];
          const extension = mimeType?.split('/')[1] || 'jpg';
          
          // Create filename
          const timestamp = Date.now();
          const randomString = Math.random().toString(36).substring(2, 15);
          const fileName = `${timestamp}-${randomString}.${extension}`;
          
          // Create directory
          const uploadDir = join(process.cwd(), 'public', 'uploads', 'devices');
          if (!existsSync(uploadDir)) {
            await mkdir(uploadDir, { recursive: true });
          }
          
          // Save file
          const filePath = join(uploadDir, fileName);
          await writeFile(filePath, buffer);
          
          // Update database
          const relativePath = `/uploads/devices/${fileName}`;
          await prisma.device.update({
            where: { id: device.id },
            data: { image: relativePath }
          });
          
          console.log(`Migrated device ${device.id}: ${device.name}`);
        } catch (error) {
          console.error(`Error migrating device ${device.id}:`, error);
        }
      }
    }

    // Migrate device type images
    const deviceTypes = await prisma.deviceType.findMany({
      where: {
        image: {
          not: null
        }
      }
    });

    console.log(`Found ${deviceTypes.length} device types with images`);

    for (const deviceType of deviceTypes) {
      if (deviceType.image && deviceType.image.startsWith('data:image/')) {
        try {
          // Extract base64 data
          const base64Data = deviceType.image.split(',')[1];
          const buffer = Buffer.from(base64Data, 'base64');
          
          // Determine file extension
          const mimeType = deviceType.image.match(/data:(.*?);/)?.[1];
          const extension = mimeType?.split('/')[1] || 'svg';
          
          // Create filename
          const timestamp = Date.now();
          const randomString = Math.random().toString(36).substring(2, 15);
          const fileName = `${timestamp}-${randomString}.${extension}`;
          
          // Create directory
          const uploadDir = join(process.cwd(), 'public', 'uploads', 'device-types');
          if (!existsSync(uploadDir)) {
            await mkdir(uploadDir, { recursive: true });
          }
          
          // Save file
          const filePath = join(uploadDir, fileName);
          await writeFile(filePath, buffer);
          
          // Update database
          const relativePath = `/uploads/device-types/${fileName}`;
          await prisma.deviceType.update({
            where: { id: deviceType.id },
            data: { image: relativePath }
          });
          
          console.log(`Migrated device type ${deviceType.id}: ${deviceType.name}`);
        } catch (error) {
          console.error(`Error migrating device type ${deviceType.id}:`, error);
        }
      }
    }

    console.log('Image migration completed successfully!');
  } catch (error) {
    console.error('Migration failed:', error);
  } finally {
    await prisma.$disconnect();
  }
}

migrateImages(); 