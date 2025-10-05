'use client';

import { useEffect, useState } from 'react';

interface DeviceType {
  id: number;
  name: string;
  description: string | null;
  image: string | null;
  parentId: number | null;
}

type DeviceTypeCategory = 'laser' | 'engraving' | 'sparepart' | null;

interface Props {
  onSelect: (typeId: number, category: DeviceTypeCategory) => void;
}

export function DeviceTypeSelector({ onSelect }: Props) {
  const [deviceTypes, setDeviceTypes] = useState<DeviceType[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDeviceTypes();
  }, []);

  const fetchDeviceTypes = async () => {
    try {
      const response = await fetch('/api/devices/types/public');
      const data = await response.json();
      setDeviceTypes(data);
    } catch (error) {
      console.error('Error fetching device types:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCategoryFromType = (typeName: string): DeviceTypeCategory => {
    const lowerName = typeName.toLowerCase();
    if (lowerName.includes('لیزر') || lowerName.includes('laser')) {
      return 'laser';
    }
    if (lowerName.includes('حکاکی') || lowerName.includes('engrav')) {
      return 'engraving';
    }
    if (lowerName.includes('قطعه') || lowerName.includes('یدکی') || lowerName.includes('spare')) {
      return 'sparepart';
    }
    return null;
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="animate-pulse">
            <div className="bg-gray-200 dark:bg-gray-700 rounded-xl h-48" />
          </div>
        ))}
      </div>
    );
  }

  // Get only top-level device types (no parent)
  const topLevelTypes = deviceTypes.filter(type => !type.parentId);

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 text-center">
        نوع دستگاه خود را انتخاب کنید
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {topLevelTypes.map((type) => {
          const category = getCategoryFromType(type.name);

          return (
            <button
              key={type.id}
              onClick={() => onSelect(type.id, category)}
              className="group relative bg-gradient-to-br from-white to-gray-50 dark:from-gray-700 dark:to-gray-800 rounded-xl p-6 shadow-md hover:shadow-xl transition-all duration-300 border-2 border-transparent hover:border-blue-500"
            >
              {/* Icon/Image */}
              <div className="w-20 h-20 mx-auto mb-4 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                {type.image ? (
                  <img
                    src={type.image}
                    alt={type.name}
                    className="w-16 h-16 object-contain"
                  />
                ) : (
                  <span className="text-4xl">
                    {category === 'laser' && '🔥'}
                    {category === 'engraving' && '⚙️'}
                    {category === 'sparepart' && '🔧'}
                    {!category && '📦'}
                  </span>
                )}
              </div>

              {/* Title */}
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                {type.name}
              </h3>

              {/* Description */}
              {type.description && (
                <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-2">
                  {type.description}
                </p>
              )}

              {/* Arrow indicator */}
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity">
                ←
              </div>
            </button>
          );
        })}
      </div>

      {topLevelTypes.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          هیچ نوع دستگاهی یافت نشد
        </div>
      )}
    </div>
  );
}
