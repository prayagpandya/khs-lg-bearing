import { ArrowUpRightIcon, ShieldCheckIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { TechnicalLabel } from '../ui/SectionHeading';
import { AmbientLivingArc } from '../ui/AmbientLivingArc';

interface PartnerBrand {
  name: string;
  country: string;
  specialty: string;
  logo: string;
  href: string;
  accent: string;
}

const PARTNER_BRANDS: PartnerBrand[] = [
  {
    name: 'KHS-LG',
    country: 'India',
    specialty: 'One Stop Solution for All Types of Motion Products',
    logo: '/assets/brands/khs-lg-logo.webp',
    href: '/products',
    accent: '#F5C400'
  },
  {
    name: 'IKO',
    country: 'Japan',
    specialty: 'Needle Bearings & Linear Motion',
    logo: '/assets/brands/iko-logo.webp',
    href: '/our-brands/iko',
    accent: '#d84d4d'
  },
  {
    name: 'WON ST',
    country: 'South Korea',
    specialty: 'Precision Linear Guides & Bushings',
    logo: '/assets/brands/won-logo.webp',
    href: '/our-brands/won',
    accent: '#4c9fd7'
  },
  {
    name: 'STIEBER',
    country: 'Germany',
    specialty: 'Freewheels & Overrunning Clutches',
    logo: '/assets/brands/stieber-logo.webp',
    href: '/our-brands/stieber',
    accent: '#4fae8b'
  },
  {
    name: 'TPI',
    country: 'Taiwan',
    specialty: 'Precision Deep Groove Ball Bearings',
    logo: '/assets/brands/tpi-logo.webp',
    href: '/our-brands/tpi',
    accent: '#2B8FD4'
  },
  {
    name: 'HIWIN',
    country: 'Taiwan',
    specialty: 'Linear Guideways & Precision Ballscrews',
    logo: '/assets/brands/hiwin-logo.webp',
    href: '/our-brands/hiwin',
    accent: '#009E44'
  }
];

export function BrandPartnersSection({ combined = false }: { combined?: boolean } = {}) {
  const content = (
    <div className="relative mx-auto w-full max-w-[1600px] px-5 sm:px-8">
      {/* Section Header */}
      <div className="flex flex-col gap-4 pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <TechnicalLabel code="Partners">Global Industrial Ecosystem</TechnicalLabel>
            <span className="hidden sm:inline-flex items-center gap-1 rounded-full border border-signal/40 bg-black/80 px-3 py-1 font-mono text-[10px] text-signal font-semibold backdrop-blur-md shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
              <ShieldCheckIcon className="h-3 w-3" />
              Authorized & Direct Supply
            </span>
          </div>
          <h2 className="mt-3 font-display text-3xl font-bold uppercase tracking-tight text-white heading-readable-shadow sm:text-5xl">
            World-Class Brand Partners
          </h2>
        </div>
        <div className="flex flex-col sm:items-end">
          <p className="max-w-md text-xs sm:text-sm text-white font-normal leading-relaxed text-readable-shadow sm:text-right">
            Trusted engineering brands supplied with verified authenticity, full manufacturer traceability, and technical factory support.
          </p>
          <Link
            to="/our-brands"
            className="mt-3 inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-tech text-signal font-semibold text-readable-shadow hover:underline"
          >
            <span>Explore all brands</span>
            <ArrowUpRightIcon className="h-3.5 w-3.5 drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]" />
          </Link>
        </div>
      </div>

      {/* Brand Logos Showcase Grid */}
      <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {PARTNER_BRANDS.map((brand) => (
          <Link
            key={brand.name}
            to={brand.href}
            className="matte-glass-card group relative flex h-full flex-col items-center rounded-2xl p-4 sm:p-5 text-center transition-all duration-300 hover:-translate-y-1"
          >
            {/* Fully opaque, dark, high-contrast logo container box so colorful logos stand out clearly and zero background bleed occurs */}
            <div className="brand-logo-dark-box flex h-20 sm:h-24 w-full shrink-0 items-center justify-center rounded-xl bg-black px-4 py-3 border border-white/10 transition-all duration-300 group-hover:scale-[1.03] group-hover:border-signal/40 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_4px_16px_rgba(0,0,0,0.6)]">
              <img
                src={brand.logo}
                alt={`${brand.name} logo`}
                className="max-h-12 sm:max-h-14 max-w-full object-contain filter drop-shadow-[0_2px_8px_rgba(0,0,0,0.7)]"
                loading="lazy"
              />
            </div>

            {/* Brand Meta with strictly balanced leveling across all cards */}
            <div className="mt-4 flex w-full flex-1 flex-col items-center justify-start text-center">
              <div className="flex h-5 w-full items-center justify-center">
                <p className="font-mono text-xs sm:text-sm uppercase tracking-wider text-signal font-bold leading-none">
                  {brand.country}
                </p>
              </div>
              <div className="mt-2 flex h-10 w-full items-center justify-center">
                <p className="font-display text-xs sm:text-sm text-steel-200 font-medium leading-snug line-clamp-2">
                  {brand.specialty}
                </p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );

  if (combined) {
    return (
      <div aria-label="Global Brand Partners" className="relative w-full pt-4 sm:pt-6">
        {content}
      </div>
    );
  }

  return (
    <section
      aria-label="Global Brand Partners"
      className="relative py-14 lg:py-20 overflow-visible"
    >
      {/* Living Ambient Golden Arc Background */}
      <AmbientLivingArc variant="left" glowDelay="-3.0s" />

      <div className="relative z-[2]">
        {content}
      </div>
    </section>
  );
}
