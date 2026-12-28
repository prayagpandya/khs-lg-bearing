import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDownIcon, ArrowUpRightIcon } from 'lucide-react';
import { RevealText, Reveal } from '../ui/RevealText';
import { TechnicalLabel } from '../ui/SectionHeading';

export interface PageHeroProps {
  code: string;
  eyebrow: string;
  lines: string[];
  body?: string;
  videoSrc?: string;
  ctaHref?: string;
  ctaLabel?: string;
  showCatalogueBearing?: boolean;
  fullHeight?: boolean;
  leftFooter?: React.ReactNode;
  rightContent?: React.ReactNode;
}

export function PageHero({
  code,
  eyebrow,
  lines,
  body,
  videoSrc,
  ctaHref,
  ctaLabel,
  showCatalogueBearing,
  fullHeight = false,
  leftFooter,
  rightContent
}: PageHeroProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoLoaded, setVideoLoaded] = useState(false);

  const displayCatalogueBearing =
    showCatalogueBearing !== undefined ? showCatalogueBearing : code === 'KHS-LG / Catalogue';

  useEffect(() => {
    if (!videoSrc) return;
    const video = videoRef.current;
    if (!video) return;

    if (video.readyState >= 2) {
      setVideoLoaded(true);
    }
    video.defaultMuted = true;
    video.muted = true;
    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        video.muted = true;
        video.play().catch(() => {});
      });
    }
  }, [videoSrc]);

  // Full-Viewport (100svh x 100%) Video Hero Mode (Products Page)
  // Paired with transparent-at-top Navbar so the full video is unobstructed from top to bottom.
  if (videoSrc) {
    const handleScrollToTarget = (e: React.MouseEvent<HTMLAnchorElement>) => {
      if (ctaHref?.startsWith('#')) {
        const el = document.getElementById(ctaHref.slice(1));
        if (el) {
          e.preventDefault();
          const topOffset = el.getBoundingClientRect().top + window.scrollY - 80;
          window.scrollTo({ top: Math.max(0, topOffset), behavior: 'smooth' });
        }
      }
    };

    return (
      <header
        data-video-hero="true"
        aria-label={`${code} hero`}
        className="relative z-[2] flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#05070B]"
      >
        {/* Full-Viewport Background Video Layer */}
        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
          <video
            ref={videoRef}
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            onLoadedData={() => setVideoLoaded(true)}
            onCanPlay={() => setVideoLoaded(true)}
            onPlaying={() => setVideoLoaded(true)}
            className="h-full w-full object-cover object-center transition-opacity duration-700"
            style={{ opacity: videoLoaded ? 1 : 0 }}
          >
            <source src={videoSrc} type="video/mp4" />
          </video>

          {/* Deep Seamless Bottom Shadow Fade — Melts smoothly into the Products section below with zero hard line */}
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-40 sm:h-52 lg:h-64"
            style={{
              background:
                'linear-gradient(to top, #05070B 0%, rgba(5, 7, 11, 0.92) 22%, rgba(5, 7, 11, 0.56) 54%, rgba(5, 7, 11, 0.18) 80%, transparent 100%)'
            }}
            aria-hidden
          />
        </div>

        {/* Hero Content Overlay — Generous Typography & Zero Text/Scrim Shadows */}
        <div className="relative z-[2] mx-auto flex h-full min-h-[100svh] w-full max-w-[1600px] flex-col justify-between px-5 pb-10 pt-24 sm:px-8 sm:pb-12 sm:pt-28 lg:flex-row lg:items-center lg:justify-start lg:pb-20 lg:pt-32">
          <div className="flex h-full min-h-[calc(100svh-8rem)] sm:min-h-[calc(100svh-9.5rem)] w-full max-w-full flex-col justify-between lg:min-h-0 lg:max-w-[600px] lg:justify-center xl:max-w-[680px]">
            {/* Top Block: Eyebrow + Large Display Headline */}
            <div className="pt-2 sm:pt-4 lg:pt-0">
              {eyebrow && (
                <p className="font-mono text-xs sm:text-sm font-semibold uppercase tracking-[0.18em] text-signal">
                  {eyebrow}
                </p>
              )}

              <RevealText
                as="h1"
                lines={lines}
                accentLast
                className="mt-3 sm:mt-4 text-[clamp(3.2rem,7.2vw,6.4rem)] font-bold leading-[0.9] text-white"
              />

              {body && (
                <Reveal delay={0.12}>
                  <p className="mt-5 hidden max-w-xl text-base sm:text-lg lg:text-[1.125rem] leading-relaxed text-slate-100 lg:block">
                    {body}
                  </p>
                </Reveal>
              )}
            </div>

            {/* Open Center Window on Mobile so centered product in video stays unobstructed */}
            <div className="min-h-[24vh] sm:min-h-[30vh] flex-1 lg:hidden" aria-hidden />

            {/* Bottom Block: Mobile Description + Action Buttons */}
            <div className="mt-auto lg:mt-8">
              {body && (
                <p className="mb-4 block max-w-md text-sm sm:text-base leading-relaxed text-slate-100 lg:hidden">
                  {body}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-3.5 sm:gap-4">
                {ctaHref && (
                  <a
                    href={ctaHref}
                    onClick={handleScrollToTarget}
                    className="inline-flex items-center justify-center gap-2.5 rounded-xl border border-signal bg-signal px-6 py-3.5 sm:px-7 sm:py-4 font-display text-sm sm:text-[15px] font-bold uppercase tracking-[0.14em] text-ink-950 shadow-[0_0_20px_rgba(245,196,0,0.35)] transition-all duration-300 hover:bg-signal-bright hover:shadow-[0_0_28px_rgba(245,196,0,0.55)] active:scale-[0.98]"
                  >
                    <span>{ctaLabel || 'Browse All Products'}</span>
                    <ArrowDownIcon className="h-4 w-4" aria-hidden />
                  </a>
                )}

                <Link
                  to="/contact"
                  className="matte-glass-pill inline-flex items-center justify-center gap-2.5 rounded-xl px-6 py-3.5 sm:px-7 sm:py-4 font-display text-sm sm:text-[15px] font-bold uppercase tracking-[0.14em] text-white transition-all duration-300 hover:border-signal hover:text-signal active:scale-[0.98]"
                >
                  <span>Request Quote</span>
                  <ArrowUpRightIcon className="h-4 w-4" aria-hidden />
                </Link>
              </div>
            </div>
          </div>

          {/* Unobstructed Right Stage for the product video */}
          <div className="pointer-events-none hidden flex-1 lg:flex" aria-hidden />
        </div>
      </header>
    );
  }

  // Standard Page Hero Mode — Transparent over the fixed golden ambient background
  return (
    <header
      className={`relative overflow-visible ${
        fullHeight
          ? 'flex min-h-[calc(100svh-16px)] items-center pb-6 pt-24 sm:pb-8 sm:pt-24 lg:pb-8 lg:pt-24'
          : 'pb-6 pt-24 sm:pb-8 sm:pt-28 lg:pb-10 lg:pt-32'
      }`}
    >
      <div className="relative z-[2] mx-auto w-full max-w-[1600px] px-5 sm:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between lg:gap-10">
          <div className="max-w-3xl">
            <TechnicalLabel code={code}>{eyebrow}</TechnicalLabel>
            <RevealText
              as="h1"
              lines={lines}
              accentLast
              className="mt-2 text-[clamp(2.5rem,5.5vw,4.5rem)] font-bold leading-[0.9] text-white heading-readable-shadow"
            />
            {body && (
              <Reveal delay={0.12}>
                <p className="mt-3.5 max-w-2xl text-base leading-relaxed text-slate-200 text-readable-shadow">
                  {body}
                </p>
              </Reveal>
            )}
            {leftFooter}
          </div>

          {rightContent}

          {displayCatalogueBearing && (
            <div className="relative flex shrink-0 items-center justify-center lg:justify-end">
              <img
                src="/assets/products/cylindrical-roller-bearing.webp"
                alt="Cylindrical roller bearing"
                className="catalogue-hero-image h-36 w-auto max-w-[260px] object-contain drop-shadow-[0_10px_30px_rgba(0,0,0,0.85)] sm:h-44 sm:max-w-[320px] lg:h-52 lg:max-w-[380px]"
              />
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
