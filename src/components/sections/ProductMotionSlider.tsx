import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRightIcon } from 'lucide-react';

export interface MotionProduct {
  id: string;
  name: string;
  category: string;
  pillarId: '01' | '02' | '03';
  pillarName: string;
  code: string;
  headline: string;
  image: string;
  link: string;
}

export const MOTION_PRODUCTS: MotionProduct[] = [
  // Pillar 01: Bearings
  {
    id: 'pillow-blocks',
    name: 'Pillow Block Bearings',
    category: 'Bearing Units',
    pillarId: '01',
    pillarName: 'Bearings',
    code: 'PBB / UCP Series',
    headline: 'Mounted Units • Self-Aligning',
    image: '/assets/products/pillow-block-bearing.webp',
    link: '/products?category=bearing-units-housings'
  },
  {
    id: 'spherical-roller',
    name: 'Spherical Roller Bearings',
    category: 'Roller Bearings',
    pillarId: '01',
    pillarName: 'Bearings',
    code: 'SRB 222 / 223 Series',
    headline: 'Heavy Radial • Shock Resistant',
    image: '/assets/products/spherical-roller-bearing.webp',
    link: '/products?category=rolling-bearings'
  },
  {
    id: 'deep-groove',
    name: 'Deep Groove Ball Bearings',
    category: 'Ball Bearings',
    pillarId: '01',
    pillarName: 'Bearings',
    code: '6000 – 6300 Series',
    headline: 'High Velocity • Low Friction',
    image: '/assets/products/deep-groove-ball-bearing.webp',
    link: '/products?category=rolling-bearings&sub=ball-bearings'
  },
  {
    id: 'taper-roller',
    name: 'Taper Roller Bearings',
    category: 'Roller Bearings',
    pillarId: '01',
    pillarName: 'Bearings',
    code: '30000 / 32000 Series',
    headline: 'Combined Radial & Axial Thrust',
    image: '/assets/products/taper-roller-bearing.webp',
    link: '/products?category=rolling-bearings'
  },
  {
    id: 'rod-ends',
    name: 'Rod End Bearings',
    category: 'Plain & Articulation',
    pillarId: '01',
    pillarName: 'Bearings',
    code: 'SI / SA / PHS / POS Series',
    headline: 'Spherical Oscillation • Heavy Linkages',
    image: '/assets/products/rod-end-bearing.webp',
    link: '/products?category=rod-ends-track-rollers'
  },

  // Pillar 02: Linear Motion
  {
    id: 'linear-shafts',
    name: 'Linear Shafts & Rails',
    category: 'Linear Motion',
    pillarId: '02',
    pillarName: 'Linear Motion',
    code: 'SBR / TBR Series',
    headline: 'Hard Chrome • Induction H6',
    image: '/assets/products/linear-motion-shaft-with-support.webp',
    link: '/products?category=linear-shafts'
  },
  {
    id: 'linear-bushings',
    name: 'Linear Motion Bushings',
    category: 'Linear Motion',
    pillarId: '02',
    pillarName: 'Linear Motion',
    code: 'LM / LME / LMK Series',
    headline: 'Axial Travel • Low Friction',
    image: '/assets/products/Linear Motion Bearings.webp',
    link: '/products?category=linear-motion'
  },
  {
    id: 'dual-shaft-guide',
    name: 'Dual Shaft Linear Guides',
    category: 'Linear Motion',
    pillarId: '02',
    pillarName: 'Linear Motion',
    code: 'SGR / OSGR Series',
    headline: 'High Rigidity • Smooth Glide',
    image: '/assets/products/dual-shaft-guide.webp',
    link: '/products?category=linear-motion'
  },
  {
    id: 'shaft-support',
    name: 'Shaft End Support Units',
    category: 'Linear Motion',
    pillarId: '02',
    pillarName: 'Linear Motion',
    code: 'SK / SHF Series',
    headline: 'Precision Aluminum End Mounts',
    image: '/assets/products/shaft-support-unit.webp',
    link: '/products?category=linear-shafts-supports'
  },
  {
    id: 'self-lubricating-dry-bushes',
    name: 'Self-Lubricating Dry Bushes',
    category: 'Dry & Bronze Bushes',
    pillarId: '02',
    pillarName: 'Linear Motion',
    code: 'PAP Series (PTFE/Composite)',
    headline: 'Self-Lubricating • Maintenance-Free',
    image: '/assets/products/permaglide-dry-bush.webp',
    link: '/products?category=dry-bronze-bushes'
  },

  // Pillar 03: Power Transmission
  {
    id: 'v-belts',
    name: 'Power Transmission V-Belts',
    category: 'Power Transmission',
    pillarId: '03',
    pillarName: 'Power Transmission',
    code: 'Classical & Wedge Series',
    headline: 'High Torque • Heat & Oil Resistant',
    image: '/assets/products/v-belt.webp',
    link: '/products?category=v-belts-timing-belts'
  },
  {
    id: 'timing-belts',
    name: 'Industrial Timing Belts',
    category: 'Power Transmission',
    pillarId: '03',
    pillarName: 'Power Transmission',
    code: 'HTD / STD / RPP Series',
    headline: 'Synchronous Drives • Zero Slip',
    image: '/assets/products/timing-belt.webp',
    link: '/products?category=v-belts-timing-belts'
  }
];

const PILLARS = [
  { id: '01' as const, name: 'Bearings', startIndex: 0 },
  { id: '02' as const, name: 'Linear Motion', startIndex: 5 },
  { id: '03' as const, name: 'Power Transmission', startIndex: 10 }
];

const TOTAL_PRODUCTS = MOTION_PRODUCTS.length; // 12
const AUTOPLAY_INTERVAL = 2600; // ms per slide

export function ProductMotionSlider() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(1);

  const goToPillar = useCallback((startIndex: number) => {
    setDirection(startIndex >= currentIndex ? 1 : -1);
    setCurrentIndex(startIndex);
  }, [currentIndex]);

  // Guaranteed continuous autoplay loop timer — moves automatically without freezing
  useEffect(() => {
    const timer = setInterval(() => {
      setDirection(1);
      setCurrentIndex((prev) => (prev + 1) % TOTAL_PRODUCTS);
    }, AUTOPLAY_INTERVAL);

    return () => clearInterval(timer);
  }, []);

  const currentProduct = MOTION_PRODUCTS[currentIndex];
  const activePillarId = currentProduct.pillarId;

  return (
    <div
      className="relative w-full"
      role="region"
      aria-label="Motion Portfolio Single-Product Slider"
    >
      {/* 3 Core Pillars Categories Bar (Without numbers, full name, increased text size) */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {PILLARS.map((p) => {
          const isActive = activePillarId === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => goToPillar(p.startIndex)}
              className={`motion-glass-btn relative rounded-xl border py-3 sm:py-3.5 px-2 sm:px-3 text-center transition-all duration-300 cursor-pointer backdrop-blur-xl ${
                isActive
                  ? 'border-[#F5C400] bg-[#F5C400]/20 text-white shadow-[0_0_20px_rgba(245,196,0,0.35),inset_0_1px_0_rgba(255,255,255,0.25)]'
                  : 'border-white/15 bg-white/[0.05] text-slate-300 hover:border-white/30 hover:bg-white/[0.09] hover:text-white shadow-[0_4px_16px_rgba(0,0,0,0.25)]'
              }`}
            >
              <span className="block font-display text-xs sm:text-sm md:text-base font-bold uppercase tracking-wider transition-colors">
                {p.name}
              </span>
              {isActive && (
                <span className="absolute bottom-1.5 left-1/2 -translate-x-1/2 h-0.5 w-8 rounded-full bg-[#F5C400] shadow-[0_0_8px_#F5C400]" />
              )}
            </button>
          );
        })}
      </div>

      {/* SINGLE PRODUCT HERO SLIDE (Big Image, Clean Minimal Content) */}
      <div className="motion-glass-card relative mt-3 sm:mt-4 overflow-hidden rounded-2xl border border-white/15 bg-black/40 backdrop-blur-2xl p-4 sm:p-6 flex flex-col justify-between shadow-[0_20px_50px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.15)]">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentProduct.id}
            initial={{ opacity: 0, x: direction > 0 ? 30 : -30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction > 0 ? -30 : 30 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center text-center w-full"
          >
            {/* BIG HERO PRODUCT IMAGE */}
            <div className="relative my-3 sm:my-4 flex h-56 sm:h-68 md:h-76 lg:h-84 w-full items-center justify-center">
              {/* Radial ambient glow behind product image - signature yellow */}
              <div
                className="pointer-events-none absolute h-48 sm:h-64 w-48 sm:w-64 rounded-full bg-[#F5C400] opacity-25 blur-3xl transition-opacity duration-500"
              />
              <img
                src={currentProduct.image}
                alt={currentProduct.name}
                className="relative max-h-full max-w-full object-contain drop-shadow-[0_20px_40px_rgba(0,0,0,0.9)] transition-transform duration-300 hover:scale-105"
                loading="lazy"
              />
            </div>

            {/* Product Name & Subtitle - Clean, Bold, Minimal */}
            <div className="mt-1">
              <h3 className="font-display text-xl sm:text-2xl font-bold uppercase tracking-wider text-white leading-tight">
                {currentProduct.name}
              </h3>
              <p className="mt-1 font-mono text-xs sm:text-sm uppercase tracking-wider text-[#F5C400] font-semibold">
                {currentProduct.headline}
              </p>
            </div>

            {/* Bottom Meta & Explore Link */}
            <div className="mt-4 pt-3 w-full border-t border-white/10 flex items-center justify-end">
              <Link
                to={currentProduct.link}
                className="group/link inline-flex items-center gap-1.5 font-display text-xs sm:text-sm font-bold uppercase tracking-wider text-[#F5C400] hover:text-[#FFE873] transition-colors"
              >
                <span>Explore Specifications</span>
                <ArrowUpRightIcon className="h-4 w-4 text-[#F5C400] transition-transform group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" />
              </Link>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Pagination Strip (Clean dots without any corner numbers) */}
      <div className="mt-3 flex items-center justify-center px-1">
        <div className="flex items-center gap-1.5 sm:gap-2">
          {MOTION_PRODUCTS.map((prod, i) => {
            const isCurrent = currentIndex === i;
            return (
              <button
                key={prod.id}
                type="button"
                onClick={() => {
                  setDirection(i >= currentIndex ? 1 : -1);
                  setCurrentIndex(i);
                }}
                aria-label={`Go to product ${i + 1}: ${prod.name}`}
                className={`h-1.5 transition-all duration-300 rounded-full cursor-pointer ${
                  isCurrent
                    ? 'w-6 bg-[#F5C400] shadow-[0_0_8px_rgba(245,196,0,0.6)]'
                    : 'w-1.5 bg-white/25 hover:bg-white/50'
                }`}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
