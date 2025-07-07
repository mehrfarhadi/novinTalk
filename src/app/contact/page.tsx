import type { Metadata } from "next";
import { ContactSection } from "@/components/contact-section";

export const metadata: Metadata = {
  title: "ارتباط با ما | HBC",
  description: "با ما در تماس باشید. شماره تماس، ایمیل، آدرس و فرم تماس شرکت بازرگانی هادی",
};

export default function ContactPage() {
  return <ContactSection isFullPage={true} />;
} 