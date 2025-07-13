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

  const getImageUrl = (url: string) => {
    if (!url) return '/placeholder-device.svg';
    
    // If it's already a full URL, return as is
    if (url.startsWith('http')) {
      return url;
    }
    
    // If it's a local upload path (starts with /uploads/), return as is
    if (url.startsWith('/uploads/')) {
      return url;
    }
    
    // If it's a relative URL that doesn't start with /uploads/, 
    // it might be from Strapi, so prepend the API URL
    const apiUrl = process.env.NEXT_PUBLIC_STRAPI_API_URL || 'https://strapi.dglaser.ir';
    return `${apiUrl}${url}`;
  };

  if (isImage) {
    return (
      <div className={cn('relative w-full aspect-video rounded-lg overflow-hidden', className)}>
        <Image
          src={getImageUrl(media.url)}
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
      <div className={cn('relative w-full aspect-video rounded-lg overflow-hidden', className)}>
        <video
          src={getImageUrl(media.url)}
          controls
          className="w-full h-full object-cover"
        >
          مرورگر شما از پخش ویدیو پشتیبانی نمی‌کند.
        </video>
      </div>
    );
  }

  return (
    <div className={cn('relative w-full aspect-video rounded-lg overflow-hidden bg-gray-100 flex items-center justify-center', className)}>
      <div className="text-center">
        <div className="text-gray-500 text-sm mb-2">{media.name}</div>
        <div className="text-gray-400 text-xs">{media.mime}</div>
      </div>
    </div>
  );
} 