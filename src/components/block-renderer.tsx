"use client";

import Image from 'next/image';
import { Download, FileText, Play, ChevronLeft, ChevronRight, X, Maximize2, Pause } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { MarkdownContent } from './markdown-content';
import { type Block } from '@/lib/api/articles';
import { useState, useRef, useEffect } from 'react';

interface BlockRendererProps {
  blocks: Block[];
}

interface MediaItem {
  url: string;
  type: 'image' | 'video';
  alt?: string;
  mime?: string;
}

const getImageUrl = (file: any): string => {
  const apiUrl = process.env.NEXT_PUBLIC_STRAPI_API_URL || 'https://strapi.dglaser.ir';
  
  if (!file) return '/images/placeholder.jpg';
  
  // Handle different possible structures
  let url = '';
  if (typeof file === 'string') {
    url = file;
  } else if (file.url) {
    url = file.url;
  } else if (file.data?.attributes?.url) {
    url = file.data.attributes.url;
  } else if (file.attributes?.url) {
    url = file.attributes.url;
  }
  
  if (!url) return '/images/placeholder.jpg';
  
  // If it's already a full URL, return it
  if (url.startsWith('http')) {
    return url;
  }
  
  // If it's a relative URL, construct the full URL
  const cleanUrl = url.startsWith('/') ? url.slice(1) : url;
  return `${apiUrl}/${cleanUrl}`;
};

const getFileData = (file: any) => {
  if (!file) return null;
  
  if (file.data?.attributes) {
    return file.data.attributes;
  } else if (file.attributes) {
    return file.attributes;
  } else if (file.url) {
    return file;
  }
  
  return file;
};

const getFileSize = (size: number): string => {
  if (!size) return 'نامشخص';
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
};

const isImage = (mime: string): boolean => {
  if (!mime) return false;
  return mime.startsWith('image/');
};

const isVideo = (mime: string): boolean => {
  if (!mime) return false;
  return mime.startsWith('video/');
};

// Modal Component for fullscreen view
const MediaModal = ({ 
  isOpen, 
  onClose, 
  items, 
  currentIndex, 
  onNext, 
  onPrev 
}: {
  isOpen: boolean;
  onClose: () => void;
  items: MediaItem[];
  currentIndex: number;
  onNext: () => void;
  onPrev: () => void;
}) => {
  if (!isOpen) return null;

  const currentItem = items[currentIndex];

  return (
    <div 
      className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center"
      onClick={onClose}
    >
      {/* Close Button */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
        className="absolute top-4 right-4 text-white hover:text-gray-300 z-10 bg-black/50 rounded-full p-2"
      >
        <X className="w-8 h-8" />
      </button>

      {/* Navigation Buttons */}
      {items.length > 1 && (
        <>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onPrev();
            }}
            className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white hover:text-gray-300 z-10 bg-black/50 rounded-full p-3"
          >
            <ChevronLeft className="w-8 h-8" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onNext();
            }}
            className="absolute right-4 top-1/2 transform -translate-y-1/2 text-white hover:text-gray-300 z-10 bg-black/50 rounded-full p-3"
          >
            <ChevronRight className="w-8 h-8" />
          </button>
        </>
      )}

      {/* Media Content */}
      <div 
        className="max-w-[95vw] max-h-[95vh] relative flex items-center justify-center"
        onClick={(e) => e.stopPropagation()}
      >
        {currentItem && (currentItem.type === 'image' ? (
          <Image
            src={currentItem.url}
            alt={currentItem.alt || 'تصویر'}
            width={1200}
            height={800}
            className="max-w-full max-h-full object-contain"
            unoptimized
            onError={(e) => {
              console.log('Modal image failed to load:', currentItem.url);
            }}
          />
        ) : (
          <video
            controls
            autoPlay
            className="max-w-full max-h-full"
            onError={(e) => {
              console.log('Modal video failed to load:', currentItem.url);
            }}
          >
            <source src={currentItem.url} type={currentItem.mime || 'video/mp4'} />
            <source src={currentItem.url} type="video/webm" />
            <source src={currentItem.url} type="video/ogg" />
            مرورگر شما از پخش ویدیو پشتیبانی نمی‌کند.
          </video>
        ))}
      </div>

      {/* Counter */}
      {items.length > 1 && (
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 text-white bg-black/50 px-4 py-2 rounded-full">
          {currentIndex + 1} از {items.length}
        </div>
      )}
    </div>
  );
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

// Simple Media Component
const SimpleMedia = ({ 
  item, 
  onModalOpen,
  isClickable = true
}: { 
  item: MediaItem; 
  onModalOpen?: () => void;
  isClickable?: boolean;
}) => {
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [showControls, setShowControls] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const handleImageClick = (e: React.MouseEvent) => {
    if (isClickable) {
      e.stopPropagation();
      onModalOpen?.();
    }
  };

  const handleVideoPlayPause = (e: React.MouseEvent) => {
    e.stopPropagation();
    const video = videoRef.current;
    if (video) {
      if (video.paused) {
        video.play();
        setIsVideoPlaying(true);
      } else {
        video.pause();
        setIsVideoPlaying(false);
      }
    }
  };

  const handleVideoDoubleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isClickable) {
      onModalOpen?.();
    }
  };

  const handleVideoMouseEnter = () => {
    setShowControls(true);
  };

  const handleVideoMouseLeave = () => {
    setShowControls(false);
  };

  if (item.type === 'image') {
    return (
      <div 
        className="relative w-full h-full cursor-pointer group"
        onClick={handleImageClick}
      >
        <Image
          src={getImageUrl(item.url)}
          alt={item.alt || 'تصویر'}
          fill
          className="object-cover transition-transform duration-700 group-hover:scale-105"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 80vw, 896px"
          unoptimized={process.env.NODE_ENV === 'production'}
          onError={(e) => {
            console.error('Image failed to load:', getImageUrl(item.url));
            const target = e.target as HTMLImageElement;
            target.src = '/images/placeholder.jpg';
          }}
        />
        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        
        {/* Zoom Icon */}
        {isClickable && (
          <div className="absolute top-4 left-4 opacity-0 group-hover:opacity-100 transition-all duration-300">
            <div className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-full p-2">
              <Maximize2 className="w-4 h-4 text-gray-700 dark:text-gray-300" />
            </div>
          </div>
        )}
      </div>
    );
  } else {
    return (
      <div 
        className="relative w-full h-full cursor-pointer group"
        onMouseEnter={handleVideoMouseEnter}
        onMouseLeave={handleVideoMouseLeave}
        onDoubleClick={handleVideoDoubleClick}
      >
        <video
          ref={videoRef}
          className="w-full h-full object-cover"
          muted
          loop
          playsInline
          onClick={handleVideoPlayPause}
          onLoadedData={() => {
            console.log('Video loaded successfully:', item.url);
          }}
          onError={(e) => {
            console.log('Video failed to load:', item.url);
          }}
        >
          <source src={getImageUrl(item.url)} type={item.mime || 'video/mp4'} />
          <source src={getImageUrl(item.url)} type="video/webm" />
          <source src={getImageUrl(item.url)} type="video/ogg" />
          مرورگر شما از پخش ویدیو پشتیبانی نمی‌کند.
        </video>
        
        {/* Video Controls Overlay */}
        <div className={`absolute inset-0 bg-black/30 flex items-center justify-center transition-opacity duration-300 ${
          showControls ? 'opacity-100' : 'opacity-0'
        }`}>
          <button
            onClick={handleVideoPlayPause}
            className="bg-white/90 text-gray-900 p-4 rounded-full hover:bg-white transition-colors"
          >
            {isVideoPlaying ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8" />}
          </button>
        </div>

        {/* Fullscreen Icon */}
        {isClickable && (
          <div className="absolute top-4 left-4 opacity-0 group-hover:opacity-100 transition-all duration-300">
            <div className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-full p-2">
              <Maximize2 className="w-4 h-4 text-gray-700 dark:text-gray-300" />
            </div>
          </div>
        )}
      </div>
    );
  }
};

// Simple Working Slider
const SimpleSlider = ({ items }: { items: MediaItem[] }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalIndex, setModalIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [touchStart, setTouchStart] = useState(0);
  const [touchEnd, setTouchEnd] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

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
    <div className="w-full max-w-4xl mx-auto">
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
                src={getImageUrl(currentItem.url)}
                alt={currentItem.alt || `تصویر ${currentIndex + 1}`}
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
                poster={getImageUrl(currentItem.url)}
              >
                <source src={getImageUrl(currentItem.url)} type={currentItem.mime || 'video/mp4'} />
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
                    src={getImageUrl(item.url)}
                    alt={item.alt || `تصویر ${index + 1}`}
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
                src={getImageUrl(items[modalIndex]?.url || '')}
                alt={items[modalIndex]?.alt || `تصویر ${modalIndex + 1}`}
                fill
                className="object-contain"
                priority
                unoptimized={process.env.NODE_ENV === 'production'}
                onError={(e) => {
                  console.error('Modal image failed to load:', getImageUrl(items[modalIndex]?.url || ''));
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
                <source src={getImageUrl(items[modalIndex].url)} type={items[modalIndex].mime || 'video/mp4'} />
                مرورگر شما از پخش ویدیو پشتیبانی نمی‌کند.
              </video>
            ))}
          </div>

          {/* Info */}
          <div className="absolute bottom-4 left-4 right-4 bg-black/60 backdrop-blur-sm text-white p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                {items[modalIndex] && (
                  <>
                    <h3 className="font-bold text-lg mb-1">
                      {items[modalIndex].alt || `تصویر ${modalIndex + 1}`}
                    </h3>
                    <p className="text-gray-300 text-sm">
                      {modalIndex + 1} از {items.length} {items[modalIndex].type === 'image' ? 'تصویر' : 'ویدیو'}
                    </p>
                  </>
                )}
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

// Extract media items from block data
const extractMediaItems = (block: any): MediaItem[] => {
  const items: MediaItem[] = [];
  
  // Try different possible structures
  const files = block.files || block.media || (block.file ? [block.file] : []);
  
  for (const file of files) {
    let url = '';
    let mime = '';
    let alt = '';
    
    if (file?.url) {
      url = file.url;
      mime = file.mime || '';
      alt = file.alternativeText || file.caption || '';
    } else if (file?.data?.attributes) {
      url = file.data.attributes.url;
      mime = file.data.attributes.mime || '';
      alt = file.data.attributes.alternativeText || file.data.attributes.caption || '';
    } else if (file?.attributes) {
      url = file.attributes.url;
      mime = file.attributes.mime || '';
      alt = file.attributes.alternativeText || file.attributes.caption || '';
    }
    
    if (url) {
      items.push({
        url,
        type: getMediaType(url, mime),
        alt,
        mime
      });
    }
  }
  
  return items;
};

export function BlockRenderer({ blocks }: BlockRendererProps) {
  if (!blocks || blocks.length === 0) {
    return (
      <div className="text-center py-12 text-gray-600 dark:text-gray-400">
        محتوای مقاله در دسترس نیست.
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {blocks.map((block, index) => {
        console.log('Processing block:', block);
        
        switch (block.__component) {
          case 'shared.rich-text':
            return (
              <div key={block.id || index} className="prose prose-lg max-w-none dark:prose-invert">
                <MarkdownContent content={block.body || ''} />
              </div>
            );

          case 'shared.quote':
            return (
              <div key={block.id || index} className="my-8">
                <blockquote className="border-r-4 border-blue-500 bg-gray-50 dark:bg-gray-800 p-6 rounded-lg">
                  <p className="text-lg italic text-gray-700 dark:text-gray-300 mb-4">
                    "{block.body}"
                  </p>
                  {block.title && (
                    <cite className="text-sm font-medium text-gray-600 dark:text-gray-400">
                      — {block.title}
                    </cite>
                  )}
                </blockquote>
              </div>
            );

          case 'shared.media':
            const mediaItems = extractMediaItems(block);
            
            if (mediaItems.length === 0) {
              return (
                <div key={block.id || index} className="my-8 p-4 border border-gray-200 rounded-lg bg-gray-50">
                  <p className="text-center text-gray-600">
                    مدیا یافت نشد - ID: {block.id}
                  </p>
                </div>
              );
            }
            
            return (
              <div key={block.id || index} className="my-8">
                <SimpleSlider items={mediaItems} />
              </div>
            );

          case 'shared.slider':
            const sliderItems = extractMediaItems(block);
            
            if (sliderItems.length === 0) {
              return (
                <div key={block.id || index} className="my-8 p-4 border border-gray-200 rounded-lg bg-gray-50">
                  <p className="text-center text-gray-600">
                    اسلایدر یافت نشد - ID: {block.id}
                  </p>
                </div>
              );
            }
            
            return (
              <div key={block.id || index} className="my-8">
                <SimpleSlider items={sliderItems} />
              </div>
            );

          case 'shared.seo':
            return null;

          default:
            return (
              <div key={block.id || index} className="my-8 p-4 border border-yellow-200 rounded-lg bg-yellow-50">
                <p className="text-center text-yellow-600">
                  بلاک ناشناخته: {block.__component}
                </p>
              </div>
            );
        }
      })}
    </div>
  );
} 