import { useLayoutEffect } from 'react';
import '@/styles/signspeak.css';
import { Navbar } from '@/components/signspeak/Navbar';
import { HeroSection } from '@/components/signspeak/HeroSection';
import { StatsStrip } from '@/components/signspeak/StatsStrip';
import { HowItWorksSection } from '@/components/signspeak/HowItWorksSection';
import { GestureLibrarySection } from '@/components/signspeak/GestureLibrarySection';
import { EngineeringSection } from '@/components/signspeak/EngineeringSection';
import { DetectorPreviewSection } from '@/components/signspeak/DetectorPreviewSection';
import { Footer } from '@/components/signspeak/Footer';
import { useSignSpeakTheme } from '@/theme/SignSpeakThemeProvider';

const Landing = () => {
  const { tokens } = useSignSpeakTheme();

  useLayoutEffect(() => {
    document.documentElement.setAttribute('data-signspeak-surface', 'landing');
    return () => {
      document.documentElement.removeAttribute('data-signspeak-surface');
    };
  }, []);

  return (
    <div
      id="top"
      className={`min-h-screen overflow-x-clip relative z-10 ss-root ss-font-sans ${tokens.canvas} ${tokens.selection}`}
    >
      <a
        href="#main-content"
        className={`sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2.5 focus:text-xs focus:font-semibold ${tokens.accentBg} ${tokens.focusRing}`}
      >
        Skip to main content
      </a>

      <Navbar />

      <main id="main-content">
        <HeroSection />
        <StatsStrip />
        <HowItWorksSection />
        <GestureLibrarySection />
        <EngineeringSection />
        <DetectorPreviewSection />
      </main>

      <Footer />
    </div>
  );
};

export default Landing;
