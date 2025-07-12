"use client";

import { useEffect, useState, useCallback } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { motion } from "framer-motion";
import Image from "next/image";
import { ChevronRight, ChevronLeft } from "lucide-react";

const partners = [
  {
    id: 1,
    logo: "/c1.png",
    alt: "لوگوی شرکت دیجی لیزر"
  },
  {
    id: 2,
    logo: "/c2.png",
    alt: "لوگوی شرکت همکار ۲"
  },
  {
    id: 3,
    logo: "/c3.jpg",
    alt: "لوگوی شرکت همکار ۳"
  },
  {
    id: 4,
    logo: "/c4.png",
    alt: "لوگوی شرکت همکار ۴"
  },
  {
    id: 5,
    logo: "/c5.png",
    alt: "لوگوی شرکت همکار ۵"
  }
];

export function PartnersCarousel() {
  const [emblaRef, embla] = useEmblaCarousel({
    align: "center",
    loop: true,
    direction: "rtl",
    slidesToScroll: 1,
    containScroll: "trimSnaps"
  });
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [slidesInView, setSlidesInView] = useState(1);

  // انتخاب اسلاید
  const onSelect = useCallback(() => {
    if (!embla) return;
    setSelectedIndex(embla.selectedScrollSnap());
  }, [embla]);

  // تعداد دات‌ها بر اساس تعداد اسلاید/اسلایدهای قابل مشاهده
  useEffect(() => {
    if (!embla) return;
    embla.on("select", onSelect);
    setSlidesInView(embla.scrollSnapList().length);
    onSelect();
    return () => {
      if (embla) {
        embla.off("select", onSelect);
      }
    };
  }, [embla, onSelect]);

  // جابه‌جایی به اسلاید خاص
  const scrollTo = useCallback((idx: number) => {
    if (embla) embla.scrollTo(idx);
  }, [embla]);

  // دکمه‌های قبل و بعد
  const scrollPrev = () => embla && embla.scrollPrev();
  const scrollNext = () => embla && embla.scrollNext();

  return (
    <section className="py-16 lg:py-20">
      <div className="container mx-auto px-4">
        {/* Header */}
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">
            شرکت‌های همکار ما
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            با همکاری با برترین شرکت‌های داخلی و بین‌المللی، بهترین خدمات را ارائه می‌دهیم.
          </p>
        </motion.div>

        {/* Carousel */}
        <div className="relative max-w-4xl mx-auto">
          {/* Navigation Buttons */}
          <button
            aria-label="اسلاید قبلی"
            className="absolute top-1/2 right-0 -translate-y-1/2 z-10 bg-white shadow-lg rounded-full p-2 border border-primary/20 hover:bg-primary/10 transition hidden md:block"
            onClick={scrollNext}
            type="button"
          >
            <ChevronRight className="w-6 h-6 text-primary" />
          </button>
          <button
            aria-label="اسلاید بعدی"
            className="absolute top-1/2 left-0 -translate-y-1/2 z-10 bg-white shadow-lg rounded-full p-2 border border-primary/20 hover:bg-primary/10 transition hidden md:block"
            onClick={scrollPrev}
            type="button"
          >
            <ChevronLeft className="w-6 h-6 text-primary" />
          </button>

          {/* Embla */}
          <div className="embla overflow-hidden rounded-2xl shadow-xl" ref={emblaRef}>
            <div className="embla__container flex gap-4">
              {partners.map((partner, index) => (
                <motion.div
                  key={partner.id}
                  className="embla__slide flex-[0_0_80%] md:flex-[0_0_32%] min-w-0"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.09 }}
                >
                  <div className="bg-white rounded-xl p-6 shadow-md hover:shadow-xl transition-all duration-300 group h-full flex items-center justify-center">
                    <div className="aspect-[3/2] w-full relative bg-gray-50 rounded-lg overflow-hidden flex items-center justify-center">
                      <Image
                        src={partner.logo}
                        alt={partner.alt}
                        fill
                        className="object-contain p-4 group-hover:scale-105 transition-transform duration-300"
                        sizes="(max-width: 768px) 90vw, (max-width: 1024px) 45vw, 28vw"
                        priority={index < 2} // دو اسلاید اول با priority
                      />
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Dots */}
          <div className="flex justify-center mt-8 gap-2">
            {partners.map((_, idx) => (
              <button
                key={idx}
                aria-label={`رفتن به اسلاید ${idx + 1}`}
                className={`w-3 h-3 rounded-full transition-colors duration-200 border ${
                  selectedIndex === idx
                    ? "bg-primary border-primary"
                    : "bg-gray-200 border-gray-300"
                }`}
                onClick={() => scrollTo(idx)}
                type="button"
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
