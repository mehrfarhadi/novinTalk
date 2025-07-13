'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import useEmblaCarousel from 'embla-carousel-react';
import type { EmblaCarouselType } from 'embla-carousel';
import { ChevronLeft, ChevronRight, X, ZoomIn, Download } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface ImageSliderProps {
  images: Array<{
    url: string;
    alternativeText?: string;
  }>;
  className?: string;
}

export function ImageSlider({ images, className }: ImageSliderProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ 
    loop: true, 
    direction: 'rtl',
    align: 'center'
  });
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [showFullscreen, setShowFullscreen] = useState(false);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  const onSelect = useCallback((emblaApi: EmblaCarouselType) => {
    setSelectedIndex(emblaApi.selectedScrollSnap());
    setCanScrollPrev(emblaApi.canScrollPrev());
    setCanScrollNext(emblaApi.canScrollNext());
  }, []);

  useEffect(() => {
    if (!emblaApi) return;

    onSelect(emblaApi);
    emblaApi.on('reInit', onSelect);
    emblaApi.on('select', onSelect);

    return () => {
      emblaApi.off('reInit', onSelect);
      emblaApi.off('select', onSelect);
    };
  }, [emblaApi, onSelect]);

  // Auto-play functionality
  useEffect(() => {
    if (!emblaApi || !isAutoPlaying || images.length <= 1) return;
    
    const interval = setInterval(() => {
      if (emblaApi) {
        emblaApi.scrollNext();
      }
    }, 4000);
    
    return () => clearInterval(interval);
  }, [emblaApi, isAutoPlaying, images.length]);

  const getImageUrl = (imageUrl: string) => {
    if (!imageUrl) return '/placeholder-device.svg';
    
    // If it's already a full URL, return as is
    if (imageUrl.startsWith('http')) {
      return imageUrl;
    }
    
    // If it's a local upload path (starts with /uploads/), return as is
    if (imageUrl.startsWith('/uploads/')) {
      return imageUrl;
    }
    
    // If it's a relative URL that doesn't start with /uploads/, 
    // it might be from Strapi, so prepend the API URL
    const apiUrl = process.env.NEXT_PUBLIC_STRAPI_API_URL || 'https://strapi.dglaser.ir';
    return `${apiUrl}${imageUrl}`;
  };

  const downloadImage = (imageUrl: string, alt: string) => {
    const link = document.createElement('a');
    link.href = getImageUrl(imageUrl);
    link.download = alt || 'image';
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const scrollPrev = useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);

  const scrollTo = useCallback((index: number) => {
    if (emblaApi) emblaApi.scrollTo(index);
  }, [emblaApi]);

  if (images.length === 0) return null;

  return (
    <div className={cn('relative group', className)}>
      {/* Main Slider */}
      <div 
        className="overflow-hidden rounded-2xl bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 shadow-2xl"
        ref={emblaRef}
        onMouseEnter={() => setIsAutoPlaying(false)}
        onMouseLeave={() => setIsAutoPlaying(true)}
      >
        <div className="flex">
          {images.map((image, index) => (
            <motion.div
              key={image.url}
              className="relative flex-[0_0_100%] min-w-0 aspect-video cursor-pointer"
              onClick={() => setShowFullscreen(true)}
              whileHover={{ scale: 1.02 }}
              transition={{ duration: 0.3 }}
            >
              <Image
                src={getImageUrl(image.url)}
                alt={image.alternativeText || `تصویر ${index + 1}`}
                fill
                className="object-cover transition-transform duration-700"
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 80vw, 896px"
                priority={index === 0}
              />
              
              {/* Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-black/30 opacity-0 hover:opacity-100 transition-opacity duration-300" />
              
              {/* Zoom Icon */}
              <div className="absolute top-4 left-4 opacity-0 group-hover:opacity-100 transition-all duration-300">
                <div className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-full p-2">
                  <ZoomIn className="w-4 h-4 text-gray-700 dark:text-gray-300" />
                </div>
              </div>
              
              {/* Download Button */}
              <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-all duration-300">
                <Button
                  variant="ghost"
                  size="sm"
                  className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm hover:bg-white dark:hover:bg-gray-800"
                  onClick={(e) => {
                    e.stopPropagation();
                    downloadImage(image.url, image.alternativeText || `تصویر ${index + 1}`);
                  }}
                >
                  <Download className="w-4 h-4" />
                </Button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Navigation Buttons */}
      {images.length > 1 && (
        <>
          <AnimatePresence>
            {canScrollPrev && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="absolute right-4 top-1/2 -translate-y-1/2 z-10"
              >
                <Button
                  variant="ghost"
                  size="icon"
                  className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm text-gray-700 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-800 shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-300"
                  onClick={scrollPrev}
                >
                  <ChevronRight className="w-6 h-6" />
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
          
          <AnimatePresence>
            {canScrollNext && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="absolute left-4 top-1/2 -translate-y-1/2 z-10"
              >
                <Button
                  variant="ghost"
                  size="icon"
                  className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm text-gray-700 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-800 shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-300"
                  onClick={scrollNext}
                >
                  <ChevronLeft className="w-6 h-6" />
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}

      {/* Dots Indicator */}
      {images.length > 1 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 bg-black/20 backdrop-blur-sm rounded-full px-3 py-2">
          {images.map((_, index) => (
            <motion.button
              key={index}
              whileHover={{ scale: 1.2 }}
              whileTap={{ scale: 0.8 }}
              className={cn(
                'w-2 h-2 rounded-full transition-all duration-300',
                index === selectedIndex 
                  ? 'bg-white shadow-lg scale-125' 
                  : 'bg-white/50 hover:bg-white/75'
              )}
              onClick={() => scrollTo(index)}
              aria-label={`رفتن به تصویر ${index + 1}`}
            />
          ))}
        </div>
      )}

      {/* Progress Bar */}
      {isAutoPlaying && images.length > 1 && (
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/20 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-primary rounded-full"
            initial={{ width: "0%" }}
            animate={{ width: "100%" }}
            transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
          />
        </div>
      )}

      {/* Image Counter */}
      {images.length > 1 && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-black/50 backdrop-blur-sm text-white px-3 py-1 rounded-full text-sm font-medium">
          {selectedIndex + 1} از {images.length}
        </div>
      )}

      {/* Fullscreen Modal */}
      <AnimatePresence>
        {showFullscreen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/95 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowFullscreen(false)}
          >
            {/* Close Button */}
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              onClick={() => setShowFullscreen(false)}
              className="absolute top-6 right-6 z-10 bg-white/10 backdrop-blur-sm text-white hover:bg-white/20 rounded-full p-3 transition-all duration-300"
              aria-label="بستن"
            >
              <X className="w-6 h-6" />
            </motion.button>

            {/* Fullscreen Image */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="relative w-full h-full max-w-7xl max-h-[90vh] mx-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative w-full h-full">
                {images[selectedIndex] && (
                  <Image
                    src={getImageUrl(images[selectedIndex].url)}
                    alt={images[selectedIndex].alternativeText || `تصویر ${selectedIndex + 1}`}
                    fill
                    className="object-contain"
                    priority
                  />
                )}
              </div>

              {/* Fullscreen Navigation */}
              {images.length > 1 && (
                <>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute right-6 top-1/2 -translate-y-1/2 bg-white/10 backdrop-blur-sm text-white hover:bg-white/20 rounded-full p-3"
                    onClick={scrollPrev}
                  >
                    <ChevronRight className="w-6 h-6" />
                  </Button>
                  
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute left-6 top-1/2 -translate-y-1/2 bg-white/10 backdrop-blur-sm text-white hover:bg-white/20 rounded-full p-3"
                    onClick={scrollNext}
                  >
                    <ChevronLeft className="w-6 h-6" />
                  </Button>
                </>
              )}

              {/* Fullscreen Image Info */}
              <div className="absolute bottom-6 left-6 right-6 bg-black/50 backdrop-blur-sm text-white p-4 rounded-2xl">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-lg mb-1">
                      {images[selectedIndex]?.alternativeText || `تصویر ${selectedIndex + 1}`}
                    </h3>
                    <p className="text-sm text-gray-300">
                      {selectedIndex + 1} از {images.length} تصویر
                    </p>
                  </div>
                  
                  <Button
                    variant="ghost"
                    size="sm"
                    className="bg-white/10 backdrop-blur-sm text-white hover:bg-white/20"
                    onClick={() => images[selectedIndex] && downloadImage(
                      images[selectedIndex].url, 
                      images[selectedIndex].alternativeText || `تصویر ${selectedIndex + 1}`
                    )}
                  >
                    <Download className="w-4 h-4 ml-2" />
                    دانلود
                  </Button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
} 