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

interface Tag {
  id: number;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export default function TagsPage() {
  const { data: session, status } = useSession();
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);
  const [newTagName, setNewTagName] = useState("");
  const [editingTag, setEditingTag] = useState<Tag | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      redirect("/login");
    }
    if (session?.user?.isSuperAdmin) {
      fetchTags();
    }
  }, [status, session]);

  const fetchTags = async () => {
    try {
      const response = await fetch("/api/basic-info/tags");
      if (!response.ok) {
        throw new Error("Failed to fetch tags");
      }
      const data = await response.json();
      setTags(data);
    } catch (error) {
      console.error("Error fetching tags:", error);
      toast.error("خطا در دریافت اطلاعات تگ‌ها");
    } finally {
      setLoading(false);
    }
  };

  const handleAddTag = async () => {
    if (!newTagName.trim()) {
      toast.error("لطفا نام تگ را وارد کنید");
      return;
    }

    try {
      const response = await fetch("/api/basic-info/tags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newTagName.trim() }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "خطا در اضافه کردن تگ");
      }

      await fetchTags();
      setNewTagName("");
      toast.success("تگ با موفقیت اضافه شد");
    } catch (error) {
      console.error("Error adding tag:", error);
      toast.error(error instanceof Error ? error.message : "خطا در اضافه کردن تگ");
    }
  };

  const handleUpdateTag = async (tag: Tag) => {
    try {
      const response = await fetch(`/api/basic-info/tags/${tag.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: tag.name }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "خطا در بروزرسانی تگ");
      }

      await fetchTags();
      setEditingTag(null);
      toast.success("تگ با موفقیت بروزرسانی شد");
    } catch (error) {
      console.error("Error updating tag:", error);
      toast.error(error instanceof Error ? error.message : "خطا در بروزرسانی تگ");
    }
  };

  const handleDeleteTag = async (tagId: number) => {
    try {
      const response = await fetch(`/api/basic-info/tags/${tagId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "خطا در حذف تگ");
      }

      await fetchTags();
      toast.success("تگ با موفقیت حذف شد");
    } catch (error) {
      console.error("Error deleting tag:", error);
      toast.error(error instanceof Error ? error.message : "خطا در حذف تگ");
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
          <CardTitle className="text-2xl">مدیریت تگ‌ها</CardTitle>
          <CardDescription>
            تگ‌های موجود در سیستم را مدیریت کنید
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div className="flex gap-4">
              <div className="flex-1">
                <Label htmlFor="tagName">نام تگ جدید</Label>
                <Input
                  id="tagName"
                  value={newTagName}
                  onChange={(e) => setNewTagName(e.target.value)}
                  placeholder="نام تگ را وارد کنید"
                />
              </div>
              <div className="flex items-end">
                <Button onClick={handleAddTag}>
                  <Plus className="ml-2 h-4 w-4" />
                  افزودن تگ
                </Button>
              </div>
            </div>

            <div className="space-y-4">
              {tags.map((tag) => (
                <div
                  key={tag.id}
                  className="flex items-center justify-between rounded-lg border bg-card p-4"
                >
                  {editingTag?.id === tag.id ? (
                    <div className="flex flex-1 items-center gap-4">
                      <Input
                        value={editingTag.name}
                        onChange={(e) =>
                          setEditingTag({ ...editingTag, name: e.target.value })
                        }
                      />
                      <Button
                        variant="ghost"
                        onClick={() => handleUpdateTag(editingTag)}
                      >
                        ذخیره
                      </Button>
                      <Button
                        variant="ghost"
                        onClick={() => setEditingTag(null)}
                      >
                        انصراف
                      </Button>
                    </div>
                  ) : (
                    <>
                      <span className="text-lg font-medium">{tag.name}</span>
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setEditingTag(tag)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDeleteTag(tag.id)}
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