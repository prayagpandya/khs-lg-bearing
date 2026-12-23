import React from 'react';
import { MailIcon, PhoneIcon, ArrowRightIcon } from 'lucide-react';
import { RevealText, Reveal } from '../ui/RevealText';
import { TechnicalLabel } from '../ui/SectionHeading';
import { MagneticButton } from '../ui/MagneticButton';
import { company } from '../../data/company';

/**
 * Final CTA Section:
 * Features the iconic KHS-LG golden emblem watermark centered in the background
 * with approved messaging, direct quote action, and bearing finder link.
 */
export function CTASection() {
  return (
    <section
      aria-label="Contact KHS-LG"
      className="relative flex min-h-[520px] items-center overflow-hidden py-20 lg:min-h-[580px] lg:py-28"
    >
      {/* Background KHS-LG Emblem Watermark */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden" aria-hidden>
        {/* Subtle radial gold spotlight (Home page only; hidden on fixed-ambient inner pages) */}
        <div
          className="cta-spotlight-overlay absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 68% 60% at 50% 50%, rgba(245,196,0,0.09) 0%, rgba(5,7,11,0.75) 65%, rgba(5,7,11,0.98) 100%)'
          }}
        />

        {/* Centered KHS-LG Oval Emblem Watermark */}
        <img
          src="/assets/brands/khs-emblem-watermark.webp"
          alt=""
          className="relative w-[340px] sm:w-[500px] lg:w-[680px] xl:w-[760px] max-w-[88vw] object-contain opacity-[0.11] select-none pointer-events-none"
          loading="lazy"
        />
      </div>

      <div className="relative z-[2] mx-auto w-full max-w-[1600px] px-5 text-center sm:px-8">
        <Reveal>
          <TechnicalLabel code="07 / Next Step" className="justify-center">
            One source for industrial motion
          </TechnicalLabel>
        </Reveal>

        <RevealText
          as="h2"
          lines={["LET'S BUILD", 'BETTER MOTION.']}
          accentLast
          className="mt-6 text-[clamp(2.4rem,7vw,5.5rem)] font-bold tracking-tight text-white"
        />

        <Reveal delay={0.12}>
          <p className="mx-auto mt-6 max-w-2xl text-[15px] sm:text-[17px] leading-relaxed text-white text-readable-shadow">
            Share your bearing number, dimensions or application requirements. Our technical sales team
            will help identify the right KHS-LG solution.
          </p>
        </Reveal>

        {/* Multi-product category assurance pill strip */}
        <Reveal delay={0.18}>
          <div className="mx-auto mt-8 flex flex-wrap items-center justify-center gap-2 sm:gap-3">
            <div className="matte-glass-pill flex items-center gap-2 rounded-full px-4 py-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-signal" />
              <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-white">
                Bearings
              </span>
            </div>
            <span className="font-mono text-steel-400">•</span>
            <div className="matte-glass-pill flex items-center gap-2 rounded-full px-4 py-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-signal" />
              <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-white">
                Linear Motion
              </span>
            </div>
            <span className="font-mono text-steel-400">•</span>
            <div className="matte-glass-pill flex items-center gap-2 rounded-full px-4 py-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-signal" />
              <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-white">
                Power Transmission
              </span>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.24}>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <MagneticButton to="/contact" variant="yellow" icon={<ArrowRightIcon className="h-4 w-4" aria-hidden />}>
              Request a Quote
            </MagneticButton>
            <MagneticButton to="/products" variant="ghost">
              Find Your Bearing
            </MagneticButton>
          </div>
        </Reveal>

        <Reveal delay={0.3}>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-6 border-t border-white/10 pt-6">
            <a
              href={company.phoneHref}
              className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-white text-readable-shadow transition-colors hover:text-signal"
            >
              <PhoneIcon className="h-3.5 w-3.5 text-signal" aria-hidden />
              <span>{company.phone}</span>
            </a>
            <span className="hidden sm:inline text-white/30">|</span>
            <a
              href={company.salesEmailHref}
              className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-white text-readable-shadow transition-colors hover:text-signal"
            >
              <MailIcon className="h-3.5 w-3.5 text-signal" aria-hidden />
              <span>{company.salesEmail}</span>
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}