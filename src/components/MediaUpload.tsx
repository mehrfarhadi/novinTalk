"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Upload, X, Image as ImageIcon, Video, FileVideo, Loader2, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface MediaUploadProps {
  value?: string | File;
  mediaType?: string;
  onChange: (value: string | File, mediaType: string) => void;
  placeholder?: string;
  className?: string;
  accept?: string;
  category?: string;
  uploadOnSubmit?: boolean;
}

interface UploadedFile {
  name: string;
  url: string;
  size: number;
  modified: string;
}

export function MediaUpload({ 
  value, 
  mediaType = "image",
  onChange, 
  placeholder = "فایل رسانه", 
  className,
  accept = "image/*,video/*",
  category = "galleries",
  uploadOnSubmit = false
}: MediaUploadProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(
    typeof value === 'string' ? value || null : null
  );
  const [urlInput, setUrlInput] = useState<string>(
    typeof value === 'string' ? value || "" : ""
  );
  const [selectedMediaType, setSelectedMediaType] = useState<string>(mediaType);
  const [isUploading, setIsUploading] = useState(false);
  const [showGallery, setShowGallery] = useState(false);
  const [galleryFiles, setGalleryFiles] = useState<UploadedFile[]>([]);
  const [loadingGallery, setLoadingGallery] = useState(false);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Update URL input when value changes externally
  useEffect(() => {
    if (typeof value === 'string') {
      setPreviewUrl(value || null);
      setUrlInput(value || "");
    }
  }, [value]);

  // Debounce URL processing (only if not uploadOnSubmit mode)
  useEffect(() => {
    if (!uploadOnSubmit) {
      const timeoutId = setTimeout(() => {
        if (urlInput && urlInput !== value) {
          handleUrlInput(urlInput);
        }
      }, 1000); // Wait 1 second after user stops typing

      return () => clearTimeout(timeoutId);
    }
  }, [urlInput, value, uploadOnSubmit]);

  // Fetch gallery files when gallery opens
  const fetchGalleryFiles = async () => {
    try {
      setLoadingGallery(true);
      const response = await fetch(`/api/upload/files?category=${encodeURIComponent(category)}`);
      
      if (response.ok) {
        const data = await response.json();
        setGalleryFiles(data.files || []);
      } else {
        toast.error('خطا در بارگذاری فایل‌های گالری');
      }
    } catch (error) {
      console.error('Error fetching gallery files:', error);
      toast.error('خطا در بارگذاری فایل‌های گالری');
    } finally {
      setLoadingGallery(false);
    }
  };

  const uploadFile = async (file: File): Promise<string | null> => {
    try {
      setIsUploading(true);
      
      const formData = new FormData();
      formData.append('file', file);
      formData.append('category', category);

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'خطا در آپلود فایل');
      }

      const result = await response.json();
      return result.url;
    } catch (error) {
      console.error('Upload error:', error);
      toast.error(error instanceof Error ? error.message : 'خطا در آپلود فایل');
      return null;
    } finally {
      setIsUploading(false);
    }
  };

  const deleteFile = async (fileUrl: string): Promise<boolean> => {
    try {
      const response = await fetch(`/api/upload?url=${encodeURIComponent(fileUrl)}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        console.error('Failed to delete file:', fileUrl);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error deleting file:', error);
      return false;
    }
  };

  const handleFileSelect = async (file: File) => {
    if (file && (file.type.startsWith('image/') || file.type.startsWith('video/'))) {
      console.log('Handling file:', file.name, 'uploadOnSubmit:', uploadOnSubmit);
      
      // Determine media type from file
      const type = file.type.startsWith('image/') ? 'image' : 'video';
      setSelectedMediaType(type);
      
      // Create preview URL
      const objectUrl = URL.createObjectURL(file);
      setPreviewUrl(objectUrl);
      setUrlInput(file.name);
      
      if (uploadOnSubmit) {
        // Store file for later upload
        setPendingFile(file);
        onChange(file, type);
        toast.success('فایل آماده آپلود است');
      } else {
        // Immediate upload (current behavior)
        const uploadedUrl = await uploadFile(file);
        if (uploadedUrl) {
          console.log('File uploaded successfully:', uploadedUrl);
          
          if (typeof value === 'string' && value && !value.startsWith('data:') && value.startsWith('/uploads/')) {
            await deleteFile(value);
          }
          
          setPreviewUrl(uploadedUrl);
          setUrlInput(uploadedUrl);
          onChange(uploadedUrl, type);
          // Clean up object URL
          URL.revokeObjectURL(objectUrl);
        } else {
          console.error('Failed to upload file');
          toast.error('خطا در آپلود فایل');
          // Clean up object URL on error
          URL.revokeObjectURL(objectUrl);
        }
      }
    } else {
      toast.error('فقط فایل‌های تصویری و ویدیویی مجاز هستند');
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleRemoveMedia = async () => {
    if (!uploadOnSubmit && previewUrl && !previewUrl.startsWith('data:') && previewUrl.startsWith('/uploads/')) {
      await deleteFile(previewUrl);
    }
    
    // Clean up object URL if it exists
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
    
    setPreviewUrl(null);
    setUrlInput("");
    setPendingFile(null);
    onChange(uploadOnSubmit ? "" : "", selectedMediaType);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleUrlInput = async (url: string) => {
    if (uploadOnSubmit) {
      // In uploadOnSubmit mode, just set the URL directly
      setPreviewUrl(url);
      setUrlInput(url);
      onChange(url, selectedMediaType);
      return;
    }

    if (!url) {
      setPreviewUrl(null);
      setUrlInput("");
      onChange("", selectedMediaType);
      return;
    }

    // If it's already a local uploaded file, just set it
    if (url.startsWith('/uploads/')) {
      setPreviewUrl(url);
      setUrlInput(url);
      onChange(url, selectedMediaType);
      return;
    }

    // If it's an external URL, download and upload it
    if (url.startsWith('http://') || url.startsWith('https://')) {
      try {
        setIsUploading(true);
        
        // Download the file
        const response = await fetch(url);
        if (!response.ok) {
          throw new Error('نمی‌توان فایل را دانلود کرد');
        }

        const blob = await response.blob();
        
        // Check if it's a media file
        if (!blob.type.startsWith('image/') && !blob.type.startsWith('video/')) {
          throw new Error('فایل انتخاب شده تصویر یا ویدیو نیست');
        }

        // Create a file from the blob
        const filename = url.split('/').pop()?.split('?')[0] || 'downloaded-media';
        const file = new File([blob], filename, { type: blob.type });

        // Upload the file
        const uploadedUrl = await uploadFile(file);
        if (uploadedUrl) {
          // Delete old file if exists
          if (typeof value === 'string' && value && !value.startsWith('data:') && value.startsWith('/uploads/')) {
            await deleteFile(value);
          }
          
          const type = blob.type.startsWith('image/') ? 'image' : 'video';
          setSelectedMediaType(type);
          setPreviewUrl(uploadedUrl);
          setUrlInput(uploadedUrl);
          onChange(uploadedUrl, type);
          toast.success('فایل با موفقیت دانلود و ذخیره شد');
        } else {
          throw new Error('خطا در آپلود فایل');
        }
      } catch (error) {
        console.error('Error downloading media:', error);
        toast.error(error instanceof Error ? error.message : 'خطا در دانلود فایل');
        // Reset URL input on error
        setUrlInput(typeof value === 'string' ? value || "" : "");
      } finally {
        setIsUploading(false);
      }
    } else {
      // For other cases, just set the URL (like data: URLs)
      setPreviewUrl(url);
      setUrlInput(url);
      onChange(url, selectedMediaType);
    }
  };

  const handleGallerySelect = (fileUrl: string) => {
    // Determine media type from file extension or URL
    const isVideo = /\.(mp4|avi|mov|wmv|flv|webm|mkv)$/i.test(fileUrl);
    const type = isVideo ? 'video' : 'image';
    
    setSelectedMediaType(type);
    setPreviewUrl(fileUrl);
    setUrlInput(fileUrl);
    onChange(fileUrl, type);
    setShowGallery(false);
    toast.success('فایل از گالری انتخاب شد');
  };

  const handleMediaTypeChange = (type: string) => {
    setSelectedMediaType(type);
    if (previewUrl) {
      onChange(previewUrl, type);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('fa-IR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className={cn("space-y-4", className)}>
      <Label>{placeholder}</Label>
      
      {/* Media Preview */}
      {previewUrl && (
        <Card className="relative">
          <CardContent className="p-4">
            <div className="relative">
              {selectedMediaType === 'image' ? (
                <img
                  src={previewUrl}
                  alt={placeholder}
                  className="w-full h-48 object-cover rounded-md"
                />
              ) : (
                <video
                  src={previewUrl}
                  controls
                  className="w-full h-48 object-cover rounded-md"
                />
              )}
              <Button
                variant="destructive"
                size="icon"
                className="absolute top-2 right-2 h-8 w-8"
                onClick={handleRemoveMedia}
                disabled={isUploading}
              >
                <X className="h-4 w-4" />
              </Button>
              {uploadOnSubmit && pendingFile && (
                <div className="absolute bottom-2 left-2 bg-blue-500 text-white text-xs px-2 py-1 rounded">
                  آماده آپلود
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Upload Area */}
      <div
        className={cn(
          "border-2 border-dashed rounded-lg p-6 text-center transition-colors",
          isDragOver ? "border-primary bg-primary/5" : "border-muted-foreground/25",
          previewUrl ? "hidden" : ""
        )}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        {isUploading ? (
          <div className="flex flex-col items-center">
            <Loader2 className="mx-auto h-12 w-12 text-muted-foreground mb-4 animate-spin" />
            <p className="text-sm text-muted-foreground">در حال آپلود...</p>
          </div>
        ) : (
          <>
            <Upload className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <p className="flex flex-col items-center">
              <span className="text-sm text-muted-foreground mb-4">
                فایل تصویر یا ویدیو را اینجا بکشید و رها کنید یا کلیک کنید تا انتخاب کنید
              </span>
              <Button
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
              >
                انتخاب فایل
              </Button>
            </p>
          </>
        )}
        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          onChange={handleFileInputChange}
          className="hidden"
          disabled={isUploading}
        />
      </div>

      {/* Media Type Selection */}
      <div className="space-y-2">
        <Label htmlFor="mediaType" className="text-sm">
          نوع فایل:
        </Label>
        <Select value={selectedMediaType} onValueChange={handleMediaTypeChange}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="image">
              <div className="flex items-center gap-2">
                <ImageIcon className="h-4 w-4" />
                تصویر
              </div>
            </SelectItem>
            <SelectItem value="video">
              <div className="flex items-center gap-2">
                <Video className="h-4 w-4" />
                ویدیو
              </div>
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      {!uploadOnSubmit && (
        <div className="space-y-2">
          <Label htmlFor="mediaUrl" className="text-sm">
            یا آدرس فایل را وارد کنید:
          </Label>
          <div className="flex gap-2">
            <Input
              id="mediaUrl"
              type="url"
              placeholder={selectedMediaType === 'image' ? "https://example.com/image.jpg" : "https://example.com/video.mp4"}
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              className="flex-1"
              disabled={isUploading}
            />
            {previewUrl && (
              <Button
                variant="outline"
                size="icon"
                onClick={handleRemoveMedia}
                disabled={isUploading}
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      )}

      {!uploadOnSubmit && (
        <div className="space-y-2">
          <Label className="text-sm">یا از گالری انتخاب کنید:</Label>
          <Dialog open={showGallery} onOpenChange={setShowGallery}>
            <DialogTrigger asChild>
              <Button
                variant="outline"
                className="w-full"
                onClick={fetchGalleryFiles}
                disabled={isUploading}
              >
                {selectedMediaType === 'image' ? (
                  <ImageIcon className="mr-2 h-4 w-4" />
                ) : (
                  <FileVideo className="mr-2 h-4 w-4" />
                )}
                انتخاب از گالری
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[80vh] overflow-hidden">
              <DialogHeader>
                <DialogTitle>انتخاب از گالری</DialogTitle>
                <DialogDescription>
                  یکی از فایل‌های آپلود شده را انتخاب کنید
                </DialogDescription>
              </DialogHeader>
              
              <div className="overflow-y-auto max-h-[60vh]">
                {loadingGallery ? (
                  <div className="flex items-center justify-center p-8">
                    <Loader2 className="h-8 w-8 animate-spin" />
                    <span className="mr-2">در حال بارگذاری...</span>
                  </div>
                ) : galleryFiles.length === 0 ? (
                  <div className="text-center p-8 text-muted-foreground">
                    <ImageIcon className="mx-auto h-12 w-12 mb-4" />
                    <p>هیچ فایلی در این دسته یافت نشد</p>
                    <p className="text-sm mt-2">دسته: {category}</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 p-4">
                    {galleryFiles.map((file, index) => {
                      const isVideo = /\.(mp4|avi|mov|wmv|flv|webm|mkv)$/i.test(file.url);
                      return (
                        <Card
                          key={index}
                          className={cn(
                            "cursor-pointer hover:shadow-md transition-shadow relative",
                            previewUrl === file.url && "ring-2 ring-primary"
                          )}
                          onClick={() => handleGallerySelect(file.url)}
                        >
                          <CardContent className="p-2">
                            <div className="relative">
                              {isVideo ? (
                                <video
                                  src={file.url}
                                  className="w-full h-24 object-cover rounded-md"
                                  muted
                                />
                              ) : (
                                <img
                                  src={file.url}
                                  alt={file.name}
                                  className="w-full h-24 object-cover rounded-md"
                                />
                              )}
                              {previewUrl === file.url && (
                                <div className="absolute top-1 right-1 bg-primary text-primary-foreground rounded-full p-1">
                                  <Check className="h-3 w-3" />
                                </div>
                              )}
                              <div className="absolute top-1 left-1">
                                <Badge variant="secondary" className="text-xs">
                                  {isVideo ? (
                                    <Video className="h-3 w-3" />
                                  ) : (
                                    <ImageIcon className="h-3 w-3" />
                                  )}
                                </Badge>
                              </div>
                            </div>
                            <div className="mt-2 text-xs text-muted-foreground">
                              <p className="truncate font-medium">{file.name}</p>
                              <div className="flex justify-between mt-1">
                                <span>{formatFileSize(file.size)}</span>
                                <span>{formatDate(file.modified)}</span>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                )}
              </div>
            </DialogContent>
          </Dialog>
        </div>
      )}
    </div>
  );
}

// Helper function to upload a media file and return the URL
export const uploadMediaFile = async (file: File, category: string = 'galleries'): Promise<string | null> => {
  try {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('category', category);

    const response = await fetch('/api/upload', {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'خطا در آپلود فایل');
    }

    const result = await response.json();
    return result.url;
  } catch (error) {
    console.error('Upload error:', error);
    throw error;
  }
}; 