import { useState } from 'react';
import {
  ActivityIcon,
  ArrowRightIcon,
  CheckCircle2Icon,
  DraftingCompassIcon,
  EyeIcon,
  FileCheck2Icon,
  PackageCheckIcon,
  RefreshCwIcon,
  RulerIcon,
  ScanLineIcon,
  SparklesIcon,
  UsersIcon,
  XIcon
} from 'lucide-react';
import { createPortal } from 'react-dom';
import { MagneticButton } from '../components/ui/MagneticButton';
import { Reveal, RevealText } from '../components/ui/RevealText';
import { TechnicalLabel } from '../components/ui/SectionHeading';
import { company } from '../data/company';
import {
  qualityApplicationFlow,
  qualityCapabilities,
  qualityImprovement,
  qualityProcess
} from '../data/quality';
import { useSeo } from '../hooks/useSeo';

const CAPABILITY_ICONS = [
  DraftingCompassIcon,
  RulerIcon,
  FileCheck2Icon,
  ScanLineIcon,
  ActivityIcon,
  RefreshCwIcon,
  FileCheck2Icon,
  CheckCircle2Icon
];

const METROLOGY_TESTS = [
  {
    code: '01 / ACOUSTIC & VIBRATION',
    title: 'Vibration & Noise Testing',
    image: '/assets/quality/04a-vibration-noise-testing.png',
    caption:
      'Rotational acoustic and vibration screening to verify smooth raceway contact, quiet running, and minimal harmonic resonance.'
  },
  {
    code: '02 / GEOMETRIC FORM',
    title: 'Roundness & Profile Testing',
    image: '/assets/quality/04b-roundness-testing.png',
    caption:
      'High-precision circularity and cylindricity checks on inner and outer rings to prevent uneven load distribution.'
  },
  {
    code: '03 / TRIBOLOGY',
    title: 'Surface Roughness Analysis',
    image: '/assets/quality/04c-surface-roughness-testing.png',
    caption:
      'Micro-finish Ra evaluation across raceways and rolling elements to support optimal lubrication film retention.'
  },
  {
    code: '04 / METALLURGY',
    title: 'Hardness Testing',
    image: '/assets/quality/04d-hardness-testing.png',
    caption:
      'Rockwell hardness verification ensuring heat-treatment consistency, fatigue resistance, and heavy-load durability.'
  },
  {
    code: '05 / DIMENSIONAL FIT',
    title: 'Ring Size & Tolerance Checking',
    image: '/assets/quality/04e-ring-size-checking.png',
    caption:
      'Bore, outer diameter, and width gauging against strict ISO tolerance bands for repeatable shaft and housing fits.'
  },
  {
    code: '06 / VERIFIED OUTCOME',
    title: 'Zero-Guesswork Quality Decisions',
    image: '/assets/quality/06-verified-outcome.jpg',
    caption:
      'Inspection results are recorded per batch so every dispatched bearing matches documented dimensional, metallurgical, and acoustic standards.'
  }
];

const PACKAGING_STEPS = [
  {
    code: '01 / PROTECTION',
    title: 'Protective Bearing Packing',
    image: '/assets/quality/09a-packing-bearings.png',
    caption: 'Anti-corrosion wrapping and individual unit protection right after inspection.'
  },
  {
    code: '02 / SEALING',
    title: 'Carton Wrapping & Sealing',
    image: '/assets/quality/09b-carton-wrapping.png',
    caption: 'Moisture-resistant sealing and reinforced carton preparation for domestic & export transit.'
  },
  {
    code: '03 / BRANDING',
    title: 'KHS-LG Branded Packaging',
    image: '/assets/quality/09c-khs-lg-boxes.jpg',
    caption: 'Standardized, tamper-evident KHS-LG cartons with clear part & batch identification.'
  },
  {
    code: '04 / INVENTORY',
    title: 'Warehouse Stock Readiness',
    image: '/assets/quality/10-warehouse-stock.png',
    caption: 'Organized high-bay warehousing in Bhiwandi for rapid dispatch and OEM schedule fulfillment.'
  }
];

export function Quality() {
  const [lightboxImage, setLightboxImage] = useState<{ src: string; title: string } | null>(null);

  useSeo({
    title: 'Quality Assurance',
    description:
      'KHS-LG quality is built through engineering review, precision metrology, pre-dispatch inspection, laser traceability and continual improvement. ISO 9001:2015.',
    path: '/quality'
  });

  return (
    <main>
      {/* 1. HERO: Bold Typography + ISO 9001:2015 Certificate Showcase */}
      <header
        className="relative flex min-h-[calc(100svh-16px)] items-center justify-center overflow-hidden border-b border-ink-700 bg-ink-950 pb-8 pt-20 sm:pb-10 sm:pt-24"
        aria-label="Quality assurance introduction"
      >
        <div className="industrial-grid pointer-events-none absolute inset-0 opacity-30" aria-hidden />
        <div className="relative mx-auto flex w-full max-w-[1200px] flex-col items-center justify-center gap-10 px-5 sm:px-8 lg:flex-row lg:gap-16">
          <div className="w-full max-w-xl">
            <TechnicalLabel code="Quality assurance">
              {company.certification} Certified · Engineering Quality
            </TechnicalLabel>
            <RevealText
              as="h1"
              lines={['Engineered for', 'precision.']}
              accentLast
              className="mt-3 text-[clamp(2.6rem,5.5vw,4.8rem)] font-bold leading-[0.9] text-white heading-readable-shadow"
            />
            <p className="mt-5 max-w-xl text-base leading-relaxed text-steel-100 text-readable-shadow">
              Certified under {company.certification}, KHS-LG builds quality through engineering review, calibrated metrology, pre-dispatch inspection, and permanent laser traceability.
            </p>
            <div className="mt-6 flex flex-wrap gap-3 font-mono text-[10px] uppercase tracking-tech text-steel-100">
              <span className="matte-glass-pill rounded-xl px-3.5 py-2">{company.certification} Certified</span>
              <span className="matte-glass-pill rounded-xl px-3.5 py-2">Evidence-based</span>
              <span className="matte-glass-pill rounded-xl px-3.5 py-2">100% Batch Traceable</span>
            </div>
            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() =>
                  setLightboxImage({
                    src: '/assets/quality/06-iso-9001-2015-certificate.png',
                    title: 'KHS Innovation & Engineering LLP — ISO 9001:2015 Certificate'
                  })
                }
                className="inline-flex items-center gap-2 rounded-xl bg-signal px-5 py-3 font-display text-xs font-bold uppercase tracking-[0.14em] text-ink-950 shadow-[0_4px_14px_rgba(245,180,0,0.3)] transition-all hover:bg-signal-bright"
              >
                <EyeIcon className="h-4 w-4" aria-hidden />
                Preview Certificate
              </button>
            </div>
          </div>

          {/* Right Hero Visual: ISO 9001:2015 Certificate Preview (Portrait-fitted, zero side whitespace) */}
          <div className="matte-glass-card w-fit max-w-full overflow-hidden rounded-2xl border border-signal/45 shadow-2xl">
            <div
              className="group relative cursor-pointer overflow-hidden border-b border-white/10"
              onClick={() =>
                setLightboxImage({
                  src: '/assets/quality/06-iso-9001-2015-certificate.png',
                  title: 'KHS Innovation & Engineering LLP — ISO 9001:2015 Certificate'
                })
              }
            >
              <img
                src="/assets/quality/06-iso-9001-2015-certificate.png"
                alt="KHS Innovation & Engineering LLP — ISO 9001:2015 Certificate"
                className="block h-[min(75vh,660px)] w-auto max-w-full object-contain transition-transform duration-500 group-hover:scale-[1.02]"
              />
              <div className="absolute inset-0 flex items-end justify-end bg-gradient-to-t from-black/45 via-transparent to-transparent p-4 opacity-0 transition-opacity group-hover:opacity-100">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-signal px-3 py-1.5 font-mono text-[10px] font-bold uppercase text-ink-950">
                  <EyeIcon className="h-3.5 w-3.5" /> Click to Enlarge
                </span>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
              <span className="inline-flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-tech text-signal">
                <CheckCircle2Icon className="h-3.5 w-3.5" aria-hidden />
                {company.certification} Certified
              </span>
              <span className="font-mono text-[10px] uppercase tracking-wider text-steel-300">
                Click to enlarge
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* 2. ENGINEERING & DESIGN EVALUATION */}
      <section
        className="border-b border-ink-700 bg-ink-900 py-14 lg:py-20"
        aria-labelledby="engineering-heading"
      >
        <div className="mx-auto grid w-full max-w-[1600px] gap-12 px-5 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16">
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="matte-glass-card overflow-hidden rounded-2xl border border-white/15">
              <div className="overflow-hidden border-b border-white/10">
                <img
                  src="/assets/quality/02-contour-measurement.png"
                  alt="Contour Measurement Equipment"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
              <p className="px-4 py-3 font-mono text-[10px] uppercase tracking-wider text-signal">
                01 / Contour &amp; Profile Verification
              </p>
            </div>
            <div className="matte-glass-card overflow-hidden rounded-2xl border border-white/15">
              <div className="overflow-hidden border-b border-white/10">
                <img
                  src="/assets/quality/03-engineer-studying-bearing-model.jpg"
                  alt="Engineer studying bearing 3D CAD model"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
              <p className="px-4 py-3 font-mono text-[10px] uppercase tracking-wider text-signal">
                02 / 3D CAD &amp; Application Review
              </p>
            </div>
          </div>

          <Reveal>
            <TechnicalLabel code="02 / Engineering & design">
              Technical evaluation before execution
            </TechnicalLabel>
            <h2
              id="engineering-heading"
              className="mt-4 font-display text-4xl font-bold uppercase leading-[0.92] text-white heading-readable-shadow sm:text-5xl"
            >
              Design with the <span className="text-signal">application</span> in view.
            </h2>
            <p className="mt-6 text-[15px] leading-relaxed text-steel-100 text-readable-shadow">
              Our engineering review connects bearing geometry directly to the duty it must perform. Using CAD modeling, contour analysis, load-stress evaluation, and dimensional verification, we translate application requirements into reliable bearing specifications.
            </p>
            <p className="mt-4 text-[15px] leading-relaxed text-steel-200 text-readable-shadow">
              Understanding load, speed, operating temperature, and shaft/housing fit upfront eliminates premature wear and ensures trouble-free machine performance.
            </p>
          </Reveal>
        </div>
      </section>

      {/* 3. PRECISION METROLOGY & 5-STAGE TESTING SUITE */}
      <section
        className="border-b border-ink-700 bg-ink-950 py-14 lg:py-20"
        aria-labelledby="metrology-heading"
      >
        <div className="mx-auto w-full max-w-[1600px] px-5 sm:px-8">
          <div className="flex flex-col gap-6 border-b border-white/10 pb-8 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <TechnicalLabel code="03 / Precision metrology">
                Make the invisible measurable
              </TechnicalLabel>
              <h2
                id="metrology-heading"
                className="mt-4 font-display text-4xl font-bold uppercase leading-[0.92] text-white heading-readable-shadow sm:text-5xl"
              >
                5-Point Inspection <span className="text-signal">&amp; Testing Suite.</span>
              </h2>
            </div>
            <p className="max-w-xl text-sm leading-relaxed text-steel-200 text-readable-shadow lg:text-right">
              Every critical parameter — from acoustic vibration and ring roundness to surface roughness, hardness, and bore tolerances — is verified through calibrated metrology.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {METROLOGY_TESTS.map((test) => (
              <article
                key={test.code}
                className="matte-glass-card group flex flex-col overflow-hidden rounded-2xl border border-white/15 transition-all duration-300 hover:-translate-y-1 hover:border-signal/55"
              >
                <div className="overflow-hidden border-b border-white/10 bg-[#05070B]">
                  <img
                    src={test.image}
                    alt={test.title}
                    className="aspect-[16/10] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-tech text-signal">
                      {test.code}
                    </span>
                    <h3 className="mt-2 font-display text-2xl font-bold uppercase text-white group-hover:text-signal transition-colors">
                      {test.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-steel-200 text-readable-shadow">
                      {test.caption}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. PRE-DISPATCH INSPECTION (PDI) & LASER TRACEABILITY */}
      <section
        className="border-b border-ink-700 bg-ink-900 py-14 lg:py-20"
        aria-labelledby="pdi-heading"
      >
        <div className="mx-auto w-full max-w-[1600px] px-5 sm:px-8">
          <div className="grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-14">
            {/* Left: PDI Report Preview */}
            <div className="matte-glass-card overflow-hidden rounded-2xl border border-white/15">
              <div
                className="group relative cursor-pointer overflow-hidden border-b border-white/10 bg-white"
                onClick={() =>
                  setLightboxImage({
                    src: '/assets/quality/05-pdi-report-LM60UU.png',
                    title: 'Pre-Dispatch Inspection (PDI) Report — LM60UU'
                  })
                }
              >
                <img
                  src="/assets/quality/05-pdi-report-LM60UU.png"
                  alt="Pre-Dispatch Inspection Report LM60UU"
                  className="aspect-[16/11] w-full object-contain transition-transform duration-500 group-hover:scale-[1.02]"
                />
                <div className="absolute inset-0 flex items-end justify-end bg-gradient-to-t from-black/50 via-transparent to-transparent p-4 opacity-0 transition-opacity group-hover:opacity-100">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-signal px-3 py-1.5 font-mono text-[10px] font-bold uppercase text-ink-950">
                    <EyeIcon className="h-3.5 w-3.5" /> Enlarge Report
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between px-5 py-3.5">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-tech text-signal">
                  Sample PDI Report · LM60UU
                </span>
                <span className="font-mono text-[10px] text-steel-300">Click to inspect</span>
              </div>
            </div>

            {/* Right: PDI & Laser Marking Traceability */}
            <div>
              <TechnicalLabel code="04 / PDI & Traceability">
                Documented verification before dispatch
              </TechnicalLabel>
              <h2
                id="pdi-heading"
                className="mt-4 font-display text-4xl font-bold uppercase leading-[0.92] text-white heading-readable-shadow sm:text-5xl"
              >
                Pre-Dispatch Inspection &amp; <span className="text-signal">Laser Traceability.</span>
              </h2>
              <p className="mt-5 text-[15px] leading-relaxed text-steel-100 text-readable-shadow">
                Before any shipment leaves our facility, critical dimensions, clearances, and visual finish are logged in structured Pre-Dispatch Inspection (PDI) reports — paired with permanent laser marking on every bearing for complete batch traceability.
              </p>

              <div className="mt-7 grid gap-4 sm:grid-cols-2">
                <div className="matte-glass-card overflow-hidden rounded-2xl border border-white/15">
                  <div className="overflow-hidden border-b border-white/10">
                    <img
                      src="/assets/quality/08a-laser-marking.png"
                      alt="Precision Laser Marking on Bearings"
                      className="aspect-[16/10] w-full object-cover"
                      loading="lazy"
                    />
                  </div>
                  <p className="px-4 py-3 font-mono text-[10px] uppercase tracking-wider text-signal">
                    Automated Laser Etching
                  </p>
                </div>
                <div className="matte-glass-card overflow-hidden rounded-2xl border border-white/15">
                  <div className="overflow-hidden border-b border-white/10">
                    <img
                      src="/assets/quality/08b-khs-lg-mark-closeup.png"
                      alt="KHS-LG Laser Mark Closeup"
                      className="aspect-[16/10] w-full object-cover"
                      loading="lazy"
                    />
                  </div>
                  <p className="px-4 py-3 font-mono text-[10px] uppercase tracking-wider text-signal">
                    Permanent KHS-LG Mark
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. CONNECTED QUALITY CONTROL FRAMEWORK */}
      <section
        className="border-b border-ink-700 bg-ink-950 py-14 lg:py-20"
        aria-labelledby="process-heading"
      >
        <div className="mx-auto w-full max-w-[1600px] px-5 sm:px-8">
          <TechnicalLabel code="05 / Quality control framework">
            From engineering to delivery
          </TechnicalLabel>
          <div className="mt-4 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <h2
              id="process-heading"
              className="font-display text-4xl font-bold uppercase leading-[0.9] text-white heading-readable-shadow sm:text-5xl"
            >
              A connected <span className="text-signal">quality path.</span>
            </h2>
            <p className="max-w-md text-[15px] leading-relaxed text-steel-200 text-readable-shadow">
              Every stage from engineering review and incoming material control to final inspection and customer feedback is linked under one disciplined framework.
            </p>
          </div>
          <ol className="quality-process-line mt-10 grid gap-px border border-ink-700 bg-ink-700 md:grid-cols-2 lg:grid-cols-6">
            {qualityProcess.map((step, index) => (
              <li key={step.code} className="relative bg-ink-950 p-6">
                <Reveal delay={index * 0.04}>
                  <span className="font-display text-3xl font-bold text-signal">{step.code}</span>
                  <h3 className="mt-5 break-words font-display text-xl font-semibold uppercase tracking-[0.08em] text-white">
                    {step.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-steel-200 text-readable-shadow">
                    {step.body}
                  </p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 6. TRAINING, TEAM ALIGNMENT & CONTINUAL IMPROVEMENT */}
      <section
        className="border-b border-ink-700 bg-ink-900 py-14 lg:py-20"
        aria-labelledby="improvement-heading"
      >
        <div className="mx-auto w-full max-w-[1600px] px-5 sm:px-8">
          <div className="grid gap-12 lg:grid-cols-[1fr_1fr] lg:items-center lg:gap-16">
            <div>
              <TechnicalLabel code="06 / People & continuous improvement">
                Training, review &amp; PDCA discipline
              </TechnicalLabel>
              <h2
                id="improvement-heading"
                className="mt-4 font-display text-4xl font-bold uppercase leading-[0.92] text-white heading-readable-shadow sm:text-5xl"
              >
                Plan. Check. <span className="text-signal">Improve.</span>
              </h2>
              <p className="mt-5 text-[15px] leading-relaxed text-steel-100 text-readable-shadow">
                Regular technical training sessions, cross-functional quality reviews, and structured PDCA corrective actions ensure our team stays aligned on tolerance standards, inspection protocols, and customer expectations.
              </p>

              <div className="mt-7 grid grid-cols-2 gap-3">
                {qualityImprovement.map((step) => (
                  <div
                    key={step.code}
                    className="matte-glass-card rounded-2xl border border-white/12 p-4 sm:p-5"
                  >
                    <span className="font-mono text-[10px] tracking-tech text-signal">
                      {step.code}
                    </span>
                    <h3 className="mt-2 font-display text-lg font-bold uppercase text-white">
                      {step.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-steel-200 text-readable-shadow">
                      {step.body}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="matte-glass-card overflow-hidden rounded-2xl border border-white/15">
                <div className="overflow-hidden border-b border-white/10">
                  <img
                    src="/assets/quality/07a-technical-training.jpg"
                    alt="KHS-LG Technical Training Session"
                    className="aspect-[4/3] w-full object-cover"
                    loading="lazy"
                  />
                </div>
                <div className="flex items-center gap-2 px-4 py-3">
                  <UsersIcon className="h-3.5 w-3.5 text-signal" aria-hidden />
                  <span className="font-mono text-[10px] uppercase tracking-wider text-signal">
                    Technical Training
                  </span>
                </div>
              </div>
              <div className="matte-glass-card overflow-hidden rounded-2xl border border-white/15">
                <div className="overflow-hidden border-b border-white/10">
                  <img
                    src="/assets/quality/07b-team-meeting.jpg"
                    alt="KHS-LG Quality Review Team Meeting"
                    className="aspect-[4/3] w-full object-cover"
                    loading="lazy"
                  />
                </div>
                <div className="flex items-center gap-2 px-4 py-3">
                  <SparklesIcon className="h-3.5 w-3.5 text-signal" aria-hidden />
                  <span className="font-mono text-[10px] uppercase tracking-wider text-signal">
                    Quality Alignment
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. PROTECTIVE PACKAGING & WAREHOUSE READINESS */}
      <section
        className="border-b border-ink-700 bg-ink-950 py-14 lg:py-20"
        aria-labelledby="packaging-heading"
      >
        <div className="mx-auto w-full max-w-[1600px] px-5 sm:px-8">
          <div className="flex flex-col gap-5 border-b border-white/10 pb-8 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <TechnicalLabel code="07 / Packaging & dispatch">
                Preserving precision in transit
              </TechnicalLabel>
              <h2
                id="packaging-heading"
                className="mt-4 font-display text-4xl font-bold uppercase leading-[0.92] text-white heading-readable-shadow sm:text-5xl"
              >
                Protected From Lab <span className="text-signal">To Your Machine.</span>
              </h2>
            </div>
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-tech text-signal">
              <PackageCheckIcon className="h-4 w-4" aria-hidden />
              <span>Export-Grade Packaging &amp; Bhiwandi Stocking</span>
            </div>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PACKAGING_STEPS.map((step) => (
              <article
                key={step.code}
                className="matte-glass-card group overflow-hidden rounded-2xl border border-white/15 transition-all duration-300 hover:-translate-y-1 hover:border-signal/55"
              >
                <div className="overflow-hidden border-b border-white/10 bg-[#05070B]">
                  <img
                    src={step.image}
                    alt={step.title}
                    className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                </div>
                <div className="p-5">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-tech text-signal">
                    {step.code}
                  </span>
                  <h3 className="mt-2 font-display text-lg font-bold uppercase text-white group-hover:text-signal transition-colors">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-steel-200 text-readable-shadow">
                    {step.caption}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 8. APPLICATION-LED QUALITY & CAPABILITIES */}
      <section
        className="border-b border-ink-700 bg-ink-900 py-14 lg:py-20"
        aria-labelledby="capabilities-heading"
      >
        <div className="mx-auto w-full max-w-[1600px] px-5 sm:px-8">
          <div className="max-w-3xl">
            <TechnicalLabel code="08 / Application & capabilities">
              Start with the machine, not the catalogue
            </TechnicalLabel>
            <h2
              id="capabilities-heading"
              className="mt-4 font-display text-4xl font-bold uppercase leading-[0.92] text-white heading-readable-shadow sm:text-5xl"
            >
              Built around <span className="text-signal">evidence.</span>
            </h2>
          </div>

          <div className="mt-10 grid gap-px border border-ink-700 bg-ink-700 md:grid-cols-5">
            {qualityApplicationFlow.map((step, index) => (
              <div key={step} className="relative bg-ink-950 p-6">
                <span className="font-mono text-[9px] tracking-tech text-signal">
                  0{index + 1}
                </span>
                <p className="mt-4 font-display text-lg font-semibold uppercase leading-tight text-white">
                  {step}
                </p>
                {index < qualityApplicationFlow.length - 1 && (
                  <ArrowRightIcon
                    className="mt-4 h-4 w-4 text-steel-400 md:absolute md:right-3 md:top-1/2 md:mt-0"
                    aria-hidden
                  />
                )}
              </div>
            ))}
          </div>

          <div className="mt-8 grid gap-px border border-ink-700 bg-ink-700 sm:grid-cols-2 xl:grid-cols-4">
            {qualityCapabilities.map(([title, body], index) => {
              const Icon = CAPABILITY_ICONS[index];
              return (
                <Reveal
                  key={title}
                  delay={index * 0.03}
                  className="bg-ink-950 p-6 transition-colors hover:bg-ink-800 sm:p-7"
                >
                  <Icon className="h-5 w-5 text-signal" aria-hidden />
                  <h3 className="mt-6 font-display text-xl font-semibold uppercase leading-tight text-white">
                    {title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-steel-200 text-readable-shadow">
                    {body}
                  </p>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 9. ISO 9001:2015 CERTIFICATION WITH VISUAL PREVIEW & PDF DOWNLOAD */}
      <section
        className="border-b border-ink-700 bg-ink-950 py-14 lg:py-20"
        aria-labelledby="certification-heading"
      >
        <div className="mx-auto grid w-full max-w-[1600px] gap-10 px-5 sm:px-8 lg:grid-cols-[1fr_0.9fr] lg:items-center lg:gap-16">
          <Reveal>
            <TechnicalLabel code="09 / Certifications & standards">
              Verified quality management
            </TechnicalLabel>
            <h2
              id="certification-heading"
              className="mt-4 font-display text-4xl font-bold uppercase leading-[0.9] text-white heading-readable-shadow sm:text-5xl"
            >
              A standard for <span className="text-signal">consistency.</span>
            </h2>
            <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-steel-100 text-readable-shadow">
              KHS Innovation &amp; Engineering LLP maintains {company.certification} certification as the backbone of our documented quality management system — ensuring repeatable inspection, batch traceability, and continuous customer satisfaction.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <button
                type="button"
                onClick={() =>
                  setLightboxImage({
                    src: '/assets/quality/06-iso-9001-2015-certificate.png',
                    title: 'KHS Innovation & Engineering LLP — ISO 9001:2015 Certificate'
                  })
                }
                className="inline-flex items-center gap-2 rounded-xl bg-signal px-6 py-3.5 font-display text-xs font-bold uppercase tracking-[0.14em] text-ink-950 shadow-[0_4px_14px_rgba(245,180,0,0.3)] transition-all hover:bg-signal-bright"
              >
                <EyeIcon className="h-4 w-4" aria-hidden />
                Preview Certificate
              </button>
            </div>
          </Reveal>

          <div className="matte-glass-card mx-auto w-fit max-w-full overflow-hidden rounded-2xl border border-signal/50 shadow-2xl">
            <div
              className="group relative cursor-pointer overflow-hidden border-b border-white/10"
              onClick={() =>
                setLightboxImage({
                  src: '/assets/quality/06-iso-9001-2015-certificate.png',
                  title: 'KHS Innovation & Engineering LLP — ISO 9001:2015 Certificate'
                })
              }
            >
              <img
                src="/assets/quality/06-iso-9001-2015-certificate.png"
                alt="KHS-LG ISO 9001:2015 Registration Certificate"
                className="block h-[min(62vh,540px)] w-auto max-w-full object-contain transition-transform duration-500 group-hover:scale-[1.02]"
              />
            </div>
            <div className="flex items-center justify-between gap-3 px-4 py-3">
              <span className="inline-flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-tech text-signal">
                <CheckCircle2Icon className="h-3.5 w-3.5" aria-hidden />
                {company.certification} Certified
              </span>
              <span className="font-mono text-[10px] text-steel-300">Click to enlarge</span>
            </div>
          </div>
        </div>
      </section>

      {/* 10. QUALITY PROMISE CTA */}
      <section
        className="relative overflow-hidden border-b border-ink-700 bg-ink-950 py-20 lg:py-28"
        aria-label="Quality promise"
      >
        <div className="industrial-grid pointer-events-none absolute inset-0 opacity-20" aria-hidden />
        <div className="relative mx-auto w-full max-w-[1600px] px-5 text-center sm:px-8">
          <TechnicalLabel code="10 / KHS-LG quality promise" className="justify-center">
            Quality that supports every rotation
          </TechnicalLabel>
          <RevealText
            as="h2"
            lines={['Precision that earns', 'customer confidence.']}
            accentLast
            className="mx-auto mt-6 max-w-5xl text-[clamp(2.6rem,7vw,6.2rem)] font-bold text-white heading-readable-shadow"
          />
          <Reveal>
            <p className="mx-auto mt-7 max-w-xl text-[15px] leading-relaxed text-steel-200 text-readable-shadow">
              Tell us about the load, speed, and environment behind your requirement. Our engineering team will connect your application to the right bearing solution.
            </p>
            <div className="mt-9">
              <MagneticButton to="/contact" variant="yellow">
                Discuss your requirement <ArrowRightIcon className="h-4 w-4" aria-hidden />
              </MagneticButton>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Lightbox Modal for PDI Report & Certificate */}
      {lightboxImage &&
        createPortal(
          <div
            className="fixed inset-0 z-[150] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
            onClick={() => setLightboxImage(null)}
            role="dialog"
            aria-modal="true"
            aria-label={lightboxImage.title}
          >
            <div
              className="relative max-h-[92vh] w-full max-w-4xl overflow-hidden rounded-2xl border border-white/15 bg-[#0B0F18] p-4 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-3">
                <p className="font-display text-base font-bold uppercase tracking-wide text-white">
                  {lightboxImage.title}
                </p>
                <button
                  type="button"
                  onClick={() => setLightboxImage(null)}
                  className="rounded-lg p-1.5 text-steel-300 hover:text-signal"
                  aria-label="Close preview"
                >
                  <XIcon className="h-5 w-5" />
                </button>
              </div>
              <div className="max-h-[78vh] overflow-auto rounded-xl bg-white p-2">
                <img
                  src={lightboxImage.src}
                  alt={lightboxImage.title}
                  className="mx-auto max-h-[74vh] w-auto object-contain"
                />
              </div>
            </div>
          </div>,
          document.body
        )}
    </main>
  );
}
