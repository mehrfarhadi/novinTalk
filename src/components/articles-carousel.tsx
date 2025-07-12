"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, Calendar, User, Eye, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { formatDate } from '@/lib/utils';
import { type Article } from '@/lib/api/articles';
import { Badge } from '@/components/ui/badge';

interface ArticlesCarouselProps {
  articles: Article[];
}

export function ArticlesCarousel({ articles }: ArticlesCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [itemsPerView, setItemsPerView] = useState(4);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  // Responsive items per view
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 640) {
        setItemsPerView(1);
      } else if (window.innerWidth < 768) {
        setItemsPerView(2);
      } else if (window.innerWidth < 1024) {
        setItemsPerView(3);
      } else {
        setItemsPerView(4);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const maxIndex = Math.max(0, articles.length - itemsPerView);

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
  };

  // Auto-slide with pause on hover
  useEffect(() => {
    if (!isAutoPlaying) return;
    
    const interval = setInterval(nextSlide, 4000);
    return () => clearInterval(interval);
  }, [maxIndex, isAutoPlaying]);

  const getImageUrl = (article: Article): string => {
    if (article.cover?.url) {
      if (article.cover.url.startsWith('http')) {
        return article.cover.url;
      }
      return `${process.env.NEXT_PUBLIC_STRAPI_API_URL || 'https://strapi.dglaser.ir'}${article.cover.url}`;
    }
    return '/placeholder-article.jpg';
  };

  if (articles.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">📝</div>
        <p className="text-gray-500 dark:text-gray-400">هیچ مقاله‌ای یافت نشد</p>
      </div>
    );
  }

  return (
    <div 
      className="relative group"
      onMouseEnter={() => setIsAutoPlaying(false)}
      onMouseLeave={() => setIsAutoPlaying(true)}
    >
      {/* Navigation Buttons */}
      {articles.length > itemsPerView && (
        <>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={prevSlide}
            className="absolute right-0 top-1/2 -translate-y-1/2 z-20 bg-white dark:bg-gray-800 shadow-xl rounded-full p-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-300 opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0"
            aria-label="مقاله قبلی"
          >
            <ChevronRight className="w-6 h-6 text-gray-700 dark:text-gray-300" />
          </motion.button>
          
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={nextSlide}
            className="absolute left-0 top-1/2 -translate-y-1/2 z-20 bg-white dark:bg-gray-800 shadow-xl rounded-full p-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-300 opacity-0 group-hover:opacity-100 translate-x-2 group-hover:translate-x-0"
            aria-label="مقاله بعدی"
          >
            <ChevronLeft className="w-6 h-6 text-gray-700 dark:text-gray-300" />
          </motion.button>
        </>
      )}

      {/* Carousel Container */}
      <div className="overflow-hidden rounded-2xl bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 p-6">
        <motion.div 
          className="flex gap-6 transition-transform duration-500 ease-out"
          style={{
            transform: `translateX(-${currentIndex * (100 / itemsPerView)}%)`,
          }}
          dir="ltr"
        >
          <AnimatePresence>
            {articles.map((article, index) => {
              const imageUrl = getImageUrl(article);
              const isVisible = index >= currentIndex && index < currentIndex + itemsPerView;

              return (
                <motion.div
                  key={article.documentId}
                  className="flex-shrink-0"
                  style={{ width: `${100 / itemsPerView}%` }}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ 
                    opacity: isVisible ? 1 : 0.7, 
                    y: 0,
                    scale: isVisible ? 1 : 0.95
                  }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                >
                  <Link
                    href={`/articles/${article.slug}`}
                    className="group/card block bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 overflow-hidden h-full border border-gray-200 dark:border-gray-700 hover:border-primary/50"
                  >
                    {/* Image Container */}
                    <div className="relative h-48 overflow-hidden">
                      <Image
                        src={imageUrl}
                        alt={article.title}
                        fill
                        className="object-cover group-hover/card:scale-110 transition-transform duration-700"
                        sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                      />
                      
                      {/* Gradient Overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent opacity-0 group-hover/card:opacity-100 transition-opacity duration-300" />
                      
                      {/* Category Badge */}
                      {article.category && (
                        <div className="absolute top-4 right-4">
                          <Badge className="bg-primary/90 text-primary-foreground backdrop-blur-sm">
                            {article.category.name}
                          </Badge>
                        </div>
                      )}
                      
                      {/* Read More Button */}
                      <div className="absolute bottom-4 left-4 opacity-0 group-hover/card:opacity-100 transition-all duration-300 transform translate-y-2 group-hover/card:translate-y-0">
                        <span className="bg-white dark:bg-gray-800 text-gray-900 dark:text-white px-4 py-2 rounded-full text-sm font-medium shadow-lg">
                          مطالعه کامل
                        </span>
                      </div>
                    </div>
                    
                    {/* Content */}
                    <div className="p-5" dir="rtl">
                      <h3 className="font-bold text-lg mb-3 line-clamp-2 group-hover/card:text-primary transition-colors duration-300 leading-relaxed">
                        {article.title}
                      </h3>
                      
                      {/* Description */}
                      {article.description && (
                        <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2 leading-relaxed">
                          {article.description}
                        </p>
                      )}
                      
                      {/* Meta Information */}
                      <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 pt-3 border-t border-gray-100 dark:border-gray-700">
                        <div className="flex items-center gap-3">
                          {article.author && (
                            <div className="flex items-center gap-1">
                              <User className="w-3 h-3" />
                              <span className="truncate max-w-20">{article.author.name}</span>
                            </div>
                          )}
                          
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            <span>{formatDate(article.publishedAt)}</span>
                          </div>
                        </div>
                        
                        {article.viewCount && (
                          <div className="flex items-center gap-1">
                            <Eye className="w-3 h-3" />
                            <span>{article.viewCount.toLocaleString('fa-IR')}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Dots Indicator */}
      {articles.length > itemsPerView && (
        <div className="flex justify-center mt-8 gap-2">
          {Array.from({ length: maxIndex + 1 }).map((_, index) => (
            <motion.button
              key={index}
              whileHover={{ scale: 1.2 }}
              whileTap={{ scale: 0.8 }}
              onClick={() => setCurrentIndex(index)}
              className={`w-3 h-3 rounded-full transition-all duration-300 ${
                index === currentIndex 
                  ? 'bg-primary shadow-lg scale-110' 
                  : 'bg-gray-300 dark:bg-gray-600 hover:bg-gray-400 dark:hover:bg-gray-500'
              }`}
              aria-label={`رفتن به اسلاید ${index + 1}`}
            />
          ))}
        </div>
      )}

      {/* Progress Bar */}
      {isAutoPlaying && articles.length > itemsPerView && (
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-primary rounded-full"
            initial={{ width: "0%" }}
            animate={{ width: "100%" }}
            transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
          />
        </div>
      )}
    </div>
  );
} 