"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Download, Upload, FileSpreadsheet, AlertCircle } from "lucide-react";
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import type { Device, DeviceModel } from '@/types/devices';

interface ExcelOperationsProps {
  devices: Device[];
  models: DeviceModel[];
  onPriceUpdate: (updates: Array<{ id: number; price: number; type: 'model' }>) => Promise<any>;
}

export function ExcelOperations({ devices, models, onPriceUpdate }: ExcelOperationsProps) {
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Export function for models and spare parts
  const handleExport = () => {
    try {
      // Prepare data for export
      const exportData: any[] = [];

      // Add spare parts (devices with isSparepart = true)
      devices
        .filter(device => device.isSparepart)
        .forEach(device => {
          exportData.push({
            'نوع': 'قطعه یدکی',
            'شناسه': device.id,
            'نام': device.name,
            'نوع محصول': device.type,
            'قیمت فعلی (تومان)': device.price || 0,
            'توضیحات': device.description || '',
            'Slug': device.slug || ''
          });
        });

      // Add models
      models.forEach(model => {
        exportData.push({
          'نوع': 'مدل دستگاه',
          'شناسه': model.id,
          'نام مدل': model.modelName,
          'نام دستگاه': model.device?.name || '',
          'توان (وات)': model.powerWatt || '',
          'قیمت فعلی (تومان)': model.price || 0,
          'طول موج': model.laserWavelength || '',
          'نوع منبع': model.sourceType || '',
          'دمای کاری': model.workTemperatureMin && model.workTemperatureMax 
            ? `${model.workTemperatureMin}°C - ${model.workTemperatureMax}°C` 
            : ''
        });
      });

      // Create workbook and worksheet
      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.json_to_sheet(exportData);

      // Set column widths
      const colWidths = [
        { wch: 15 }, // نوع
        { wch: 10 }, // شناسه
        { wch: 30 }, // نام/نام مدل
        { wch: 25 }, // نام دستگاه/نوع محصول
        { wch: 20 }, // توان/قیمت فعلی
        { wch: 15 }, // قیمت فعلی/طول موج
        { wch: 15 }, // توضیحات/نوع منبع
        { wch: 20 }, // Slug/دمای کاری
      ];
      ws['!cols'] = colWidths;

      // Add worksheet to workbook
      XLSX.utils.book_append_sheet(wb, ws, 'قیمت‌ها');

      // Generate file name with current date
      const date = new Date().toISOString().split('T')[0];
      const fileName = `قیمت_محصولات_لیزر_${date}.xlsx`;

      // Save file
      const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
      const blob = new Blob([wbout], { type: 'application/octet-stream' });
      saveAs(blob, fileName);

      toast.success('فایل اکسل با موفقیت دانلود شد');
    } catch (error) {
      console.error('Error exporting Excel:', error);
      toast.error('خطا در دانلود فایل اکسل');
    }
  };

  // Import function
  const handleImport = async () => {
    if (!importFile) {
      toast.error('لطفاً فایل اکسل را انتخاب کنید');
      return;
    }

    setIsProcessing(true);
    try {
      const data = await readExcelFile(importFile);
      const updates = parseExcelData(data);
      
      if (updates.length === 0) {
        toast.error('هیچ داده‌ای برای به‌روزرسانی یافت نشد');
        return;
      }

      await onPriceUpdate(updates);
      setIsImportDialogOpen(false);
      setImportFile(null);
      toast.success(`${updates.length} قیمت با موفقیت به‌روزرسانی شد`);
    } catch (error) {
      console.error('Error importing Excel:', error);
      toast.error('خطا در پردازش فایل اکسل');
    } finally {
      setIsProcessing(false);
    }
  };

  // Read Excel file
  const readExcelFile = (file: File): Promise<any[]> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target?.result as ArrayBuffer);
          const workbook = XLSX.read(data, { type: 'array' });
          const sheetName = workbook.SheetNames[0];
          
          if (!sheetName) {
            throw new Error('No sheet found in Excel file');
          }
          
          const worksheet = workbook.Sheets[sheetName];
          
          if (!worksheet) {
            throw new Error('Worksheet not found');
          }
          
          const jsonData = XLSX.utils.sheet_to_json(worksheet);
          resolve(jsonData);
        } catch (error) {
          reject(error);
        }
      };
      reader.onerror = reject;
      reader.readAsArrayBuffer(file);
    });
  };

  // Parse Excel data and extract price updates
  const parseExcelData = (data: any[]): Array<{ id: number; price: number; type: 'model' }> => {
    const updates: Array<{ id: number; price: number; type: 'model' }> = [];

    data.forEach((row, index) => {
      try {
        const id = parseInt(row['شناسه']);
        const price = parseFloat(row['قیمت جدید (تومان)'] || row['قیمت فعلی (تومان)']);

        if (!id || isNaN(id)) {
          console.warn(`Row ${index + 1}: Invalid ID`);
          return;
        }

        if (!price || isNaN(price) || price <= 0) {
          console.warn(`Row ${index + 1}: Invalid price`);
          return;
        }

        // Only support model price updates
        updates.push({ id, price, type: 'model' });
      } catch (error) {
        console.warn(`Row ${index + 1}: Error parsing row`, error);
      }
    });

    return updates;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileSpreadsheet className="h-5 w-5" />
          مدیریت قیمت‌ها با اکسل
        </CardTitle>
        <CardDescription>
          صادرات و واردات قیمت‌های مدل‌ها و قطعات یدکی با فایل اکسل
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Button onClick={handleExport} className="w-full">
            <Download className="mr-2 h-4 w-4" />
            دانلود فایل اکسل
          </Button>
          
          <Dialog open={isImportDialogOpen} onOpenChange={setIsImportDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="w-full">
                <Upload className="mr-2 h-4 w-4" />
                آپلود و به‌روزرسانی قیمت‌ها
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>آپلود فایل اکسل</DialogTitle>
                <DialogDescription>
                  فایل اکسل حاوی قیمت‌های جدید را انتخاب کنید. 
                  ستون "قیمت جدید (تومان)" برای به‌روزرسانی استفاده می‌شود.
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-4">
                <div>
                  <Label htmlFor="excel-file">فایل اکسل</Label>
                  <Input
                    id="excel-file"
                    type="file"
                    accept=".xlsx,.xls"
                    onChange={(e) => setImportFile(e.target.files?.[0] || null)}
                    className="mt-1"
                  />
                </div>
                
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="h-4 w-4 text-yellow-600 mt-0.5" />
                    <div className="text-sm text-yellow-800">
                      <p className="font-medium">نکات مهم:</p>
                      <ul className="mt-1 space-y-1">
                        <li>• فقط ستون "قیمت جدید (تومان)" به‌روزرسانی می‌شود</li>
                        <li>• سایر ستون‌ها فقط برای نمایش هستند</li>
                        <li>• شناسه‌ها نباید تغییر کنند</li>
                        <li>• قیمت‌ها باید عدد مثبت باشند</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="flex justify-end gap-2 pt-4">
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsImportDialogOpen(false);
                    setImportFile(null);
                  }}
                >
                  انصراف
                </Button>
                <Button
                  onClick={handleImport}
                  disabled={!importFile || isProcessing}
                >
                  {isProcessing ? (
                    <div className="flex items-center">
                      <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin mr-2"></div>
                      در حال پردازش...
                    </div>
                  ) : (
                    'به‌روزرسانی قیمت‌ها'
                  )}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
        
        <div className="text-sm text-muted-foreground">
          <p>این ابزار به شما امکان می‌دهد:</p>
          <ul className="list-disc list-inside mt-1 space-y-1">
            <li>دانلود لیست کامل قیمت‌های فعلی</li>
            <li>ویرایش قیمت‌ها در اکسل</li>
            <li>آپلود و به‌روزرسانی همزمان قیمت‌ها</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
} 