import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { HeroSection } from '../components/landing/HeroSection';
import { UploadSection } from '../components/landing/UploadSection';
import { HowItWorksSection } from '../components/landing/HowItWorksSection';
import { FeaturesSection } from '../components/landing/FeaturesSection';
import { AboutSection } from '../components/landing/AboutSection';

export function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-[#111827]">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <UploadSection />
        <HowItWorksSection />
        <FeaturesSection />
        <AboutSection />
      </main>
      <Footer />
    </div>
  );
}
