import React, { useEffect, useState } from 'react';
import { ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';
import { SERVICE_OFFERINGS, STUDIO_OFFICES } from '../../data/luxuryStudioData';

interface ContactSectionProps {
  preselectedDiscipline: string;
}

const BUDGET_TIERS = ['$40k – $80k', '$80k – $150k', '$150k+'];

export function ContactSection({ preselectedDiscipline }: ContactSectionProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [discipline, setDiscipline] = useState(SERVICE_OFFERINGS[0].discipline);
  const [budget, setBudget] = useState(BUDGET_TIERS[1]);
  const [brief, setBrief] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (preselectedDiscipline) {
      setDiscipline(preselectedDiscipline);
      setSubmitted(false);
    }
  }, [preselectedDiscipline]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedBrief = brief.trim();

    if (!trimmedName) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please provide a valid business email address.');
      return;
    }
    if (trimmedBrief.length < 15) {
      setError('Please share at least a brief 15-character outline of your project.');
      return;
    }

    setError(null);
    setSubmitting(true);
    window.setTimeout(() => {
      setSubmitting(false);
      setSubmitted(true);
    }, 550);
  };

  return (
    <section
      id="contact"
      className="relative py-24 sm:py-32 bg-gradient-to-b from-[#070709] via-[#0B0C10] to-[#070709] border-t border-white/[0.06] overflow-hidden"
    >
      <div className="pointer-events-none absolute -bottom-32 right-0 w-[520px] h-[520px] rounded-full bg-[#D4A853]/[0.06] blur-3xl" />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column: Direct Studio Directory */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 space-y-8"
          >
            <div>
              <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#E5C17A]">
                04. Commission Inquiry
              </p>
              <h2 className="mt-3 font-display text-3xl sm:text-5xl font-semibold leading-[1.08] tracking-tight text-white text-balance">
                Begin a Private Conversation
              </h2>
              <p className="mt-4 text-sm sm:text-base text-stone-300 leading-relaxed">
                We accept four new flagship commissions per quarter. Share your launch window and objectives to schedule a confidential partner review within 24 business hours.
              </p>
            </div>

            <div className="pt-6 border-t border-white/10">
              <div className="text-xs text-stone-400">Direct Partner Desk</div>
              <a
                href="mailto:atelier@aurelion.studio"
                className="mt-1 inline-flex items-center gap-2 text-lg font-medium text-[#F6E2B3] hover:underline"
              >
                atelier@aurelion.studio
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>

            <div className="pt-6 border-t border-white/10 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-5">
              {STUDIO_OFFICES.map((office) => (
                <div key={office.city}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-white">
                      {office.city}
                    </span>
                    <span className="text-xs font-mono text-stone-500">
                      {office.timezone}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-stone-400">{office.address}</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right Column: Glassmorphism Inquiry Form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 rounded-2xl bg-white/[0.03] backdrop-blur-xl border border-white/[0.09] p-6 sm:p-9"
          >
            {submitted ? (
              <div className="py-12 text-center space-y-4">
                <CheckCircle2 className="w-11 h-11 text-[#E5C17A] mx-auto" />
                <h3 className="font-display text-3xl font-semibold text-white">
                  Inquiry Received
                </h3>
                <p className="text-sm sm:text-base text-stone-300 max-w-md mx-auto">
                  Thank you, {name.trim()}. Our managing partners will review your brief for{' '}
                  <span className="text-[#F6E2B3]">{discipline}</span> and respond to{' '}
                  <span className="text-white">{email.trim()}</span> within one business day.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setBrief('');
                  }}
                  className="mt-4 inline-flex items-center px-6 py-2.5 rounded-full text-xs font-medium text-[#F6E2B3] border border-[#D4A853]/40 hover:bg-white/[0.06] transition-colors"
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-medium text-stone-300 mb-2"
                    >
                      Full Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Elena Vance"
                      required
                      className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white placeholder:text-stone-500 focus:outline-none focus:border-[#D4A853] transition-colors"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-medium text-stone-300 mb-2"
                    >
                      Work Email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="elena@maison.ch"
                      required
                      className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white placeholder:text-stone-500 focus:outline-none focus:border-[#D4A853] transition-colors"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="contact-company"
                      className="block text-xs font-medium text-stone-300 mb-2"
                    >
                      Organization / Brand
                    </label>
                    <input
                      id="contact-company"
                      type="text"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="Maison Kronberg"
                      className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white placeholder:text-stone-500 focus:outline-none focus:border-[#D4A853] transition-colors"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-discipline"
                      className="block text-xs font-medium text-stone-300 mb-2"
                    >
                      Primary Discipline
                    </label>
                    <select
                      id="contact-discipline"
                      value={discipline}
                      onChange={(e) => setDiscipline(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-[#0D0E12] border border-white/10 text-sm text-white focus:outline-none focus:border-[#D4A853] transition-colors"
                    >
                      {SERVICE_OFFERINGS.map((s) => (
                        <option key={s.index} value={s.discipline}>
                          {s.discipline}
                        </option>
                      ))}
                      <option value="Spatial Flagship & Configurator">
                        Spatial Flagship &amp; Configurator
                      </option>
                      <option value="Editorial Commerce & Clienteling">
                        Editorial Commerce &amp; Clienteling
                      </option>
                      <option value="Exhibition Platform & Ticketing">
                        Exhibition Platform &amp; Ticketing
                      </option>
                    </select>
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-medium text-stone-300 mb-2">
                    Estimated Investment
                  </span>
                  <div className="grid grid-cols-3 gap-2.5">
                    {BUDGET_TIERS.map((tier) => {
                      const active = budget === tier;
                      return (
                        <button
                          key={tier}
                          type="button"
                          onClick={() => setBudget(tier)}
                          className={`py-2.5 px-3 rounded-xl text-xs font-mono tabular-nums border transition-colors whitespace-nowrap ${
                            active
                              ? 'bg-[#D4A853]/15 border-[#D4A853]/60 text-[#F6E2B3]'
                              : 'bg-white/[0.03] border-white/10 text-stone-400 hover:text-white hover:border-white/25'
                          }`}
                        >
                          {tier}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-brief"
                    className="block text-xs font-medium text-stone-300 mb-2"
                  >
                    Project Scope &amp; Target Launch
                  </label>
                  <textarea
                    id="contact-brief"
                    rows={4}
                    value={brief}
                    onChange={(e) => setBrief(e.target.value)}
                    placeholder="Outline your upcoming flagship launch, key deliverables, and timeline..."
                    required
                    className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white placeholder:text-stone-500 focus:outline-none focus:border-[#D4A853] transition-colors resize-none"
                  />
                </div>

                {error && (
                  <p role="alert" className="text-xs text-rose-400">
                    {error}
                  </p>
                )}

                <div className="pt-1 flex flex-wrap items-center justify-between gap-4">
                  <span className="text-xs text-stone-500">
                    Protected under strict NDA upon receipt.
                  </span>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full text-sm font-semibold text-[#070709] bg-gradient-to-r from-[#E5C17A] via-[#F6E2B3] to-[#D4A853] hover:brightness-110 transition-[filter,transform] duration-200 active:scale-[0.98] disabled:opacity-60 whitespace-nowrap"
                  >
                    {submitting ? 'Sending Inquiry...' : 'Schedule Discovery Call'}
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
