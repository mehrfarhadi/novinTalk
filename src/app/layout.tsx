import "@/styles/globals.css";
import { type Metadata } from "next";
import { Vazirmatn } from "next/font/google";
import { Inter } from "next/font/google";
import { Toaster } from "sonner";
import { TRPCReactProvider } from "@/trpc/react";
import { Providers } from "./providers";
import { ConditionalHeader } from "@/components/conditional-header";

const vazirmatn = Vazirmatn({
  subsets: ["arabic"],
  variable: "--font-vazirmatn",
});

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "HBC | شرکت بازرگانی هادی",
  description: "شرکت بازرگانی هادی - ارائه دهنده بهترین محصولات و خدمات",
  icons: [{ rel: "icon", url: "/favicon.ico" }],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fa" dir="rtl" className={`${vazirmatn.variable} ${inter.className}`} suppressHydrationWarning>
      <body className="min-h-screen bg-background text-foreground antialiased">
        <Providers>
            <TRPCReactProvider>
            <ConditionalHeader />
            <main>
                {children}
              </main>
            </TRPCReactProvider>
          </Providers>
        <Toaster position="top-center" />
      </body>
    </html>
  );
}