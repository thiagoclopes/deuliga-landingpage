import { MotionConfig } from 'motion/react';
import { Header } from './components/sections/Header';
import { Hero } from './components/sections/Hero';
import { HowItWorks } from './components/sections/HowItWorks';
import { AudienceBenefits } from './components/sections/AudienceBenefits';
import { MobileShowcase } from './components/sections/MobileShowcase';
import { WaitlistCta } from './components/sections/WaitlistCta';
import { Footer } from './components/sections/Footer';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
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
    </MotionConfig>
  );
}
