import { APIProvider } from '@vis.gl/react-google-maps';
import { useEffect, useState } from 'react';
import OpenerOverlay from './components/OpenerOverlay';
import Navbar from './components/Navbar';
import ComparisonHeroSection from './components/ComparisonHeroSection';
import ParallaxRevealSection from './components/ParallaxRevealSection';
import HeroSection from './components/HeroSection';
import Footer from './components/Footer';

const GOOGLE_MAPS_API_KEY = (
  import.meta.env.VITE_GOOGLE_MAPS_API_KEY || ''
).trim();
const HAS_MAPS_API_KEY = GOOGLE_MAPS_API_KEY.length > 0;

export default function App() {
  const [selectedArea, setSelectedArea] = useState<string | null>(null);
  const [quotaExceeded, setQuotaExceeded] = useState(false);

  useEffect(() => {
    const handleQuota = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuota);
  }, []);

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const pageContent = (
    <div className="min-h-screen bg-white text-[#06140A] overflow-x-clip">
      {quotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <OpenerOverlay />
      <Navbar onOrderClick={() => scrollToSection('cek-area')} />

      <main>
        {/* Section 1: Landing Page Pembanding Bergaya Fluted Glass (Tone Warna Existing) */}
        <ComparisonHeroSection
          onPrimaryAction={() => scrollToSection('cek-area')}
          onBadgeClick={() => scrollToSection('tentang')}
        />

        {/* Section 2: Kisah Perjalanan Parallax */}
        <ParallaxRevealSection />

        {/* Section 3: Landing Page Sebelumnya + Cek Jangkauan Area */}
        <HeroSection
          onExploreAbout={() => scrollToSection('kontak')}
          onOrderClick={() => scrollToSection('kontak')}
          selectedArea={selectedArea}
          onSelectArea={setSelectedArea}
          hasMapsApiKey={HAS_MAPS_API_KEY}
        />
      </main>

      <Footer />
    </div>
  );

  if (!HAS_MAPS_API_KEY) {
    return pageContent;
  }

  return (
    <APIProvider
      apiKey={GOOGLE_MAPS_API_KEY}
      language="id"
      region="ID"
      libraries={['places', 'geometry', 'marker']}
    >
      {pageContent}
    </APIProvider>
  );
}
