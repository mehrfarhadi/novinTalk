'use client';

import { useEffect, useState } from 'react';

interface Material {
  id: number;
  materialName: string;
}

interface Props {
  onComplete: () => void;
  selectedMaterialId: number | null;
  setSelectedMaterialId: (id: number | null) => void;
  selectedThickness: number | null;
  setSelectedThickness: (thickness: number | null) => void;
}

export function MaterialSelector({
  onComplete,
  selectedMaterialId,
  setSelectedMaterialId,
  selectedThickness,
  setSelectedThickness
}: Props) {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMaterials();
  }, []);

  const fetchMaterials = async () => {
    try {
      const response = await fetch('/api/materials');
      const data = await response.json();
      setMaterials(data);
    } catch (error) {
      console.error('Error fetching materials:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = () => {
    if (selectedMaterialId && selectedThickness) {
      onComplete();
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/2 mb-6" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="h-16 bg-gray-200 dark:bg-gray-700 rounded" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Step 1: Material Selection */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
          متریال مورد نظر را انتخاب کنید
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {materials.map((material) => (
            <button
              key={material.id}
              onClick={() => setSelectedMaterialId(material.id)}
              className={`
                p-4 rounded-lg font-medium transition-all
                ${selectedMaterialId === material.id
                  ? 'bg-blue-600 text-white shadow-lg scale-105'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white hover:bg-gray-200 dark:hover:bg-gray-600'
                }
              `}
            >
              {material.materialName}
            </button>
          ))}
        </div>
      </div>

      {/* Step 2: Thickness Input */}
      {selectedMaterialId && (
        <div className="animate-fadeIn">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            ضخامت مورد نظر را وارد کنید (میلیمتر)
          </h2>

          <div className="flex items-center gap-4 mb-6">
            <input
              type="number"
              value={selectedThickness || ''}
              onChange={(e) => setSelectedThickness(Number(e.target.value))}
              placeholder="مثال: 5"
              className="flex-1 px-4 py-3 rounded-lg border-2 border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:border-blue-500 focus:outline-none text-lg"
              min="0"
              step="0.1"
            />
            <span className="text-gray-600 dark:text-gray-300">mm</span>
          </div>

          {/* Common thickness presets */}
          <div className="mb-6">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
              یا از مقادیر رایج انتخاب کنید:
            </p>
            <div className="flex flex-wrap gap-2">
              {[0.5, 1, 1.5, 2, 3, 5, 8, 10, 15, 20].map((thickness) => (
                <button
                  key={thickness}
                  onClick={() => setSelectedThickness(thickness)}
                  className={`
                    px-4 py-2 rounded-lg font-medium transition-all
                    ${selectedThickness === thickness
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white hover:bg-gray-200 dark:hover:bg-gray-600'
                    }
                  `}
                >
                  {thickness} mm
                </button>
              ))}
            </div>
          </div>

          {/* Submit Button */}
          <button
            onClick={handleSubmit}
            disabled={!selectedThickness}
            className={`
              w-full py-4 rounded-lg font-bold text-lg transition-all
              ${selectedThickness
                ? 'bg-green-600 hover:bg-green-700 text-white shadow-lg hover:shadow-xl'
                : 'bg-gray-300 dark:bg-gray-600 text-gray-500 dark:text-gray-400 cursor-not-allowed'
              }
            `}
          >
            نمایش دستگاه‌های مناسب
          </button>
        </div>
      )}
    </div>
  );
}
