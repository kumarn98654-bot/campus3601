import { useRef } from 'react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { HERO_MEDIA, NavSectionId } from '../../data/luxuryStudioData';
import { CinematicImage } from './CinematicImage';

interface HeroSectionProps {
  onNavigate: (id: NavSectionId) => void;
}

export function HeroSection({ onNavigate }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const mediaY = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);
  const mediaScale = useTransform(scrollYProgress, [0, 1], [1.03, 1.12]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0.15]);

  return (
    <section
      id="home"
      ref={sectionRef}
      className="relative min-h-[100svh] w-full flex flex-col justify-end overflow-hidden bg-[#070709]"
    >
      {/* Parallax Cinematic Backdrop */}
      <motion.div
        style={prefersReduced ? undefined : { y: mediaY, scale: mediaScale }}
        className="absolute inset-0 will-change-transform"
      >
        <CinematicImage
          src={HERO_MEDIA.image}
          alt={HERO_MEDIA.alt}
          priority
          className="w-full h-full object-cover object-center opacity-85"
        />
      </motion.div>

      {/* Measured Contrast & Luxury Atmospheric Lighting Scrims */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070709] via-[#070709]/55 to-[#070709]/45" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_68%_32%,rgba(212,168,83,0.16),transparent_58%)]" />

      {/* Main Hero Content */}
      <motion.div
        style={prefersReduced ? undefined : { opacity: contentOpacity }}
        className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8 pt-28 pb-14 sm:pb-20"
      >
        <div className="max-w-3xl">
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="text-xs sm:text-sm font-medium tracking-[0.08em] text-[#E5C17A]"
          >
            Zurich · Tokyo · New York
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="mt-4 font-display text-[clamp(2.65rem,5.4vw,4.9rem)] font-semibold leading-[1.03] tracking-tight text-white text-balance"
          >
            Digital Architecture for Visionary Luxury Houses
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.38, ease: [0.16, 1, 0.3, 1] }}
            className="mt-5 max-w-2xl text-base sm:text-lg leading-relaxed text-stone-300"
          >
            We craft cinema-grade web flagships, interactive product films, and bespoke commerce platforms engineered for speed, poise, and global distinction.
          </motion.p>

          {/* Dual CTA Row: Explore Now & Get Started */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.48, ease: [0.16, 1, 0.3, 1] }}
            className="mt-8 flex flex-wrap items-center gap-4"
          >
            <button
              type="button"
              onClick={() => onNavigate('projects')}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-sm font-semibold text-[#070709] bg-gradient-to-r from-[#E5C17A] via-[#F6E2B3] to-[#D4A853] hover:brightness-110 transition-[filter,transform] duration-200 active:scale-[0.98] shadow-[0_12px_34px_-6px_rgba(212,168,83,0.45)] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F6E2B3]"
            >
              Explore Now
              <ArrowUpRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-sm font-medium text-stone-100 bg-white/[0.05] backdrop-blur-xl border border-[#D4A853]/40 hover:bg-white/[0.1] hover:border-[#F6E2B3]/70 transition-[background-color,border-color,transform] duration-200 active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A853]"
            >
              Get Started
            </button>
          </motion.div>
        </div>

        {/* Bottom Hairline & Scroll Cue */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.7, delay: 0.65 }}
          className="mt-14 pt-6 border-t border-white/10 flex items-center justify-between gap-4 text-xs text-stone-400"
        >
          <span className="font-mono tabular-nums">
            Spatial Flagships · Interactive Films · Private Commerce
          </span>
          <button
            type="button"
            onClick={() => onNavigate('about')}
            className="inline-flex items-center gap-1.5 text-stone-300 hover:text-[#F6E2B3] transition-colors whitespace-nowrap shrink-0"
          >
            <span>Scroll to discover</span>
            <ArrowDown className="w-3.5 h-3.5" />
          </button>
        </motion.div>
      </motion.div>
    </section>
  );
}
