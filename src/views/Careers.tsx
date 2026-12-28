import { FormEvent, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowDownIcon,
  ArrowUpRightIcon,
  BriefcaseBusinessIcon,
  CalculatorIcon,
  CheckCircle2Icon,
  ClipboardListIcon,
  Code2Icon,
  FileTextIcon,
  MegaphoneIcon,
  UploadIcon,
  UsersIcon,
  XIcon
} from 'lucide-react';
import { PageHero } from '../components/layout/PageHero';
import { MagneticButton } from '../components/ui/MagneticButton';
import { TechnicalLabel } from '../components/ui/SectionHeading';
import { COMPANY_PHONE, COMPANY_PHONE_RAW } from '../data/company';
import { COUNTRY_CODES } from '../data/countryCodes';
import { ApplicationFormData, Job, openWhatsAppApplication } from '../data/jobs';
import { useJobsData } from '../hooks/useJobsData';
import { startSmoothScroll, stopSmoothScroll } from '../hooks/useSmoothScroll';
import { useSeo } from '../hooks/useSeo';

const AREAS = [
  { name: 'Marketing', description: 'Build brand awareness and support business growth through strategic marketing.', icon: MegaphoneIcon },
  { name: 'Sales', description: 'Develop customer relationships and drive industrial product sales.', icon: BriefcaseBusinessIcon },
  { name: 'Operations', description: 'Support efficient execution of day-to-day business operations.', icon: ClipboardListIcon },
  { name: 'Research and Development', description: 'Work on technical solutions, product development and industrial innovation.', icon: Code2Icon },
  { name: 'Accounts', description: 'Support financial operations, reporting and business processes.', icon: CalculatorIcon },
  { name: 'Human Resources', description: 'Support people, culture and organizational development.', icon: UsersIcon },
  { name: 'Management', description: 'Drive strategy, execution and overall business growth.', icon: BriefcaseBusinessIcon }
];

interface CareerFormState extends ApplicationFormData {
  countryCode: string;
}

const EMPTY_FORM: CareerFormState = {
  fullName: '',
  countryCode: '+91',
  mobile: '',
  email: '',
  location: '',
  qualification: '',
  experience: '',
  currentCompany: '',
  resumeLink: '',
  message: ''
};

export function Careers() {
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);

  useSeo({ title: 'Careers', description: 'Explore career opportunities at KHS-LG and join our growing team in industrial and bearing solutions.', path: '/careers' });

  const openApplication = (job: Job) => setSelectedJob(job);

  return <main>
    <PageHero
      code="Careers"
      eyebrow="Build your future in motion · 99+ Team Professionals"
      lines={['Build your career', 'with KHS-LG']}
      body="Join KHS Innovation & Engineering LLP and build your career with a growing organization in the industrial bearings and linear-motion sector. Work alongside experienced engineers, technical specialists, and commercial leaders serving 12,000+ customers across 25+ countries."
      rightContent={
        <div className="w-full max-w-xl shrink-0 lg:w-[44%]">
          <div className="matte-glass-card rounded-2xl border border-signal/35 p-6 sm:p-7 shadow-2xl space-y-5">
            <div className="border-b border-white/10 pb-4">
              <p className="font-mono text-xs font-semibold uppercase tracking-tech text-signal">
                Life at KHS-LG
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold uppercase text-white heading-readable-shadow sm:text-3xl">
                Engineering Growth &amp; Real Ownership
              </h2>
              <p className="mt-2.5 text-base leading-relaxed text-steel-100 text-readable-shadow">
                From application engineering and quality metrology to national sales and export operations, every role directly impacts industrial reliability.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-white/10 bg-[#05070B]/75 p-4">
                <p className="font-display text-2xl font-bold text-signal">50+ Years</p>
                <p className="mt-1 text-sm text-steel-200">Industrial heritage &amp; mentorship</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#05070B]/75 p-4">
                <p className="font-display text-2xl font-bold text-signal">99+ People</p>
                <p className="mt-1 text-sm text-steel-200">Collaborative cross-functional team</p>
              </div>
            </div>
            <a
              href="#featured-jobs"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-signal px-5 py-3.5 font-display text-sm font-bold uppercase tracking-[0.14em] text-ink-950 transition-colors hover:bg-signal-bright"
            >
              View Open Positions
              <ArrowDownIcon className="h-4 w-4" aria-hidden />
            </a>
          </div>
        </div>
      }
    />
    {/* Section 01: Culture & Growth Pillars (Replaces redundant second hero layout) */}
    <section className="relative overflow-hidden border-b border-ink-700 bg-ink-900 py-12 lg:py-16">
      <div className="industrial-grid pointer-events-none absolute inset-0 opacity-20" aria-hidden />
      <div className="relative mx-auto w-full max-w-[1600px] px-5 sm:px-8">
        <div className="flex flex-col gap-5 border-b border-ink-700 pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <TechnicalLabel code="01 / Culture">Work & Growth at KHS-LG</TechnicalLabel>
            <h2 className="mt-4 font-display text-3xl font-bold uppercase text-steel-50 sm:text-4xl">
              Learn. Contribute. <span className="text-signal">Grow.</span>
            </h2>
          </div>
          <p className="max-w-xl text-base leading-relaxed text-steel-100 text-readable-shadow">
            Build your career with hands-on exposure to real industrial bearing solutions, alongside an experienced team that values initiative, continuous learning, and practical execution.
          </p>
        </div>

        {/* 3 Distinct Growth Pillars */}
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          <div className="matte-glass-card group rounded-2xl p-6 transition-all">
            <span className="font-mono text-xs uppercase tracking-tech text-signal">01 / Industry Exposure</span>
            <h3 className="mt-3 font-display text-2xl font-bold uppercase text-steel-50 group-hover:text-signal">
              Real Industrial Impact
            </h3>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-steel-100 text-readable-shadow">
              Work with world-class bearing technologies and precision motion solutions across automotive, automation, steel mills, and heavy equipment sectors.
            </p>
          </div>

          <div className="matte-glass-card group rounded-2xl p-6 transition-all">
            <span className="font-mono text-xs uppercase tracking-tech text-signal">02 / Mentorship</span>
            <h3 className="mt-3 font-display text-2xl font-bold uppercase text-steel-50 group-hover:text-signal">
              Mentorship & Learning
            </h3>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-steel-100 text-readable-shadow">
              Gain hands-on guidance from industry specialists with 50+ years of domain heritage, mastering customer consultation, technical sales, and commercial skills.
            </p>
          </div>

          <div className="matte-glass-card group rounded-2xl p-6 transition-all">
            <span className="font-mono text-xs uppercase tracking-tech text-signal">03 / Advancement</span>
            <h3 className="mt-3 font-display text-2xl font-bold uppercase text-steel-50 group-hover:text-signal">
              Merit-Based Growth
            </h3>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-steel-100 text-readable-shadow">
              Whether you are a fresher or an experienced professional, KHS-LG recognizes ambition and performance with clear responsibilities and leadership avenues.
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 pt-2">
          <a
            href="#featured-jobs"
            className="inline-flex items-center gap-2 font-display text-sm font-bold uppercase tracking-[0.14em] text-signal hover:text-signal-bright"
          >
            Explore open vacancies <ArrowDownIcon className="h-4 w-4" aria-hidden />
          </a>
          <span className="font-mono text-xs uppercase tracking-tech text-steel-200 text-readable-shadow">
            Head Office: Mumbai · Opportunities across Sales, Technical, Operations
          </span>
        </div>
      </div>
    </section>
    <section className="bg-ink-950 py-12 lg:py-18"><div className="mx-auto w-full max-w-[1600px] px-5 sm:px-8"><TechnicalLabel code="02 / Areas">Explore your opportunity</TechnicalLabel><div className="mt-8 grid gap-px border border-ink-700 bg-ink-700 md:grid-cols-2 xl:grid-cols-4">{AREAS.map((area, index) => <article key={area.name} className="group bg-ink-950 p-7 transition-all duration-300 hover:-translate-y-1 hover:bg-ink-800"><div className="flex items-start justify-between"><area.icon className="h-6 w-6 text-signal" strokeWidth={1.5} aria-hidden /><span className="font-mono text-xs tracking-tech text-steel-200 text-readable-shadow">{String(index + 1).padStart(2, '0')}</span></div><h2 className="mt-8 font-display text-2xl sm:text-3xl font-semibold uppercase leading-none text-white heading-readable-shadow group-hover:text-signal">{area.name}</h2><p className="mt-4 text-base leading-relaxed text-steel-100 text-readable-shadow">{area.description}</p></article>)}</div></div></section>
    <FeaturedJobs onApply={openApplication} />
    <section className="bg-ink-950 py-12 lg:py-18"><div className="mx-auto flex w-full max-w-[1200px] flex-col items-center px-5 text-center sm:px-8"><TechnicalLabel code="04 / Next step" className="justify-center">Ready to grow with KHS-LG?</TechnicalLabel><h2 className="mt-5 max-w-3xl font-display text-[clamp(2.5rem,6vw,5.5rem)] font-bold uppercase leading-[0.9] text-white heading-readable-shadow">Your next chapter <span className="text-signal">starts here.</span></h2><p className="mt-6 max-w-xl text-base sm:text-lg leading-relaxed text-steel-100 text-readable-shadow">Explore our open positions and take the next step in your career.</p><div className="mt-9 flex flex-wrap justify-center gap-3"><MagneticButton href="#featured-jobs" variant="yellow" icon={<ArrowDownIcon className="h-4 w-4" aria-hidden />}>View open positions</MagneticButton><a href={`https://wa.me/${COMPANY_PHONE_RAW}?text=${encodeURIComponent('Hello KHS-LG Careers Team, I have a query regarding career opportunities at KHS-LG.')}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 border border-ink-600 px-6 py-3.5 font-display text-sm font-semibold uppercase tracking-[0.14em] text-steel-100 text-readable-shadow hover:border-signal hover:text-signal">Have a question? WhatsApp</a></div><p className="mt-6 font-mono text-xs uppercase tracking-tech text-steel-200 text-readable-shadow">{COMPANY_PHONE}</p></div></section>
    {selectedJob && <ApplicationModal job={selectedJob} onClose={() => setSelectedJob(null)} />}
  </main>;
}

function FeaturedJobs({ onApply }: { onApply: (job: Job) => void }) {
  const { jobs: openings } = useJobsData();
  const [filter, setFilter] = useState('All');
  const [expandedJobId, setExpandedJobId] = useState<string | null>(null);

  const filters = useMemo(() => {
    const base = ['All', 'Sales', 'Technical', 'Internship'];
    const extras = new Set<string>();
    for (const j of openings) {
      if (
        j.department &&
        !j.department.includes('Sales') &&
        j.type !== 'Internship'
      ) {
        extras.add(j.department);
      }
    }
    return [...base, ...Array.from(extras)];
  }, [openings]);

  const filteredJobs = useMemo(
    () =>
      openings.filter((job) => {
        if (filter === 'All') return true;
        if (filter === 'Sales') return job.department.includes('Sales');
        if (filter === 'Technical') return job.department.toLowerCase().includes('technical');
        if (filter === 'Internship') return job.type === 'Internship';
        return job.department === filter;
      }),
    [openings, filter]
  );

  const chooseFilter = (value: string) => {
    setFilter(value);
    setExpandedJobId(null);
  };

  return <section id="featured-jobs" className="relative border-y border-ink-700 bg-ink-900 py-12 lg:py-18"><div className="industrial-grid pointer-events-none absolute inset-0 opacity-20" aria-hidden /><div className="relative mx-auto w-full max-w-[1280px] px-5 sm:px-8"><div className="flex flex-col gap-6 border-b border-white/10 pb-8 lg:flex-row lg:items-end lg:justify-between"><div><TechnicalLabel code="03 / Open positions">Featured jobs</TechnicalLabel><h2 className="mt-5 font-display text-4xl font-bold uppercase text-white heading-readable-shadow sm:text-5xl">Find your next move.</h2></div><div className="flex items-end justify-between gap-8 lg:flex-col lg:items-end lg:gap-3"><p className="max-w-sm text-base leading-relaxed text-steel-100 text-readable-shadow lg:text-right">Explore current opportunities at Mumbai HO and take the next step with KHS-LG.</p><span className="whitespace-nowrap font-mono text-xs uppercase tracking-tech text-signal text-readable-shadow">{String(filteredJobs.length).padStart(2, '0')} open positions</span></div></div><div className="matte-glass-bar mt-8 flex flex-wrap items-center gap-2 rounded-2xl px-4 py-3"><span className="mr-3 font-mono text-xs uppercase tracking-tech text-steel-200 text-readable-shadow">Filter by</span>{filters.map((item) => <button key={item} type="button" onClick={() => chooseFilter(item)} aria-pressed={filter === item} className={`rounded-lg border px-4 py-2 font-mono text-xs uppercase tracking-[0.14em] transition-colors ${filter === item ? 'border-signal bg-signal text-ink-950 font-bold' : 'border-white/15 bg-white/[0.04] text-steel-100 text-readable-shadow hover:border-signal/60 hover:text-signal'}`}>{item}</button>)}</div><div className="mt-5 space-y-3">{filteredJobs.map((job) => <JobRow key={job.id} job={job} index={openings.indexOf(job)} expanded={expandedJobId === job.id} onToggle={() => setExpandedJobId((current) => current === job.id ? null : job.id)} onApply={onApply} />)}</div></div></section>;
}

function JobRow({ job, index, expanded, onToggle, onApply }: { job: Job; index: number; expanded: boolean; onToggle: () => void; onApply: (job: Job) => void }) {
  return <article className={`group relative border-b border-ink-700 transition-colors duration-300 ${expanded ? 'bg-ink-950' : 'hover:bg-ink-800'}`}><span className={`absolute bottom-0 left-0 top-0 w-px origin-top bg-signal transition-transform duration-300 ${expanded ? 'scale-y-100' : 'scale-y-0 group-hover:scale-y-100'}`} aria-hidden /><button type="button" onClick={onToggle} aria-expanded={expanded} aria-controls={`job-details-${job.id}`} className="grid w-full items-center gap-5 px-4 py-7 text-left sm:grid-cols-[56px_minmax(0,1fr)_180px_auto] sm:px-6 lg:gap-8 lg:px-8"><span className={`font-mono text-base tracking-tech text-readable-shadow transition-colors ${expanded ? 'text-signal' : 'text-signal/85 group-hover:text-signal'}`}>{String(index + 1).padStart(2, '0')}</span><span className="min-w-0"><strong className="block font-display text-2xl font-semibold uppercase leading-none text-white heading-readable-shadow transition-colors group-hover:text-signal sm:text-3xl">{job.title}</strong><span className="mt-3 block font-mono text-xs uppercase tracking-[0.12em] text-steel-200 text-readable-shadow">{job.department} <span className="mx-1 text-steel-400">/</span> {job.location}</span></span><span className="font-mono text-xs uppercase tracking-tech text-steel-200 text-readable-shadow sm:text-right">{job.type}</span><span className="inline-flex items-center gap-2 justify-self-start font-display text-sm font-semibold uppercase tracking-[0.14em] text-signal text-readable-shadow sm:justify-self-end">{expanded ? 'Close role' : 'View role'} <ArrowUpRightIcon className={`h-4 w-4 transition-transform duration-300 ${expanded ? 'rotate-90' : 'group-hover:translate-x-1 group-hover:-translate-y-1'}`} aria-hidden /></span></button>{expanded && <div id={`job-details-${job.id}`} className="grid gap-8 border-t border-ink-700 px-4 pb-8 pt-7 sm:px-[92px] lg:grid-cols-[1.1fr_1fr_1fr_auto] lg:items-start lg:px-[124px]"><div><p className="font-mono text-xs uppercase tracking-tech text-signal text-readable-shadow">Job overview</p><p className="mt-4 max-w-md text-base leading-relaxed text-steel-100 text-readable-shadow">{job.overview}</p></div><DetailList label="Responsibilities" items={job.responsibilities} /><DetailList label="Requirements" items={job.requirements} /><button type="button" onClick={() => onApply(job)} aria-label={`Apply for ${job.title}`} className="inline-flex items-center gap-2 self-end whitespace-nowrap border border-signal bg-ink-950/80 px-5 py-3 font-display text-sm font-semibold uppercase tracking-[0.14em] text-signal transition-colors hover:bg-signal hover:text-ink-950 lg:mb-1">Apply now <ArrowUpRightIcon className="h-4 w-4" aria-hidden /></button></div>}</article>;
}

function DetailList({ label, items }: { label: string; items: string[] }) {
  return <div><p className="font-mono text-xs uppercase tracking-tech text-signal text-readable-shadow">{label}</p><ul className="mt-4 space-y-2 text-base leading-relaxed text-steel-100 text-readable-shadow">{items.map((item) => <li key={item} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 bg-signal" aria-hidden />{item}</li>)}</ul></div>;
}

function ApplicationModal({ job, onClose }: { job: Job; onClose: () => void }) {
  const [form, setForm] = useState<CareerFormState>(EMPTY_FORM);
  const [cvFile, setCvFile] = useState<{
    fileName: string;
    mimeType: string;
    data: string;
  } | null>(null);
  const [errors, setErrors] = useState<
    Partial<Record<keyof CareerFormState | 'cvFile', string>>
  >({});
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    stopSmoothScroll();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !submitting) onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
      startSmoothScroll();
    };
  }, [onClose, submitting]);

  const validateCareerField = (
    key: keyof CareerFormState,
    value: string
  ): string | undefined => {
    const trimmed = value.trim();
    switch (key) {
      case 'fullName':
        if (!trimmed) return 'Please enter your full name.';
        if (trimmed.length < 2) return 'Name must be at least 2 characters.';
        if (!/^[a-zA-Z\s.'-]+$/.test(trimmed)) {
          return 'Name can only contain alphabetic letters and spaces.';
        }
        return undefined;
      case 'mobile': {
        const digits = value.replace(/\D/g, '');
        if (!digits) return 'Please enter your 10-digit mobile number.';
        if (!/^\d{10}$/.test(digits)) {
          return 'Mobile number must be exactly 10 digits.';
        }
        return undefined;
      }
      case 'email':
        if (!trimmed) return 'Please enter your email address.';
        if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(trimmed)) {
          return 'Enter a valid email address (e.g. name@company.com).';
        }
        return undefined;
      case 'location':
        if (!trimmed) return 'Please enter your current location.';
        if (trimmed.length < 2) return 'Location must be at least 2 characters.';
        if (!/^[a-zA-Z\s,.-]+$/.test(trimmed)) {
          return 'Location should contain only letters and spaces.';
        }
        return undefined;
      case 'qualification':
        if (!trimmed) return 'Please enter your qualification.';
        if (trimmed.length < 2) return 'Qualification must be at least 2 characters.';
        return undefined;
      case 'experience':
        if (!trimmed) return 'Please enter your total experience.';
        return undefined;
      case 'resumeLink':
        if (trimmed && !/^https?:\/\/[^\s$.?#].[^\s]*$/i.test(trimmed)) {
          return 'Enter a valid link (starting with http:// or https://).';
        }
        return undefined;
      default:
        return undefined;
    }
  };

  const update =
    (key: keyof CareerFormState) =>
    (
      event: React.ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >
    ) => {
      let val = event.target.value;
      if (key === 'mobile') {
        val = val.replace(/\D/g, '').slice(0, 10);
      }
      setForm((current) => ({ ...current, [key]: val }));
      if (hasSubmitted || errors[key]) {
        const fieldError = validateCareerField(key, val);
        setErrors((current) => ({ ...current, [key]: fieldError }));
      }
      setSubmitError(null);
    };

  const handleCvChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      setCvFile(null);
      if (hasSubmitted) {
        setErrors((cur) => ({ ...cur, cvFile: 'Please upload your CV / Resume PDF.' }));
      }
      return;
    }
    const isPdf =
      file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      setCvFile(null);
      setErrors((cur) => ({
        ...cur,
        cvFile: 'Only PDF files are accepted for CV upload.'
      }));
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setCvFile(null);
      setErrors((cur) => ({
        ...cur,
        cvFile: 'CV PDF file size must be 4 MB or smaller.'
      }));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setCvFile({
        fileName: file.name,
        mimeType: file.type || 'application/pdf',
        data: String(reader.result || '')
      });
      setErrors((cur) => ({ ...cur, cvFile: undefined }));
      setSubmitError(null);
    };
    reader.onerror = () => {
      setErrors((cur) => ({
        ...cur,
        cvFile: 'Could not read the PDF file. Please try again.'
      }));
    };
    reader.readAsDataURL(file);
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setHasSubmitted(true);
    const keysToValidate: Array<keyof CareerFormState> = [
      'fullName',
      'mobile',
      'email',
      'location',
      'qualification',
      'experience',
      'resumeLink'
    ];
    const next: Partial<Record<keyof CareerFormState | 'cvFile', string>> = {};
    for (const k of keysToValidate) {
      const err = validateCareerField(k, form[k]);
      if (err) next[k] = err;
    }
    if (!cvFile) {
      next.cvFile = 'Please upload your CV / Resume in PDF format.';
    }

    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSubmitting(true);
    setSubmitError(null);

    const formattedMobile = `${form.countryCode} ${form.mobile.replace(/\D/g, '')}`;

    try {
      const res = await fetch('/api/candidates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: form.fullName.trim(),
          mobile: formattedMobile,
          email: form.email.trim(),
          location: form.location.trim(),
          qualification: form.qualification.trim(),
          experience: form.experience.trim(),
          currentCompany: form.currentCompany.trim(),
          resumeLink: form.resumeLink.trim(),
          cvFileName: cvFile?.fileName || '',
          cvMimeType: cvFile?.mimeType || 'application/pdf',
          cvData: cvFile?.data || '',
          message: form.message.trim(),
          jobId: job.id,
          jobTitle: job.title,
          department: job.department
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || 'Failed to submit application.');
      }
      setSubmitted(true);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Unable to submit application right now. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return createPortal(
    <div
      data-lenis-prevent="true"
      className="fixed inset-0 z-[130] flex items-center justify-center overflow-y-auto bg-ink-950/85 px-4 py-6 backdrop-blur-sm overscroll-contain"
      role="dialog"
      aria-modal="true"
      aria-labelledby="application-heading"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        data-lenis-prevent="true"
        className="relative my-auto max-h-[calc(100vh-3rem)] w-full max-w-3xl overflow-y-auto border border-ink-600 bg-ink-950 p-6 shadow-2xl sm:p-9 overscroll-contain"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close application form"
          className="absolute right-4 top-4 p-2 text-steel-500 hover:text-signal"
        >
          <XIcon className="h-5 w-5" aria-hidden />
        </button>

        {submitted ? (
          <div className="py-10 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-emerald-400/40 bg-emerald-500/15 text-emerald-400">
              <CheckCircle2Icon className="h-7 w-7" aria-hidden />
            </div>
            <h2 className="mt-5 font-display text-2xl font-bold uppercase text-steel-50 sm:text-3xl">
              Application Submitted
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-steel-300">
              Thank you, <strong className="text-white">{form.fullName}</strong>. Your application
              and CV for <strong className="text-signal">{job.title}</strong> have been saved. Our
              HR team will review your profile and reach out soon.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => openWhatsAppApplication(job, { ...form, mobile: `${form.countryCode} ${form.mobile}` })}
                className="inline-flex items-center gap-2 border border-signal px-5 py-2.5 font-display text-xs font-semibold uppercase tracking-[0.14em] text-signal hover:bg-signal hover:text-ink-950"
              >
                Also Notify via WhatsApp
                <ArrowUpRightIcon className="h-3.5 w-3.5" aria-hidden />
              </button>
              <button
                type="button"
                onClick={onClose}
                className="bg-signal px-6 py-2.5 font-display text-xs font-bold uppercase tracking-[0.14em] text-ink-950 hover:bg-signal-bright"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <>
            <TechnicalLabel code="Application">Join the team</TechnicalLabel>
            <h2
              id="application-heading"
              className="mt-5 max-w-xl pr-8 font-display text-3xl font-bold uppercase leading-none text-steel-50 sm:text-4xl"
            >
              Apply for <span className="text-signal">{job.title}</span>
            </h2>

            {submitError && (
              <p
                className="mt-4 border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-400"
                role="alert"
              >
                {submitError}
              </p>
            )}

            <form onSubmit={submit} noValidate className="mt-8 grid gap-5 sm:grid-cols-2">
              <div className="flex flex-col sm:col-span-2">
                <label htmlFor="selected-position" className="field-label text-xs">
                  Selected position
                </label>
                <input
                  id="selected-position"
                  value={job.title}
                  readOnly
                  className="field-input text-xs font-semibold text-signal"
                />
              </div>

              <Field
                id="full-name"
                label="Full name"
                placeholder="e.g. Vikram Patil"
                value={form.fullName}
                onChange={update('fullName')}
                required
                error={errors.fullName}
              />

              <div className="flex flex-col">
                <label htmlFor="mobile" className="field-label text-xs">
                  Mobile number <span className="text-signal">*</span>
                </label>
                <div className="flex gap-1.5">
                  <select
                    id="career-country-code"
                    aria-label="Country code"
                    value={form.countryCode}
                    onChange={update('countryCode')}
                    className="w-[82px] shrink-0 rounded-xl border border-ink-600 bg-ink-950 px-1.5 py-2.5 text-[11px] text-steel-100 focus:border-signal focus:outline-none focus:ring-1 focus:ring-signal/40"
                  >
                    {COUNTRY_CODES.map((c) => (
                      <option key={`${c.iso}-${c.dialCode}`} value={c.dialCode} title={c.name}>
                        {c.iso} ({c.dialCode})
                      </option>
                    ))}
                  </select>
                  <input
                    id="mobile"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    placeholder="10-digit number (e.g. 9876543210)"
                    value={form.mobile}
                    onChange={update('mobile')}
                    required
                    aria-invalid={Boolean(errors.mobile)}
                    className={`field-input min-w-0 flex-1 text-xs ${
                      errors.mobile ? 'border-red-400/80 ring-1 ring-red-400/30' : ''
                    }`}
                  />
                </div>
                {errors.mobile && (
                  <p className="mt-1 text-xs font-medium text-red-500" role="alert">
                    {errors.mobile}
                  </p>
                )}
              </div>

              <Field
                id="email"
                label="Email address"
                type="email"
                placeholder="e.g. vikram@example.com"
                value={form.email}
                onChange={update('email')}
                required
                error={errors.email}
              />
              <Field
                id="location"
                label="Current location"
                placeholder="e.g. Pune, Maharashtra"
                value={form.location}
                onChange={update('location')}
                required
                error={errors.location}
              />
              <Field
                id="qualification"
                label="Qualification"
                placeholder="e.g. B.E. Mechanical / Diploma"
                value={form.qualification}
                onChange={update('qualification')}
                required
                error={errors.qualification}
              />
              <Field
                id="experience"
                label="Total experience"
                placeholder="e.g. 3 years in CNC precision machining"
                value={form.experience}
                onChange={update('experience')}
                required
                error={errors.experience}
              />
              <Field
                id="current-company"
                label="Current company"
                placeholder="e.g. Precision Engineering Works"
                value={form.currentCompany}
                onChange={update('currentCompany')}
              />

              {/* CV PDF Upload */}
              <div className="flex flex-col sm:col-span-2">
                <label htmlFor="cv-pdf-upload" className="field-label text-xs">
                  Upload CV / Resume (PDF only, max 4 MB) <span className="text-signal">*</span>
                </label>
                <label
                  htmlFor="cv-pdf-upload"
                  className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-dashed bg-ink-900/60 px-4 py-3 text-xs transition-colors hover:border-signal ${
                    errors.cvFile ? 'border-red-400/80' : 'border-ink-600'
                  }`}
                >
                  <span className="flex items-center gap-2.5 text-steel-200 truncate">
                    {cvFile ? (
                      <>
                        <FileTextIcon className="h-4 w-4 shrink-0 text-signal" aria-hidden />
                        <span className="truncate font-medium text-white">{cvFile.fileName}</span>
                      </>
                    ) : (
                      <>
                        <UploadIcon className="h-4 w-4 shrink-0 text-signal" aria-hidden />
                        <span className="text-steel-400">
                          Click to select your CV PDF file...
                        </span>
                      </>
                    )}
                  </span>
                  <span className="shrink-0 rounded-lg border border-white/15 bg-white/[0.04] px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-signal">
                    {cvFile ? 'Change PDF' : 'Browse PDF'}
                  </span>
                  <input
                    id="cv-pdf-upload"
                    type="file"
                    accept=".pdf,application/pdf"
                    onChange={handleCvChange}
                    className="sr-only"
                  />
                </label>
                {errors.cvFile && (
                  <p className="mt-1 text-xs font-medium text-red-500" role="alert">
                    {errors.cvFile}
                  </p>
                )}
              </div>

              <div className="flex flex-col sm:col-span-2">
                <Field
                  id="resume-link"
                  label="Portfolio / Drive Link (Optional)"
                  value={form.resumeLink}
                  onChange={update('resumeLink')}
                  placeholder="Paste your Google Drive / OneDrive / portfolio link (optional)"
                  error={errors.resumeLink}
                />
              </div>

              <div className="flex flex-col sm:col-span-2">
                <label htmlFor="application-message" className="field-label text-xs">
                  Message / cover note
                </label>
                <textarea
                  id="application-message"
                  value={form.message}
                  onChange={update('message')}
                  rows={4}
                  placeholder="Tell us about your experience, expertise, or reasons for applying..."
                  className="field-input resize-y text-xs"
                />
              </div>

              <div className="flex flex-col gap-3 pt-2 sm:col-span-2 sm:flex-row sm:items-center sm:justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  className="border border-ink-600 px-6 py-3.5 font-display text-sm font-semibold uppercase tracking-[0.14em] text-steel-400 hover:border-signal hover:text-signal"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 bg-signal px-6 py-3.5 font-display text-sm font-semibold uppercase tracking-[0.14em] text-ink-950 hover:bg-signal-bright disabled:cursor-wait disabled:opacity-70"
                >
                  {submitting ? 'Submitting Application...' : 'Submit application'}
                  <ArrowUpRightIcon className="h-4 w-4" aria-hidden />
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>,
    document.body
  );
}

function Field({
  id,
  label,
  value,
  onChange,
  type = 'text',
  placeholder,
  required,
  error,
  hint,
  maxLength,
  inputMode,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  type?: string;
  placeholder?: string;
  required?: boolean;
  error?: string;
  hint?: string;
  maxLength?: number;
  inputMode?: 'text' | 'search' | 'none' | 'tel' | 'url' | 'email' | 'numeric' | 'decimal';
}) {
  return (
    <div className="flex flex-col">
      <label htmlFor={id} className="field-label text-xs">
        {label} {required && <span className="text-signal">*</span>}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        maxLength={maxLength}
        inputMode={inputMode}
        className={`field-input text-xs ${error ? 'border-red-400/80 ring-1 ring-red-400/30' : ''}`}
        aria-invalid={Boolean(error)}
      />
      {hint && <p className="mt-1 text-[11px] text-steel-500">{hint}</p>}
      {error && (
        <p className="mt-1 text-xs font-medium text-red-500" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}