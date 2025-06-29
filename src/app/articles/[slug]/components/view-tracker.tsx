"use client";

import { useEffect } from 'react';
import { logArticleView } from '@/lib/api/articles';

interface ViewTrackerProps {
  articleId: number;
}

export function ViewTracker({ articleId }: ViewTrackerProps) {
  useEffect(() => {
    const trackView = async () => {
      try {
        await logArticleView(articleId);
      } catch (error) {
        console.error('Error tracking view:', error);
      }
    };

    trackView();
  }, [articleId]);

  return null; // این کامپوننت هیچ UI رندر نمی‌کند
} 