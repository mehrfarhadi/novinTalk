import type { Metadata } from "next";
import { ContactSection } from "@/components/contact-section";

export const metadata: Metadata = {
  title: "ارتباط با ما | نوین تاک",
  description: "با ما در تماس باشید. شماره تماس، ایمیل، آدرس و فرم تماس شرکت نوین تاک",
};

export default function ContactPage() {
  return <ContactSection />;
} 