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

interface City {
  id: number;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export default function CitiesPage() {
  const { data: session, status } = useSession();
  const [cities, setCities] = useState<City[]>([]);
  const [loading, setLoading] = useState(true);
  const [newCityName, setNewCityName] = useState("");
  const [editingCity, setEditingCity] = useState<City | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      redirect("/login");
    }
    if (session?.user?.isSuperAdmin) {
      fetchCities();
    }
  }, [status, session]);

  const fetchCities = async () => {
    try {
      const response = await fetch("/api/basic-info/cities");
      if (!response.ok) {
        throw new Error("Failed to fetch cities");
      }
      const data = await response.json();
      setCities(data);
    } catch (error) {
      console.error("Error fetching cities:", error);
      toast.error("خطا در دریافت اطلاعات شهرها");
    } finally {
      setLoading(false);
    }
  };

  const handleAddCity = async () => {
    if (!newCityName.trim()) {
      toast.error("لطفا نام شهر را وارد کنید");
      return;
    }

    try {
      const response = await fetch("/api/basic-info/cities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newCityName.trim() }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "خطا در اضافه کردن شهر");
      }

      await fetchCities();
      setNewCityName("");
      toast.success("شهر با موفقیت اضافه شد");
    } catch (error) {
      console.error("Error adding city:", error);
      toast.error(error instanceof Error ? error.message : "خطا در اضافه کردن شهر");
    }
  };

  const handleUpdateCity = async (city: City) => {
    try {
      const response = await fetch(`/api/basic-info/cities/${city.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: city.name }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "خطا در بروزرسانی شهر");
      }

      await fetchCities();
      setEditingCity(null);
      toast.success("شهر با موفقیت بروزرسانی شد");
    } catch (error) {
      console.error("Error updating city:", error);
      toast.error(error instanceof Error ? error.message : "خطا در بروزرسانی شهر");
    }
  };

  const handleDeleteCity = async (cityId: number) => {
    try {
      const response = await fetch(`/api/basic-info/cities/${cityId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "خطا در حذف شهر");
      }

      await fetchCities();
      toast.success("شهر با موفقیت حذف شد");
    } catch (error) {
      console.error("Error deleting city:", error);
      toast.error(error instanceof Error ? error.message : "خطا در حذف شهر");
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
          <CardTitle className="text-2xl">مدیریت شهرها</CardTitle>
          <CardDescription>
            شهرهای موجود در سیستم را مدیریت کنید
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div className="flex gap-4">
              <div className="flex-1">
                <Label htmlFor="cityName">نام شهر جدید</Label>
                <Input
                  id="cityName"
                  value={newCityName}
                  onChange={(e) => setNewCityName(e.target.value)}
                  placeholder="نام شهر را وارد کنید"
                />
              </div>
              <div className="flex items-end">
                <Button onClick={handleAddCity}>
                  <Plus className="ml-2 h-4 w-4" />
                  افزودن شهر
                </Button>
              </div>
            </div>

            <div className="space-y-4">
              {cities.map((city) => (
                <div
                  key={city.id}
                  className="flex items-center justify-between rounded-lg border bg-card p-4"
                >
                  {editingCity?.id === city.id ? (
                    <div className="flex flex-1 items-center gap-4">
                      <Input
                        value={editingCity.name}
                        onChange={(e) =>
                          setEditingCity({ ...editingCity, name: e.target.value })
                        }
                      />
                      <Button
                        variant="ghost"
                        onClick={() => handleUpdateCity(editingCity)}
                      >
                        ذخیره
                      </Button>
                      <Button
                        variant="ghost"
                        onClick={() => setEditingCity(null)}
                      >
                        انصراف
                      </Button>
                    </div>
                  ) : (
                    <>
                      <span className="text-lg font-medium">{city.name}</span>
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setEditingCity(city)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDeleteCity(city.id)}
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