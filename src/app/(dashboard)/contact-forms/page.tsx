"use client";

// Dashboard pages are client-side only, no need for dynamic config

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { 
  Search, 
  Phone, 
  Mail, 
  MessageSquare, 
  MoreHorizontal, 
  CheckCircle,
  XCircle,
  Trash2,
  Eye,
  Calendar,
  User
} from "lucide-react";

interface ContactForm {
  id: number;
  name?: string;
  email?: string;
  phone?: string;
  message?: string;
  pageName?: string;
  isContacted: boolean;
  createdAt: string;
  updatedAt: string;
}

export default function ContactFormsPage() {
  const [contactForms, setContactForms] = useState<ContactForm[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedForm, setSelectedForm] = useState<ContactForm | null>(null);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);

  useEffect(() => {
    fetchContactForms();
  }, []);

  const fetchContactForms = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/contact-forms");
      if (response.ok) {
        const data = await response.json();
        setContactForms(data);
      }
    } catch (error) {
      toast.error("خطا در بارگذاری پیام‌های تماس");
    } finally {
      setLoading(false);
    }
  };

  const handleToggleContacted = async (id: number, currentStatus: boolean) => {
    try {
      const response = await fetch(`/api/contact-forms/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isContacted: !currentStatus }),
      });

      if (response.ok) {
        toast.success(currentStatus ? "پیام به عنوان تماس نشده علامت‌گذاری شد" : "پیام به عنوان تماس شده علامت‌گذاری شد");
        fetchContactForms();
      } else {
        toast.error("خطا در به‌روزرسانی وضعیت");
      }
    } catch (error) {
      toast.error("خطا در به‌روزرسانی وضعیت");
    }
  };

  const handleDeleteForm = async (id: number) => {
    if (!confirm("آیا از حذف این پیام اطمینان دارید؟")) return;

    try {
      const response = await fetch(`/api/contact-forms/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        toast.success("پیام با موفقیت حذف شد");
        fetchContactForms();
      } else {
        toast.error("خطا در حذف پیام");
      }
    } catch (error) {
      toast.error("خطا در حذف پیام");
    }
  };

  const handleShowDetails = (form: ContactForm) => {
    setSelectedForm(form);
    setShowDetailsDialog(true);
  };

  const filteredForms = contactForms.filter(form => {
    const searchLower = searchTerm.toLowerCase();
    return (
      form.name?.toLowerCase().includes(searchLower) ||
      form.email?.toLowerCase().includes(searchLower) ||
      form.phone?.includes(searchTerm) ||
      form.message?.toLowerCase().includes(searchLower) ||
      form.pageName?.toLowerCase().includes(searchLower)
    );
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fa-IR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">پیام‌های تماس</h1>
          <p className="text-muted-foreground">مدیریت پیام‌های دریافتی از فرم تماس</p>
        </div>
        <div className="flex items-center gap-4">
          <Badge variant="outline" className="text-sm">
            {contactForms.filter(f => !f.isContacted).length} پیام جدید
          </Badge>
        </div>
      </div>

      {/* Search */}
      <div className="mb-6">
        <Input
          placeholder="جستجو در پیام‌ها..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-sm"
        />
      </div>

      {/* Contact Forms Table */}
      <Card>
        <CardHeader>
          <CardTitle>لیست پیام‌های تماس</CardTitle>
          <CardDescription>
            تمام پیام‌های دریافتی از فرم تماس
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">در حال بارگذاری...</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>وضعیت</TableHead>
                  <TableHead>نام</TableHead>
                  <TableHead>اطلاعات تماس</TableHead>
                  <TableHead>صفحه</TableHead>
                  <TableHead>تاریخ</TableHead>
                  <TableHead>عملیات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredForms.map((form) => (
                  <TableRow key={form.id} className={!form.isContacted ? "bg-muted/50" : ""}>
                    <TableCell>
                      <Badge variant={form.isContacted ? "default" : "secondary"}>
                        {form.isContacted ? (
                          <>
                            <CheckCircle className="mr-1 h-3 w-3" />
                            تماس شده
                          </>
                        ) : (
                          <>
                            <XCircle className="mr-1 h-3 w-3" />
                            تماس نشده
                          </>
                        )}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-muted-foreground" />
                        <span>{form.name || "بدون نام"}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        {form.phone && (
                          <div className="flex items-center gap-2 text-sm">
                            <Phone className="h-3 w-3 text-muted-foreground" />
                            <span>{form.phone}</span>
                          </div>
                        )}
                        {form.email && (
                          <div className="flex items-center gap-2 text-sm">
                            <Mail className="h-3 w-3 text-muted-foreground" />
                            <span>{form.email}</span>
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs">
                        {form.pageName || "نامشخص"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Calendar className="h-3 w-3" />
                        <span>{formatDate(form.createdAt)}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleShowDetails(form)}>
                            <Eye className="mr-2 h-4 w-4" />
                            مشاهده جزئیات
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleToggleContacted(form.id, form.isContacted)}>
                            {form.isContacted ? (
                              <>
                                <XCircle className="mr-2 h-4 w-4" />
                                علامت‌گذاری به عنوان تماس نشده
                              </>
                            ) : (
                              <>
                                <CheckCircle className="mr-2 h-4 w-4" />
                                علامت‌گذاری به عنوان تماس شده
                              </>
                            )}
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            className="text-destructive"
                            onClick={() => handleDeleteForm(form.id)}
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            حذف
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Details Dialog */}
      <Dialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>جزئیات پیام تماس</DialogTitle>
            <DialogDescription>
              اطلاعات کامل پیام دریافتی
            </DialogDescription>
          </DialogHeader>
          {selectedForm && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">نام:</label>
                  <p className="text-sm">{selectedForm.name || "بدون نام"}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">صفحه:</label>
                  <p className="text-sm">{selectedForm.pageName || "نامشخص"}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">تلفن:</label>
                  <p className="text-sm">{selectedForm.phone || "ثبت نشده"}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">ایمیل:</label>
                  <p className="text-sm">{selectedForm.email || "ثبت نشده"}</p>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">پیام:</label>
                <p className="text-sm mt-1 p-3 bg-muted rounded-md">
                  {selectedForm.message || "بدون پیام"}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm text-muted-foreground">
                <div>
                  <span>تاریخ ارسال: {formatDate(selectedForm.createdAt)}</span>
                </div>
                <div>
                  <span>آخرین به‌روزرسانی: {formatDate(selectedForm.updatedAt)}</span>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button 
                  variant="outline" 
                  onClick={() => handleToggleContacted(selectedForm.id, selectedForm.isContacted)}
                >
                  {selectedForm.isContacted ? (
                    <>
                      <XCircle className="mr-2 h-4 w-4" />
                      علامت‌گذاری به عنوان تماس نشده
                    </>
                  ) : (
                    <>
                      <CheckCircle className="mr-2 h-4 w-4" />
                      علامت‌گذاری به عنوان تماس شده
                    </>
                  )}
                </Button>
                <Button variant="outline" onClick={() => setShowDetailsDialog(false)}>
                  بستن
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
} 