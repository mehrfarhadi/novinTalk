"use client";

import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

export function usePageLoading() {
  const [isLoading, setIsLoading] = useState(false);
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    setIsLoading(true);
    
    // Simulate loading time based on page complexity
    const getLoadingDuration = () => {
      if (pathname.includes('/services/laser-consultation')) return 2000;
      if (pathname.includes('/products')) return 1500;
      if (pathname.includes('/articles')) return 1200;
      if (pathname.includes('/dashboard')) return 1000;
      return 800;
    };

    const timer = setTimeout(() => {
      setIsLoading(false);
    }, getLoadingDuration());

    return () => clearTimeout(timer);
  }, [pathname, searchParams]);

  return { isLoading };
} 