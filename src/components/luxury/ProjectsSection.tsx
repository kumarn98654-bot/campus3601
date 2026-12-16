import { useEffect, useState } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CASE_STUDY_PROJECTS,
  CaseStudyProject,
  EXECUTIVE_TESTIMONIAL,
  PROJECT_CATEGORIES,
  ProjectCategory,
} from '../../data/luxuryStudioData';
import { CinematicImage } from './CinematicImage';

interface ProjectsSectionProps {
  onStartProjectInquiry: (discipline: string) => void;
}

export function ProjectsSection({ onStartProjectInquiry }: ProjectsSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<ProjectCategory>('All');
  const [activeProject, setActiveProject] = useState<CaseStudyProject | null>(null);

  const visibleProjects =
    selectedCategory === 'All'
      ? CASE_STUDY_PROJECTS
      : CASE_STUDY_PROJECTS.filter((p) => p.category === selectedCategory);

  useEffect(() => {
    if (!activeProject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveProject(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeProject]);

  return (
    <section
      id="projects"
      className="relative py-24 sm:py-32 bg-[#070709] border-t border-white/[0.06]"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div>
            <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#E5C17A]">
              03. Selected Work
            </p>
            <h2 className="mt-3 font-display text-3xl sm:text-5xl font-semibold leading-[1.08] tracking-tight text-white text-balance">
              Flagship Commissions &amp; Measured Impact
            </h2>
          </div>

          {/* Interactive Filter Tabs */}
          <div
            role="tablist"
            aria-label="Filter projects by industry"
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-full bg-white/[0.04] border border-white/[0.08] self-start lg:self-auto"
          >
            {PROJECT_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(category)}
                  className={`relative px-4 py-1.5 text-xs font-medium rounded-full transition-colors whitespace-nowrap shrink-0 z-10 ${
                    active ? 'text-[#070709]' : 'text-stone-300 hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="project-filter-gold"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-gradient-to-r from-[#E5C17A] to-[#D4A853] -z-10"
                    />
                  )}
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Projects Showcase Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {visibleProjects.map((project, idx) => (
            <motion.article
              key={project.id}
              layout
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.6,
                delay: idx * 0.08,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="group rounded-2xl bg-white/[0.025] backdrop-blur-xl border border-white/[0.08] overflow-hidden flex flex-col justify-between hover:border-[#D4A853]/45 transition-[border-color,box-shadow] duration-300 hover:shadow-[0_24px_60px_-24px_rgba(212,168,83,0.28)]"
            >
              <div>
                <div className="relative aspect-[4/3] overflow-hidden bg-[#0D0E12]">
                  <CinematicImage
                    src={project.image}
                    alt={project.alt}
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070709] via-[#070709]/25 to-transparent" />
                </div>

                <div className="p-6">
                  <div className="flex items-center gap-2 text-xs text-stone-400">
                    <span>{project.client}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{project.year}</span>
                  </div>

                  <h3 className="mt-2 font-display text-2xl font-semibold text-white tracking-tight">
                    {project.title}
                  </h3>

                  <p className="mt-2.5 text-sm leading-relaxed text-stone-300">
                    {project.summary}
                  </p>
                </div>
              </div>

              <div className="px-6 pb-6 pt-4 border-t border-white/[0.08] flex items-end justify-between gap-4">
                <div>
                  <div className="font-mono tabular-nums text-xl font-semibold text-[#F6E2B3]">
                    {project.metricValue}
                  </div>
                  <div className="text-xs text-stone-400">
                    {project.metricDetail}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveProject(project)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium text-[#F6E2B3] bg-white/[0.05] border border-white/10 hover:border-[#D4A853]/50 hover:bg-white/[0.09] transition-colors whitespace-nowrap shrink-0"
                >
                  Case Study
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.article>
          ))}
        </div>

        {/* Adjacent Attributable Executive Testimonial */}
        <motion.blockquote
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="mt-14 rounded-2xl bg-white/[0.025] backdrop-blur-xl border border-white/[0.08] p-8 sm:p-10"
        >
          <p className="font-display text-xl sm:text-3xl leading-snug text-stone-100 max-w-4xl">
            “{EXECUTIVE_TESTIMONIAL.quote}”
          </p>
          <footer className="mt-6 pt-5 border-t border-white/[0.08] flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm">
            <span className="font-semibold text-[#F6E2B3]">
              {EXECUTIVE_TESTIMONIAL.author}
            </span>
            <span aria-hidden="true" className="text-stone-500">·</span>
            <span className="text-stone-300">{EXECUTIVE_TESTIMONIAL.role}</span>
            <span aria-hidden="true" className="text-stone-500">·</span>
            <span className="text-stone-400">{EXECUTIVE_TESTIMONIAL.organization}</span>
          </footer>
        </motion.blockquote>
      </div>

      {/* Case Study Detail Modal */}
      <AnimatePresence>
        {activeProject && (
          <motion.div
            key="case-study-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveProject(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 sm:p-6 overflow-y-auto"
          >
            <motion.div
              key="case-study-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="case-study-title"
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl rounded-2xl bg-[#0D0E12] border border-[#D4A853]/30 overflow-hidden shadow-2xl my-auto"
            >
              <div className="relative aspect-[16/9] bg-[#070709]">
                <CinematicImage
                  src={activeProject.image}
                  alt={activeProject.alt}
                  className="w-full h-full object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D0E12] via-[#0D0E12]/30 to-transparent" />
                <button
                  type="button"
                  onClick={() => setActiveProject(null)}
                  aria-label="Close case study"
                  className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/60 border border-white/15 text-white flex items-center justify-center hover:border-[#D4A853]/60 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-6 sm:p-8 space-y-5">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#E5C17A]">
                    <span>{activeProject.client}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeProject.discipline}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{activeProject.year}</span>
                  </div>
                  <h3
                    id="case-study-title"
                    className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-white"
                  >
                    {activeProject.title}
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2 border-t border-white/10">
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                      The Challenge
                    </h4>
                    <p className="mt-2 text-sm text-stone-300 leading-relaxed">
                      {activeProject.challenge}
                    </p>
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                      Architectural Execution
                    </h4>
                    <p className="mt-2 text-sm text-stone-300 leading-relaxed">
                      {activeProject.execution}
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="font-mono tabular-nums text-lg font-semibold text-[#F6E2B3]">
                      {activeProject.metricValue}
                    </span>
                    <span className="ml-2 text-xs text-stone-400">
                      {activeProject.metricDetail}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const discipline = activeProject.discipline;
                      setActiveProject(null);
                      onStartProjectInquiry(discipline);
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold text-[#070709] bg-gradient-to-r from-[#E5C17A] to-[#D4A853] hover:brightness-110 transition-[filter] whitespace-nowrap"
                  >
                    Commission Similar Work
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
