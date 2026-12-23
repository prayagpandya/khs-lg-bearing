import React from 'react';

/**
 * Fixed viewport golden ambient background for all inner pages (Products, Product Detail,
 * Partner Brands, Brand Pages, Industries, Bearing Search, Catalogue, Quality, About,
 * Contact, Blog, Careers).
 *
 * Uses ONLY a fixed viewport golden arc layer (zero scroll-attached / component-attached
 * duplicate glows), matching the signature Home page golden ring aesthetic while refracting
 * smoothly behind all matte frosted glass cards, bars, tables, and sidebars as the user scrolls.
 */
export function GlobalPageAmbiance() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 flex items-center justify-center overflow-hidden select-none"
      aria-hidden
    >
      {/* Primary Sweeping Golden Arc — Matches Home Page Motion Section Signature Ring */}
      <div className="living-arc-feathered relative flex w-[980px] sm:w-[1260px] lg:w-[1520px] max-w-[135vw] aspect-[1024/572] items-center justify-center">
        <div
          className="living-aura-glow absolute h-80 w-80 sm:h-[460px] sm:w-[460px] rounded-full bg-[#F5C400] opacity-20 blur-3xl"
          style={{ animationDelay: '-1.5s' }}
        />
        <img
          src="/assets/motion-arc-bg.webp"
          alt=""
          className="living-arc-motion h-full w-full object-contain mix-blend-screen opacity-90"
        />
      </div>
    </div>
  );
}
