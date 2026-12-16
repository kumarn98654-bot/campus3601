import { ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';
import { SERVICE_OFFERINGS } from '../../data/luxuryStudioData';

interface ServicesSectionProps {
  onSelectDiscipline: (discipline: string) => void;
}

export function ServicesSection({ onSelectDiscipline }: ServicesSectionProps) {
  return (
    <section
      id="services"
      className="relative py-24 sm:py-32 bg-gradient-to-b from-[#070709] via-[#0B0C10] to-[#070709] border-t border-white/[0.06] overflow-hidden"
    >
      {/* Subtle Golden Ambient Lighting */}
      <div className="pointer-events-none absolute top-24 left-1/2 -translate-x-1/2 w-[680px] h-[320px] rounded-full bg-[#D4A853]/[0.05] blur-3xl" />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#E5C17A]">
              02. Capabilities
            </p>
            <h2 className="mt-3 font-display text-3xl sm:text-5xl font-semibold leading-[1.08] tracking-tight text-white text-balance">
              Engineered Disciplines for Market Leaders
            </h2>
          </div>
          <p className="max-w-md text-sm sm:text-base text-stone-400 leading-relaxed">
            Four tightly integrated practices built to convert flagship launches into lasting brand authority and measurable commercial velocity.
          </p>
        </div>

        {/* Asymmetric Glassmorphism Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {SERVICE_OFFERINGS.map((service, idx) => (
            <motion.article
              key={service.index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.6,
                delay: idx * 0.08,
                ease: [0.16, 1, 0.3, 1],
              }}
              className={`${service.spanClass} group relative overflow-hidden rounded-2xl bg-white/[0.03] backdrop-blur-xl border border-white/[0.08] p-7 sm:p-8 flex flex-col justify-between hover:bg-white/[0.045] hover:border-[#D4A853]/40 transition-[background-color,border-color,box-shadow] duration-300 hover:shadow-[0_20px_50px_-20px_rgba(212,168,83,0.22)]`}
            >
              <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#E5C17A]/35 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

              <div>
                <div className="flex items-center justify-between gap-4">
                  <span className="font-mono tabular-nums text-xs text-[#E5C17A]">
                    {service.index}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectDiscipline(service.discipline)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-300 hover:text-[#F6E2B3] transition-colors whitespace-nowrap shrink-0"
                  >
                    Inquire
                    <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </button>
                </div>

                <h3 className="mt-5 font-display text-2xl sm:text-3xl font-semibold tracking-tight text-white">
                  {service.title}
                </h3>

                <p className="mt-3 text-sm sm:text-base leading-relaxed text-stone-300">
                  {service.summary}
                </p>

                <p className="mt-4 text-xs sm:text-sm text-[#E5C17A]/90">
                  {service.outcome}
                </p>
              </div>

              <div className="mt-8 pt-5 border-t border-white/[0.08] flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-400">
                {service.deliverables.map((item, dIdx) => (
                  <span key={item} className="inline-flex items-center gap-3">
                    {dIdx > 0 && <span aria-hidden="true">·</span>}
                    <span>{item}</span>
                  </span>
                ))}
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
