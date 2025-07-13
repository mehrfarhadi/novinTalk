"use client";

import { Play } from 'lucide-react';
import { useState, useRef } from 'react';

export function HeroVideo() {
  const [hasError, setHasError] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const handleVideoLoad = () => {
    console.log('Video loaded successfully');
  };

  const handleVideoError = (e: React.SyntheticEvent<HTMLVideoElement, Event>) => {
    setHasError(true);
    console.error('Video failed to load:', e);
  };

  return (
    <section className="relative w-full h-[70vh] overflow-hidden bg-black">
     
      
      {hasError && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/50 z-10">
          <div className="text-white text-lg">خطا در بارگذاری ویدیو</div>
        </div>
      )}
      
      <video
        ref={videoRef}
        className="absolute inset-0 w-full h-full object-cover"
        autoPlay
        muted
        loop
        playsInline
        poster="/placeholder-article.jpg"
        onLoadedData={handleVideoLoad}
        onError={handleVideoError}
      >
        <source src="/HBC.mp4" type="video/mp4" />
        مرورگر شما از پخش ویدیو پشتیبانی نمی‌کند.
      </video>
      
      {/* Overlay */}
      <div className="absolute inset-0 bg-black/40" />
      
      {/* Content */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center text-white px-4">
          <h1 className="text-6xl md:text-8xl font-bold mb-10">
            دیجی لیزر
          </h1>
          <p className="text-xl  md:text-2xl mb-8 max-w-2xl mx-auto">
           ارائه دهنده آخرین تکنولوژی ماشین‌آلات لیزر در ایران
          </p>
        </div>
      </div>
    </section>
  );
} 