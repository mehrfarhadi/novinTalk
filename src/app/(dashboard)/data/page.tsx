"use client";

// Dashboard pages are client-side only, no need for dynamic config

import { useSession } from "next-auth/react";
import { redirect } from "next/navigation";
import { DataTable } from "@/app/_components/DataTable";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function DataPage() {
  const { data: session, status } = useSession();

  if (status === "unauthenticated") {
    redirect("/login");
  }

  return (
    <div className="container mx-auto space-y-6 py-6">
      <Tabs defaultValue="samples" className="space-y-4">
        <TabsList>
          <TabsTrigger value="samples">نمونه‌ها</TabsTrigger>
          <TabsTrigger value="irc">IRC</TabsTrigger>
          <TabsTrigger value="depo">Depo</TabsTrigger>
          <TabsTrigger value="flavours">Flavours</TabsTrigger>
          <TabsTrigger value="companies">شرکت‌ها</TabsTrigger>
          <TabsTrigger value="accounts">حساب‌ها</TabsTrigger>
          <TabsTrigger value="sample-request">درخواست نمونه</TabsTrigger>
          <TabsTrigger value="projects">پروژه‌ها</TabsTrigger>
          <TabsTrigger value="credit-debt">اعتبار/بدهی</TabsTrigger>
          <TabsTrigger value="crm-project">پروژه CRM</TabsTrigger>
        </TabsList>

        <TabsContent value="samples">
          <DataTable
            dataType="Samples"
            title="نمونه‌ها"
            description="مدیریت نمونه‌های محصولات"
            columns={[
              { key: "name", label: "نام" },
              { key: "code", label: "کد" },
              { key: "description", label: "توضیحات" },
            ]}
            apiEndpoint="/api/data/samples"
          />
        </TabsContent>

        <TabsContent value="irc">
          <DataTable
            dataType="IRC"
            title="IRC"
            description="مدیریت اطلاعات IRC"
            columns={[
              { key: "name", label: "نام" },
              { key: "code", label: "کد" },
              { key: "description", label: "توضیحات" },
            ]}
            apiEndpoint="/api/data/irc"
          />
        </TabsContent>

        <TabsContent value="depo">
          <DataTable
            dataType="Depo"
            title="Depo"
            description="مدیریت اطلاعات Depo"
            columns={[
              { key: "name", label: "نام" },
              { key: "code", label: "کد" },
              { key: "description", label: "توضیحات" },
            ]}
            apiEndpoint="/api/data/depo"
          />
        </TabsContent>

        <TabsContent value="flavours">
          <DataTable
            dataType="Flavours"
            title="Flavours"
            description="مدیریت اطلاعات Flavours"
            columns={[
              { key: "name", label: "نام" },
              { key: "code", label: "کد" },
              { key: "description", label: "توضیحات" },
            ]}
            apiEndpoint="/api/data/flavours"
          />
        </TabsContent>

        <TabsContent value="companies">
          <DataTable
            dataType="Companies"
            title="شرکت‌ها"
            description="مدیریت اطلاعات شرکت‌ها"
            columns={[
              { key: "name", label: "نام" },
              { key: "code", label: "کد" },
              { key: "description", label: "توضیحات" },
            ]}
            apiEndpoint="/api/data/companies"
          />
        </TabsContent>

        <TabsContent value="accounts">
          <DataTable
            dataType="Accounts"
            title="حساب‌ها"
            description="مدیریت حساب‌ها"
            columns={[
              { key: "name", label: "نام" },
              { key: "code", label: "کد" },
              { key: "description", label: "توضیحات" },
            ]}
            apiEndpoint="/api/data/accounts"
          />
        </TabsContent>

        <TabsContent value="sample-request">
          <DataTable
            dataType="Sample Request"
            title="درخواست نمونه"
            description="مدیریت درخواست‌های نمونه"
            columns={[
              { key: "name", label: "نام" },
              { key: "code", label: "کد" },
              { key: "description", label: "توضیحات" },
            ]}
            apiEndpoint="/api/data/sample-request"
          />
        </TabsContent>

        <TabsContent value="projects">
          <DataTable
            dataType="Projects"
            title="پروژه‌ها"
            description="مدیریت پروژه‌ها"
            columns={[
              { key: "name", label: "نام" },
              { key: "code", label: "کد" },
              { key: "description", label: "توضیحات" },
            ]}
            apiEndpoint="/api/data/projects"
          />
        </TabsContent>

        <TabsContent value="credit-debt">
          <DataTable
            dataType="Credit/Debt"
            title="اعتبار/بدهی"
            description="مدیریت اعتبار و بدهی‌ها"
            columns={[
              { key: "name", label: "نام" },
              { key: "code", label: "کد" },
              { key: "description", label: "توضیحات" },
            ]}
            apiEndpoint="/api/data/credit-debt"
          />
        </TabsContent>

        <TabsContent value="crm-project">
          <DataTable
            dataType="CRM Project"
            title="پروژه CRM"
            description="مدیریت پروژه‌های CRM"
            columns={[
              { key: "name", label: "نام" },
              { key: "code", label: "کد" },
              { key: "description", label: "توضیحات" },
            ]}
            apiEndpoint="/api/data/crm-project"
          />
        </TabsContent>
      </Tabs>
    </div>
  );
} 