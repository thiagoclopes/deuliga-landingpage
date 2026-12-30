import { Header } from './sections/Header';
import { Hero } from './sections/Hero';
import { HowItWorks } from './sections/HowItWorks';
import { AudienceBenefits } from './sections/AudienceBenefits';
import { MobileShowcase } from './sections/MobileShowcase';
import { WaitlistCta } from './sections/WaitlistCta';
import { Footer } from './sections/Footer';

export function LandingPage() {
  return (
    <div className="min-h-screen bg-brand-cream text-brand-ink">
      <Header />
      <main>
        <Hero />
        <HowItWorks />
        <AudienceBenefits />
        <MobileShowcase />
        <WaitlistCta />
      </main>
      <Footer />
    </div>
  );
}
