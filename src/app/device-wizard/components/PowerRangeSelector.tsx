'use client';

import { Slider } from '@/components/ui/slider';

interface Props {
  powerRange: [number, number];
  setPowerRange: (range: [number, number]) => void;
  onComplete: () => void;
}

export function PowerRangeSelector({ powerRange, setPowerRange, onComplete }: Props) {
  const [minPower, maxPower] = powerRange;

  const presetRanges = [
    { label: 'کم توان (تا 100 وات)', min: 0, max: 100 },
    { label: 'متوسط (100-500 وات)', min: 100, max: 500 },
    { label: 'پرقدرت (500-2000 وات)', min: 500, max: 2000 },
    { label: 'فوق پرقدرت (2000+ وات)', min: 2000, max: 10000 },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
          بازه توان مورد نظر را انتخاب کنید
        </h2>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          توان دستگاه حکاکی را بر حسب وات مشخص کنید
        </p>
      </div>

      {/* Preset Buttons */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {presetRanges.map((preset) => (
          <button
            key={preset.label}
            onClick={() => setPowerRange([preset.min, preset.max])}
            className={`
              p-4 rounded-lg font-medium transition-all text-right
              ${minPower === preset.min && maxPower === preset.max
                ? 'bg-blue-600 text-white shadow-lg'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white hover:bg-gray-200 dark:hover:bg-gray-600'
              }
            `}
          >
            <div className="font-bold">{preset.label}</div>
            <div className="text-sm opacity-75 mt-1">
              {preset.min} - {preset.max} وات
            </div>
          </button>
        ))}
      </div>

      {/* Custom Range Slider */}
      <div className="space-y-6 bg-gray-50 dark:bg-gray-700/50 p-6 rounded-xl">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white">
          یا بازه دلخواه خود را تنظیم کنید:
        </h3>

        {/* Dual Range Slider */}
        <div className="space-y-4">
          <div className="text-center text-lg font-bold text-gray-900 dark:text-white">
            {minPower.toLocaleString('fa-IR')} - {maxPower.toLocaleString('fa-IR')} وات
          </div>

          <Slider
            value={[minPower, maxPower]}
            onValueChange={(values) => setPowerRange([values[0]!, values[1]!])}
            min={0}
            max={10000}
            step={50}
            className="w-full"
          />

          <div className="flex justify-between text-xs text-gray-500">
            <span>0 وات</span>
            <span>5,000 وات</span>
            <span>10,000 وات</span>
          </div>
        </div>

        {/* Visual Range Display */}
        <div className="relative h-8 bg-gray-200 dark:bg-gray-600 rounded-lg overflow-hidden">
          <div
            className="absolute h-full bg-blue-600 transition-all"
            style={{
              left: `${(minPower / 10000) * 100}%`,
              right: `${100 - (maxPower / 10000) * 100}%`,
            }}
          />
        </div>
      </div>

      {/* Submit Button */}
      <button
        onClick={onComplete}
        className="w-full py-4 bg-green-600 hover:bg-green-700 text-white font-bold text-lg rounded-lg shadow-lg hover:shadow-xl transition-all"
      >
        نمایش دستگاه‌های مناسب
      </button>
    </div>
  );
}
