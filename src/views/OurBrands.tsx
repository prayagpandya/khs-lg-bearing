import type { CSSProperties } from 'react';
import { ArrowUpRightIcon, SparklesIcon } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { brands } from '../data/brands';
import { TechnicalLabel } from '../components/ui/SectionHeading';
import { MagneticButton } from '../components/ui/MagneticButton';
import { useSeo } from '../hooks/useSeo';

export function OurBrands() {
  const navigate = useNavigate();

  useSeo({
    title: 'Our Brands | IKO, WON ST, STIEBER, TPI & HIWIN',
    description:
      'Explore world-class precision industrial brands supplied by KHS-LG including IKO, WON ST, STIEBER, TPI, and HIWIN.',
    path: '/our-brands'
  });

  return (
    <main className="bg-[#05070B]">
      <section className="relative flex min-h-[calc(100svh-16px)] items-center overflow-hidden pb-10 pt-24 sm:pb-12 sm:pt-28">
        <div className="industrial-grid pointer-events-none absolute inset-0 opacity-30" aria-hidden />
        <div className="relative mx-auto w-full max-w-[1600px] px-5 sm:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
            <div>
              <TechnicalLabel code="Our brands">Global industrial partners</TechnicalLabel>
              <h1 className="mt-4 max-w-4xl font-display text-[clamp(3rem,7vw,6.5rem)] font-bold uppercase leading-[0.86] text-white heading-readable-shadow">
                Engineered partners.
                <br />
                <span className="text-signal">Global expertise.</span>
              </h1>
              <p className="mt-5 max-w-2xl text-base sm:text-lg leading-relaxed text-steel-100 text-readable-shadow">
                KHS Innovation &amp; Engineering LLP collaborates with premier international engineering manufacturers to supply customers with world-class precision bearings, linear motion systems, and power transmission components for demanding industrial applications.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
              {brands
                .filter((b) => b.slug !== 'khs-lg')
                .map((brand) => (
                  <Link
                    key={brand.slug}
                    to={`/our-brands/${brand.slug}`}
                    className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/12 bg-[#0B0F18]/90 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-signal/60 hover:bg-[#111723] shadow-xl"
                    style={{ '--brand-accent': brand.accent } as CSSProperties}
                  >
                    <span
                      className="absolute inset-x-0 top-0 h-0.5 bg-[var(--brand-accent)] opacity-75 transition-opacity group-hover:opacity-100"
                      aria-hidden
                    />
                    <div className="flex h-16 w-full items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] p-3 transition-colors group-hover:bg-white/[0.08]">
                      <img
                        src={brand.logo}
                        alt={`${brand.name} logo`}
                        className="max-h-11 max-w-full object-contain drop-shadow-[0_2px_8px_rgba(255,255,255,0.12)]"
                      />
                    </div>
                    <div className="mt-4 flex items-end justify-between gap-2">
                      <div>
                        <p className="font-display text-lg font-bold uppercase tracking-wide text-white group-hover:text-signal transition-colors">
                          {brand.name}
                        </p>
                        <p
                          className="font-mono text-[10px] font-semibold uppercase tracking-tech"
                          style={{ color: brand.accent }}
                        >
                          {brand.country}
                        </p>
                      </div>
                      <ArrowUpRightIcon
                        className="h-4 w-4 shrink-0 text-steel-400 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-signal"
                        aria-hidden
                      />
                    </div>
                  </Link>
                ))}
            </div>
          </div>
        </div>
      </section>

      <section className="relative py-12 lg:py-18">
        <div className="industrial-grid pointer-events-none absolute inset-0 opacity-15" aria-hidden />
        <div className="relative mx-auto w-full max-w-[1600px] px-5 sm:px-8">
          <div className="flex flex-col gap-4 border-b border-white/10 pb-7 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <TechnicalLabel code="01 / Portfolio">Authorized & Global Brands</TechnicalLabel>
              <h2 className="mt-4 font-display text-4xl font-bold uppercase text-white sm:text-5xl">
                Precision, motion, control.
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-steel-300">
              Distinct product engineering expertise, unified through one seamless KHS-LG technical supply experience.
            </p>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {brands.map((brand, index) => (
              <article
                key={brand.slug}
                role="link"
                tabIndex={0}
                onClick={(e) => {
                  if ((e.target as HTMLElement).closest('a')) return;
                  navigate(`/our-brands/${brand.slug}`);
                }}
                onKeyDown={(e) => {
                  if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    navigate(`/our-brands/${brand.slug}`);
                  }
                }}
                className="matte-glass-card group relative flex flex-col justify-between overflow-hidden rounded-2xl p-6 sm:p-8 transition-all duration-300 hover:-translate-y-1 cursor-pointer"
                style={
                  {
                    '--brand-accent': brand.accent,
                    '--brand-accent-soft': brand.accentSoft
                  } as CSSProperties
                }
              >
                <div
                  className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                  style={{
                    background: `radial-gradient(circle at 85% 5%, ${brand.accentSoft}, transparent 45%)`
                  }}
                  aria-hidden
                />

                <div className="relative flex flex-col">
                  {/* Card Header: Number & Glowing Accent */}
                  <div className="flex items-center justify-between">
                    <span className="font-display text-sm font-bold tabular-nums tracking-wider text-steel-400">
                      0{index + 1}
                    </span>
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{
                        backgroundColor: brand.accent,
                        boxShadow: `0 0 20px ${brand.accent}`
                      }}
                      aria-hidden
                    />
                  </div>

                  {/* Opaque Dark Brand Logo Container */}
                  <div className="brand-logo-dark-box mt-6 flex h-24 w-full items-center justify-center rounded-xl border border-white/10 bg-black px-6 py-4 transition-all duration-300 group-hover:scale-[1.02] group-hover:border-signal/40 shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_4px_16px_rgba(0,0,0,0.6)]">
                    <img
                      src={brand.logo}
                      alt={`${brand.name} official logo`}
                      className="max-h-14 max-w-full object-contain filter drop-shadow-[0_2px_10px_rgba(0,0,0,0.7)]"
                      loading="lazy"
                    />
                  </div>

                  {/* Brand Typography */}
                  <div className="mt-6">
                    <h3 className="font-display text-3xl font-bold uppercase tracking-wide text-white group-hover:text-signal transition-colors">
                      {brand.name}
                    </h3>
                    <p
                      className="mt-1 font-display text-xs font-bold uppercase tracking-widest"
                      style={{ color: brand.accent }}
                    >
                      {brand.tag}
                    </p>
                  </div>

                  {/* Summary & Category */}
                  <div className="mt-4">
                    <p className="font-sans text-xs font-semibold uppercase tracking-wider text-steel-300">
                      {brand.category}
                    </p>
                    <p className="mt-2.5 text-sm leading-relaxed text-steel-300 line-clamp-3">
                      {brand.summary}
                    </p>
                  </div>
                </div>

                <div className="relative mt-8 border-t border-white/10 pt-4">
                  <Link
                    to={`/our-brands/${brand.slug}`}
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex w-full items-center justify-between font-display text-sm font-bold uppercase tracking-wider text-white transition-colors hover:text-signal"
                  >
                    <span>Explore {brand.name} Products</span>
                    <ArrowUpRightIcon
                      className="h-4 w-4 text-signal transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      aria-hidden
                    />
                  </Link>
                </div>
              </article>
            ))}
          </div>

          {/* House Brand Highlight: KHS-LG */}
          <div className="khs-brand-highlight-card mt-12 rounded-2xl p-8 sm:p-10 transition-all duration-300">
            <div className="grid items-center gap-8 lg:grid-cols-[1.2fr_0.8fr]">
              <div>
                <h3 className="khs-highlight-title font-display text-2xl font-bold uppercase tracking-wide sm:text-3xl">
                  Engineered with 50+ years of industrial legacy
                </h3>
                <p className="khs-highlight-desc mt-3 max-w-2xl text-sm leading-relaxed">
                  Alongside leading international brands, KHS-LG supplies over 13,500+ SKUs of specialized bearings, linear motion guides, and power transmission components, exporting to over 25+ countries worldwide with stringent ISO 9001 certified quality.
                </p>
                <div className="mt-6 flex flex-wrap gap-4">
                  <MagneticButton to="/products" variant="yellow">
                    Explore KHS-LG Catalog
                  </MagneticButton>
                  <MagneticButton to="/contact" variant="ghost">
                    Custom Sourcing Desk
                  </MagneticButton>
                </div>
              </div>

              <div className="flex items-center justify-center">
                <div className="khs-highlight-logo-box flex h-28 w-full max-w-sm items-center justify-center transition-transform hover:scale-[1.02]">
                  <img
                    src="/assets/brands/khs-lg-logo.webp"
                    alt="KHS-LG official logo"
                    className="max-h-20 max-w-full object-contain drop-shadow-[0_4px_20px_rgba(245,196,0,0.35)]"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-12 flex justify-center">
            <MagneticButton
              to="/contact"
              variant="ghost"
              icon={<ArrowUpRightIcon className="h-4 w-4" aria-hidden />}
            >
              Talk to our technical desk
            </MagneticButton>
          </div>
        </div>
      </section>
    </main>
  );
}
