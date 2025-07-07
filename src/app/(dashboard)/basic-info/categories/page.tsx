"use client";

// Dashboard pages are client-side only, no need for dynamic config

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { redirect } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Plus, Trash2, Pencil } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { toast } from "sonner";

interface Category {
  id: number;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export default function CategoriesPage() {
  const { data: session, status } = useSession();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      redirect("/login");
    }
    if (session?.user?.isSuperAdmin) {
      fetchCategories();
    }
  }, [status, session]);

  const fetchCategories = async () => {
    try {
      const response = await fetch("/api/basic-info/categories");
      if (!response.ok) {
        throw new Error("Failed to fetch categories");
      }
      const data = await response.json();
      setCategories(data);
    } catch (error) {
      console.error("Error fetching categories:", error);
      toast.error("خطا در دریافت اطلاعات دسته‌بندی‌ها");
    } finally {
      setLoading(false);
    }
  };

  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) {
      toast.error("لطفا نام دسته‌بندی را وارد کنید");
      return;
    }

    try {
      const response = await fetch("/api/basic-info/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newCategoryName.trim() }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "خطا در اضافه کردن دسته‌بندی");
      }

      await fetchCategories();
      setNewCategoryName("");
      toast.success("دسته‌بندی با موفقیت اضافه شد");
    } catch (error) {
      console.error("Error adding category:", error);
      toast.error(error instanceof Error ? error.message : "خطا در اضافه کردن دسته‌بندی");
    }
  };

  const handleUpdateCategory = async (category: Category) => {
    try {
      const response = await fetch(`/api/basic-info/categories/${category.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: category.name }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "خطا در بروزرسانی دسته‌بندی");
      }

      await fetchCategories();
      setEditingCategory(null);
      toast.success("دسته‌بندی با موفقیت بروزرسانی شد");
    } catch (error) {
      console.error("Error updating category:", error);
      toast.error(error instanceof Error ? error.message : "خطا در بروزرسانی دسته‌بندی");
    }
  };

  const handleDeleteCategory = async (categoryId: number) => {
    try {
      const response = await fetch(`/api/basic-info/categories/${categoryId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "خطا در حذف دسته‌بندی");
      }

      await fetchCategories();
      toast.success("دسته‌بندی با موفقیت حذف شد");
    } catch (error) {
      console.error("Error deleting category:", error);
      toast.error(error instanceof Error ? error.message : "خطا در حذف دسته‌بندی");
    }
  };

  if (status === "loading" || loading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!session?.user?.isSuperAdmin) {
    return (
      <Alert variant="destructive">
        <AlertDescription>دسترسی غیرمجاز</AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="container mx-auto space-y-6 py-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">مدیریت دسته‌بندی‌ها</CardTitle>
          <CardDescription>
            دسته‌بندی‌های موجود در سیستم را مدیریت کنید
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div className="flex gap-4">
              <div className="flex-1">
                <Label htmlFor="categoryName">نام دسته‌بندی جدید</Label>
                <Input
                  id="categoryName"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="نام دسته‌بندی را وارد کنید"
                />
              </div>
              <div className="flex items-end">
                <Button onClick={handleAddCategory}>
                  <Plus className="ml-2 h-4 w-4" />
                  افزودن دسته‌بندی
                </Button>
              </div>
            </div>

            <div className="space-y-4">
              {categories.map((category) => (
                <div
                  key={category.id}
                  className="flex items-center justify-between rounded-lg border bg-card p-4"
                >
                  {editingCategory?.id === category.id ? (
                    <div className="flex flex-1 items-center gap-4">
                      <Input
                        value={editingCategory.name}
                        onChange={(e) =>
                          setEditingCategory({ ...editingCategory, name: e.target.value })
                        }
                      />
                      <Button
                        variant="ghost"
                        onClick={() => handleUpdateCategory(editingCategory)}
                      >
                        ذخیره
                      </Button>
                      <Button
                        variant="ghost"
                        onClick={() => setEditingCategory(null)}
                      >
                        انصراف
                      </Button>
                    </div>
                  ) : (
                    <>
                      <span className="text-lg font-medium">{category.name}</span>
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setEditingCategory(category)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDeleteCategory(category.id)}
                          className="text-red-500 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
} 