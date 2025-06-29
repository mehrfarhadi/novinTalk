'use client';

import Image from 'next/image';
import { FileIcon, FileTextIcon, ImageIcon, VideoIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MediaFile {
  url: string;
  mime: string;
  name: string;
  alternativeText?: string;
  width?: number;
  height?: number;
}

interface MediaDisplayProps {
  media: MediaFile;
  className?: string;
}

export function MediaDisplay({ media, className }: MediaDisplayProps) {
  const isImage = media.mime.startsWith('image/');
  const isVideo = media.mime.startsWith('video/');
  const isFile = !isImage && !isVideo;

  if (isImage) {
    return (
      <div className={cn('relative w-full aspect-video rounded-lg overflow-hidden', className)}>
        <Image
          src={`${process.env.NEXT_PUBLIC_STRAPI_API_URL}${media.url}`}
          alt={media.alternativeText || media.name}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 80vw, 896px"
        />
      </div>
    );
  }

  if (isVideo) {
    return (
      <div className={cn('relative w-full aspect-video rounded-lg overflow-hidden bg-black', className)}>
        <video
          src={`${process.env.NEXT_PUBLIC_STRAPI_API_URL}${media.url}`}
          controls
          className="w-full h-full"
          poster={media.alternativeText ? `${process.env.NEXT_PUBLIC_STRAPI_API_URL}${media.alternativeText}` : undefined}
        >
          <source src={`${process.env.NEXT_PUBLIC_STRAPI_API_URL}${media.url}`} type={media.mime} />
          مرورگر شما از پخش ویدیو پشتیبانی نمی‌کند.
        </video>
      </div>
    );
  }

  // File download link
  return (
    <a
      href={`${process.env.NEXT_PUBLIC_STRAPI_API_URL}${media.url}`}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        'flex items-center gap-2 p-4 rounded-lg border border-gray-200 hover:border-blue-500 transition-colors',
        'bg-white hover:bg-blue-50',
        className
      )}
    >
      <div className="flex-shrink-0">
        {media.mime.includes('pdf') ? (
          <FileTextIcon className="w-8 h-8 text-red-500" />
        ) : (
          <FileIcon className="w-8 h-8 text-gray-500" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-900 truncate">{media.name}</p>
        <p className="text-xs text-gray-500">{media.mime}</p>
      </div>
      <div className="flex-shrink-0">
        <span className="text-xs text-blue-600">دانلود</span>
      </div>
    </a>
  );
} 