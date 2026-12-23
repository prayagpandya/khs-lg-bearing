import { Hero3D } from '../components/sections/Hero3D';
import { BearingSearch } from '../components/sections/BearingSearch';
import { MotionSection } from '../components/sections/MotionSection';
import { StatsSection } from '../components/sections/StatsSection';
import { BrandPartnersSection } from '../components/sections/BrandPartnersSection';
import { Products3D } from '../components/sections/Products3D';
import { IndustriesSection } from '../components/sections/IndustriesSection';
import { GlobalPresence } from '../components/sections/GlobalPresence';
import { CTASection } from '../components/sections/CTASection';
import { AmbientLivingArc } from '../components/ui/AmbientLivingArc';
import { useSeo } from '../hooks/useSeo';
import { company, stats } from '../data/company';

export function Home() {
  useSeo({
    title: 'Precision in Motion — Bearings, Linear Motion & Power Transmission',
    description:
      'KHS-LG — precision bearing solutions engineered for reliable motion. 50+ years of experience, 12,000+ customers served, 13,500+ KHS-LG SKUs, exporting to 25+ countries.',
    path: '/',
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: company.legalName,
      alternateName: 'KHS-LG',
      url: company.website,
      email: company.email,
      telephone: company.phone,
      address: {
        '@type': 'PostalAddress',
        streetAddress: '196, Raj Rajeshwari Compound, Near Sonale Police Station, Sonale',
        addressLocality: 'Bhiwandi',
        addressRegion: 'Maharashtra',
        postalCode: '421302',
        addressCountry: 'IN'
      },
      slogan: 'Precision in Motion',
      description: company.intro,
      knowsAbout: stats.map((s) => `${s.value}${s.suffix} ${s.label}`)
    }
  });

  return (
    <main className="relative overflow-x-clip bg-[#05070B]">
      <Hero3D />

      {/* Unified Seamless Ambient Canvas — No section-separating border lines so golden arcs flow continuously */}
      <div className="relative overflow-x-clip bg-[#05070B]">
        <MotionSection />

        {/* Combined Key-Metrics & Brand Partners Zone with Continuous Flowing Golden Ambiance */}
        <section
          aria-label="Key metrics and global brand partners"
          className="relative overflow-visible py-12 lg:py-16"
        >
          <AmbientLivingArc variant="left" glowDelay="-1.8s" />

          <div className="relative z-[2] space-y-12 sm:space-y-14 lg:space-y-16">
            <StatsSection combined />
            <BrandPartnersSection combined />
          </div>
        </section>

        <Products3D limit={6} />
        <BearingSearch />
        <IndustriesSection />
        <GlobalPresence code="06 / Global" />
        <CTASection />
      </div>
    </main>
  );
}
