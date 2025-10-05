'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface SparePart {
  id: number;
  name: string;
  description: string | null;
  image: string | null;
  slug: string | null;
}

export function SparePartsList() {
  const [spareParts, setSpareParts] = useState<SparePart[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSpareParts();
  }, []);

  const fetchSpareParts = async () => {
    try {
      const response = await fetch('/api/devices/spareparts');
      const data = await response.json();
      setSpareParts(data);
    } catch (error) {
      console.error('Error fetching spare parts:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/3 mb-6 animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-gray-200 dark:bg-gray-700 rounded-xl h-64 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
        قطعات یدکی و لوازم جانبی
      </h2>

      {spareParts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {spareParts.map((part) => (
            <div
              key={part.id}
              className="bg-white dark:bg-gray-700 rounded-xl shadow-md hover:shadow-xl transition-all overflow-hidden group"
            >
              {/* Image */}
              <div className="h-48 bg-gray-100 dark:bg-gray-600 overflow-hidden">
                {part.image ? (
                  <img
                    src={part.image}
                    alt={part.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-6xl">
                    🔧
                  </div>
                )}
              </div>

              {/* Content */}
              <div className="p-4">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                  {part.name}
                </h3>

                {part.description && (
                  <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-3 mb-4">
                    {part.description}
                  </p>
                )}

                {/* Action Buttons */}
                <div className="flex gap-2 mt-4">
                  {part.slug ? (
                    <Link
                      href={`/devices/${part.slug}`}
                      className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-center rounded-lg transition-colors"
                    >
                      مشاهده جزئیات
                    </Link>
                  ) : (
                    <button
                      disabled
                      className="flex-1 px-4 py-2 bg-gray-300 text-gray-500 text-center rounded-lg cursor-not-allowed"
                    >
                      جزئیات موجود نیست
                    </button>
                  )}

                  <Link
                    href={`/services/laser-consultation?product=${part.name}`}
                    className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-center rounded-lg transition-colors"
                  >
                    مشاوره خرید
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📦</div>
          <p className="text-xl text-gray-600 dark:text-gray-400 mb-4">
            قطعه یدکی‌ای یافت نشد
          </p>
          <p className="text-gray-500 dark:text-gray-500">
            برای دریافت اطلاعات بیشتر با ما تماس بگیرید
          </p>
          <Link
            href="/services/laser-consultation"
            className="inline-block mt-6 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
          >
            درخواست مشاوره
          </Link>
        </div>
      )}
    </div>
  );
}
