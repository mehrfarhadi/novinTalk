"use client";

import { useEffect } from 'react';
import { logArticleView } from '@/lib/api/articles';

interface ViewTrackerProps {
  articleId: number;
  slug: string;
}

export function ViewTracker({ articleId, slug }: ViewTrackerProps) {
  useEffect(() => {
    const trackView = async () => {
      try {
        await logArticleView(articleId, slug);
      } catch (error) {
        console.error('Error tracking view:', error);
      }
    };

    // ثبت بازدید بعد از 3 ثانیه (برای جلوگیری از bot ها)
    const timer = setTimeout(trackView, 3000);

    return () => clearTimeout(timer);
  }, [articleId, slug]);

  return null; // این کامپوننت هیچ UI رندر نمی‌کند
} 