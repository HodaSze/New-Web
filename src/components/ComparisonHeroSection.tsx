import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { useRef, useState } from 'react';

interface ComparisonHeroSectionProps {
  onPrimaryAction: () => void;
  onBadgeClick: () => void;
}

export default function ComparisonHeroSection({
  onPrimaryAction,
  onBadgeClick,
}: ComparisonHeroSectionProps) {
  const heroRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [badgeHovered, setBadgeHovered] = useState(false);
  const [ctaHovered, setCtaHovered] = useState(false);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 60,
    damping: 22,
    restDelta: 0.001,
  });

  const lockupY = useTransform(smoothProgress, [0, 1], ['0%', '-10%']);
  const lockupOpacity = useTransform(smoothProgress, [0, 0.85], [1, 0.2]);

  return (
    <section
      id="beranda"
      ref={heroRef}
      aria-label="Daily Catering Jogja"
      className="relative min-h-screen min-h-[100dvh] w-full overflow-hidden flex flex-col justify-end pb-14 sm:pb-20 md:pb-24 pt-28 bg-white"
    >
      {/* Vertical Color Progression: Pure White Canvas -> Sage Mist -> Deep Forest Emerald */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, #FFFFFF 0%, #FFFFFF 12%, #EBF3EE 28%, #9DC0AB 48%, #3B7C55 68%, #16512E 84%, #092B15 100%)',
        }}
      />

      {/* Soft Luminous Botanical Radial Depth behind Lower Center */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-[-8%] h-[58vh] blur-[80px]"
        style={{
          background:
            'radial-gradient(ellipse 65% 55% at 50% 65%, rgba(45, 138, 82, 0.42) 0%, rgba(11, 56, 28, 0.25) 55%, rgba(6, 20, 10, 0) 85%)',
        }}
      />

      {/* Architectural Fluted / Reeded Vertical Glass Lines Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'repeating-linear-gradient(90deg, rgba(255, 255, 255, 0.14) 0px, rgba(255, 255, 255, 0.14) 1px, rgba(6, 20, 10, 0.04) 1px, rgba(6, 20, 10, 0.04) 6px, rgba(255, 255, 255, 0.05) 6px, rgba(255, 255, 255, 0.05) 14px)',
          maskImage:
            'linear-gradient(180deg, rgba(0, 0, 0, 0.35) 0%, rgba(0, 0, 0, 0.95) 26%, rgba(0, 0, 0, 1) 100%)',
          WebkitMaskImage:
            'linear-gradient(180deg, rgba(0, 0, 0, 0.35) 0%, rgba(0, 0, 0, 0.95) 26%, rgba(0, 0, 0, 1) 100%)',
        }}
      />

      {/* Subtle Ambient Vignette around Bottom Corners */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-32"
        style={{
          background:
            'linear-gradient(180deg, rgba(9, 43, 21, 0) 0%, rgba(9, 43, 21, 0.85) 100%)',
        }}
      />

      {/* Lower-Center Hero Content Lockup */}
      <motion.div
        style={
          prefersReducedMotion
            ? undefined
            : { y: lockupY, opacity: lockupOpacity }
        }
        className="relative z-10 w-full max-w-4xl mx-auto px-6 text-center flex flex-col items-center will-change-transform"
      >
        {/* Translucent Glass Proof Pill with Light-Flash Shimmer on Hover/Touch */}
        <motion.button
          type="button"
          onClick={onBadgeClick}
          onMouseEnter={() => setBadgeHovered(true)}
          onMouseLeave={() => setBadgeHovered(false)}
          onFocus={() => setBadgeHovered(true)}
          onBlur={() => setBadgeHovered(false)}
          onTouchStart={() => setBadgeHovered(true)}
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          whileHover={prefersReducedMotion ? undefined : { scale: 1.04, y: -2 }}
          whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 420, damping: 22 }}
          className="group relative overflow-hidden mb-5 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/14 hover:bg-white/22 backdrop-blur-md border border-white/25 text-white/95 text-xs font-medium tracking-[0.01em] shadow-[0_4px_18px_rgba(6,20,10,0.18)] transition-colors cursor-pointer whitespace-nowrap select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D8FF9E]"
        >
          {!prefersReducedMotion && (
            <motion.span
              aria-hidden="true"
              initial={false}
              animate={
                badgeHovered
                  ? { x: ['-120%', '140%'], opacity: [0, 0.8, 0] }
                  : { x: '-120%', opacity: 0 }
              }
              transition={{ duration: 0.65, ease: 'easeOut' }}
              className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/85 to-transparent skew-x-[-20deg]"
            />
          )}
          <span className="relative z-10">New Website by Daily Catering Jogja</span>
        </motion.button>

        {/* Mixed Geometric Sans + Italic Editorial Serif Headline */}
        <motion.h1
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
          className="text-white leading-[1.08] tracking-[-0.03em] mb-4 sm:mb-5"
          style={{
            fontSize: 'clamp(2.5rem, 5.8vw, 4.75rem)',
            textWrap: 'balance',
          }}
        >
          <span className="font-sans font-medium">Catering Harian </span>
          <span className="font-editorial italic font-normal text-white">
            Rasa Rumahan
          </span>
        </motion.h1>

        {/* Clean 2-Line Editorial Subtitle */}
        <motion.p
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
          className="font-sans text-sm sm:text-[15px] md:text-base text-white/85 max-w-xl leading-relaxed mb-7 sm:mb-8"
          style={{ textWrap: 'balance' }}
        >
          Masakan rumahan fresh yang dimasak setiap pagi dengan rempah Nusantara
          dari pasar lokal Sleman dan bebas ongkir se Yogyakarta.
        </motion.p>

        {/* Crisp White Pill Primary CTA */}
        <motion.button
          type="button"
          onClick={onPrimaryAction}
          onMouseEnter={() => setCtaHovered(true)}
          onMouseLeave={() => setCtaHovered(false)}
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          whileHover={prefersReducedMotion ? undefined : { scale: 1.04, y: -2 }}
          whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 400, damping: 24 }}
          className="relative overflow-hidden inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-white hover:bg-[#D8FF9E] text-[#06140A] text-sm font-semibold shadow-[0_14px_34px_rgba(6,20,10,0.32)] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D8FF9E]"
        >
          {!prefersReducedMotion && (
            <motion.span
              aria-hidden="true"
              initial={false}
              animate={
                ctaHovered
                  ? { x: ['-120%', '140%'], opacity: [0, 0.5, 0] }
                  : { x: '-120%', opacity: 0 }
              }
              transition={{ duration: 0.55, ease: 'easeOut' }}
              className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/80 to-transparent skew-x-[-20deg]"
            />
          )}
          <span className="relative z-10">Area Tercover</span>
        </motion.button>
      </motion.div>
    </section>
  );
}
