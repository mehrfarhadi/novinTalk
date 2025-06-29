"use client";

import { Play } from 'lucide-react';

export function HeroVideo() {
  return (
    <section className="relative w-full h-[70vh] overflow-hidden bg-black">
      <video
        className="absolute inset-0 w-full h-full object-cover"
        autoPlay
        muted
        loop
        playsInline
        poster="/placeholder-article.jpg"
      >
        <source src="/hbc.mp4" type="video/mp4" />
        مرورگر شما از پخش ویدیو پشتیبانی نمی‌کند.
      </video>
      
      {/* Overlay */}
      <div className="absolute inset-0 bg-black/40" />
      
      {/* Content */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center text-white px-4">
          <h1 className="text-6xl md:text-8xl font-bold mb-10">
            دی جی لیزر
          </h1>
          <p className="text-xl  md:text-2xl mb-8 max-w-2xl mx-auto">
           ارائه دهنده آخرین تکنولوژی ماشین‌آلات لیزر در ایران
          </p>
        </div>
      </div>
    </section>
  );
} 