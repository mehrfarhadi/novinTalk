"use client";

import Image from 'next/image';
import { Download, FileText, Play, ChevronLeft, ChevronRight, X, Maximize2, Pause } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { MarkdownContent } from './markdown-content';
import { type Block } from '@/lib/api/articles';
import { useState, useRef } from 'react';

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
  const apiUrl = process.env.NEXT_PUBLIC_STRAPI_API_URL || 'http://localhost:1337';
  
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
  
  if (url.startsWith('http')) {
    return url;
  }
  return `${apiUrl}${url}`;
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
        {currentItem.type === 'image' ? (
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
        )}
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
  const [isPlaying, setIsPlaying] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);
  
  const apiUrl = process.env.NEXT_PUBLIC_STRAPI_API_URL || 'http://localhost:1337';
  const mediaUrl = item.url.startsWith('http') ? item.url : `${apiUrl}${item.url}`;
  
  const handleImageClick = (e: React.MouseEvent) => {
    if (!isClickable || !onModalOpen) return;
    e.preventDefault();
    e.stopPropagation();
    onModalOpen();
  };

  const handleVideoPlayPause = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
        setIsPlaying(false);
        setShowControls(true);
      } else {
        videoRef.current.play();
        setIsPlaying(true);
        setShowControls(false);
        // Hide controls after 3 seconds
        setTimeout(() => setShowControls(false), 3000);
      }
    }
  };

  const handleVideoDoubleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onModalOpen) {
      onModalOpen();
    }
  };

  const handleVideoMouseEnter = () => {
    setShowControls(true);
  };

  const handleVideoMouseLeave = () => {
    if (isPlaying) {
      setTimeout(() => setShowControls(false), 1000);
    }
  };
  
  if (item.type === 'video') {
    return (
      <div 
        className="relative w-full h-96 rounded-lg overflow-hidden shadow-lg bg-black group"
        onMouseEnter={handleVideoMouseEnter}
        onMouseLeave={handleVideoMouseLeave}
      >
        <video
          ref={videoRef}
          className="w-full h-full object-cover cursor-pointer"
          muted={false}
          preload="metadata"
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onEnded={() => {
            setIsPlaying(false);
            setShowControls(true);
          }}
          onClick={handleVideoPlayPause}
          onDoubleClick={handleVideoDoubleClick}
          onError={(e) => {
            console.log('Video preview failed to load:', mediaUrl);
          }}
        >
          <source src={mediaUrl} type={item.mime || 'video/mp4'} />
          <source src={mediaUrl} type="video/webm" />
          <source src={mediaUrl} type="video/ogg" />
        </video>
        
        {/* Video Controls Overlay */}
        {showControls && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/20 transition-opacity duration-300">
            <button
              onClick={handleVideoPlayPause}
              className="bg-white/20 rounded-full p-6 hover:bg-white/30 transition-colors"
            >
              {isPlaying ? (
                <Pause className="w-16 h-16 text-white" />
              ) : (
                <Play className="w-16 h-16 text-white" />
              )}
            </button>
          </div>
        )}
        
        {/* Fullscreen Button */}
        {isClickable && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (onModalOpen) onModalOpen();
            }}
            className="absolute top-2 right-2 bg-black/50 rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <Maximize2 className="w-4 h-4 text-white" />
          </button>
        )}
      </div>
    );
  }
  
  return (
    <div 
      className={`relative w-full h-96 rounded-lg overflow-hidden shadow-lg group ${isClickable ? 'cursor-pointer' : ''}`}
      onClick={handleImageClick}
    >
      <Image
        src={mediaUrl}
        alt={item.alt || 'تصویر'}
        fill
        className="object-cover group-hover:scale-105 transition-transform duration-300"
        sizes="(max-width: 768px) 100vw, 80vw"
        unoptimized
        onError={(e) => {
          console.log('Image failed to load:', mediaUrl);
        }}
      />
      {isClickable && (
        <>
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
          <div className="absolute top-2 right-2 bg-black/50 rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <Maximize2 className="w-4 h-4 text-white" />
          </div>
        </>
      )}
    </div>
  );
};

// Simple Slider Component
const SimpleSlider = ({ items }: { items: MediaItem[] }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalIndex, setModalIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [currentX, setCurrentX] = useState(0);
  const [dragThreshold] = useState(50);
  
  if (!items || items.length === 0) return null;
  
  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % items.length);
  };
  
  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + items.length) % items.length);
  };

  const openModal = (index: number) => {
    console.log('Opening modal for index:', index, 'item:', items[index]);
    setModalIndex(index);
    setModalOpen(true);
  };

  const closeModal = () => {
    console.log('Closing modal');
    setModalOpen(false);
  };

  const nextModal = () => {
    setModalIndex((prev) => (prev + 1) % items.length);
  };

  const prevModal = () => {
    setModalIndex((prev) => (prev - 1 + items.length) % items.length);
  };

  // Touch/Mouse handlers for swipe
  const handleStart = (clientX: number, e: any) => {
    // Don't start drag if clicking on navigation buttons or video controls
    if (e.target.closest('button') || e.target.tagName === 'VIDEO') return;
    
    setIsDragging(true);
    setStartX(clientX);
    setCurrentX(clientX);
  };

  const handleMove = (clientX: number) => {
    if (!isDragging) return;
    setCurrentX(clientX);
  };

  const handleEnd = () => {
    if (!isDragging) return;
    
    const diff = startX - currentX;
    
    if (Math.abs(diff) > dragThreshold) {
      if (diff > 0) {
        nextSlide(); // swipe left -> next
      } else {
        prevSlide(); // swipe right -> prev
      }
    }
    
    setIsDragging(false);
    setStartX(0);
    setCurrentX(0);
  };

  // Mouse events
  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    handleStart(e.clientX, e);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    handleMove(e.clientX);
  };

  const handleMouseUp = () => {
    handleEnd();
  };

  // Touch events
  const handleTouchStart = (e: React.TouchEvent) => {
    handleStart(e.touches[0].clientX, e);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    handleMove(e.touches[0].clientX);
  };

  const handleTouchEnd = () => {
    handleEnd();
  };
  
  return (
    <>
      <div className="relative w-full">
        {/* Main Media with swipe support */}
        <div 
          className="relative select-none"
          onMouseDown={handleMouseDown}
          onMouseMove={isDragging ? handleMouseMove : undefined}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <SimpleMedia 
            item={items[currentIndex]} 
            onModalOpen={() => openModal(currentIndex)}
            isClickable={!isDragging}
          />
        </div>
        
        {/* Navigation Buttons */}
        {items.length > 1 && (
          <>
            <button
              onClick={(e) => {
                e.stopPropagation();
                prevSlide();
              }}
              className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black/60 text-white p-3 rounded-full hover:bg-black/80 transition-colors z-10"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                nextSlide();
              }}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black/60 text-white p-3 rounded-full hover:bg-black/80 transition-colors z-10"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </>
        )}
        
        {/* Dots Indicator */}
        {items.length > 1 && (
          <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-4">
            {items.map((_, index) => (
              <button
                key={index}
                onClick={(e) => {
                  e.stopPropagation();
                  setCurrentIndex(index);
                }}
                className={`w-4 h-4 rounded-full transition-all duration-300 ${
                  index === currentIndex 
                    ? 'bg-white scale-125' 
                    : 'bg-white/60 hover:bg-white/80'
                }`}
              />
            ))}
          </div>
        )}
      </div>
      
      {/* Thumbnails */}
      {items.length > 1 && (
        <div className="flex gap-3 mt-6 overflow-x-auto pb-2">
          {items.map((item, index) => (
            <button
              key={index}
              onClick={(e) => {
                e.stopPropagation();
                setCurrentIndex(index);
              }}
              className={`relative w-24 h-24 rounded-lg overflow-hidden flex-shrink-0 transition-all duration-300 ${
                index === currentIndex 
                  ? 'ring-4 ring-blue-500 scale-105' 
                  : 'hover:ring-2 hover:ring-blue-300'
              }`}
            >
              <SimpleMedia item={item} isClickable={false} />
            </button>
          ))}
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <MediaModal
          isOpen={modalOpen}
          onClose={closeModal}
          items={items}
          currentIndex={modalIndex}
          onNext={nextModal}
          onPrev={prevModal}
        />
      )}
    </>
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