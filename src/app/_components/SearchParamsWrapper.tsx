"use client";

import { Suspense } from 'react';

interface SearchParamsWrapperProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export function SearchParamsWrapper({ 
  children, 
  fallback = <div className="flex items-center justify-center p-8">در حال بارگذاری...</div> 
}: SearchParamsWrapperProps) {
  return (
    <Suspense fallback={fallback}>
      {children}
    </Suspense>
  );
} 