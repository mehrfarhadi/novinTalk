"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { redirect } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

const DATA_TYPES = [
  "Samples",
  "IRC",
  "Depo",
  "Flavours",
  "Companies",
  "Accounts",
  "Sample Request",
  "Projects",
  "Credit/Debt",
  "CRM Project",
] as const;

interface Permission {
  id: number;
  dataType: string;
  canRead: boolean;
  canWrite: boolean;
  canDelete: boolean;
  canCreate: boolean;
}

interface User {
  id: string;
  username: string;
  name: string | null;
  permissions: Permission[];
}

export default function PermissionsPage() {
  const { data: session, status } = useSession();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const [selectedDataType, setSelectedDataType] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      redirect("/login");
    }
    if (session?.user?.isSuperAdmin) {
      fetchUsers();
    }
  }, [status, session]);

  const fetchUsers = async () => {
    try {
      const response = await fetch("/api/users");
      if (!response.ok) {
        throw new Error("Failed to fetch users");
      }
      const data = await response.json();
      setUsers(data);
    } catch (error) {
      console.error("Error fetching users:", error);
      toast.error("خطا در دریافت اطلاعات کاربران");
    } finally {
      setLoading(false);
    }
  };

  const handleAddDataAccess = async () => {
    if (!selectedUser || !selectedDataType) {
      toast.error("لطفا کاربر و نوع داده را انتخاب کنید");
      return;
    }

    try {
      const response = await fetch("/api/permissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: selectedUser,
          dataType: selectedDataType,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "خطا در اضافه کردن دسترسی");
      }

      await fetchUsers();
      setSelectedDataType("");
      toast.success("دسترسی جدید با موفقیت اضافه شد");
    } catch (error) {
      console.error("Error adding permission:", error);
      toast.error(error instanceof Error ? error.message : "خطا در اضافه کردن دسترسی");
    }
  };

  const handlePermissionChange = async (
    permissionId: number,
    field: "canRead" | "canWrite" | "canDelete" | "canCreate",
    value: boolean
  ) => {
    try {
      const response = await fetch(`/api/permissions/${permissionId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ [field]: value }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "خطا در بروزرسانی دسترسی");
      }

      // Update local state
      setUsers((prevUsers) =>
        prevUsers.map((user) => ({
          ...user,
          permissions: user.permissions.map((permission) =>
            permission.id === permissionId
              ? { ...permission, [field]: value }
              : permission
          ),
        }))
      );

      toast.success("دسترسی با موفقیت بروزرسانی شد");
    } catch (error) {
      console.error("Error updating permission:", error);
      toast.error(error instanceof Error ? error.message : "خطا در بروزرسانی دسترسی");
    }
  };

  const handleDeletePermission = async (permissionId: number) => {
    try {
      const response = await fetch(`/api/permissions/${permissionId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "خطا در حذف دسترسی");
      }

      // Update local state
      setUsers((prevUsers) =>
        prevUsers.map((user) => ({
          ...user,
          permissions: user.permissions.filter((p) => p.id !== permissionId),
        }))
      );

      toast.success("دسترسی با موفقیت حذف شد");
    } catch (error) {
      console.error("Error deleting permission:", error);
      toast.error(error instanceof Error ? error.message : "خطا در حذف دسترسی");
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
          <CardTitle className="text-2xl">مدیریت دسترسی‌ها</CardTitle>
          <CardDescription>
            دسترسی‌های کاربران به داده‌های مختلف را مدیریت کنید
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="user">کاربر</Label>
                <Select
                  value={selectedUser || ""}
                  onValueChange={setSelectedUser}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="انتخاب کاربر" />
                  </SelectTrigger>
                  <SelectContent>
                    {users.map((user) => (
                      <SelectItem key={user.id} value={user.id}>
                        {user.name || user.username}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="dataType">نوع داده</Label>
                <div className="flex gap-2">
                  <Select
                    value={selectedDataType}
                    onValueChange={setSelectedDataType}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="انتخاب نوع داده" />
                    </SelectTrigger>
                    <SelectContent>
                      {DATA_TYPES.map((type) => (
                        <SelectItem key={type} value={type}>
                          {type}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button onClick={handleAddDataAccess}>
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>

            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {selectedUser && (
              <div className="space-y-4">
                {users
                  .find((u) => u.id === selectedUser)
                  ?.permissions.map((permission) => (
                    <div
                      key={permission.id}
                      className="flex flex-col gap-4 rounded-lg border bg-card p-4 shadow-sm md:flex-row md:items-center md:justify-between"
                    >
                      <div className="flex flex-col gap-1">
                        <h3 className="text-lg font-semibold">{permission.dataType}</h3>
                        <p className="text-sm text-muted-foreground">
                          دسترسی‌های تعریف شده برای این نوع داده
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-4">
                        <div className="flex items-center gap-2">
                          <Checkbox
                            id={`read-${permission.id}`}
                            checked={permission.canRead}
                            onCheckedChange={(checked: boolean) =>
                              handlePermissionChange(permission.id, "canRead", checked)
                            }
                          />
                          <Label htmlFor={`read-${permission.id}`}>خواندن</Label>
                        </div>
                        <div className="flex items-center gap-2">
                          <Checkbox
                            id={`write-${permission.id}`}
                            checked={permission.canWrite}
                            onCheckedChange={(checked: boolean) =>
                              handlePermissionChange(permission.id, "canWrite", checked)
                            }
                          />
                          <Label htmlFor={`write-${permission.id}`}>نوشتن</Label>
                        </div>
                        <div className="flex items-center gap-2">
                          <Checkbox
                            id={`delete-${permission.id}`}
                            checked={permission.canDelete}
                            onCheckedChange={(checked: boolean) =>
                              handlePermissionChange(permission.id, "canDelete", checked)
                            }
                          />
                          <Label htmlFor={`delete-${permission.id}`}>حذف</Label>
                        </div>
                        <div className="flex items-center gap-2">
                          <Checkbox
                            id={`create-${permission.id}`}
                            checked={permission.canCreate}
                            onCheckedChange={(checked: boolean) =>
                              handlePermissionChange(permission.id, "canCreate", checked)
                            }
                          />
                          <Label htmlFor={`create-${permission.id}`}>ایجاد</Label>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
} 