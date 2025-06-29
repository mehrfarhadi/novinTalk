'use client';

import React, { useState, useMemo } from 'react';
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { ChevronDown, GripVertical, Trash2, ChevronLeft, ChevronRight } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  horizontalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useAuth } from '@/contexts/AuthContext';

interface NotionPage {
  id: string;
  properties: {
    [key: string]: {
      type: string;
      id: string;
      title?: Array<{
        type: string;
        text: {
          content: string;
          link: string | null;
        };
        annotations: {
          bold: boolean;
          italic: boolean;
          strikethrough: boolean;
          underline: boolean;
          code: boolean;
          color: string;
        };
        plain_text: string;
        href: string | null;
      }>;
      rich_text?: Array<{
        type: string;
        text: {
          content: string;
          link: string | null;
        };
        annotations: {
          bold: boolean;
          italic: boolean;
          strikethrough: boolean;
          underline: boolean;
          code: boolean;
          color: string;
        };
        plain_text: string;
        href: string | null;
      }>;
      phone_number?: string | null;
      url?: string | null;
      select?: {
        id: string;
        name: string;
        color: string;
      } | null;
      multi_select?: Array<{
        id: string;
        name: string;
        color: string;
      }>;
      number?: number | null;
    };
  };
}

interface NotionDataProps {
  data: {
    results: NotionPage[];
  };
}

function getAllKeys(data: any[]): string[] {
  const keys = new Set<string>();
  data.forEach((item) => {
    Object.keys(item.properties).forEach((k) => keys.add(k));
  });
  return Array.from(keys);
}

function renderCell(value: any) {
  if (!value) return null;
  
  // اگر مقدار یک آبجکت با type و id باشد
  if (value.type && value.id) {
    switch (value.type) {
      case 'title':
        return value.title?.[0]?.plain_text || null;
      case 'rich_text':
        return value.rich_text?.[0]?.plain_text || null;
      case 'phone_number':
        return value.phone_number || null;
      case 'url':
        return value.url || null;
      case 'select':
        return value.select?.name || null;
      case 'multi_select':
        return value.multi_select?.map((item: any) => item.name).join(', ') || null;
      case 'number':
        return value.number?.toString() || null;
      default:
        return null;
    }
  }

  // اگر مقدار یک آرایه باشد
  if (Array.isArray(value)) {
    if (value.length === 0) return null;
    if (value[0]?.plain_text) return value.map((v: any) => v.plain_text).join(', ');
    if (value[0]?.name) return value.map((v: any) => v.name).join(', ');
    if (value[0]?.text?.content) return value.map((v: any) => v.text.content).join(', ');
    return null;
  }

  // اگر مقدار یک آبجکت ساده باشد
  if (typeof value === 'object') {
    if (value.name) return value.name;
    if (value.phone_number) return value.phone_number;
    if (value.url) return value.url;
    if (value.number) return value.number.toString();
    if (value.rich_text) return renderCell(value.rich_text);
    if (value.title) return renderCell(value.title);
    if (value.multi_select) return renderCell(value.multi_select);
    if (value.select) return renderCell(value.select);
    return null;
  }

  return String(value);
}

const columnTranslations: { [key: string]: string } = {
  'English name': 'نام انگلیسی',
  'Persian name': 'نام فارسی',
  'Website': 'وبسایت',
  'Phone': 'تلفن',
  'Email': 'ایمیل',
  'Address': 'آدرس',
  'Description': 'توضیحات',
  'Status': 'وضعیت',
  'Type': 'نوع',
  'Industry': 'صنعت',
  'Size': 'اندازه',
  'Founded': 'سال تاسیس',
  'Location': 'موقعیت',
  'Notes': 'یادداشت‌ها',
};

function translateColumnName(key: string): string {
  return columnTranslations[key] || key;
}

interface SortableHeaderProps {
  id: string;
  children: React.ReactNode;
}

function SortableHeader({ id, children }: SortableHeaderProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <th
      ref={setNodeRef}
      style={style}
      className="p-2 border-b border-border whitespace-nowrap text-center font-bold"
    >
      <div className="flex items-center justify-center gap-2">
        <div {...attributes} {...listeners} className="cursor-grab">
          <GripVertical className="h-4 w-4 text-muted-foreground" />
        </div>
        <span>{translateColumnName(children as string)}</span>
      </div>
    </th>
  );
}

const ITEMS_PER_PAGE = 10;

const NotionData: React.FC<NotionDataProps> = ({ data }) => {
  const { hasPermission, isLoading } = useAuth();
  const [selectedColumns, setSelectedColumns] = useState<string[]>([]);
  const [columnOrder, setColumnOrder] = useState<string[]>([]);
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());
  const [currentPage, setCurrentPage] = useState(1);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // محاسبات مربوط به داده‌ها
  const allKeys = useMemo(() => {
    if (!data?.results) return [];
    return getAllKeys(data.results);
  }, [data?.results]);

  // محاسبات مربوط به پجینیشن
  const paginationData = useMemo(() => {
    if (!data?.results) return {
      totalItems: 0,
      totalPages: 0,
      startIndex: 0,
      endIndex: 0,
      currentItems: [],
    };

    const totalItems = data.results.length;
    const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const endIndex = Math.min(startIndex + ITEMS_PER_PAGE, totalItems);
    const currentItems = data.results.slice(startIndex, endIndex);

    return {
      totalItems,
      totalPages,
      startIndex,
      endIndex,
      currentItems,
    };
  }, [data?.results, currentPage]);

  // اگر کاربر دسترسی دیدن ندارد، صفحه را نمایش نده
  if (!hasPermission('companies.view')) {
    return <div>شما دسترسی لازم برای مشاهده این صفحه را ندارید.</div>;
  }

  if (isLoading) {
    return <div>در حال بارگذاری...</div>;
  }

  if (!data || !data.results || data.results.length === 0) {
    return <div>داده‌ای یافت نشد.</div>;
  }

  // اگر ترتیب ستون‌ها تنظیم نشده، از ترتیب پیش‌فرض استفاده کن
  if (columnOrder.length === 0) {
    setColumnOrder(allKeys);
  }
  
  const displayKeys = selectedColumns.length > 0 ? selectedColumns : columnOrder;

  const toggleColumn = (key: string) => {
    setSelectedColumns((current) =>
      current.includes(key)
        ? current.filter((k) => k !== key)
        : [...current, key]
    );
  };

  const selectAll = () => {
    setSelectedColumns(columnOrder);
  };

  const deselectAll = () => {
    setSelectedColumns([]);
  };

  const toggleRow = (id: string) => {
    setSelectedRows((current) => {
      const newSet = new Set(current);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const deleteSelectedRows = async () => {
    if (!hasPermission('companies.delete')) {
      alert('شما دسترسی لازم برای حذف شرکت‌ها را ندارید.');
      return;
    }

    try {
      const response = await fetch('/api/companies/delete', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ids: Array.from(selectedRows),
        }),
      });

      if (!response.ok) {
        throw new Error('خطا در حذف شرکت‌ها');
      }

      setSelectedRows(new Set());
    } catch (error) {
      console.error('Error deleting companies:', error);
      alert('خطا در حذف شرکت‌ها');
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (over && active.id !== over.id) {
      setColumnOrder((items) => {
        const oldIndex = items.indexOf(active.id as string);
        const newIndex = items.indexOf(over.id as string);
        
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  const { totalItems, totalPages, startIndex, endIndex, currentItems } = paginationData;

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div className="flex gap-2">
          {hasPermission('companies.delete') && (
            <Button
              variant="destructive"
              size="sm"
              onClick={deleteSelectedRows}
              disabled={selectedRows.size === 0}
            >
              <Trash2 className="h-4 w-4 ml-2" />
              حذف موارد انتخاب شده
            </Button>
          )}
        </div>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className="w-[200px] justify-between">
              انتخاب ستون‌ها
              <ChevronDown className="h-4 w-4 opacity-50" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-[200px] p-4">
            <div className="space-y-4">
              <div className="flex justify-between">
                <Button variant="ghost" size="sm" onClick={selectAll}>
                  انتخاب همه
                </Button>
                <Button variant="ghost" size="sm" onClick={deselectAll}>
                  حذف همه
                </Button>
              </div>
              <div className="space-y-2">
                {columnOrder.map((key) => (
                  <div key={key} className="flex items-center gap-2">
                    <Checkbox
                      id={key}
                      checked={selectedColumns.includes(key)}
                      onCheckedChange={() => toggleColumn(key)}
                    />
                    <label
                      htmlFor={key}
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                      {translateColumnName(key)}
                    </label>
                  </div>
                ))}
              </div>
            </div>
          </PopoverContent>
        </Popover>
      </div>

      <div className="overflow-x-auto w-full rounded-lg border border-border bg-card">
        <table className="min-w-max w-full text-sm">
          <thead className="bg-muted">
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={displayKeys}
                strategy={horizontalListSortingStrategy}
              >
                <tr>
                  {hasPermission('companies.delete') && (
                    <th className="p-2 border-b border-border text-center font-bold w-12">
                      <Checkbox
                        checked={selectedRows.size === currentItems.length}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setSelectedRows(new Set(currentItems.map(r => r.id)));
                          } else {
                            setSelectedRows(new Set());
                          }
                        }}
                      />
                    </th>
                  )}
                  {displayKeys.map((key) => (
                    <SortableHeader key={key} id={key}>
                      {key}
                    </SortableHeader>
                  ))}
                </tr>
              </SortableContext>
            </DndContext>
          </thead>
          <tbody>
            {currentItems.map((page) => (
              <tr key={page.id} className="hover:bg-muted/50 transition-colors">
                {hasPermission('companies.delete') && (
                  <td className="p-2 border-b border-border text-center">
                    <Checkbox
                      checked={selectedRows.has(page.id)}
                      onCheckedChange={() => toggleRow(page.id)}
                    />
                  </td>
                )}
                {displayKeys.map((key) => {
                  const cellValue = renderCell(page.properties[key]);
                  return (
                    <td 
                      key={key} 
                      className="p-2 border-b border-border max-w-[200px] text-center"
                    >
                      {cellValue && (
                        <div className="break-words">
                          {cellValue}
                        </div>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      <div className="flex items-center justify-between px-2 py-4">
        <div className="flex items-center gap-2">
          <p className="text-sm text-muted-foreground">
            نمایش {startIndex + 1} تا {endIndex} از {totalItems} مورد
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(1)}
            disabled={currentPage === 1}
            className="gap-1"
          >
            <ChevronRight className="h-4 w-4" />
            <ChevronRight className="h-4 w-4 -mr-2" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(currentPage - 1)}
            disabled={currentPage === 1}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
          
          <div className="flex items-center gap-1">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <Button
                key={page}
                variant={currentPage === page ? "default" : "outline"}
                size="sm"
                onClick={() => setCurrentPage(page)}
                className="w-8 h-8"
              >
                {page}
              </Button>
            ))}
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(totalPages)}
            disabled={currentPage === totalPages}
            className="gap-1"
          >
            <ChevronLeft className="h-4 w-4" />
            <ChevronLeft className="h-4 w-4 -mr-2" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default NotionData; 