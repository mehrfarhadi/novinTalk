"use client";

import { useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, X, ChevronLeft, ChevronRight, Download, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { type MediaFile } from '@/lib/api/articles';

interface MediaBlockProps {
  files: MediaFile[];
  title?: string;
}

export default function MediaBlock({ files, title }: MediaBlockProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);

  if (!files || files.length === 0) return null;

  const getFileUrl = (file: MediaFile): string => {
    if (file.url.startsWith('http')) {
      return file.url;
    }
    return `${process.env.NEXT_PUBLIC_STRAPI_API_URL || 'https://strapi.dglaser.ir'}${file.url}`;
  };

  const isImage = (file: MediaFile): boolean => {
    return file.mime?.startsWith('image/') || false;
  };

  const isVideo = (file: MediaFile): boolean => {
    return file.mime?.startsWith('video/') || false;
  };

  const openGallery = (index: number) => {
    setSelectedIndex(index);
    setIsGalleryOpen(true);
  };

  const closeGallery = () => {
    setIsGalleryOpen(false);
    setSelectedIndex(null);
  };

  const nextImage = () => {
    if (selectedIndex !== null) {
      setSelectedIndex((selectedIndex + 1) % files.length);
    }
  };

  const prevImage = () => {
    if (selectedIndex !== null) {
      setSelectedIndex(selectedIndex === 0 ? files.length - 1 : selectedIndex - 1);
    }
  };

  return (
    <div className="my-8">
      {title && (
        <h3 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">
          {title}
        </h3>
      )}

      {/* Media Grid */}
      <div className={`grid gap-4 ${
        files.length === 1 ? 'grid-cols-1' :
        files.length === 2 ? 'grid-cols-2' :
        'grid-cols-2 md:grid-cols-3'
      }`}>
        {files.map((file, index) => (
          <motion.div
            key={file.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
            className="relative group cursor-pointer"
          >
            {isImage(file) ? (
              <div
                onClick={() => openGallery(index)}
                className="relative aspect-video bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden"
              >
                <Image
                  src={getFileUrl(file)}
                  alt={file.alternativeText || file.name}
                  fill
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300" />
              </div>
            ) : isVideo(file) ? (
              <div className="relative aspect-video bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden">
                <video
                  src={getFileUrl(file)}
                  className="w-full h-full object-cover"
                  controls
                  preload="metadata"
                >
                  مرورگر شما از نمایش ویدیو پشتیبانی نمی‌کند.
                </video>
              </div>
            ) : (
              <div className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                <FileText className="w-8 h-8 text-gray-500" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                    {file.name}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {file.mime}
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => window.open(getFileUrl(file), '_blank')}
                >
                  <Download className="w-4 h-4" />
                </Button>
              </div>
            )}
          </motion.div>
        ))}
      </div>

      {/* Gallery Modal */}
      <AnimatePresence>
        {isGalleryOpen && selectedIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
            onClick={closeGallery}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="relative max-w-4xl max-h-full"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close Button */}
              <Button
                variant="ghost"
                size="icon"
                onClick={closeGallery}
                className="absolute top-4 right-4 z-10 bg-black/50 hover:bg-black/70 text-white"
              >
                <X className="w-6 h-6" />
              </Button>

              {/* Navigation Buttons */}
              {files.length > 1 && (
                <>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={prevImage}
                    className="absolute left-4 top-1/2 -translate-y-1/2 z-10 bg-black/50 hover:bg-black/70 text-white"
                  >
                    <ChevronRight className="w-6 h-6" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={nextImage}
                    className="absolute right-4 top-1/2 -translate-y-1/2 z-10 bg-black/50 hover:bg-black/70 text-white"
                  >
                    <ChevronLeft className="w-6 h-6" />
                  </Button>
                </>
              )}

              {/* Image */}
              {files[selectedIndex] && (
                <>
                  <div className="relative max-h-[80vh] max-w-full">
                    <Image
                      src={getFileUrl(files[selectedIndex])}
                      alt={files[selectedIndex].alternativeText || files[selectedIndex].name}
                      width={files[selectedIndex].width || 800}
                      height={files[selectedIndex].height || 600}
                      className="max-h-[80vh] max-w-full object-contain"
                    />
                  </div>
                  {/* Image Info */}
                  <div className="absolute bottom-4 left-4 right-4 bg-black/50 rounded-lg p-3 text-white">
                    <p className="text-sm font-medium">
                      {files[selectedIndex].alternativeText || files[selectedIndex].name}
                    </p>
                    {files.length > 1 && (
                      <p className="text-xs text-gray-300 mt-1">
                        {selectedIndex + 1} از {files.length}
                      </p>
                    )}
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
} 