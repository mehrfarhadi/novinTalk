"use client";

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown, Tag, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { fetchCategories, type Category } from '@/lib/api/articles';

interface CategoryFilterProps {
  selectedCategoryId: number | null;
  onCategoryChange: (categoryId: number | null) => void;
}

export default function CategoryFilter({ selectedCategoryId, onCategoryChange }: CategoryFilterProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const data = await fetchCategories();
        setCategories(data);
      } catch (error) {
        console.error('Error loading categories:', error);
      } finally {
        setLoading(false);
      }
    };

    loadCategories();
  }, []);

  const selectedCategory = categories.find(cat => cat.id === selectedCategoryId);

  const handleCategorySelect = (categoryId: number | null) => {
    onCategoryChange(categoryId);
    setIsOpen(false);
  };

  if (loading) {
    return (
      <div className="animate-pulse">
        <div className="h-10 bg-gray-200 dark:bg-gray-700 rounded-lg w-48"></div>
      </div>
    );
  }

  return (
    <div className="relative">
      {/* Selected Category Display */}
      {selectedCategory && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mb-3"
        >
          <Badge 
            variant="secondary" 
            className="bg-primary/10 text-primary border-primary/20 px-3 py-1 text-sm"
          >
            <Tag className="w-4 h-4 ml-1" />
            {selectedCategory.name}
            <button
              onClick={() => handleCategorySelect(null)}
              className="mr-2 hover:bg-primary/20 rounded-full p-0.5 transition-colors"
            >
              <X className="w-3 h-3" />
            </button>
          </Badge>
        </motion.div>
      )}

      {/* Category Dropdown */}
      <div className="relative">
        <Button
          variant="outline"
          onClick={() => setIsOpen(!isOpen)}
          className="w-full sm:w-auto justify-between min-w-[200px] bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 text-right"
        >
          <ChevronDown 
            className={`w-4 h-4 transition-transform ml-2 ${isOpen ? 'rotate-180' : ''}`} 
          />
          <div className="flex items-center gap-2">
            <span>
              {selectedCategory ? selectedCategory.name : 'همه دسته‌بندی‌ها'}
            </span>
            <Tag className="w-4 h-4" />
          </div>
        </Button>

        {/* Dropdown Menu */}
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-full right-0 left-0 mt-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-50 max-h-64 overflow-y-auto"
          >
            {/* All Categories Option */}
            <button
              onClick={() => handleCategorySelect(null)}
              className={`w-full text-right px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors border-b border-gray-100 dark:border-gray-700 ${
                !selectedCategoryId ? 'bg-primary/5 text-primary font-medium' : 'text-gray-700 dark:text-gray-300'
              }`}
            >
              <div className="flex items-center gap-2 justify-end">
                <span>همه دسته‌بندی‌ها</span>
                <Tag className="w-4 h-4" />
              </div>
            </button>

            {/* Category Options */}
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => handleCategorySelect(category.id)}
                className={`w-full text-right px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors ${
                  selectedCategoryId === category.id 
                    ? 'bg-primary/5 text-primary font-medium' 
                    : 'text-gray-700 dark:text-gray-300'
                }`}
              >
                <div className="flex items-center gap-2 justify-end">
                  <span>{category.name}</span>
                  <Tag className="w-4 h-4" />
                </div>
              </button>
            ))}
          </motion.div>
        )}
      </div>

      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  );
} 