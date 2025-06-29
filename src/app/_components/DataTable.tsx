"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Plus, Trash2, Pencil } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";

interface DataTableProps {
  dataType: string;
  title: string;
  description: string;
  columns: {
    key: string;
    label: string;
  }[];
  apiEndpoint: string;
}

interface Access {
  canRead: boolean;
  canWrite: boolean;
  canDelete: boolean;
  canCreate: boolean;
}

export function DataTable({ dataType, title, description, columns, apiEndpoint }: DataTableProps) {
  const { data: session } = useSession();
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [access, setAccess] = useState<Access>({
    canRead: false,
    canWrite: false,
    canDelete: false,
    canCreate: false,
  });
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [formData, setFormData] = useState<Record<string, string>>({});

  useEffect(() => {
    checkAccess();
  }, [session]);

  const checkAccess = async () => {
    try {
      const response = await fetch("/api/check-access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dataType }),
      });

      if (response.ok) {
        const accessData = await response.json();
        setAccess(accessData);
        if (accessData.canRead) {
          fetchData();
        }
      }
    } catch (error) {
      console.error("Error checking access:", error);
      toast.error("خطا در بررسی دسترسی");
    }
  };

  const fetchData = async () => {
    try {
      const response = await fetch(apiEndpoint);
      if (response.ok) {
        const data = await response.json();
        setData(data);
      } else {
        throw new Error("خطا در دریافت اطلاعات");
      }
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("خطا در دریافت اطلاعات");
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    try {
      const response = await fetch(apiEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        await fetchData();
        setIsCreateDialogOpen(false);
        setFormData({});
        toast.success("اطلاعات با موفقیت ثبت شد");
      } else {
        throw new Error("خطا در ثبت اطلاعات");
      }
    } catch (error) {
      console.error("Error creating data:", error);
      toast.error("خطا در ثبت اطلاعات");
    }
  };

  const handleEdit = async () => {
    try {
      const response = await fetch(`${apiEndpoint}/${selectedItem.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        await fetchData();
        setIsEditDialogOpen(false);
        setSelectedItem(null);
        setFormData({});
        toast.success("اطلاعات با موفقیت بروزرسانی شد");
      } else {
        throw new Error("خطا در بروزرسانی اطلاعات");
      }
    } catch (error) {
      console.error("Error updating data:", error);
      toast.error("خطا در بروزرسانی اطلاعات");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`${apiEndpoint}/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        await fetchData();
        toast.success("اطلاعات با موفقیت حذف شد");
      } else {
        throw new Error("خطا در حذف اطلاعات");
      }
    } catch (error) {
      console.error("Error deleting data:", error);
      toast.error("خطا در حذف اطلاعات");
    }
  };

  if (loading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!access.canRead) {
    return (
      <Alert variant="destructive">
        <AlertDescription>شما دسترسی لازم برای مشاهده این اطلاعات را ندارید</AlertDescription>
      </Alert>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {access.canCreate && (
            <Button onClick={() => setIsCreateDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              افزودن
            </Button>
          )}

          <ScrollArea className="h-[400px] rounded-md border">
            <div className="rounded-md border">
              <div className="grid grid-cols-12 gap-4 border-b bg-muted/50 p-4 text-sm font-medium">
                {columns.map((column) => (
                  <div key={column.key}>{column.label}</div>
                ))}
                {access.canWrite && <div>عملیات</div>}
              </div>
              {data.map((item) => (
                <div
                  key={item.id}
                  className="grid grid-cols-12 gap-4 border-b p-4 text-sm last:border-0 hover:bg-muted/50"
                >
                  {columns.map((column) => (
                    <div key={column.key}>{item[column.key]}</div>
                  ))}
                  {access.canWrite && (
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          setSelectedItem(item);
                          setFormData(item);
                          setIsEditDialogOpen(true);
                        }}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      {access.canDelete && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(item.id)}
                          className="text-red-500 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </ScrollArea>
        </div>
      </CardContent>

      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>افزودن {title}</DialogTitle>
            <DialogDescription>
              اطلاعات جدید را وارد کنید
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            {columns.map((column) => (
              <div key={column.key} className="grid gap-2">
                <Label htmlFor={column.key}>{column.label}</Label>
                <Input
                  id={column.key}
                  value={formData[column.key] || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, [column.key]: e.target.value })
                  }
                />
              </div>
            ))}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
              انصراف
            </Button>
            <Button onClick={handleCreate}>ذخیره</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>ویرایش {title}</DialogTitle>
            <DialogDescription>
              اطلاعات را ویرایش کنید
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            {columns.map((column) => (
              <div key={column.key} className="grid gap-2">
                <Label htmlFor={column.key}>{column.label}</Label>
                <Input
                  id={column.key}
                  value={formData[column.key] || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, [column.key]: e.target.value })
                  }
                />
              </div>
            ))}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              انصراف
            </Button>
            <Button onClick={handleEdit}>ذخیره تغییرات</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
} 