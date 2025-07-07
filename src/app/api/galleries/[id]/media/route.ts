import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { writeFile, mkdir, unlink } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';
import { Prisma } from '@prisma/client';

// Force dynamic rendering to prevent static generation errors
export const dynamic = 'force-dynamic';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const galleryId = parseInt(params.id);
    
    if (isNaN(galleryId)) {
      return NextResponse.json(
        { error: 'شناسه گالری نامعتبر است' },
        { status: 400 }
      );
    }

    const formData = await request.formData();
    const file = formData.get('file') as File;
    const title = formData.get('title') as string;

    if (!file) {
      return NextResponse.json(
        { error: 'فایل یافت نشد' },
        { status: 400 }
      );
    }

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: 'نوع فایل مجاز نیست. فقط تصاویر JPEG، PNG، GIF و WebP مجاز هستند.' },
        { status: 400 }
      );
    }

    // Validate file size (max 5MB)
    const maxSize = 100 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: 'حجم فایل نباید بیشتر از 100 مگابایت باشد' },
        { status: 400 }
      );
    }

    // Check if gallery exists
    const gallery = await prisma.gallery.findUnique({
      where: { id: galleryId }
    });

    if (!gallery) {
      return NextResponse.json(
        { error: 'گالری یافت نشد' },
        { status: 404 }
      );
    }

    // Create directory structure
    const uploadDir = join(process.cwd(), 'public', 'uploads', 'galleries', galleryId.toString());
    if (!existsSync(uploadDir)) {
      await mkdir(uploadDir, { recursive: true });
    }

    // Generate unique filename
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(2, 15);
    const fileExtension = file.name.split('.').pop();
    const fileName = `${timestamp}-${randomString}.${fileExtension}`;
    const filePath = join(uploadDir, fileName);

    // Convert file to buffer and save
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    await writeFile(filePath, buffer);

    // Save to database with file path
    const media = await prisma.galleryMedia.create({
      data: {
        galleryId: galleryId,
        mediaUrl: `/uploads/galleries/${galleryId}/${fileName}`,
        mediaType: file.type,
        altText: title || file.name
      }
    });

    return NextResponse.json(media);
  } catch (error) {
    console.error('Error uploading gallery media:', error);
    return NextResponse.json(
      { error: 'خطا در آپلود فایل' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { searchParams } = new URL(request.url);
    const mediaId = searchParams.get('mediaId');

    if (!mediaId) {
      return NextResponse.json(
        { error: 'شناسه رسانه الزامی است' },
        { status: 400 }
      );
    }

    const media = await prisma.galleryMedia.findUnique({
      where: { id: parseInt(mediaId) }
    });

    if (!media) {
      return NextResponse.json(
        { error: 'رسانه یافت نشد' },
        { status: 404 }
      );
    }

    // Delete file from filesystem
    const filePath = join(process.cwd(), 'public', media.mediaUrl);
    if (existsSync(filePath)) {
      await unlink(filePath);
    }

    // Delete from database
    await prisma.galleryMedia.delete({
      where: { id: parseInt(mediaId) }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting gallery media:', error);
    return NextResponse.json(
      { error: 'خطا در حذف فایل' },
      { status: 500 }
    );
  }
} 
