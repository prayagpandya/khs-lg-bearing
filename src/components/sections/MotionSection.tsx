import { Link } from 'react-router-dom';
import { ArrowUpRightIcon } from 'lucide-react';
import { SectionHeading } from '../ui/SectionHeading';
import { Reveal } from '../ui/RevealText';
import { ProductMotionSlider } from './ProductMotionSlider';
import { AmbientLivingArc } from '../ui/AmbientLivingArc';

export function MotionSection() {
  return (
    <section
      id="company-motion"
      aria-labelledby="motion-heading"
      className="relative overflow-visible py-10 sm:py-12 lg:py-16"
    >
      {/* Living Ambient Golden Arc Background — Flows seamlessly from upper-right into Key Metrics */}
      <AmbientLivingArc variant="top-right" />

      {/* Section Content */}
      <div className="relative z-[2] mx-auto grid w-full max-w-[1600px] gap-8 px-5 sm:px-8 lg:grid-cols-12 lg:items-center lg:gap-10 xl:gap-14">
        <div className="min-w-0 lg:col-span-6 xl:col-span-6">
          <SectionHeading
            code="01 / Company"
            eyebrow="INDUSTRIAL EXPERIENCE. GLOBAL REACH."
            lines={['One Source for', 'Industrial Motion.']}
            className="max-w-none"
          />
          
          <div id="motion-heading" className="sr-only">
            One source for industrial motion
          </div>

          <Reveal delay={0.1}>
            <p className="mt-5 sm:mt-6 text-base sm:text-lg leading-relaxed text-white max-w-2xl font-normal text-readable-shadow">
              KHS Innovation & Engineering LLP is a one-stop solution for all types of bearings, linear motion and power transmission requirements. Backed by over 50 years of industry experience, we support OEMs, machine manufacturers, maintenance teams and industrial distributors with a comprehensive product range, technical application support, quality-controlled supply and dependable availability across India and international markets.
            </p>
          </Reveal>

          <Reveal delay={0.18}>
            <div className="mt-6 sm:mt-8 flex flex-wrap items-center gap-6">
              <Link
                to="/about"
                data-cursor="open"
                className="group inline-flex items-center gap-3 font-display text-sm font-semibold uppercase tracking-[0.16em] text-white text-readable-shadow transition-colors hover:text-signal"
              >
                About KHS-LG
                <span className="relative h-px w-10 bg-signal shadow-[0_0_8px_rgba(0,0,0,0.9)] transition-all duration-300 ease-precision group-hover:w-16" />
                <ArrowUpRightIcon className="h-4 w-4 text-signal drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]" aria-hidden />
              </Link>
              <Link
                to="/products"
                className="font-mono text-xs uppercase tracking-tech text-white font-semibold text-readable-shadow hover:text-signal transition-colors flex items-center gap-2"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-signal shadow-[0_0_6px_#F5C400]" />
                Explore 13,500+ SKUs &rarr;
              </Link>
            </div>
          </Reveal>
        </div>

        {/* Complete KHS-LG Product Family Composition — Single-Product Auto-Moving Slider */}
        <div className="min-w-0 lg:col-span-6 xl:col-span-6">
          <Reveal delay={0.12} className="relative w-full">
            <ProductMotionSlider />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
