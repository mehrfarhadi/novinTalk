'use client';

import { useState } from 'react';
import { DeviceTypeSelector } from './components/DeviceTypeSelector';
import { MaterialSelector } from './components/MaterialSelector';
import { PowerRangeSelector } from './components/PowerRangeSelector';
import { SparePartsList } from './components/SparePartsList';
import { DeviceResults } from './components/DeviceResults';

type WizardStep = 'device-type' | 'filter' | 'results';
type DeviceTypeCategory = 'laser' | 'engraving' | 'sparepart' | null;

export default function DeviceWizardPage() {
  const [step, setStep] = useState<WizardStep>('device-type');
  const [deviceTypeId, setDeviceTypeId] = useState<number | null>(null);
  const [deviceCategory, setDeviceCategory] = useState<DeviceTypeCategory>(null);

  // Filter states for different device types
  const [selectedMaterialId, setSelectedMaterialId] = useState<number | null>(null);
  const [selectedThickness, setSelectedThickness] = useState<number | null>(null);
  const [powerRange, setPowerRange] = useState<[number, number]>([0, 10000]);

  const handleDeviceTypeSelect = (typeId: number, category: DeviceTypeCategory) => {
    setDeviceTypeId(typeId);
    setDeviceCategory(category);

    // If sparepart, skip to results directly
    if (category === 'sparepart') {
      setStep('results');
    } else {
      setStep('filter');
    }
  };

  const handleFilterComplete = () => {
    setStep('results');
  };

  const handleReset = () => {
    setStep('device-type');
    setDeviceTypeId(null);
    setDeviceCategory(null);
    setSelectedMaterialId(null);
    setSelectedThickness(null);
    setPowerRange([0, 10000]);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            راهنمای انتخاب دستگاه
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300">
            دستگاه مناسب خود را با چند کلیک ساده پیدا کنید
          </p>
        </div>

        {/* Progress Steps */}
        <div className="flex justify-center mb-12">
          <div className="flex items-center gap-4">
            <StepIndicator
              number={1}
              label="انتخاب نوع"
              active={step === 'device-type'}
              completed={step !== 'device-type'}
            />
            <div className="w-16 h-1 bg-gray-300 dark:bg-gray-600" />
            <StepIndicator
              number={2}
              label="فیلتر"
              active={step === 'filter'}
              completed={step === 'results'}
            />
            <div className="w-16 h-1 bg-gray-300 dark:bg-gray-600" />
            <StepIndicator
              number={3}
              label="نتایج"
              active={step === 'results'}
              completed={false}
            />
          </div>
        </div>

        {/* Step Content */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
          {step === 'device-type' && (
            <DeviceTypeSelector onSelect={handleDeviceTypeSelect} />
          )}

          {step === 'filter' && deviceCategory === 'laser' && (
            <MaterialSelector
              onComplete={handleFilterComplete}
              selectedMaterialId={selectedMaterialId}
              setSelectedMaterialId={setSelectedMaterialId}
              selectedThickness={selectedThickness}
              setSelectedThickness={setSelectedThickness}
            />
          )}

          {step === 'filter' && deviceCategory === 'engraving' && (
            <PowerRangeSelector
              powerRange={powerRange}
              setPowerRange={setPowerRange}
              onComplete={handleFilterComplete}
            />
          )}

          {step === 'results' && (
            <div>
              {deviceCategory === 'sparepart' ? (
                <SparePartsList />
              ) : (
                <DeviceResults
                  deviceTypeId={deviceTypeId}
                  materialId={selectedMaterialId}
                  thickness={selectedThickness}
                  powerRange={powerRange}
                  category={deviceCategory}
                />
              )}

              <div className="mt-8 text-center">
                <button
                  onClick={handleReset}
                  className="px-6 py-3 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors"
                >
                  جستجوی مجدد
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StepIndicator({
  number,
  label,
  active,
  completed
}: {
  number: number;
  label: string;
  active: boolean;
  completed: boolean;
}) {
  return (
    <div className="flex flex-col items-center">
      <div className={`
        w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold transition-all
        ${active ? 'bg-blue-600 text-white scale-110' : ''}
        ${completed ? 'bg-green-600 text-white' : ''}
        ${!active && !completed ? 'bg-gray-300 dark:bg-gray-600 text-gray-600 dark:text-gray-300' : ''}
      `}>
        {completed ? '✓' : number}
      </div>
      <span className={`
        mt-2 text-sm font-medium
        ${active ? 'text-blue-600 dark:text-blue-400' : 'text-gray-600 dark:text-gray-400'}
      `}>
        {label}
      </span>
    </div>
  );
}
