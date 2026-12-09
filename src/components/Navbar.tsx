import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Phone } from 'lucide-react';
import { useEffect, useState } from 'react';

interface NavbarProps {
  onOrderClick?: () => void;
}

const NAV_ITEMS = [
  { label: 'Beranda', href: '#beranda', sectionId: 'beranda' },
  { label: 'Tentang Kami', href: '#tentang', sectionId: 'tentang' },
  { label: 'Cek Area', href: '#cek-area', sectionId: 'cek-area' },
  { label: 'Kontak', href: '#kontak', sectionId: 'kontak' },
];

const SMOOTH_SPRING = {
  type: 'spring' as const,
  stiffness: 240,
  damping: 30,
  mass: 0.9,
};

export default function Navbar({ onOrderClick }: NavbarProps) {
  const prefersReducedMotion = useReducedMotion();
  const [activeId, setActiveId] = useState<string>('beranda');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  const coverTargetId = hoveredId ?? activeId;

  useEffect(() => {
    const updateActiveSection = () => {
      let currentSection = 'beranda';
      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.sectionId);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= window.innerHeight * 0.42 && rect.bottom > 80) {
          currentSection = item.sectionId;
        }
      }
      setActiveId(currentSection);
    };

    updateActiveSection();
    window.addEventListener('scroll', updateActiveSection, { passive: true });
    window.addEventListener('resize', updateActiveSection, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateActiveSection);
      window.removeEventListener('resize', updateActiveSection);
    };
  }, []);

  const handleNavigate = (sectionId: string) => {
    setActiveId(sectionId);
    setMobileOpen(false);
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (onOrderClick) {
      onOrderClick();
    }
  };

  const handleContactAction = () => {
    setMobileOpen(false);
    const kontakEl = document.getElementById('kontak');
    if (kontakEl) {
      setActiveId('kontak');
      kontakEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (onOrderClick) {
      onOrderClick();
    }
  };

  return (
    <header className="fixed top-4 md:top-5 left-0 right-0 z-50 px-5 sm:px-8 lg:px-12 pointer-events-none">
      {/* Hidden SVG Gooey Filter for Center Liquid-Connected Lobes */}
      <svg
        aria-hidden="true"
        width="0"
        height="0"
        className="absolute pointer-events-none"
      >
        <defs>
          <filter
            id="dcj-navbar-goo"
            x="-15%"
            y="-50%"
            width="130%"
            height="200%"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>

      <div className="max-w-7xl mx-auto">
        <div className="relative flex items-center justify-between gap-4 h-11 sm:h-12">
          {/* Left Zone: Round Glass Circle Logo Mark Matching Phone Button */}
          <div className="pointer-events-auto flex items-center shrink-0">
            <motion.a
              href="#beranda"
              onClick={(e) => {
                e.preventDefault();
                handleNavigate('beranda');
              }}
              whileHover={prefersReducedMotion ? undefined : { scale: 1.07 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
              aria-label="Daily Catering Jogja — Beranda"
              className="inline-flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#EDF2EE]/90 hover:bg-[#D8FF9E] border border-[#0A2210]/8 shadow-[0_4px_14px_rgba(6,20,10,0.07)] backdrop-blur-md transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B6E3A]"
            >
              <img
                src="/assets/aistudio/icon_4x_2d0b0f1e.webp"
                alt="Daily Catering Jogja"
                referrerPolicy="no-referrer"
                className="w-6 h-6 sm:w-[26px] sm:h-[26px] object-contain"
                style={{
                  filter: 'brightness(0) saturate(100%)',
                }}
              />
            </motion.a>
          </div>

          {/* Center Zone: Organic Gooey Connected Pill Navigation with Ultra-Smooth Borderless Cover */}
          <nav
            aria-label="Navigasi utama"
            onMouseLeave={() => setHoveredId(null)}
            className="pointer-events-auto hidden sm:flex items-center justify-center relative"
          >
            <div className="relative inline-flex items-center">
              {/* Gooey Liquid Backdrop Layer */}
              <div
                aria-hidden="true"
                className="absolute inset-0 flex items-center opacity-90 drop-shadow-[0_4px_14px_rgba(6,20,10,0.06)] pointer-events-none"
                style={{ filter: 'url(#dcj-navbar-goo)' }}
              >
                {NAV_ITEMS.map((item) => {
                  const isCovered = coverTargetId === item.sectionId;
                  return (
                    <div
                      key={`goo-${item.sectionId}`}
                      className="relative flex items-center justify-center px-4 md:px-5 h-10 mx-[4px]"
                    >
                      <span
                        className="absolute inset-0 rounded-full bg-[#EDF2EE]"
                        aria-hidden="true"
                      />

                      {isCovered && (
                        <motion.span
                          layoutId="dcj-nav-goo-cover"
                          transition={
                            prefersReducedMotion
                              ? { duration: 0 }
                              : SMOOTH_SPRING
                          }
                          className="absolute -inset-x-1 -inset-y-[3px] rounded-full bg-[#D8FF9E] will-change-transform"
                        />
                      )}

                      <span className="invisible text-[13px] font-medium whitespace-nowrap">
                        {item.label}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Interactive Foreground Text Links + Smooth Borderless Cover */}
              <div className="relative z-10 flex items-center">
                {NAV_ITEMS.map((item) => {
                  const isActive = activeId === item.sectionId;
                  const isCovered = coverTargetId === item.sectionId;
                  return (
                    <a
                      key={item.sectionId}
                      href={item.href}
                      onMouseEnter={() => setHoveredId(item.sectionId)}
                      onFocus={() => setHoveredId(item.sectionId)}
                      onBlur={() => setHoveredId(null)}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavigate(item.sectionId);
                      }}
                      className={`relative flex items-center justify-center px-4 md:px-5 h-10 mx-[4px] rounded-full text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors duration-300 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B6E3A] ${
                        isCovered || isActive
                          ? 'text-[#06140A]'
                          : 'text-[#06140A]/68 hover:text-[#06140A]'
                      }`}
                    >
                      {isCovered && (
                        <motion.span
                          layoutId="dcj-nav-crisp-cover"
                          transition={
                            prefersReducedMotion
                              ? { duration: 0 }
                              : SMOOTH_SPRING
                          }
                          className="pointer-events-none absolute inset-[2px] rounded-full bg-[#D8FF9E]/75 -z-10 will-change-transform"
                        />
                      )}
                      <span>{item.label}</span>
                    </a>
                  );
                })}
              </div>
            </div>
          </nav>

          {/* Right Zone: Circular Action Icons */}
          <div className="pointer-events-auto flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu navigasi'}
              className="sm:hidden inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#EDF2EE]/90 hover:bg-[#D8FF9E] border border-[#0A2210]/8 text-[#06140A] shadow-[0_2px_10px_rgba(6,20,10,0.06)] backdrop-blur-md transition-colors duration-300 cursor-pointer"
            >
              <span className="flex flex-col items-center justify-center gap-[3.5px] w-4 h-4">
                <span
                  className={`block h-[1.6px] w-3.5 rounded-full bg-current transition-transform duration-200 ${
                    mobileOpen ? 'translate-y-[5px] rotate-45' : ''
                  }`}
                />
                <span
                  className={`block h-[1.6px] w-3.5 rounded-full bg-current transition-opacity duration-200 ${
                    mobileOpen ? 'opacity-0' : ''
                  }`}
                />
                <span
                  className={`block h-[1.6px] w-3.5 rounded-full bg-current transition-transform duration-200 ${
                    mobileOpen ? '-translate-y-[5px] -rotate-45' : ''
                  }`}
                />
              </span>
            </button>

            <motion.button
              type="button"
              onClick={handleContactAction}
              whileHover={prefersReducedMotion ? undefined : { scale: 1.07 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
              aria-label="Hubungi Daily Catering Jogja"
              title="Hubungi Daily Catering Jogja"
              className="inline-flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#EDF2EE]/90 hover:bg-[#D8FF9E] border border-[#0A2210]/8 text-[#06140A] shadow-[0_4px_14px_rgba(6,20,10,0.07)] backdrop-blur-md transition-colors duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B6E3A]"
            >
              <Phone className="w-4 h-4 fill-current" aria-hidden="true" />
            </motion.button>
          </div>
        </div>

        {/* Mobile Compact Floating Menu */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.nav
              aria-label="Navigasi seluler"
              initial={
                prefersReducedMotion
                  ? { opacity: 1 }
                  : { opacity: 0, y: -8, scale: 0.97 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: -6, scale: 0.97 }
              }
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-auto sm:hidden mt-2.5 rounded-2xl bg-white/95 backdrop-blur-xl border border-[#0A2210]/10 shadow-[0_18px_42px_rgba(6,20,10,0.12)] p-2 flex flex-col gap-1"
            >
              {NAV_ITEMS.map((item) => {
                const isActive = activeId === item.sectionId;
                return (
                  <a
                    key={`mobile-${item.sectionId}`}
                    href={item.href}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavigate(item.sectionId);
                    }}
                    className={`px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#D8FF9E] text-[#06140A] font-semibold'
                        : 'text-[#06140A]/80 hover:bg-[#F1FAF2]'
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
