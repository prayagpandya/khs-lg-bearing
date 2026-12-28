import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowUpRightIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHero } from '../components/layout/PageHero';
import { StatsSection } from '../components/sections/StatsSection';
import { CTASection } from '../components/sections/CTASection';
import { Reveal } from '../components/ui/RevealText';
import { TechnicalLabel } from '../components/ui/SectionHeading';
import { BearingGlyph } from '../components/ui/BearingGlyph';
import { DealerNetworkSection } from '../components/network/DealerNetworkSection';
import { ExportFootprintSection } from '../components/network/ExportFootprintSection';
import { company, timeline } from '../data/company';
import { useSeo } from '../hooks/useSeo';

export function About() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start center', 'end center']
  });
  const lineHeight = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);

  useSeo({
    title: 'About KHS-LG',
    description:
    'KHS Innovation & Engineering LLP is a one-stop destination for all types of bearing solutions, with over 50+ years of experience.',
    path: '/about'
  });

  return (
    <main>
      <PageHero
        code="About"
        fullHeight
        eyebrow={`${company.legalName} · ${company.experience}`}
        lines={['The name behind', 'Unstoppable motion']}
        body={company.intro}
        leftFooter={
          <div className="mt-6 space-y-5">
            <div className="grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-white/10 bg-[#0B0F18]/80 px-3.5 py-3">
                <p className="font-display text-lg font-bold text-signal">50+ Years</p>
                <p className="text-[11px] text-steel-200">Industry Legacy</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#0B0F18]/80 px-3.5 py-3">
                <p className="font-display text-lg font-bold text-signal">99+ People</p>
                <p className="text-[11px] text-steel-200">Dedicated Team</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#0B0F18]/80 px-3.5 py-3">
                <p className="font-display text-lg font-bold text-signal">13,500+</p>
                <p className="text-[11px] text-steel-200">Active SKUs</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#0B0F18]/80 px-3.5 py-3">
                <p className="font-display text-lg font-bold text-signal">ISO 9001</p>
                <p className="text-[11px] text-steel-200">2015 Certified</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 rounded-xl bg-signal px-5 py-3 font-display text-xs font-bold uppercase tracking-[0.14em] text-ink-950 transition-colors hover:bg-signal-bright"
              >
                Explore Products
                <ArrowUpRightIcon className="h-4 w-4" aria-hidden />
              </Link>
              <Link
                to="/contact"
                className="matte-glass-pill inline-flex items-center gap-2 rounded-xl px-5 py-3 font-display text-xs font-bold uppercase tracking-[0.14em] text-white transition-colors hover:border-signal hover:text-signal"
              >
                Contact Our Team
              </Link>
            </div>
          </div>
        }
        rightContent={
          <div className="w-full max-w-[clamp(22rem,54vw,54rem)] shrink-0 lg:w-[56%]">
            <div className="matte-glass-card overflow-hidden rounded-2xl border border-signal/35 shadow-2xl">
              <div className="overflow-hidden border-b border-white/10">
                <img
                  src="/assets/khs-lg-team.webp"
                  alt="KHS-LG Team — KHS Innovation & Engineering LLP"
                  className="max-h-[min(68vh,580px)] w-full object-cover object-center transition-transform duration-700 hover:scale-[1.02]"
                />
              </div>
              <div className="flex flex-col gap-0.5 px-5 py-3.5">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-tech text-signal">
                  Our People · 99+ Team Professionals
                </p>
                <p className="text-sm text-steel-100 text-readable-shadow">
                  Engineers, application specialists &amp; operations professionals driving reliable motion.
                </p>
              </div>
            </div>
          </div>
        }
      />
      

      <section aria-label="Company story" className="relative bg-ink-900 py-14 lg:py-20">
        <div className="industrial-grid pointer-events-none absolute inset-0 opacity-20" aria-hidden />
        <div className="relative mx-auto w-full max-w-[1600px] px-5 sm:px-8">
          <TechnicalLabel code="Story">
            Foundation → Experience → Engineering → Expansion → Global presence
          </TechnicalLabel>

          <div ref={ref} className="mt-10 grid gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
            <ol className="relative pl-10">
              <div className="absolute left-[11px] top-2 h-full w-px bg-ink-700" aria-hidden />
              <motion.div
                style={{ height: lineHeight }}
                className="absolute left-[11px] top-2 w-px bg-signal"
                aria-hidden />
              
              {timeline.map((item, i) =>
              <li key={item.step} className="relative pb-10 last:pb-0">
                  <Reveal delay={i * 0.05}>
                    <span
                    className="absolute -left-10 top-1.5 flex h-6 w-6 items-center justify-center border border-signal/60 bg-ink-950"
                    aria-hidden>
                    
                      <span className="h-1.5 w-1.5 bg-signal" />
                    </span>
                    <p className="font-mono text-xs font-semibold uppercase tracking-tech text-signal text-readable-shadow">
                      {String(i + 1).padStart(2, '0')} / {item.step}
                    </p>
                    <h2 className="mt-2.5 font-display text-3xl font-bold uppercase leading-tight tracking-[0.03em] text-white heading-readable-shadow sm:text-4xl">
                      {item.title}
                    </h2>
                    <p className="mt-3 max-w-2xl text-base leading-relaxed text-steel-100 text-readable-shadow sm:text-[17px]">
                      {item.body}
                    </p>
                  </Reveal>
                </li>
              )}
            </ol>

            <div className="relative hidden lg:block">
              <div className="sticky top-32 aspect-square w-full max-w-[420px] opacity-80">
                <BearingGlyph rollers={14} />
              </div>
            </div>
          </div>
        </div>
      </section>

      <StatsSection />
      <DealerNetworkSection />
      <ExportFootprintSection />
      <CTASection />
    </main>);

}