"use client";

import Image from 'next/image';
import { Download, FileText, Play, ChevronLeft, ChevronRight, X, Maximize2, Pause } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState, useRef, useEffect } from 'react';

interface MediaItem {
  url: string;
  type: 'image' | 'video';
  alt?: string;
  mime?: string;
}

interface ProductGallerySliderProps {
  images: string[];
  deviceName?: string;
  className?: string;
}

const getImageUrl = (file: any): string => {
  if (!file) return '/placeholder-device.svg';
  
  // If it's already a full URL, return as is
  if (typeof file === 'string') {
    if (file.startsWith('http')) {
      return file;
    }
    if (file.startsWith('/uploads/')) {
      return file;
    }
    const apiUrl = process.env.NEXT_PUBLIC_STRAPI_API_URL || 'https://strapi.dglaser.ir';
    return `${apiUrl}${file}`;
  }
  
  // Handle different possible structures
  let url = '';
  if (file.url) {
    url = file.url;
  } else if (file.data?.attributes?.url) {
    url = file.data.attributes.url;
  } else if (file.attributes?.url) {
    url = file.attributes.url;
  } else if (file.imageAddress) {
    url = file.imageAddress;
  } else if (file.mediaUrl) {
    url = file.mediaUrl;
  }
  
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

// Get media type from URL or mime
const getMediaType = (url: string, mime?: string): 'image' | 'video' => {
  if (mime) {
    if (mime.startsWith('video/')) return 'video';
    if (mime.startsWith('image/')) return 'image';
  }
  
  const videoExtensions = ['.mp4', '.webm', '.ogg', '.avi', '.mov', '.mkv'];
  const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg'];
  
  const lowerUrl = url.toLowerCase();
  
  if (videoExtensions.some(ext => lowerUrl.includes(ext))) return 'video';
  if (imageExtensions.some(ext => lowerUrl.includes(ext))) return 'image';
  
  return 'image'; // default
};

// Simple Working Slider
const ProductGallerySlider = ({ images, deviceName = 'محصول', className = '' }: ProductGallerySliderProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalIndex, setModalIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [touchStart, setTouchStart] = useState(0);
  const [touchEnd, setTouchEnd] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  // Convert images to MediaItem format
  const items: MediaItem[] = images.map((image, index) => ({
    url: image,
    type: getMediaType(image),
    alt: `${deviceName} - تصویر ${index + 1}`,
  }));

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % items.length);
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + items.length) % items.length);
  };

  const goToSlide = (index: number) => {
    setCurrentIndex(index);
  };

  const openModal = (index: number) => {
    if (!isDragging) {
      setModalIndex(index);
      setModalOpen(true);
      setIsAutoPlaying(false);
    }
  };

  const closeModal = () => {
    setModalOpen(false);
    setIsAutoPlaying(true);
  };

  const nextModal = () => {
    setModalIndex((prev) => (prev + 1) % items.length);
  };

  const prevModal = () => {
    setModalIndex((prev) => (prev - 1 + items.length) % items.length);
  };

  // Touch handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.targetTouches[0]) {
      setTouchStart(e.targetTouches[0].clientX);
    }
    setIsDragging(false);
    setIsAutoPlaying(false);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.targetTouches[0]) {
      setTouchEnd(e.targetTouches[0].clientX);
    }
    setIsDragging(true);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > 50;
    const isRightSwipe = distance < -50;

    if (isLeftSwipe) {
      nextSlide();
    } else if (isRightSwipe) {
      prevSlide();
    }
    
    setIsDragging(false);
    setTimeout(() => setIsAutoPlaying(true), 2000);
  };

  // Auto-play
  useEffect(() => {
    if (!isAutoPlaying || items.length <= 1 || modalOpen) return;
    
    const interval = setInterval(nextSlide, 5000);
    return () => clearInterval(interval);
  }, [isAutoPlaying, items.length, modalOpen]);

  if (items.length === 0) return null;

  // Get current item
  const currentItem = items[currentIndex];

  return (
    <div className={`w-full max-w-4xl mx-auto ${className}`}>
      {/* Main Slider - Show only current image */}
      <div 
        className="relative group mb-6"
        onMouseEnter={() => setIsAutoPlaying(false)}
        onMouseLeave={() => setIsAutoPlaying(true)}
      >
        <div className="relative w-full h-[400px] md:h-[500px] lg:h-[600px] rounded-3xl overflow-hidden shadow-2xl bg-gray-100 dark:bg-gray-800">
          {/* Current Image Container */}
          <div
            className="relative w-full h-full cursor-pointer"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onClick={() => openModal(currentIndex)}
          >
            {currentItem && (currentItem.type === 'image' ? (
              <Image
                src={currentItem.url}
                alt={currentItem.alt || `${deviceName} - تصویر ${currentIndex + 1}`}
                fill
                className="object-cover transition-transform duration-500 hover:scale-105"
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 90vw, 1024px"
                priority
                unoptimized
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = '/images/placeholder.jpg';
                }}
              />
            ) : (
              <video
                className="w-full h-full object-cover"
                muted
                loop
                playsInline
                poster={currentItem?.url}
              >
                <source src={currentItem?.url} type={currentItem?.mime || 'video/mp4'} />
              </video>
            ))}
            
            {/* Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-black/20 opacity-0 hover:opacity-100 transition-opacity duration-300" />
            
            {/* Zoom Icon */}
            <div className="absolute top-6 left-6 opacity-0 group-hover:opacity-100 transition-all duration-300 z-10">
              <div className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-full p-3 shadow-lg">
                <Maximize2 className="w-5 h-5 text-gray-700 dark:text-gray-300" />
              </div>
            </div>
          </div>

          {/* Navigation Arrows */}
          {items.length > 1 && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  prevSlide();
                }}
                className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm text-gray-700 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-800 p-3 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-300 hover:scale-110 z-20"
                aria-label="تصویر قبلی"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  nextSlide();
                }}
                className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm text-gray-700 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-800 p-3 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-300 hover:scale-110 z-20"
                aria-label="تصویر بعدی"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            </>
          )}

          {/* Counter */}
          {items.length > 1 && (
            <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-sm text-white px-3 py-1 rounded-full text-sm font-medium z-20">
              {currentIndex + 1} / {items.length}
            </div>
          )}

          {/* Progress Bar */}
          {isAutoPlaying && items.length > 1 && (
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/20 z-10">
              <div 
                className="h-full bg-white transition-all duration-100 ease-linear"
                style={{
                  width: `${((Date.now() % 5000) / 5000) * 100}%`,
                }}
              />
            </div>
          )}
        </div>

        {/* Dots */}
        {items.length > 1 && (
          <div className="flex justify-center mt-4 gap-2">
            {items.map((_, index) => (
              <button
                key={index}
                onClick={() => goToSlide(index)}
                className={`w-3 h-3 rounded-full transition-all duration-300 ${
                  index === currentIndex 
                    ? 'bg-primary scale-125 shadow-lg' 
                    : 'bg-gray-300 dark:bg-gray-600 hover:bg-gray-400 dark:hover:bg-gray-500'
                }`}
                aria-label={`رفتن به تصویر ${index + 1}`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Thumbnails */}
      {items.length > 1 && (
        <div className="w-full">
          <h4 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4 text-center">
            تصاویر بیشتر ({items.length} تصویر)
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {items.map((item, index) => (
              <button
                key={index}
                onClick={() => goToSlide(index)}
                className={`relative aspect-square rounded-lg overflow-hidden transition-all duration-300 ${
                  index === currentIndex 
                    ? 'ring-3 ring-primary shadow-lg scale-105' 
                    : 'hover:ring-2 hover:ring-primary/50 hover:shadow-md hover:scale-102'
                }`}
              >
                {item.type === 'image' ? (
                  <Image
                    src={item.url}
                    alt={item.alt || `${deviceName} - تصویر ${index + 1}`}
                    fill
                    className="object-cover"
                    sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, 16vw"
                    unoptimized
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = '/images/placeholder.jpg';
                    }}
                  />
                ) : (
                  <div className="relative w-full h-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                    <Play className="w-6 h-6 text-gray-500 dark:text-gray-400" />
                  </div>
                )}
                
                {/* Current indicator */}
                {index === currentIndex && (
                  <div className="absolute inset-0 bg-primary/20 border-2 border-primary" />
                )}
                
                {/* Number */}
                <div className="absolute top-1 right-1 bg-black/70 text-white text-xs px-1.5 py-0.5 rounded font-medium">
                  {index + 1}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <div 
          className="fixed inset-0 bg-black/95 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={closeModal}
        >
          {/* Close */}
          <button
            onClick={closeModal}
            className="absolute top-4 right-4 z-10 bg-white/10 backdrop-blur-sm text-white hover:bg-white/20 rounded-full p-2 transition-all duration-300"
            aria-label="بستن"
          >
            <X className="w-6 h-6" />
          </button>

          {/* Navigation */}
          {items.length > 1 && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  prevModal();
                }}
                className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/10 backdrop-blur-sm text-white hover:bg-white/20 rounded-full p-3 transition-all duration-300 z-10"
                aria-label="تصویر قبلی"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  nextModal();
                }}
                className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/10 backdrop-blur-sm text-white hover:bg-white/20 rounded-full p-3 transition-all duration-300 z-10"
                aria-label="تصویر بعدی"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            </>
          )}

          {/* Content */}
          <div 
            className="relative w-full h-full max-w-6xl max-h-[90vh] flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            {items[modalIndex] && (items[modalIndex].type === 'image' ? (
              <Image
                src={items[modalIndex].url}
                alt={items[modalIndex].alt || `${deviceName} - تصویر ${modalIndex + 1}`}
                fill
                className="object-contain"
                priority
                unoptimized
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = '/images/placeholder.jpg';
                }}
              />
            ) : (
              <video
                controls
                autoPlay
                className="max-w-full max-h-full"
              >
                <source src={items[modalIndex]?.url} type={items[modalIndex]?.mime || 'video/mp4'} />
                مرورگر شما از پخش ویدیو پشتیبانی نمی‌کند.
              </video>
            ))}
          </div>

          {/* Info */}
          <div className="absolute bottom-4 left-4 right-4 bg-black/60 backdrop-blur-sm text-white p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-lg mb-1">
                  {items[modalIndex]?.alt || `${deviceName} - تصویر ${modalIndex + 1}`}
                </h3>
                <p className="text-gray-300 text-sm">
                  {modalIndex + 1} از {items.length} {items[modalIndex]?.type === 'image' ? 'تصویر' : 'ویدیو'}
                </p>
              </div>
              
              {/* Dots */}
              {items.length > 1 && (
                <div className="flex gap-1">
                  {items.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setModalIndex(index)}
                      className={`w-2 h-2 rounded-full transition-all duration-300 ${
                        index === modalIndex 
                          ? 'bg-white scale-125' 
                          : 'bg-white/50 hover:bg-white/75'
                      }`}
                      aria-label={`رفتن به تصویر ${index + 1}`}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductGallerySlider; 