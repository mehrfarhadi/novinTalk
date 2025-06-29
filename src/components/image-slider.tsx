'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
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
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, direction: 'rtl' });
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [showFullscreen, setShowFullscreen] = useState(false);

  const scrollPrev = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on('select', onSelect);
    return () => {
      emblaApi.off('select', onSelect);
    };
  }, [emblaApi, onSelect]);

  if (images.length === 0) return null;

  return (
    <div className={cn('relative', className)}>
      <div className="overflow-hidden rounded-lg" ref={emblaRef}>
        <div className="flex">
          {images.map((image, index) => (
            <div
              key={image.url}
              className="relative flex-[0_0_100%] min-w-0 aspect-video cursor-pointer"
              onClick={() => setShowFullscreen(true)}
            >
              <Image
                src={`${process.env.NEXT_PUBLIC_STRAPI_API_URL}${image.url}`}
                alt={image.alternativeText || ''}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 80vw, 896px"
              />
            </div>
          ))}
        </div>
      </div>

      {images.length > 1 && (
        <>
          <Button
            variant="ghost"
            size="icon"
            className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 text-white hover:bg-black/70"
            onClick={scrollPrev}
          >
            <ChevronLeft className="w-6 h-6" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 text-white hover:bg-black/70"
            onClick={scrollNext}
          >
            <ChevronRight className="w-6 h-6" />
          </Button>

          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
            {images.map((_, index) => (
              <button
                key={index}
                className={cn(
                  'w-2 h-2 rounded-full transition-colors',
                  index === selectedIndex ? 'bg-white' : 'bg-white/50'
                )}
                onClick={() => emblaApi?.scrollTo(index)}
                aria-label={`رفتن به اسلاید ${index + 1}`}
              />
            ))}
          </div>
        </>
      )}

      {showFullscreen && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-90 flex items-center justify-center">
          <button
            onClick={() => setShowFullscreen(false)}
            className="absolute top-4 right-4 text-white hover:text-gray-300"
            aria-label="بستن"
          >
            <X className="w-8 h-8" />
          </button>

          <div className="relative w-full h-full max-w-7xl max-h-[90vh] mx-4">
            <div className="relative w-full h-full">
              <Image
                src={`${process.env.NEXT_PUBLIC_STRAPI_API_URL}${images[selectedIndex].url}`}
                alt={images[selectedIndex].alternativeText || ''}
                fill
                className="object-contain"
                priority
              />
            </div>

            {images.length > 1 && (
              <>
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/50 text-white hover:bg-black/70"
                  onClick={scrollPrev}
                >
                  <ChevronLeft className="w-6 h-6" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/50 text-white hover:bg-black/70"
                  onClick={scrollNext}
                >
                  <ChevronRight className="w-6 h-6" />
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
} 