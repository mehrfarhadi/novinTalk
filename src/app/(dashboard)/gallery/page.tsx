"use client";

// Dashboard pages are client-side only, no need for dynamic config

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  MoreHorizontal, 
  Eye,
  Image as ImageIcon,
  Video,
  Upload,
  Save,
  X
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MediaUpload } from "@/components/MediaUpload";
import { uploadMediaFile } from "@/components/MediaUpload";

interface Gallery {
  id: number;
  title: string;
  description?: string;
  category?: string;
  isActive: boolean;
  media: GalleryMedia[];
  createdAt: string;
  updatedAt: string;
}

interface GalleryMedia {
  id: number;
  galleryId: number;
  mediaUrl: string;
  mediaType: string;
  altText?: string;
  order: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface MediaFormData {
  mediaUrl: string | File;
  mediaType: string;
  altText: string;
  order: number;
}

export default function GalleryPage() {
  const [galleries, setGalleries] = useState<Gallery[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [activeTab, setActiveTab] = useState("galleries");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showMediaForm, setShowMediaForm] = useState(false);
  const [selectedGallery, setSelectedGallery] = useState<Gallery | null>(null);
  const [editingGallery, setEditingGallery] = useState<Gallery | null>(null);
  const [selectedMedia, setSelectedMedia] = useState<GalleryMedia | null>(null);
  const [showMediaModal, setShowMediaModal] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
  });
  const [mediaFormData, setMediaFormData] = useState<MediaFormData>({
    mediaUrl: "",
    mediaType: "image",
    altText: "",
    order: 0,
  });

  // Helper function to process media URLs
  const processMediaUrl = (url: string): string => {
    if (!url) return '/images/placeholder.jpg';
    
    // If it's already a full URL, return as is
    if (url.startsWith('http')) {
      return url;
    }
    
    // If it's a relative URL, prepend the API URL
    const apiUrl = process.env.NEXT_PUBLIC_STRAPI_API_URL || 'https://strapi.dglaser.ir';
    return `${apiUrl}${url}`;
  };

  useEffect(() => {
    fetchGalleries();
  }, []);

  const fetchGalleries = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/galleries");
      if (response.ok) {
        const data = await response.json();
        setGalleries(data);
      }
    } catch (error) {
      toast.error("خطا در بارگذاری گالری‌ها");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleMediaInputChange = (field: string, value: string | number) => {
    setMediaFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleCreateGallery = async () => {
    try {
      const response = await fetch("/api/galleries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        toast.success("گالری با موفقیت ایجاد شد");
        setShowCreateForm(false);
        setFormData({ title: "", description: "", category: "" });
        fetchGalleries();
      } else {
        toast.error("خطا در ایجاد گالری");
      }
    } catch (error) {
      toast.error("خطا در ایجاد گالری");
    }
  };

  const handleAddMedia = async () => {
    if (!selectedGallery) return;

    try {
      let finalMediaUrl = mediaFormData.mediaUrl;
      
      // If mediaUrl is a File object, upload it first
      if (mediaFormData.mediaUrl instanceof File) {
        const uploadedUrl = await uploadMediaFile(mediaFormData.mediaUrl, 'galleries');
        if (!uploadedUrl) {
          toast.error("خطا در آپلود فایل");
          return;
        }
        finalMediaUrl = uploadedUrl;
      }

      const response = await fetch("/api/galleries/media", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...mediaFormData,
          mediaUrl: finalMediaUrl,
          galleryId: selectedGallery.id,
        }),
      });

      if (response.ok) {
        toast.success("فایل با موفقیت اضافه شد");
        setShowMediaForm(false);
        setMediaFormData({ mediaUrl: "", mediaType: "image", altText: "", order: 0 });
        fetchGalleries();
      } else {
        toast.error("خطا در اضافه کردن فایل");
      }
    } catch (error) {
      console.error("Error adding media:", error);
      toast.error("خطا در اضافه کردن فایل");
    }
  };

  const handleDeleteGallery = async (id: number) => {
    if (!confirm("آیا از حذف این گالری اطمینان دارید؟")) return;

    try {
      const response = await fetch(`/api/galleries/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        toast.success("گالری با موفقیت حذف شد");
        fetchGalleries();
      } else {
        toast.error("خطا در حذف گالری");
      }
    } catch (error) {
      toast.error("خطا در حذف گالری");
    }
  };

  const handleDeleteMedia = async (mediaId: number) => {
    if (!confirm("آیا از حذف این فایل اطمینان دارید؟")) return;

    try {
      const response = await fetch(`/api/galleries/media/${mediaId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        toast.success("فایل با موفقیت حذف شد");
        fetchGalleries();
      } else {
        toast.error("خطا در حذف فایل");
      }
    } catch (error) {
      toast.error("خطا در حذف فایل");
    }
  };

  const handleEditGallery = (gallery: Gallery) => {
    console.log("Edit gallery clicked:", gallery);
    setEditingGallery(gallery);
    setFormData({
      title: gallery.title,
      description: gallery.description || "",
      category: gallery.category || "",
    });
  };

  const handleUpdateGallery = async () => {
    if (!editingGallery) return;

    console.log("Updating gallery:", editingGallery.id, formData);

    try {
      const response = await fetch(`/api/galleries/${editingGallery.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      console.log("Update response:", response.status);

      if (response.ok) {
        const updatedGallery = await response.json();
        console.log("Updated gallery:", updatedGallery);
        toast.success("گالری با موفقیت ویرایش شد");
        setEditingGallery(null);
        setFormData({ title: "", description: "", category: "" });
        fetchGalleries();
      } else {
        const errorData = await response.json();
        console.error("Update error:", errorData);
        toast.error("خطا در ویرایش گالری");
      }
    } catch (error) {
      console.error("Update error:", error);
      toast.error("خطا در ویرایش گالری");
    }
  };

  const handleShowGalleryMedia = (gallery: Gallery) => {
    setSelectedGallery(gallery);
    setActiveTab("media");
  };

  const handleShowMedia = (media: GalleryMedia) => {
    setSelectedMedia(media);
    setShowMediaModal(true);
  };

  const filteredGalleries = galleries.filter(gallery => {
    const matchesSearch = gallery.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         gallery.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "all" || gallery.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">مدیریت گالری</h1>
          <p className="text-muted-foreground">مدیریت گالری‌ها، تصاویر و ویدیوها</p>
        </div>
        <Dialog open={showCreateForm} onOpenChange={setShowCreateForm}>
          <DialogTrigger asChild>
            <Button onClick={() => setShowCreateForm(true)}>
              <Plus className="mr-2 h-4 w-4" />
              افزودن گالری جدید
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>افزودن گالری جدید</DialogTitle>
              <DialogDescription>
                اطلاعات گالری جدید را وارد کنید
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="title">عنوان گالری *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => handleInputChange("title", e.target.value)}
                  placeholder="عنوان گالری"
                />
              </div>
              <div>
                <Label htmlFor="description">توضیحات</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => handleInputChange("description", e.target.value)}
                  placeholder="توضیحات گالری"
                  rows={3}
                />
              </div>
              <div>
                <Label htmlFor="category">دسته‌بندی</Label>
                <Select value={formData.category} onValueChange={(value) => handleInputChange("category", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="انتخاب کنید" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="devices">دستگاه‌ها</SelectItem>
                    <SelectItem value="products">محصولات</SelectItem>
                    <SelectItem value="companies">شرکت‌ها</SelectItem>
                    <SelectItem value="general">عمومی</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowCreateForm(false)}>
                  انصراف
                </Button>
                <Button onClick={handleCreateGallery}>
                  <Save className="mr-2 h-4 w-4" />
                  ذخیره
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search and Filter */}
      <div className="flex gap-4 mb-6">
        <div className="flex-1">
          <Input
            placeholder="جستجو در گالری‌ها..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="max-w-sm"
          />
        </div>
        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="همه دسته‌ها" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">همه دسته‌ها</SelectItem>
            <SelectItem value="devices">دستگاه‌ها</SelectItem>
            <SelectItem value="products">محصولات</SelectItem>
            <SelectItem value="companies">شرکت‌ها</SelectItem>
            <SelectItem value="general">عمومی</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="galleries">گالری‌ها</TabsTrigger>
          <TabsTrigger value="media">رسانه‌ها</TabsTrigger>
        </TabsList>

        <TabsContent value="galleries" className="space-y-4">
          {loading ? (
            <div className="text-center py-8">در حال بارگذاری...</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredGalleries.map((gallery) => (
                <Card key={gallery.id} className="cursor-pointer" onClick={() => { handleShowGalleryMedia(gallery); }}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg">{gallery.title}</CardTitle>
                        <CardDescription className="mt-2">
                          {gallery.description || "بدون توضیحات"}
                        </CardDescription>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={(e) => {
                            e.stopPropagation();
                            handleShowGalleryMedia(gallery);
                          }}>
                            <Eye className="mr-2 h-4 w-4" />
                            لیست رسانه‌ها
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={(e) => {
                            e.stopPropagation();
                            setSelectedGallery(gallery);
                            setShowMediaForm(true);
                          }}>
                            <Upload className="mr-2 h-4 w-4" />
                            افزودن فایل
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={(e) => {
                            e.stopPropagation();
                            handleEditGallery(gallery);
                          }}>
                            <Edit className="mr-2 h-4 w-4" />
                            ویرایش
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            className="text-destructive"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteGallery(gallery.id);
                            }}
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            حذف
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <Badge variant={gallery.isActive ? "default" : "secondary"}>
                        {gallery.isActive ? "فعال" : "غیرفعال"}
                      </Badge>
                      <span className="text-sm text-muted-foreground">
                        {gallery.media.length} فایل
                      </span>
                    </div>
                    {gallery.category && (
                      <Badge variant="outline" className="mt-2">
                        {gallery.category}
                      </Badge>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="media" className="space-y-4">
          {selectedGallery ? (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">
                  فایل‌های گالری: {selectedGallery.title}
                </h3>
                <Button variant="outline" onClick={() => setSelectedGallery(null)}>
                  بازگشت به لیست گالری‌ها
                </Button>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {[...selectedGallery.media].sort((a, b) => a.order - b.order).map((media) => (
                  <Card key={media.id} className="relative cursor-pointer" onClick={() => handleShowMedia(media)}>
                    <CardContent className="p-2">
                      {media.mediaType === 'image' ? (
                        <img
                          src={processMediaUrl(media.mediaUrl)}
                          alt={media.altText || "تصویر گالری"}
                          className="w-full h-32 object-cover rounded-md"
                        />
                      ) : (
                        <video
                          src={processMediaUrl(media.mediaUrl)}
                          className="w-full h-32 object-cover rounded-md"
                          muted
                        />
                      )}
                      <div className="absolute top-2 right-2 flex gap-1">
                        <Badge variant="secondary" className="text-xs">
                          {media.mediaType === 'image' ? (
                            <ImageIcon className="h-3 w-3" />
                          ) : (
                            <Video className="h-3 w-3" />
                          )}
                        </Badge>
                        <Button
                          variant="destructive"
                          size="icon"
                          className="h-6 w-6"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteMedia(media.id);
                          }}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ) : (
            <div>
              <h3 className="text-lg font-semibold mb-4">همه رسانه‌ها</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {galleries
                  .flatMap(g => g.media.map(m => ({ ...m, galleryTitle: g.title })))
                  .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                  .map((media) => (
                    <Card key={media.id} className="relative cursor-pointer" onClick={() => handleShowMedia(media)}>
                      <CardContent className="p-2">
                        {media.mediaType === 'image' ? (
                          <img
                            src={processMediaUrl(media.mediaUrl)}
                            alt={media.altText || "تصویر گالری"}
                            className="w-full h-32 object-cover rounded-md"
                          />
                        ) : (
                          <video
                            src={processMediaUrl(media.mediaUrl)}
                            className="w-full h-32 object-cover rounded-md"
                            muted
                          />
                        )}
                        <div className="absolute top-2 right-2 flex gap-1">
                          <Badge variant="secondary" className="text-xs">
                            {media.mediaType === 'image' ? (
                              <ImageIcon className="h-3 w-3" />
                            ) : (
                              <Video className="h-3 w-3" />
                            )}
                          </Badge>
                          <Button
                            variant="destructive"
                            size="icon"
                            className="h-6 w-6"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteMedia(media.id);
                            }}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                        <div className="absolute bottom-2 left-2 bg-black/50 text-white text-xs px-2 py-1 rounded">
                          {media.galleryTitle}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
              </div>
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Edit Gallery Dialog */}
      <Dialog open={!!editingGallery} onOpenChange={(open) => !open && setEditingGallery(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>ویرایش گالری</DialogTitle>
            <DialogDescription>
              اطلاعات گالری را ویرایش کنید
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="edit-title">عنوان گالری *</Label>
              <Input
                id="edit-title"
                value={formData.title}
                onChange={(e) => handleInputChange("title", e.target.value)}
                placeholder="عنوان گالری"
              />
            </div>
            <div>
              <Label htmlFor="edit-description">توضیحات</Label>
              <Textarea
                id="edit-description"
                value={formData.description}
                onChange={(e) => handleInputChange("description", e.target.value)}
                placeholder="توضیحات گالری"
                rows={3}
              />
            </div>
            <div>
              <Label htmlFor="edit-category">دسته‌بندی</Label>
              <Select value={formData.category} onValueChange={(value) => handleInputChange("category", value)}>
                <SelectTrigger>
                  <SelectValue placeholder="انتخاب کنید" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="devices">دستگاه‌ها</SelectItem>
                  <SelectItem value="products">محصولات</SelectItem>
                  <SelectItem value="companies">شرکت‌ها</SelectItem>
                  <SelectItem value="general">عمومی</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setEditingGallery(null)}>
                انصراف
              </Button>
              <Button onClick={handleUpdateGallery}>
                <Save className="mr-2 h-4 w-4" />
                ذخیره تغییرات
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Add Media Dialog */}
      <Dialog open={showMediaForm} onOpenChange={setShowMediaForm}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>افزودن فایل به گالری</DialogTitle>
            <DialogDescription>
              اطلاعات فایل جدید را وارد کنید
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <MediaUpload
              value={mediaFormData.mediaUrl}
              mediaType={mediaFormData.mediaType}
              onChange={(url, type) => {
                setMediaFormData(prev => ({
                  ...prev,
                  mediaUrl: url,
                  mediaType: type
                }));
              }}
              placeholder="فایل رسانه"
              uploadOnSubmit={true}
              category="galleries"
            />
            <div>
              <Label htmlFor="altText">متن جایگزین</Label>
              <Input
                id="altText"
                value={mediaFormData.altText}
                onChange={(e) => handleMediaInputChange("altText", e.target.value)}
                placeholder="توضیحات فایل"
              />
            </div>
            <div>
              <Label htmlFor="order">ترتیب</Label>
              <Input
                id="order"
                type="number"
                value={mediaFormData.order}
                onChange={(e) => handleMediaInputChange("order", parseInt(e.target.value))}
                placeholder="0"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowMediaForm(false)}>
                انصراف
              </Button>
              <Button onClick={handleAddMedia}>
                <Save className="mr-2 h-4 w-4" />
                ذخیره
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Media Modal */}
      {selectedMedia && (
        <Dialog open={showMediaModal} onOpenChange={setShowMediaModal}>
          <DialogContent className="max-w-4xl max-h-[90vh]">
            <DialogHeader>
              <DialogTitle>نمایش فایل</DialogTitle>
              <DialogDescription>
                {selectedMedia.altText || "فایل انتخاب شده"}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="flex justify-center">
                {selectedMedia.mediaType === 'image' ? (
                  <img
                    src={processMediaUrl(selectedMedia.mediaUrl)}
                    alt={selectedMedia.altText || "تصویر گالری"}
                    className="max-w-full max-h-[60vh] object-contain rounded-md"
                  />
                ) : (
                  <video
                    src={processMediaUrl(selectedMedia.mediaUrl)}
                    className="max-w-full max-h-[60vh] object-contain rounded-md"
                    controls
                    autoPlay
                  />
                )}
              </div>
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <div>
                  <span>نوع: </span>
                  <Badge variant="secondary">
                    {selectedMedia.mediaType === 'image' ? 'تصویر' : 'ویدیو'}
                  </Badge>
                </div>
                <div>
                  <span>ترتیب: {selectedMedia.order}</span>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowMediaModal(false)}>
                  بستن
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
} 