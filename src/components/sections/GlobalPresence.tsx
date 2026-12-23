import React, { useEffect, useRef, useState } from 'react';
import { Globe } from '../3d/Globe';
import { SectionHeading } from '../ui/SectionHeading';
import { Reveal } from '../ui/RevealText';
import { markets } from '../../data/company';
import { useNearViewport } from '../../hooks/useNearViewport';
import { AmbientLivingArc } from '../ui/AmbientLivingArc';

export function GlobalPresence({ code = '06 / Global' }: { code?: string }) {
  const [ref, near] = useNearViewport<HTMLDivElement>();
  const globeWrapRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [hoveredCountry, setHoveredCountry] = useState<string | null>(null);

  useEffect(() => {
    const node = globeWrapRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          setInView(entry.isIntersecting && entry.intersectionRatio >= 0.2);
        });
      },
      { threshold: [0, 0.2, 0.5] }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const exportMarkets = markets.filter((m) => m.country !== 'India');
  const isIndiaHovered = hoveredCountry?.toLowerCase() === 'india';

  return (
    <section
      ref={ref}
      aria-label="Global presence"
      className="relative overflow-visible py-12 sm:py-16 lg:py-20"
    >
      {/* Continuous Ambient Golden Arc Flow */}
      <AmbientLivingArc variant="left" glowDelay="-1.2s" />

      <div className="relative z-[2] mx-auto w-full max-w-[1600px] px-5 sm:px-8">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center xl:gap-12">
          {/* Left Column: Heading & Space-Efficient Country Chips (NO Scrollbar) */}
          <div className="lg:col-span-6 xl:col-span-6">
            <SectionHeading
              code={code}
              eyebrow="25+ EXPORT COUNTRIES"
              lines={['Motion Shipped', 'Worldwide.']}
              body="KHS-LG products are supplied across 25+ countries, supporting OEMs, distributors and industrial customers across Asia, Europe, Africa, the Middle East and the Americas."
            />

            <Reveal delay={0.12}>
              {/* Compact Origin Hub Pill & Export Counter */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-2.5">
                <button
                  type="button"
                  onMouseEnter={() => setHoveredCountry('India')}
                  onMouseLeave={() => setHoveredCountry(null)}
                  onClick={() => setHoveredCountry('India')}
                  className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-wider transition-[background-color,border-color,color,box-shadow] duration-200 ${
                    isIndiaHovered
                      ? 'border-cyan-400 bg-cyan-400 text-ink-950 shadow-[0_0_14px_rgba(0,240,255,0.6)]'
                      : 'border-cyan-400/60 bg-ink-950/90 text-cyan-400 hover:bg-cyan-950'
                  }`}
                >
                  <span className="relative flex h-2 w-2">
                    <span className="absolute h-full w-full rounded-full bg-cyan-400 animate-ping opacity-75" />
                    <span className="relative h-2 w-2 rounded-full bg-cyan-400" />
                  </span>
                  <span>★ Origin: Mumbai, India (Global Supply Hub)</span>
                </button>

                <span className="font-mono text-[11px] font-semibold uppercase text-white text-readable-shadow">
                  {exportMarkets.length} Export Destinations
                </span>
              </div>

              {/* Space-Efficient Country Chips (NO SCROLLBAR — fits all destinations cleanly) */}
              <div className="mt-3.5 flex flex-wrap gap-1.5 sm:gap-2">
                {exportMarkets.map((m) => {
                  const isHovered = hoveredCountry?.toLowerCase() === m.country.toLowerCase();
                  return (
                    <button
                      key={m.country}
                      type="button"
                      onMouseEnter={() => setHoveredCountry(m.country)}
                      onMouseLeave={() => setHoveredCountry(null)}
                      onClick={() => setHoveredCountry(m.country)}
                      className={`group inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-[11px] font-medium uppercase tracking-wider backdrop-blur-md transition-[background-color,border-color,color,box-shadow] duration-150 ${
                        isHovered
                          ? 'border-signal bg-signal text-ink-950 shadow-[0_0_14px_rgba(245,196,0,0.45)] z-10'
                          : 'border-white/15 bg-white/[0.055] text-steel-100 shadow-[0_6px_20px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.12)] hover:border-signal/60 hover:text-signal'
                      }`}
                    >
                      <span
                        className={`h-1 w-1 rounded-full transition-colors ${
                          isHovered ? 'bg-ink-950' : 'bg-steel-400 group-hover:bg-signal'
                        }`}
                        aria-hidden
                      />
                      <span>{m.country}</span>
                    </button>
                  );
                })}
              </div>

              {/* Interactive Helper Cue */}
              <p className="mt-3.5 flex items-center gap-2 font-mono text-[11px] text-white/90 text-readable-shadow">
                <span className="h-1.5 w-1.5 rounded-full bg-signal animate-pulse" />
                <span>Hover any country to center on the globe • Drag to rotate 360° freely</span>
              </p>
            </Reveal>
          </div>

          {/* Right Column: 360° Movable Slate Globe */}
          <div className="lg:col-span-6 xl:col-span-6 flex items-center justify-center">
            <div
              ref={globeWrapRef}
              className="relative aspect-square w-full max-w-[460px] sm:max-w-[520px] lg:max-w-[560px] xl:max-w-[600px] mx-auto flex items-center justify-center p-3"
            >
              {/* Radial ambient glow backdrop (Home page only; hidden on fixed-ambient inner pages) */}
              <div
                className="globe-ambient-glow pointer-events-none absolute inset-0 opacity-30"
                style={{
                  background:
                    'radial-gradient(circle at 50% 50%, rgba(245,196,0,0.20) 0%, rgba(245,196,0,0.04) 50%, transparent 70%)'
                }}
                aria-hidden
              />

              {near && (
                <Globe
                  className="h-full w-full"
                  active={inView}
                  hoveredCountry={hoveredCountry}
                  onHoverCountry={setHoveredCountry}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}