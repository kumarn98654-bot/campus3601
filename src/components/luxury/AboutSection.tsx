import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ABOUT_MEDIA, STUDIO_METRICS } from '../../data/luxuryStudioData';
import { CinematicImage } from './CinematicImage';

export function AboutSection() {
  const containerRef = useRef<HTMLElement | null>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const imageY = useTransform(scrollYProgress, [0, 1], ['-5%', '6%']);

  return (
    <section
      id="about"
      ref={containerRef}
      className="relative py-24 sm:py-32 bg-[#070709] border-t border-white/[0.06]"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* 2-Column Editorial Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 flex flex-col justify-between"
          >
            <div>
              <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#E5C17A]">
                01. The Atelier
              </p>
              <h2 className="mt-4 font-display text-3xl sm:text-5xl font-semibold leading-[1.08] tracking-tight text-white text-balance">
                Precision Craftsmanship Meets Spatial Engineering
              </h2>
              <p className="mt-6 text-base sm:text-lg leading-relaxed text-stone-300">
                Founded across Zurich, Tokyo, and New York, Aurelion partners with automotive marques, horology maisons, and cultural institutions to translate physical heritage into unforgettable digital flagships.
              </p>
              <p className="mt-4 text-sm sm:text-base leading-relaxed text-stone-400">
                Every pixel, motion curve, and lighting study is composed with architectural restraint. We reject crowded templates in favor of bespoke typography, tactile depth, and instant performance across mobile, tablet, and desktop screens.
              </p>
            </div>

            <div className="mt-10 pt-6 border-t border-white/10 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-stone-400 font-mono tabular-nums">
              <span>ISO-Calibrated Color Pipelines</span>
              <span aria-hidden="true">·</span>
              <span>Bespoke Motion Architecture</span>
              <span aria-hidden="true">·</span>
              <span>Sub-Second Edge Delivery</span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.75, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 relative min-h-[320px] sm:min-h-[420px] rounded-2xl overflow-hidden border border-white/10 bg-[#0D0E12]"
          >
            <motion.div
              style={prefersReduced ? undefined : { y: imageY, scale: 1.08 }}
              className="w-full h-full will-change-transform"
            >
              <CinematicImage
                src={ABOUT_MEDIA.image}
                alt={ABOUT_MEDIA.alt}
                className="w-full h-full lg:h-full object-cover"
              />
            </motion.div>
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070709]/80 via-transparent to-transparent" />
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#E5C17A]/50 to-transparent" />
          </motion.div>
        </div>

        {/* Full-Width 4-Column Quantified Studio Metrics */}
        <div className="mt-16 sm:mt-20 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {STUDIO_METRICS.map((metric, idx) => (
            <motion.div
              key={metric.label}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{
                duration: 0.55,
                delay: idx * 0.07,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="rounded-2xl bg-white/[0.025] backdrop-blur-xl border border-white/[0.08] p-6 hover:border-[#D4A853]/35 transition-colors duration-300"
            >
              <div className="font-mono tabular-nums text-3xl sm:text-4xl font-semibold tracking-tight text-[#F6E2B3]">
                {metric.value}
              </div>
              <div className="mt-2 text-sm font-medium text-white">
                {metric.label}
              </div>
              <div className="mt-1 text-xs text-stone-400">
                {metric.detail}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
