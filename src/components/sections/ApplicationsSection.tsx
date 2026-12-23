import { useState, useEffect, useRef } from 'react';
import {
  ArrowUpRightIcon,
  CheckCircle2Icon,
  CogIcon,
  ShieldAlertIcon,
  WrenchIcon
} from 'lucide-react';
import { Link, useSearchParams, useLocation } from 'react-router-dom';
import { SectionHeading } from '../ui/SectionHeading';
import { applicationSectors } from '../../data/applications';

/**
 * Where motion matters — Comprehensive industrial applications & sectors.
 * Renders all 10 industry sectors stacked vertically with a slimmer sticky side navbar
 * that highlights the active industry in real time as the user scrolls, and smoothly
 * scrolls to any industry clicked in the sidebar.
 */
export function ApplicationsSection({ hideHeading = false }: { hideHeading?: boolean } = {}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const [active, setActive] = useState(0);
  const sidebarListRef = useRef<HTMLDivElement>(null);
  const isProgrammaticScroll = useRef(false);

  const scrollToSector = (index: number, behavior: ScrollBehavior = 'smooth') => {
    const targetSector = applicationSectors[index];
    if (!targetSector) return;
    const el = document.getElementById(`industry-sector-${targetSector.id}`);
    if (el) {
      isProgrammaticScroll.current = true;
      const topOffset = el.getBoundingClientRect().top + window.scrollY - 96;
      window.scrollTo({
        top: Math.max(0, topOffset),
        behavior
      });
      window.setTimeout(() => {
        isProgrammaticScroll.current = false;
      }, 650);
    }
  };

  // Handle initial deep-link (?sector=... or #...)
  useEffect(() => {
    const sectorParam =
      searchParams.get('sector') ||
      searchParams.get('tab') ||
      location.hash.replace('#', '');
    if (sectorParam) {
      const foundIndex = applicationSectors.findIndex(
        (s) =>
          s.id.toLowerCase() === sectorParam.toLowerCase() ||
          s.code === sectorParam ||
          parseInt(s.code, 10) === parseInt(sectorParam, 10)
      );
      if (foundIndex !== -1) {
        setActive(foundIndex);
        const timer = window.setTimeout(() => {
          scrollToSector(foundIndex, 'smooth');
        }, 140);
        return () => window.clearTimeout(timer);
      }
    }
  }, [searchParams, location.hash]);

  // Real-time Scroll-Spy: Highlights the currently viewed industry sector in the side navbar
  useEffect(() => {
    let rafId = 0;

    const updateActiveSectorOnScroll = () => {
      if (isProgrammaticScroll.current) return;

      const sectorEls = Array.from(
        document.querySelectorAll<HTMLElement>('[data-scroll-sector-index]')
      );
      if (sectorEls.length === 0) return;

      const triggerY = window.innerHeight * 0.34;
      let currentIdx = 0;

      for (const el of sectorEls) {
        const rect = el.getBoundingClientRect();
        if (rect.top <= triggerY) {
          const parsed = Number(el.dataset.scrollSectorIndex);
          if (!Number.isNaN(parsed)) {
            currentIdx = parsed;
          }
        } else {
          break;
        }
      }

      setActive((prev) => (prev === currentIdx ? prev : currentIdx));
    };

    let ticking = false;

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        rafId = requestAnimationFrame(() => {
          ticking = false;
          updateActiveSectorOnScroll();
        });
      }
    };

    updateActiveSectorOnScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // Keep the highlighted industry button visible inside the sidebar WITHOUT calling scrollIntoView
  useEffect(() => {
    if (!sidebarListRef.current) return;
    const activeBtn = sidebarListRef.current.querySelector<HTMLElement>(
      `[data-sector-nav-index="${active}"]`
    );
    if (activeBtn) {
      const container = sidebarListRef.current;
      const top = activeBtn.offsetTop;
      const bottom = top + activeBtn.offsetHeight;
      if (top < container.scrollTop + 16) {
        container.scrollTo({ top: Math.max(0, top - 16), behavior: 'auto' });
      } else if (bottom > container.scrollTop + container.clientHeight - 16) {
        container.scrollTo({
          top: Math.max(0, bottom - container.clientHeight + 16),
          behavior: 'auto'
        });
      }
    }
  }, [active]);

  const handleSelectTab = (index: number) => {
    setActive(index);
    scrollToSector(index, 'smooth');
  };

  return (
    <section
      id="sector-tabs"
      aria-label="Applications"
      className={`relative bg-[#05070B] scroll-mt-24 ${
        hideHeading ? 'py-10 lg:py-16' : 'py-14 lg:py-20'
      }`}
    >
      <div className="industrial-grid pointer-events-none absolute inset-0 opacity-15" aria-hidden />

      <div className="relative mx-auto w-full max-w-[1650px] px-5 sm:px-8">
        {!hideHeading && (
          <SectionHeading
            code="05 / Applications"
            eyebrow="Verified KHS-LG application areas"
            lines={['Where motion', 'Matters']}
          />
        )}

        {/* Slimmer Sticky Left Sidebar + Continuous Scrollable Right Sector Profiles */}
        <div
          className={`${
            hideHeading ? 'mt-4' : 'mt-12'
          } grid items-start gap-8 lg:grid-cols-[280px_1fr] xl:grid-cols-[305px_1fr] lg:gap-10 xl:gap-12`}
        >
          {/* Left Column: Compact Sticky Sector Side Navbar */}
          <aside
            data-lenis-prevent
            className="hidden lg:block lg:sticky lg:top-24 self-start z-10"
          >
            <div
              ref={sidebarListRef}
              data-lenis-prevent
              className="catalogue-sidebar-scroll max-h-[calc(100vh-116px)] overflow-y-auto rounded-2xl border border-white/10 bg-[#0B0F17]/95 p-4 backdrop-blur-md shadow-[0_12px_36px_rgba(0,0,0,0.6)]"
            >
              <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2.5">
                <span className="font-display text-xs font-bold uppercase tracking-wider text-signal">
                  Industry Sectors ({applicationSectors.length})
                </span>
                <span className="font-sans text-[10px] font-medium uppercase tracking-wider text-steel-400">
                  Verified
                </span>
              </div>

              <ul className="space-y-1" aria-label="Application sectors navigation">
                {applicationSectors.map((sector, i) => {
                  const isActive = active === i;
                  const cleanCode = sector.code.replace(/^APP\s*\/\s*/i, '');
                  return (
                    <li key={sector.id}>
                      <button
                        type="button"
                        data-sector-nav-index={i}
                        aria-current={isActive ? 'location' : undefined}
                        onClick={() => handleSelectTab(i)}
                        className={`group flex w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-left transition-all duration-200 ${
                          isActive
                            ? 'border border-signal/50 bg-ink-800/90 text-signal shadow-[0_0_14px_rgba(245,196,0,0.12)]'
                            : 'border border-transparent text-steel-200 hover:bg-white/[0.04] hover:text-white'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`font-display text-xs font-bold tabular-nums shrink-0 transition-colors ${
                              isActive
                                ? 'text-signal'
                                : 'text-steel-400 group-hover:text-steel-200'
                            }`}
                          >
                            {cleanCode}
                          </span>
                          <span className="font-display text-[13px] font-semibold uppercase tracking-wide leading-snug line-clamp-2">
                            {sector.name}
                          </span>
                        </div>

                        <div className="flex shrink-0 items-center gap-1.5">
                          <span
                            className={`h-1.5 w-1.5 rounded-full transition-all ${
                              isActive
                                ? 'bg-signal shadow-[0_0_8px_rgba(245,196,0,0.85)]'
                                : 'bg-transparent'
                            }`}
                          />
                          <span
                            className={`h-px transition-all duration-300 ${
                              isActive
                                ? 'w-4 bg-signal'
                                : 'w-1.5 bg-ink-700 group-hover:w-3 group-hover:bg-steel-400'
                            }`}
                            aria-hidden
                          />
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </aside>

          {/* Mobile Horizontal Quick-Jump Strip */}
          <div className="flex gap-2 overflow-x-auto pb-2 lg:hidden">
            {applicationSectors.map((sector, i) => {
              const isActive = active === i;
              const cleanCode = sector.code.replace(/^APP\s*\/\s*/i, '');
              return (
                <button
                  key={sector.id}
                  type="button"
                  onClick={() => handleSelectTab(i)}
                  className={`shrink-0 rounded-xl border px-3.5 py-2 font-display text-xs font-bold uppercase tracking-wider transition-all ${
                    isActive
                      ? 'border-signal bg-signal text-ink-950'
                      : 'border-white/15 bg-[#0B0F17] text-steel-200'
                  }`}
                >
                  {cleanCode} · {sector.name}
                </button>
              );
            })}
          </div>

          {/* Right Column: All 10 Industry Sector Profiles Stacked for Continuous Scroll */}
          <div className="space-y-16 lg:space-y-20 min-w-0">
            {applicationSectors.map((sector, index) => {
              const cleanCode = sector.code.replace(/^APP\s*\/\s*/i, '');
              return (
                <article
                  key={sector.id}
                  id={`industry-sector-${sector.id}`}
                  data-scroll-sector-index={index}
                  className="matte-glass-card scroll-mt-28 space-y-6 rounded-3xl p-6 sm:p-8 lg:p-10"
                >
                  {/* Sector Header */}
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <span className="inline-flex items-center gap-2 rounded-full border border-signal/35 bg-signal/10 px-3.5 py-1 font-display text-xs font-bold uppercase tracking-wider text-signal">
                        {cleanCode} &bull; Verified KHS-LG Industry Sector
                      </span>
                      <span className="font-sans text-xs font-medium uppercase tracking-wider text-steel-400">
                        Standard ISO 9001:2015
                      </span>
                    </div>

                    <h2 className="mt-4 font-display text-3xl font-bold uppercase leading-tight text-white sm:text-4xl">
                      {sector.name}
                    </h2>
                  </div>

                  {/* Equipment Visual Card — Full-Bleed Studio Render (Directly below Industry Name) */}
                  {sector.equipmentImage && (
                    <div className="matte-glass-subcard rounded-2xl p-5 sm:p-6">
                      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
                        <div className="flex items-center gap-2.5">
                          <span className="h-2 w-2 rounded-full bg-signal shadow-[0_0_8px_rgba(245,196,0,0.8)]" />
                          <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
                            {cleanCode} / Industrial Machinery Application
                          </h3>
                        </div>
                        <span className="font-sans text-xs text-steel-400">
                          Precision Motion Showcase &bull; KHS-LG Motion Guidance
                        </span>
                      </div>

                      <div className="group relative h-[230px] sm:h-[300px] md:h-[360px] overflow-hidden rounded-xl border border-white/10 bg-[#05070B]">
                        <img
                          src={sector.equipmentImage}
                          alt={sector.equipmentTitle ?? `${sector.name} Equipment`}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                          loading="lazy"
                        />
                        {sector.equipmentTitle && (
                          <div className="absolute bottom-3 right-3 z-20 rounded-lg border border-white/15 bg-[#080B12]/90 px-3 py-1 font-sans text-[11px] font-medium text-white backdrop-blur-sm">
                            {sector.equipmentTitle}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Sector Textual Overview & Engineering Highlight */}
                  <div>
                    <p className="font-display text-sm uppercase tracking-wide text-signal sm:text-base">
                      {sector.tagline}
                    </p>

                    <p className="mt-3 text-sm leading-relaxed text-steel-200 sm:text-base">
                      {sector.overview}
                    </p>

                    {/* Engineering Highlight */}
                    <div className="matte-glass-subcard mt-5 rounded-xl border-l-2 border-l-signal p-4 text-xs sm:text-sm leading-relaxed text-steel-200">
                      <span className="font-display font-bold uppercase tracking-wider text-signal">
                        Engineering Note:{' '}
                      </span>
                      {sector.highlight}
                    </div>
                  </div>

                  {/* Machinery & Operating Conditions 2-Column Split */}
                  <div className="grid gap-6 xl:grid-cols-2">
                    {/* Machinery & Equipment List */}
                    <div className="matte-glass-subcard rounded-2xl p-6">
                      <div className="flex items-center gap-2.5">
                        <CogIcon className="h-4 w-4 text-signal" aria-hidden />
                        <h3 className="font-display text-base font-bold uppercase tracking-wider text-white">
                          Typical Machinery & Sub-Assemblies
                        </h3>
                      </div>

                      <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                        {sector.machinery.map((machine) => (
                          <div
                            key={machine}
                            className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-white/[0.03] p-3 text-xs text-steel-200 sm:text-sm"
                          >
                            <CheckCircle2Icon
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-signal"
                              aria-hidden
                            />
                            <span>{machine}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Operating Demands */}
                    <div className="matte-glass-subcard rounded-2xl p-6">
                      <div className="flex items-center gap-2.5">
                        <ShieldAlertIcon className="h-4 w-4 text-signal" aria-hidden />
                        <h3 className="font-display text-base font-bold uppercase tracking-wider text-white">
                          Operating Demands & Challenges
                        </h3>
                      </div>

                      <ul className="mt-4 space-y-2.5">
                        {sector.operatingConditions.map((cond) => (
                          <li
                            key={cond}
                            className="flex items-start gap-2.5 border-l-2 border-signal/40 pl-3 text-xs sm:text-sm leading-relaxed text-steel-200"
                          >
                            <span
                              className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-signal"
                              aria-hidden
                            />
                            <span>{cond}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Recommended KHS-LG Bearings */}
                  <div className="matte-glass-subcard rounded-2xl p-6">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-2.5">
                        <WrenchIcon className="h-4 w-4 text-signal" aria-hidden />
                        <h3 className="font-display text-base font-bold uppercase tracking-wider text-white">
                          Recommended KHS-LG Bearings & Components
                        </h3>
                      </div>
                      <Link
                        to="/products"
                        className="inline-flex items-center gap-1 font-display text-xs font-bold uppercase tracking-wider text-signal hover:underline"
                      >
                        View all products <ArrowUpRightIcon className="h-3.5 w-3.5" aria-hidden />
                      </Link>
                    </div>

                    <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {sector.bearings.map((b) => (
                        <Link
                          key={b.slug}
                          to={`/products/${b.slug}`}
                          className="group flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] p-4 transition-all duration-200 hover:border-signal hover:bg-white/[0.07]"
                        >
                          <span className="font-display text-sm font-bold uppercase tracking-wide text-white group-hover:text-signal">
                            {b.name}
                          </span>
                          <ArrowUpRightIcon
                            className="h-4 w-4 shrink-0 text-steel-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-signal"
                            aria-hidden
                          />
                        </Link>
                      ))}
                    </div>
                  </div>

                  {/* Request Technical Assistance */}
                  <div className="matte-glass-subcard flex flex-col items-center justify-between gap-5 rounded-2xl border-signal/35 p-6 sm:flex-row">
                    <div>
                      <p className="font-display text-xs font-bold uppercase tracking-widest text-signal">
                        KHS-LG Application Engineering Support
                      </p>
                      <p className="mt-1 text-sm text-steel-200">
                        Need custom load calculations or shaft tolerance matching for {sector.name}?
                      </p>
                    </div>
                    <Link
                      to={`/contact?product=${encodeURIComponent(sector.name)}`}
                      className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-signal px-6 py-3 font-display text-xs font-bold uppercase tracking-wider text-ink-950 shadow-[0_4px_14px_rgba(245,196,0,0.3)] transition-all hover:bg-signal-bright"
                    >
                      Consult an Engineer
                      <ArrowUpRightIcon className="h-4 w-4" aria-hidden />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
