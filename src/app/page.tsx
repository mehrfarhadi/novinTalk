import { HeroVideo } from '@/components/hero-video';
import { ServicesSection } from '@/components/services-section';
import { WorkflowSection } from '@/components/workflow-section';
import { ProfessionalServicesSection } from '@/components/professional-services-section';
import { PartnersCarousel } from '@/components/partners-carousel';
import { LatestArticlesSection } from '@/components/latest-articles-section';
import { ContactSection } from "@/components/contact-section";

export default function Home() {
  return (
    <div className="min-h-screen">
      {/* Hero Video Section */}
      <HeroVideo />
      
      {/* Services Section */}
      <ServicesSection />
      
      {/* Workflow Section */}
      <WorkflowSection />
      
      {/* Professional Services Section */}
      <ProfessionalServicesSection />
      
      {/* Partners Carousel */}
      <PartnersCarousel />
      
      {/* Latest Articles Section */}
      <LatestArticlesSection />
      
      {/* Contact Section */}
      <ContactSection />
    </div>
  );
} 