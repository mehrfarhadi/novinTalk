import { NextRequest, NextResponse } from 'next/server';
import { readFile } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';

export async function GET(
  request: NextRequest,
  { params }: { params: { path: string[] } }
) {
  try {
    // Check if path array exists and has elements
    if (!params.path || params.path.length === 0) {
      return NextResponse.json(
        { error: 'مسیر فایل نامعتبر است' },
        { status: 400 }
      );
    }

    // Construct the file path for uploads
    const filePath = join(process.cwd(), 'public', 'uploads', ...params.path);
    
    if (!existsSync(filePath)) {
      return NextResponse.json(
        { error: 'فایل یافت نشد' },
        { status: 404 }
      );
    }

    const fileBuffer = await readFile(filePath);
    
    // Determine content type based on file extension
    const lastPathSegment = params.path[params.path.length - 1];
    const extension = lastPathSegment ? lastPathSegment.split('.').pop()?.toLowerCase() : undefined;
    let contentType = 'application/octet-stream';
    
    switch (extension) {
      case 'jpg':
      case 'jpeg':
        contentType = 'image/jpeg';
        break;
      case 'png':
        contentType = 'image/png';
        break;
      case 'gif':
        contentType = 'image/gif';
        break;
      case 'webp':
        contentType = 'image/webp';
        break;
      case 'svg':
        contentType = 'image/svg+xml';
        break;
      case 'pdf':
        contentType = 'application/pdf';
        break;
      case 'doc':
        contentType = 'application/msword';
        break;
      case 'docx':
        contentType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
        break;
      case 'mp4':
        contentType = 'video/mp4';
        break;
      case 'webm':
        contentType = 'video/webm';
        break;
      case 'ogg':
        contentType = 'video/ogg';
        break;
    }

    return new NextResponse(fileBuffer, {
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch (error) {
    console.error('Error serving upload file:', error);
    return NextResponse.json(
      { error: 'خطا در سرو فایل' },
      { status: 500 }
    );
  }
} 