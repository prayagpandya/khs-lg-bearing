import React, { useEffect, useState } from 'react';
import {
  CheckCircle2Icon,
  MailIcon,
  PhoneIcon,
  AlertCircleIcon,
  Loader2Icon,
  MapPinIcon,
  ArrowUpRightIcon,
  FactoryIcon,
  Building2Icon,
  BuildingIcon,
  WarehouseIcon
} from 'lucide-react';
import { PageHero } from '../components/layout/PageHero';
import { MagneticButton } from '../components/ui/MagneticButton';
import { TechnicalLabel } from '../components/ui/SectionHeading';
import { company, COMPANY_PHONE_RAW, COMPANY_WHATSAPP_URL } from '../data/company';
import { useCatalogData } from '../hooks/useCatalogData';
import { useSeo } from '../hooks/useSeo';
import { useSearchParams, Link } from 'react-router-dom';

type Status = 'idle' | 'submitting' | 'success' | 'error';

interface FormState {
  name: string;
  companyName: string;
  phone: string;
  email: string;
  requirements: string[];
  message: string;
}

const EMPTY: FormState = {
  name: '',
  companyName: '',
  phone: '',
  email: '',
  requirements: [],
  message: ''
};

export function Contact() {
  const { categoriesTree } = useCatalogData();
  const [searchParams] = useSearchParams();
  const requestedBrand = searchParams.get('brand');
  const requestedProduct = searchParams.get('product') ?? searchParams.get('category');
  const requestedRequirement =
    requestedBrand && requestedProduct
      ? `${requestedBrand} — ${requestedProduct}`
      : requestedProduct
      ? requestedProduct
      : requestedBrand
      ? `${requestedBrand} Products`
      : null;
  const [form, setForm] = useState<FormState>(() =>
    requestedRequirement
      ? {
          ...EMPTY,
          requirements: [requestedRequirement],
          message: `I am interested in ${requestedRequirement}. Please share availability, specifications and quotation.`
        }
      : EMPTY
  );

  useEffect(() => {
    if (form.requirements.length === 0 && categoriesTree.length > 0 && !requestedRequirement) {
      setForm((prev) => ({ ...prev, requirements: [categoriesTree[0].name] }));
    }
  }, [categoriesTree, form.requirements.length, requestedRequirement]);
  const [status, setStatus] = useState<Status>('idle');
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const mapDestination = company.headOfficeMapQuery;
  const headOfficeMapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapDestination)}`;

  useSeo({
    title: 'Contact',
    description: `Contact KHS-LG — ${company.email}, ${company.phone}. Request a quote for precision bearing solutions.`,
    path: '/contact'
  });

  const toggleRequirement = (option: string) => {
    setForm((prev) => {
      const exists = prev.requirements.includes(option);
      const next = exists
        ? prev.requirements.filter((item) => item !== option)
        : [...prev.requirements, option];
      return { ...prev, requirements: next };
    });
  };
  const update = (key: keyof Omit<FormState, 'requirements'>) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    let val = e.target.value;
    if (key === 'phone') {
      val = val.replace(/\D/g, '').slice(0, 10);
    }
    setForm((prev) => ({ ...prev, [key]: val }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const validate = () => {
    const next: Partial<Record<keyof FormState, string>> = {};

    const trimmedName = form.name.trim();
    if (!trimmedName) {
      next.name = 'Full name is required.';
    } else if (trimmedName.length < 2) {
      next.name = 'Full name must be at least 2 characters.';
    } else if (!/^[a-zA-Z\s.'-]+$/.test(trimmedName)) {
      next.name = 'Name can only contain alphabetic letters and spaces.';
    }

    const trimmedEmail = form.email.trim();
    if (!trimmedEmail) {
      next.email = 'Email address is required.';
    } else if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(trimmedEmail)) {
      next.email = 'Enter a valid email address (e.g. name@company.com).';
    }

    const cleanPhone = form.phone.replace(/\D/g, '');
    if (form.phone.trim()) {
      if (cleanPhone.length !== 10) {
        next.phone = 'Phone number must be exactly 10 digits.';
      } else if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
        next.phone = 'Enter a valid 10-digit mobile number (e.g. 9876543210).';
      }
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      setStatus('error');
      return;
    }
    setStatus('submitting');

    const lines = [
      `*New Quote Request — KHS-LG Website*`,
      ``,
      `*Name:* ${form.name.trim()}`,
      form.companyName.trim() ? `*Company:* ${form.companyName.trim()}` : null,
      form.phone.trim() ? `*Phone:* ${form.phone.trim()}` : null,
      `*Email:* ${form.email.trim()}`,
      ...(form.requirements.length > 0
        ? [
            `*Products / Requirements:*`,
            ...form.requirements.map((item) => `• ${item}`)
          ]
        : []),
      ``,
      ...(form.message.trim()
        ? [`*Application / Requirements:*`, form.message.trim()]
        : [])
    ].filter(Boolean).join('\n');

    const whatsappUrl = `https://wa.me/${COMPANY_PHONE_RAW}?text=${encodeURIComponent(lines)}`;

    window.setTimeout(() => {
      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
      setStatus('success');
    }, 400);
  };

  return (
    <main>
      <PageHero
        code="Contact"
        eyebrow="Request a quote"
        lines={["Let's build", 'Better motion.']}
        body="Send us the application, the size and the motion you need. The KHS-LG team will come back with the right bearing from our 14,000+ SKU inventory and authorized partner brands."
        leftFooter={
          <div className="mt-6 space-y-4">
            <div className="grid max-w-2xl grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-white/12 bg-[#05070B]/70 px-4 py-3 backdrop-blur-sm">
                <p className="font-display text-xl font-bold text-signal">14,000+</p>
                <p className="mt-0.5 font-mono text-[10px] uppercase tracking-tech text-steel-200">
                  Ready Stock SKUs
                </p>
              </div>
              <div className="rounded-xl border border-white/12 bg-[#05070B]/70 px-4 py-3 backdrop-blur-sm">
                <p className="font-display text-xl font-bold text-white">6 Locations</p>
                <p className="mt-0.5 font-mono text-[10px] uppercase tracking-tech text-steel-200">
                  Offices &amp; Warehouses
                </p>
              </div>
              <div className="rounded-xl border border-white/12 bg-[#05070B]/70 px-4 py-3 backdrop-blur-sm">
                <p className="font-display text-xl font-bold text-white">Same Day</p>
                <p className="mt-0.5 font-mono text-[10px] uppercase tracking-tech text-steel-200">
                  Technical Quoting
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/bearing-search"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-signal/50 bg-signal/10 px-4 py-2 font-display text-xs font-bold uppercase tracking-wider text-signal transition-colors hover:bg-signal hover:text-ink-950"
              >
                Search by Dimensions
                <ArrowUpRightIcon className="h-3.5 w-3.5" aria-hidden />
              </Link>
              <a
                href={headOfficeMapUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#05070B]/70 px-4 py-2 font-display text-xs font-bold uppercase tracking-wider text-steel-100 transition-colors hover:border-signal hover:text-signal"
              >
                <MapPinIcon className="h-3.5 w-3.5 text-signal" aria-hidden />
                Head Office Map
              </a>
            </div>
          </div>
        }
        rightContent={
          <div className="w-full max-w-xl shrink-0 lg:w-[44%]">
            <div className="matte-glass-card rounded-2xl border border-signal/35 p-6 sm:p-7 shadow-2xl space-y-5">
              <div className="border-b border-white/10 pb-3.5">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-tech text-signal">
                  Direct Engineering Desk
                </p>
                <h2 className="mt-1.5 font-display text-2xl font-bold uppercase text-white heading-readable-shadow">
                  Mumbai Head Office &amp; Pan-India Supply
                </h2>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <a
                  href={company.phoneHref}
                  className="rounded-xl border border-white/10 bg-[#05070B]/75 p-4 transition-colors hover:border-signal/60"
                >
                  <p className="font-mono text-[10px] uppercase tracking-tech text-steel-400">Call Direct</p>
                  <p className="mt-1 font-display text-lg font-bold text-signal">{company.phone}</p>
                </a>
                <a
                  href={company.salesEmailHref}
                  className="rounded-xl border border-white/10 bg-[#05070B]/75 p-4 transition-colors hover:border-signal/60"
                >
                  <p className="font-mono text-[10px] uppercase tracking-tech text-steel-400">Sales Email</p>
                  <p className="mt-1 truncate font-display text-lg font-bold text-signal">{company.salesEmail}</p>
                </a>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3.5">
                <span className="font-mono text-[10px] uppercase tracking-tech text-steel-200">
                  Mon – Sat: 9am – 7pm IST
                </span>
                <a
                  href={COMPANY_WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-signal px-4 py-2.5 font-display text-xs font-bold uppercase tracking-[0.14em] text-ink-950 transition-colors hover:bg-signal-bright"
                >
                  Chat on WhatsApp
                  <ArrowUpRightIcon className="h-4 w-4" aria-hidden />
                </a>
              </div>
            </div>
          </div>
        }
      />
      

      {/* Tier 1: Direct Inquiries & Request a Quote */}
      <section className="bg-ink-900 py-12 lg:py-16">
        <div className="mx-auto w-full max-w-[1600px] px-5 sm:px-8">
          <div className="grid items-start gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
            {/* Left Column: Direct Inquiries & Quick Connect */}
            <div className="space-y-6">
              <div>
                <TechnicalLabel code="Direct">Get in touch</TechnicalLabel>
                <h2 className="mt-2 font-display text-2xl font-bold uppercase text-white heading-readable-shadow sm:text-3xl">
                  Connect With Engineering &amp; Sales
                </h2>
                <p className="mt-2 text-sm text-steel-100 text-readable-shadow">
                  Speak directly with our technical application team or submit your requirements for expedited quoting, CAD models, and stock verification.
                </p>
              </div>

              {/* Direct Channels Cards */}
              <div className="space-y-px border border-ink-700 bg-ink-700">
                <div className="flex flex-col justify-between gap-3 bg-ink-950 p-6 sm:flex-row sm:items-center">
                  <div>
                    <p className="font-mono text-[9px] uppercase tracking-tech text-steel-300 text-readable-shadow">Sales Inquiries</p>
                    <a
                      className="mt-1 flex items-center gap-2.5 font-display text-lg font-semibold uppercase text-white text-readable-shadow transition-colors hover:text-signal"
                      href={company.salesEmailHref}
                    >
                      <MailIcon className="h-4 w-4 shrink-0 text-signal" aria-hidden />
                      {company.salesEmail}
                    </a>
                  </div>
                  <a
                    href={company.salesEmailHref}
                    className="inline-flex items-center gap-1.5 self-start font-mono text-[10px] uppercase tracking-tech text-signal hover:underline"
                  >
                    Email Sales
                    <ArrowUpRightIcon className="h-3 w-3" />
                  </a>
                </div>

                <div className="flex flex-col justify-between gap-3 bg-ink-950 p-6 sm:flex-row sm:items-center">
                  <div>
                    <p className="font-mono text-[9px] uppercase tracking-tech text-steel-300 text-readable-shadow">General Support</p>
                    <a
                      className="mt-1 flex items-center gap-2.5 font-display text-lg font-semibold uppercase text-white text-readable-shadow transition-colors hover:text-signal"
                      href={company.emailHref}
                    >
                      <MailIcon className="h-4 w-4 shrink-0 text-signal" aria-hidden />
                      {company.email}
                    </a>
                  </div>
                  <a
                    href={company.emailHref}
                    className="inline-flex items-center gap-1.5 self-start font-mono text-[10px] uppercase tracking-tech text-steel-200 text-readable-shadow hover:text-signal hover:underline"
                  >
                    Write to us
                    <ArrowUpRightIcon className="h-3 w-3" />
                  </a>
                </div>

                <div className="flex flex-col justify-between gap-3 bg-ink-950 p-6 sm:flex-row sm:items-center">
                  <div>
                    <p className="font-mono text-[9px] uppercase tracking-tech text-steel-300 text-readable-shadow">Direct Phone Lines</p>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 font-display text-lg font-semibold uppercase text-white text-readable-shadow">
                      <PhoneIcon className="h-4 w-4 shrink-0 text-signal" aria-hidden />
                      <a href={company.phoneHref} className="transition-colors hover:text-signal">
                        {company.phone}
                      </a>
                      <span className="text-steel-400">/</span>
                      <a href={company.secondaryPhoneHref} className="transition-colors hover:text-signal">
                        {company.secondaryPhone}
                      </a>
                    </div>
                  </div>
                  <a
                    href={company.phoneHref}
                    className="inline-flex items-center gap-1.5 self-start font-mono text-[10px] uppercase tracking-tech text-signal hover:underline"
                  >
                    Call Now
                    <ArrowUpRightIcon className="h-3 w-3" />
                  </a>
                </div>

                <div className="bg-ink-950 p-6">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                      <p className="font-mono text-[9px] uppercase tracking-tech text-steel-300 text-readable-shadow">Instant WhatsApp Chat</p>
                      <p className="mt-1 font-display text-lg font-semibold uppercase text-white text-readable-shadow">+91 91752 75964</p>
                    </div>
                    <a
                      href={COMPANY_WHATSAPP_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 self-start border border-signal/40 bg-signal/10 px-3.5 py-2 font-mono text-[10px] uppercase tracking-tech text-signal transition-colors hover:bg-signal hover:text-ink-950"
                    >
                      Chat on WhatsApp
                      <ArrowUpRightIcon className="h-3 w-3" />
                    </a>
                  </div>
                  <p className="mt-2 text-xs text-steel-200 text-readable-shadow">
                    Quick technical inquiries, stock confirmation &amp; instant quotes.
                  </p>
                </div>
              </div>

              {/* Operating Hours */}
              <div className="matte-glass-card rounded-2xl p-5">
                <p className="font-mono text-[9px] uppercase tracking-tech text-steel-300 text-readable-shadow">Operating Hours</p>
                <p className="mt-1 font-display text-base font-bold uppercase text-white text-readable-shadow">Mon – Sat: 9am – 7pm</p>
                <p className="mt-1 text-xs text-steel-100 text-readable-shadow">Indian Standard Time (IST) • Dispatches active daily</p>
              </div>
            </div>

            {/* Right Column: Request a Quote Form (self-start ensures NO vertical stretching) */}
            <form
              onSubmit={submit}
              noValidate
              className="self-start border border-ink-700 bg-ink-950 p-6 shadow-xl sm:p-9"
            >
              <div className="flex items-center justify-between gap-4 border-b border-ink-800 pb-5">
                <div>
                  <h2 className="font-display text-2xl font-bold uppercase text-steel-50 sm:text-3xl">
                    Request a Quote
                  </h2>
                  <p className="mt-1 text-xs text-steel-400">
                    Fields marked with <span className="text-signal">*</span> are required.
                  </p>
                </div>
                <span className="hidden font-mono text-[10px] uppercase tracking-tech text-signal sm:inline-block">
                  RFQ Portal
                </span>
              </div>

              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <Field
                  label="Name"
                  placeholder="e.g. Rahul Sharma"
                  required
                  value={form.name}
                  onChange={update('name')}
                  error={errors.name}
                  autoComplete="name"
                />

                <Field
                  label="Company"
                  placeholder="e.g. Acme Precision Ltd"
                  value={form.companyName}
                  onChange={update('companyName')}
                  autoComplete="organization"
                />

                <Field
                  label="Phone"
                  placeholder="10-digit number (e.g. 9876543210)"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={form.phone}
                  onChange={update('phone')}
                  error={errors.phone}
                  autoComplete="tel"
                />

                <Field
                  label="Email"
                  placeholder="e.g. rahul@example.com"
                  type="email"
                  required
                  value={form.email}
                  onChange={update('email')}
                  error={errors.email}
                  autoComplete="email"
                />

                <div className="flex flex-col sm:col-span-2">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="field-label mb-0 text-xs">
                      Products / Requirements{' '}
                      <span className="font-mono text-[10px] font-normal text-steel-400">
                        (Select one or more)
                      </span>
                    </span>
                    {form.requirements.length > 0 && (
                      <div className="flex items-center gap-2">
                        <span className="rounded bg-signal/15 px-2 py-0.5 font-mono text-[10px] font-bold text-signal">
                          {form.requirements.length} selected
                        </span>
                        <button
                          type="button"
                          onClick={() => setForm((prev) => ({ ...prev, requirements: [] }))}
                          className="font-mono text-[10px] uppercase tracking-wider text-steel-400 hover:text-signal"
                        >
                          Clear
                        </button>
                      </div>
                    )}
                  </div>
                  <div
                    role="group"
                    aria-label="Products or Requirements"
                    className="flex flex-wrap gap-2 rounded-xl border border-white/10 bg-[#05070B]/60 p-3"
                  >
                    {[
                      ...(requestedRequirement &&
                      !categoriesTree.some((c) => c.name === requestedRequirement)
                        ? [requestedRequirement]
                        : []),
                      ...categoriesTree.map((cat) => cat.name),
                      'Other requirement'
                    ].map((option) => {
                      const active = form.requirements.includes(option);
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => toggleRequirement(option)}
                          aria-pressed={active}
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-[11px] transition-all ${
                            active
                              ? 'border-signal bg-signal text-ink-950 font-bold shadow-[0_0_12px_rgba(245,196,0,0.25)]'
                              : 'border-white/12 bg-ink-900/80 text-steel-200 hover:border-signal/60 hover:text-signal'
                          }`}
                        >
                          <span
                            className={`flex h-3.5 w-3.5 items-center justify-center rounded border text-[9px] ${
                              active
                                ? 'border-ink-950 bg-ink-950 text-signal'
                                : 'border-white/25 bg-transparent'
                            }`}
                            aria-hidden
                          >
                            {active ? '✓' : ''}
                          </span>
                          <span>{option}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-col sm:col-span-2">
                  <label htmlFor="message" className="field-label text-xs">
                    Message / Specifications
                  </label>
                  <textarea
                    id="message"
                    rows={4}
                    value={form.message}
                    onChange={update('message')}
                    aria-invalid={Boolean(errors.message)}
                    placeholder="Describe your specifications, dimensions, tolerances, quantities, or delivery requirements..."
                    className={`field-input resize-y text-xs ${
                      errors.message ? 'border-red-400/80 ring-1 ring-red-400/30' : ''
                    }`}
                  />
                  {errors.message && (
                    <p className="mt-1 flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-red-500" role="alert">
                      <AlertCircleIcon className="h-3.5 w-3.5" aria-hidden />
                      {errors.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-5 border-t border-ink-800 pt-6">
                <MagneticButton type="submit" variant="yellow">
                  {status === 'submitting' ? 'Preparing WhatsApp...' : 'Request a Quote on WhatsApp'}
                </MagneticButton>

                <div aria-live="polite" className="font-mono text-[10px] uppercase tracking-[0.12em]">
                  {status === 'submitting' && (
                    <span className="flex items-center gap-2 text-steel-400">
                      <Loader2Icon className="h-3.5 w-3.5 animate-spin" aria-hidden />
                      Opening WhatsApp
                    </span>
                  )}
                  {status === 'success' && (
                    <span className="flex flex-wrap items-center gap-2 font-semibold text-signal">
                      <CheckCircle2Icon className="h-3.5 w-3.5" aria-hidden />
                      Quote request opened in WhatsApp! Our team will respond shortly.
                    </span>
                  )}
                  {status === 'error' && (
                    <span className="flex items-center gap-2 font-medium text-red-500">
                      <AlertCircleIcon className="h-3.5 w-3.5 text-red-500" aria-hidden />
                      Check the highlighted fields
                    </span>
                  )}
                </div>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Tier 2: Offices, Branches & Facilities Section */}
      <section className="border-t border-ink-800 bg-ink-950 py-16 lg:py-20">
        <div className="mx-auto w-full max-w-[1600px] px-5 sm:px-8">
          <div className="max-w-3xl">
            <TechnicalLabel code="Facilities">Our Presence</TechnicalLabel>
            <h2 className="mt-3 font-display text-3xl font-bold uppercase tracking-tight text-steel-50 sm:text-4xl">
              Offices, Branches &amp; Works
            </h2>
            <p className="mt-3 text-sm text-steel-200 text-readable-shadow">
              Headquartered at Marathon Futurex in Lower Parel, Mumbai, with dedicated branches, registered works factory, and warehousing facilities across India.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {/* 1. Head Office (Primary) */}
            <div className="matte-glass-card relative flex flex-col justify-between rounded-2xl border border-signal/45 p-7 transition-all">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-display text-xl sm:text-2xl font-bold uppercase text-signal">
                    Head Office
                  </h3>
                  <Building2Icon className="h-5 w-5 shrink-0 text-signal" aria-hidden />
                </div>
                <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-steel-100 text-readable-shadow">
                  {company.headOffice}
                </p>
                <div className="mt-4 space-y-1 text-xs text-steel-200 text-readable-shadow">
                  <p>
                    <strong className="text-signal">Phone:</strong>{' '}
                    <a href={company.phoneHref} className="hover:text-signal">{company.phone}</a>
                    {' / '}
                    <a href={company.secondaryPhoneHref} className="hover:text-signal">{company.secondaryPhone}</a>
                  </p>
                  <p>
                    <strong className="text-signal">Email:</strong>{' '}
                    <a href={company.salesEmailHref} className="hover:text-signal">{company.salesEmail}</a>
                    {' | '}
                    <a href={company.emailHref} className="hover:text-signal">{company.email}</a>
                  </p>
                </div>
              </div>
              <div className="mt-6 border-t border-ink-800 pt-4">
                <a
                  href={headOfficeMapUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-tech text-signal hover:underline"
                >
                  <MapPinIcon className="h-3.5 w-3.5" aria-hidden />
                  Open Head Office in Google Maps
                  <ArrowUpRightIcon className="h-3 w-3" aria-hidden />
                </a>
              </div>
            </div>

            {/* 2. Mumbai Branch */}
            <div className="matte-glass-card relative flex flex-col justify-between rounded-2xl p-7 transition-all">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-display text-xl sm:text-2xl font-bold uppercase text-signal">
                    Mumbai Branch
                  </h3>
                  <BuildingIcon className="h-5 w-5 shrink-0 text-steel-300" aria-hidden />
                </div>
                <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-steel-100 text-readable-shadow">
                  {company.mumbaiBranch}
                </p>
              </div>
              <div className="mt-6 border-t border-ink-800 pt-4">
                <span className="font-mono text-[10px] uppercase tracking-tech text-steel-200 text-readable-shadow">
                  Masjid Bandar • Kalbadevi, Mumbai
                </span>
              </div>
            </div>

            {/* 3. Delhi Branch */}
            <div className="matte-glass-card relative flex flex-col justify-between rounded-2xl p-7 transition-all">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-display text-xl sm:text-2xl font-bold uppercase text-signal">
                    Delhi Branch
                  </h3>
                  <BuildingIcon className="h-5 w-5 shrink-0 text-steel-300" aria-hidden />
                </div>
                <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-steel-100 text-readable-shadow">
                  {company.delhiBranch}
                </p>
              </div>
              <div className="mt-6 border-t border-ink-800 pt-4">
                <span className="font-mono text-[10px] uppercase tracking-tech text-steel-200 text-readable-shadow">
                  G. B. Road • Ajmeri Gate, Old Delhi
                </span>
              </div>
            </div>

            {/* 4. Registered Office */}
            <div className="matte-glass-card relative flex flex-col justify-between rounded-2xl p-7 transition-all">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-display text-xl sm:text-2xl font-bold uppercase text-signal">
                    Registered Office
                  </h3>
                  <BuildingIcon className="h-5 w-5 shrink-0 text-steel-300" aria-hidden />
                </div>
                <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-steel-100 text-readable-shadow">
                  {company.registeredOffice}
                </p>
              </div>
              <div className="mt-6 border-t border-ink-800 pt-4">
                <span className="font-mono text-[10px] uppercase tracking-tech text-steel-200 text-readable-shadow">
                  Certification: {company.certification}
                </span>
              </div>
            </div>

            {/* 5. Registered Works Factory */}
            <div className="matte-glass-card relative flex flex-col justify-between rounded-2xl p-7 transition-all">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-display text-xl sm:text-2xl font-bold uppercase text-signal">
                    Registered Works Factory
                  </h3>
                  <FactoryIcon className="h-5 w-5 shrink-0 text-steel-300" aria-hidden />
                </div>
                <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-steel-100 text-readable-shadow">
                  {company.factoryOffice}
                </p>
              </div>
              <div className="mt-6 border-t border-ink-800 pt-4">
                <span className="font-mono text-[10px] uppercase tracking-tech text-steel-200 text-readable-shadow">
                  Sonale, Bhiwandi • Thane
                </span>
              </div>
            </div>

            {/* 6. Warehouse */}
            <div className="matte-glass-card relative flex flex-col justify-between rounded-2xl p-7 transition-all">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-display text-xl sm:text-2xl font-bold uppercase text-signal">
                    Warehouse
                  </h3>
                  <WarehouseIcon className="h-5 w-5 shrink-0 text-steel-300" aria-hidden />
                </div>
                <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-steel-100 text-readable-shadow">
                  {company.warehouseOffice}
                </p>
              </div>
              <div className="mt-6 border-t border-ink-800 pt-4">
                <span className="font-mono text-[10px] uppercase tracking-tech text-steel-200 text-readable-shadow">
                  Parasnath Complex • Bhiwandi, Thane
                </span>
              </div>
            </div>
          </div>

          {/* Zonal Offices Bar */}
          <div className="matte-glass-bar mt-6 flex flex-col justify-between gap-4 rounded-2xl px-6 py-5 md:flex-row md:items-center">
            <div className="flex flex-wrap items-center gap-3">
              <span className="flex h-2 w-2 rounded-full bg-signal" aria-hidden />
              <span className="font-mono text-[10px] uppercase tracking-tech text-steel-200 text-readable-shadow">
                Pan-India Zonal Support:
              </span>
              <div className="flex flex-wrap gap-2">
                {company.zonalOffices.map((city) => (
                  <span
                    key={city}
                    className="border border-ink-700 bg-ink-950 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-steel-100"
                  >
                    {city}
                  </span>
                ))}
              </div>
            </div>
            <p className="text-xs text-steel-200 text-readable-shadow md:text-right">
              On-site field engineers &amp; rapid dispatch available throughout these zones.
            </p>
          </div>
        </div>
      </section>

      {/* Tier 3: Head Office Map & Directions Section */}
      <section className="border-t border-ink-800 bg-ink-900 py-16 lg:py-20">
        <div className="mx-auto w-full max-w-[1600px] px-5 sm:px-8">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:items-center">
            <div>
              <TechnicalLabel code="Head Office">Primary Location</TechnicalLabel>
              <h2 className="mt-3 font-display text-3xl font-bold uppercase tracking-tight text-steel-50 sm:text-4xl">
                Lower Parel Head Office, Mumbai
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-steel-200 text-readable-shadow">
                Visit our primary corporate headquarters at Marathon Futurex in Lower Parel (East), Mumbai for executive consultations, OEM partnerships, and technical bearing inquiries.
              </p>

              <div className="mt-6 space-y-3">
                <div className="flex items-start gap-3">
                  <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-signal" aria-hidden />
                  <p className="text-xs text-steel-200 text-readable-shadow">
                    <strong className="text-steel-50">Head Office:</strong> A-2403, Marathon Futurex, Mafatlal Mills Compound, N. M. Joshi Marg, Lower Parel (East), Mumbai – 400013, Maharashtra, India.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <PhoneIcon className="mt-0.5 h-4 w-4 shrink-0 text-signal" aria-hidden />
                  <p className="text-xs text-steel-200 text-readable-shadow">
                    <strong className="text-steel-50">Phone:</strong> +91 22 6978 6106 / +91 22 6978 6110
                  </p>
                </div>
              </div>

              <div className="mt-8">
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(mapDestination)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 border border-signal bg-signal px-6 py-3 font-mono text-xs font-bold uppercase tracking-tech text-ink-950 transition-colors hover:bg-signal-400"
                >
                  <MapPinIcon className="h-4 w-4" aria-hidden />
                  Get Directions to Head Office
                  <ArrowUpRightIcon className="h-4 w-4" aria-hidden />
                </a>
              </div>
            </div>

            {/* Map Frame */}
            <div className="matte-glass-card overflow-hidden rounded-2xl p-2">
              <iframe
                title="Map to KHS Innovation & Engineering LLP Head Office in Lower Parel, Mumbai"
                src={`https://www.google.com/maps?q=${encodeURIComponent(mapDestination)}&output=embed`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="aspect-[16/10] w-full border-0 sm:aspect-[16/9]"
              />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

function Field({
  label,
  value,
  onChange,
  error,
  required,
  type = 'text',
  placeholder,
  autoComplete,
  maxLength,
  inputMode,
}: {
  label: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  error?: string;
  required?: boolean;
  type?: string;
  placeholder?: string;
  autoComplete?: string;
  maxLength?: number;
  inputMode?: 'text' | 'search' | 'none' | 'tel' | 'url' | 'email' | 'numeric' | 'decimal';
}) {
  const id = label.toLowerCase().replace(/\s/g, '-');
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
        required={required}
        placeholder={placeholder}
        autoComplete={autoComplete}
        maxLength={maxLength}
        inputMode={inputMode}
        aria-invalid={Boolean(error)}
        className={`field-input text-xs ${
          error ? 'border-red-400/80 ring-1 ring-red-400/30' : ''
        }`}
      />
      {error && (
        <p className="mt-1 flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-red-500 font-semibold" role="alert">
          <AlertCircleIcon className="h-3.5 w-3.5" aria-hidden />
          {error}
        </p>
      )}
    </div>
  );
}