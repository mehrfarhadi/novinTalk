import type { Metadata } from "next";
import { ContactSection } from "@/components/contact-section";

export const metadata: Metadata = {
  title: "ارتباط با ما | دیجی لیزر",
  description: "با ما در تماس باشید. شماره تماس، ایمیل، آدرس و فرم تماس شرکت دیجی لیزر",
};

export default function ContactPage() {
  return <ContactSection />;
} 