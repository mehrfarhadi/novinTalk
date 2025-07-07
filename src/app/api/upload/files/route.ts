import { NextRequest, NextResponse } from 'next/server';
import { readdir, stat } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';

// Force dynamic rendering since we use request.url
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category') || 'general';

    const uploadDir = join(process.cwd(), 'public', 'uploads', category);

    if (!existsSync(uploadDir)) {
      return NextResponse.json({ files: [] });
    }

    const files = await readdir(uploadDir);
    const fileList = [];

    for (const file of files) {
      const filePath = join(uploadDir, file);
      const stats = await stat(filePath);
      
      // Only include image files
      if (stats.isFile() && /\.(jpg|jpeg|png|gif|webp|svg)$/i.test(file)) {
        fileList.push({
          name: file,
          url: `/uploads/${category}/${file}`,
          size: stats.size,
          modified: stats.mtime.toISOString()
        });
      }
    }

    // Sort by modification date (newest first)
    fileList.sort((a, b) => new Date(b.modified).getTime() - new Date(a.modified).getTime());

    return NextResponse.json({ files: fileList });
  } catch (error) {
    console.error('Error reading files:', error);
    return NextResponse.json(
      { error: 'خطا در خواندن فایل‌ها' },
      { status: 500 }
    );
  }
} 