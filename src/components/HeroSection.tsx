import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { ArrowDown } from 'lucide-react';
import { useRef } from 'react';
import CoveredAreaChecker from './CoveredAreaChecker';

interface HeroSectionProps {
  onExploreAbout: () => void;
  onOrderClick: () => void;
  selectedArea: string | null;
  onSelectArea: (area: string | null) => void;
  hasMapsApiKey: boolean;
}

export default function HeroSection({
  onExploreAbout,
  onOrderClick,
  selectedArea,
  onSelectArea,
  hasMapsApiKey,
}: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 60,
    damping: 22,
    restDelta: 0.001,
  });

  const contentY = useTransform(smoothProgress, [0, 0.5, 1], [24, 0, -20]);
  const contentOpacity = useTransform(
    smoothProgress,
    [0.05, 0.25, 0.85, 1],
    [0.3, 1, 1, 0.5]
  );

  return (
    <section
      id="cek-area"
      ref={sectionRef}
      aria-label="Cek Area Tercover Daily Catering Jogja"
      className="relative min-h-screen min-h-[100dvh] w-full overflow-hidden flex flex-col justify-between pt-24 sm:pt-28 pb-6 sm:pb-8 bg-white"
    >
      {/* Vertically Centered Area Tercover Header + Frosted Glass Search Bar */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center w-full py-6">
        <motion.div
          style={
            prefersReducedMotion
              ? undefined
              : { y: contentY, opacity: contentOpacity }
          }
          className="w-full flex flex-col items-center text-center px-4 sm:px-6 will-change-transform"
        >
          <motion.h2
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="text-[#06140A] tracking-[-0.03em] leading-[1.08] mb-3"
            style={{
              fontSize: 'clamp(2.25rem, 5vw, 3.85rem)',
              textWrap: 'balance',
            }}
          >
            <span className="font-['Helvetica_Neue',Helvetica,Arial,sans-serif] font-bold tracking-[-0.035em] text-black">
              Area{' '}
            </span>
            <span className="font-['Helvetica_Neue',Helvetica,Arial,sans-serif] font-bold not-italic tracking-[-0.035em] text-black">
              Tercover
            </span>
          </motion.h2>

          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.7, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="font-sans text-xs sm:text-sm text-[#0A200F]/65 max-w-md leading-relaxed mb-7 sm:mb-8"
          >
            Cek jangkauan pengantaran gratis ongkir di Yogyakarta &amp; sekitar
            kampus.
          </motion.p>

          <div className="w-full">
            <CoveredAreaChecker
              selectedArea={selectedArea}
              onSelectArea={onSelectArea}
              onProceedToOrder={onOrderClick}
              hasMapsApiKey={hasMapsApiKey}
            />
          </div>
        </motion.div>
      </div>

      {/* Bottom Scroll Cue to Contact / Footer */}
      <div className="relative z-10 flex justify-center px-6 pt-2">
        <button
          type="button"
          onClick={onExploreAbout}
          aria-label="Gulir ke informasi kontak"
          className="inline-flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.12em] uppercase text-[#0A200F]/55 hover:text-[#06140A] transition-colors cursor-pointer py-2 px-3"
        >
          <span>SCROLL DOWN</span>
          <span className="inline-flex items-center justify-center w-5 h-5 rounded-full border border-[#0A2210]/18 bg-[#F7FAF7]">
            <ArrowDown className="w-3 h-3" />
          </span>
        </button>
      </div>
    </section>
  );
}
