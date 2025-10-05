'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface Device {
  id: number;
  name: string;
  description: string | null;
  image: string | null;
  slug: string | null;
  models: Array<{
    id: number;
    modelName: string;
    powerWatt: number | null;
    price: number | null;
  }>;
}

interface Props {
  deviceTypeId: number | null;
  materialId: number | null;
  thickness: number | null;
  powerRange: [number, number];
  category: 'laser' | 'engraving' | null;
}

export function DeviceResults({ deviceTypeId, materialId, thickness, powerRange, category }: Props) {
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDevices();
  }, [deviceTypeId, materialId, thickness, powerRange, category]);

  const fetchDevices = async () => {
    try {
      const params = new URLSearchParams();

      if (deviceTypeId) params.append('deviceTypeId', deviceTypeId.toString());

      if (category === 'laser' && materialId && thickness) {
        params.append('materialId', materialId.toString());
        params.append('thickness', thickness.toString());
      }

      if (category === 'engraving') {
        params.append('minPower', powerRange[0].toString());
        params.append('maxPower', powerRange[1].toString());
      }

      const response = await fetch(`/api/devices/filter?${params.toString()}`);
      const data = await response.json();
      setDevices(data);
    } catch (error) {
      console.error('Error fetching devices:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/3 mb-6 animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-gray-200 dark:bg-gray-700 rounded-xl h-80 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          دستگاه‌های پیشنهادی
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          {devices.length} دستگاه مناسب یافت شد
        </p>
      </div>

      {devices.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {devices.map((device) => (
            <div
              key={device.id}
              className="bg-white dark:bg-gray-700 rounded-xl shadow-md hover:shadow-xl transition-all overflow-hidden group"
            >
              {/* Image */}
              <div className="h-56 bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-600 dark:to-gray-700 overflow-hidden">
                {device.image ? (
                  <img
                    src={device.image}
                    alt={device.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-7xl">
                    {category === 'laser' && '🔥'}
                    {category === 'engraving' && '⚙️'}
                    {!category && '📦'}
                  </div>
                )}
              </div>

              {/* Content */}
              <div className="p-6">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                  {device.name}
                </h3>

                {device.description && (
                  <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-2 mb-4">
                    {device.description}
                  </p>
                )}

                {/* Models Info */}
                {device.models && device.models.length > 0 && (
                  <div className="mb-4 space-y-2">
                    <div className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      مدل‌های موجود:
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {device.models.slice(0, 3).map((model) => (
                        <div
                          key={model.id}
                          className="text-xs bg-gray-100 dark:bg-gray-600 text-gray-700 dark:text-gray-200 px-3 py-1 rounded-full"
                        >
                          {model.modelName}
                          {model.powerWatt && ` - ${model.powerWatt}W`}
                        </div>
                      ))}
                      {device.models.length > 3 && (
                        <div className="text-xs bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-200 px-3 py-1 rounded-full">
                          +{device.models.length - 3} مدل دیگر
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Price Range */}
                {device.models.some(m => m.price) && (
                  <div className="mb-4">
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      محدوده قیمت:
                    </div>
                    <div className="text-lg font-bold text-green-600 dark:text-green-400">
                      {Math.min(...device.models.filter(m => m.price).map(m => Number(m.price))).toLocaleString('fa-IR')}
                      {' - '}
                      {Math.max(...device.models.filter(m => m.price).map(m => Number(m.price))).toLocaleString('fa-IR')}
                      {' تومان'}
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex gap-2 mt-4">
                  {device.slug ? (
                    <Link
                      href={`/devices/${device.slug}`}
                      className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-center rounded-lg transition-colors font-medium"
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
                    href={`/services/laser-consultation?product=${device.name}`}
                    className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-center rounded-lg transition-colors font-medium"
                  >
                    مشاوره خرید
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
          <div className="text-6xl mb-4">🔍</div>
          <p className="text-xl text-gray-700 dark:text-gray-300 font-bold mb-2">
            متأسفانه دستگاهی با این مشخصات یافت نشد
          </p>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            لطفاً فیلترهای خود را تغییر دهید یا با ما تماس بگیرید
          </p>
          <Link
            href="/services/laser-consultation"
            className="inline-block px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium"
          >
            درخواست مشاوره تخصصی
          </Link>
        </div>
      )}
    </div>
  );
}
