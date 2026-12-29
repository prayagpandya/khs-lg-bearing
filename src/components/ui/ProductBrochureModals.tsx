import React, { FormEvent, forwardRef, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  CheckCircle2Icon,
  DownloadIcon,
  ExternalLinkIcon,
  EyeIcon,
  FileTextIcon,
  LockIcon,
  Maximize2Icon,
  Minimize2Icon,
  XIcon
} from 'lucide-react';
import type { TreeProduct } from '../../data/productTree';
import { CatalogueRecord, getProductPdf, submitCatalogueLead } from '../../data/catalogues';
import { sendCatalogueLeadEmail } from '../../services/emailService';
import { COUNTRY_CODES } from '../../data/countryCodes';
import { BearingGlyph } from './BearingGlyph';
import { startSmoothScroll, stopSmoothScroll } from '../../hooks/useSmoothScroll';

export interface ResolvedBrochure {
  id: string;
  title: string;
  productName: string;
  description: string;
  image: string;
  series: string[];
  rawUrl: string;
  previewUrl: string;
  isDrivePreview: boolean;
  viewTabUrl: string;
  directDownloadUrl: string;
  fileName: string;
}

const MASTER_FALLBACK_DRIVE_URL =
  'https://drive.google.com/file/d/1VOYZ33IXoX_mGBJ5oJzxxI9p3W8KR45x/view?usp=sharing';

function extractGoogleDriveFileId(url: string): string | null {
  const match = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (match?.[1]) return match[1];
  const idParam = url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  return idParam?.[1] ?? null;
}

export function toDrivePreviewUrl(url: string): string {
  const driveId = extractGoogleDriveFileId(url);
  if (driveId) {
    return `https://drive.google.com/file/d/${driveId}/preview`;
  }
  const baseUrl = url.split('#')[0];
  return `${baseUrl}#toolbar=0&navpanes=0&scrollbar=1&view=FitH`;
}

export function toDirectDownloadUrl(url: string): string {
  const driveId = extractGoogleDriveFileId(url);
  if (driveId) {
    return `https://drive.google.com/uc?export=download&id=${driveId}`;
  }
  return url;
}

export function catalogueToTreeProduct(catalogue: CatalogueRecord): TreeProduct {
  return {
    id: catalogue.id,
    name: catalogue.title,
    code: catalogue.group.slice(0, 3).toUpperCase(),
    categoryId: catalogue.group.toLowerCase().replace(/\s+/g, '-'),
    categoryName: catalogue.group,
    subcategoryId: catalogue.categoryTag?.toLowerCase().replace(/\s+/g, '-') || 'technical-catalogue',
    subcategoryName: catalogue.categoryTag || catalogue.group,
    short: catalogue.description,
    description: catalogue.description,
    motion: catalogue.group,
    applications: ['OEM Machinery', 'Industrial Motion Systems'],
    features: ['Comprehensive dimensional & load specification tables'],
    series: catalogue.series,
    image: catalogue.image || '',
    pdfUrl: catalogue.pdfUrl ?? null,
    pdfFileName: catalogue.pdfFileName ?? null,
    pdfTitle: catalogue.title
  };
}

export function resolveProductBrochure(product: TreeProduct): ResolvedBrochure {
  const mappedPdf = getProductPdf(product.id);
  const rawUrl = product.pdfUrl || mappedPdf?.pdfUrl || MASTER_FALLBACK_DRIVE_URL;
  const isDrivePreview = Boolean(extractGoogleDriveFileId(rawUrl));
  const fileName =
    product.pdfFileName ||
    mappedPdf?.pdfFileName ||
    `${product.id}-technical-brochure.pdf`;
  const title =
    product.pdfTitle ||
    mappedPdf?.title ||
    `${product.name} — Technical Catalogue & Specifications`;

  return {
    id: product.id,
    title,
    productName: product.name,
    description: product.short || product.description,
    image: product.image,
    series: product.series ?? [],
    rawUrl,
    previewUrl: toDrivePreviewUrl(rawUrl),
    isDrivePreview,
    viewTabUrl: `/brochure-viewer/${encodeURIComponent(product.id)}`,
    directDownloadUrl: toDirectDownloadUrl(rawUrl),
    fileName
  };
}

/**
 * Non-downloadable PDF preview frame:
 * - Sandboxes Google Drive `/preview` iframes without `allow-popups` or `allow-downloads`,
 *   preventing any pop-out to Google Drive or direct download from inside the frame.
 * - Masks and intercepts clicks over Google Drive's top-right pop-out icon, routing visitors
 *   to the gated Download Brochure form instead.
 */
export function ProtectedPdfViewerFrame({
  brochure,
  onRequestDownload
}: {
  brochure: ResolvedBrochure;
  onRequestDownload: () => void;
}) {
  return (
    <div
      className="relative flex-1 bg-[#05070B] select-none overflow-hidden"
      onContextMenu={(e) => e.preventDefault()}
    >
      <iframe
        src={brochure.previewUrl}
        title={brochure.title}
        className="h-full w-full border-0"
        sandbox={brochure.isDrivePreview ? 'allow-scripts allow-same-origin' : undefined}
      />

      {/* Top-right security shield masking Google Drive's pop-out button while keeping scrollbar free */}
      <button
        type="button"
        onClick={onRequestDownload}
        onContextMenu={(e) => e.preventDefault()}
        title="Fill out the form to unlock PDF download"
        className="absolute right-3.5 top-2 z-20 inline-flex h-12 min-w-[54px] items-center justify-center gap-2 rounded-xl border border-signal/35 bg-[#080B12]/95 px-3.5 font-display text-[11px] font-bold uppercase tracking-wider text-signal shadow-[0_8px_24px_rgba(0,0,0,0.9)] backdrop-blur-md transition-all hover:border-signal hover:bg-[#0E1422]"
      >
        <LockIcon className="h-3.5 w-3.5 shrink-0" aria-hidden />
        <span className="hidden sm:inline">View-Only Preview · Fill Form to Download</span>
        <span className="sm:hidden">View Only</span>
      </button>
    </div>
  );
}

/**
 * Free, Read-Only Brochure Viewer Modal:
 * Allows any visitor to read the product brochure online without filling out a form,
 * while strictly preventing downloads until the lead capture form is submitted.
 */
export function BrochureViewerModal({
  product,
  onClose,
  onRequestDownload
}: {
  product: TreeProduct;
  onClose: () => void;
  onRequestDownload: (product: TreeProduct) => void;
}) {
  const brochure = resolveProductBrochure(product);
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    stopSmoothScroll();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }
      if (
        (event.ctrlKey || event.metaKey) &&
        (event.key.toLowerCase() === 's' || event.key.toLowerCase() === 'p')
      ) {
        event.preventDefault();
        event.stopPropagation();
        onClose();
        onRequestDownload(product);
      }
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown, { capture: true });
    return () => {
      startSmoothScroll();
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown, { capture: true });
    };
  }, [onClose, onRequestDownload, product]);

  const handleTriggerDownloadForm = () => {
    onClose();
    onRequestDownload(product);
  };

  return createPortal(
    <div
      data-lenis-prevent="true"
      className={`fixed inset-0 z-[130] flex items-center justify-center bg-black/85 backdrop-blur-md ${
        isExpanded ? 'p-0' : 'px-3 py-4 sm:px-6 sm:py-6'
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="brochure-viewer-heading"
      onContextMenu={(e) => e.preventDefault()}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        data-lenis-prevent="true"
        className={`relative flex flex-col overflow-hidden border border-white/15 bg-[#080B12] shadow-2xl transition-all duration-200 ${
          isExpanded
            ? 'h-screen w-screen max-w-none rounded-none border-0'
            : 'h-[90vh] w-full max-w-6xl rounded-2xl'
        }`}
      >
        {/* Top Viewer Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#0B0F18] px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-signal/30 bg-signal/10 text-signal">
              <FileTextIcon className="h-4 w-4" aria-hidden />
            </span>
            <div className="min-w-0">
              <h2
                id="brochure-viewer-heading"
                className="truncate font-display text-lg sm:text-xl font-bold uppercase tracking-wide text-white"
              >
                {product.name} — Technical Brochure
              </h2>
              <p className="truncate text-xs text-steel-300">
                Read-only online catalogue preview · Fill form to download PDF
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setIsExpanded((prev) => !prev)}
              className="hidden md:inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 font-display text-xs font-semibold uppercase tracking-wider text-steel-200 transition-colors hover:border-signal hover:text-signal"
              title={isExpanded ? 'Exit full screen' : 'Expand viewer'}
            >
              {isExpanded ? (
                <>
                  <Minimize2Icon className="h-3.5 w-3.5" aria-hidden />
                  <span>Compact</span>
                </>
              ) : (
                <>
                  <Maximize2Icon className="h-3.5 w-3.5" aria-hidden />
                  <span>Expand</span>
                </>
              )}
            </button>

            <a
              href={brochure.viewTabUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 font-display text-xs font-semibold uppercase tracking-wider text-steel-200 transition-colors hover:border-signal hover:text-signal"
            >
              <ExternalLinkIcon className="h-3.5 w-3.5" aria-hidden />
              Open Full Tab
            </a>

            <button
              type="button"
              onClick={handleTriggerDownloadForm}
              className="inline-flex items-center gap-1.5 rounded-xl bg-signal px-4 py-2 font-display text-xs font-bold uppercase tracking-wider text-ink-950 shadow-[0_0_16px_rgba(245,196,0,0.3)] transition-all hover:bg-signal-bright"
            >
              <DownloadIcon className="h-3.5 w-3.5" aria-hidden />
              Download Brochure
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onClose();
              }}
              aria-label="Close brochure preview"
              className="relative z-20 cursor-pointer rounded-xl border border-white/10 bg-white/[0.04] p-2 text-steel-300 transition-colors hover:border-signal hover:text-signal"
            >
              <XIcon className="h-5 w-5" aria-hidden />
            </button>
          </div>
        </div>

        {/* Protected Non-Downloadable PDF Viewer */}
        <ProtectedPdfViewerFrame
          brochure={brochure}
          onRequestDownload={handleTriggerDownloadForm}
        />
      </div>
    </div>,
    document.body
  );
}

interface BrochureLeadFormState {
  fullName: string;
  companyName: string;
  designation: string;
  email: string;
  countryCode: string;
  mobile: string;
  city: string;
  message: string;
}

const EMPTY_LEAD_FORM: BrochureLeadFormState = {
  fullName: '',
  companyName: '',
  designation: '',
  email: '',
  countryCode: '+91',
  mobile: '',
  city: '',
  message: ''
};

/**
 * Gated Brochure Download Modal:
 * Requires visitor to complete Name, Company, Designation, Email, Mobile & City
 * before unlocking and triggering the direct brochure download.
 */
export function BrochureDownloadModal({
  product,
  onClose,
  onRequestView
}: {
  product: TreeProduct;
  onClose: () => void;
  onRequestView?: (product: TreeProduct) => void;
}) {
  const brochure = resolveProductBrochure(product);
  const [form, setForm] = useState<BrochureLeadFormState>(EMPTY_LEAD_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof BrochureLeadFormState, string>>>({});
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [state, setState] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
  const [submitError, setSubmitError] = useState<string | null>(null);
  const firstInputRef = useRef<HTMLInputElement>(null);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    stopSmoothScroll();
    firstInputRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && stateRef.current !== 'processing') onClose();
    };
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeyDown);
    return () => {
      startSmoothScroll();
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  const validateLeadField = (
    key: keyof BrochureLeadFormState,
    value: string
  ): string | undefined => {
    const trimmed = value.trim();
    switch (key) {
      case 'fullName':
        if (!trimmed) return 'Please enter your full name.';
        if (trimmed.length < 2) return 'Name must be at least 2 characters.';
        if (!/^[a-zA-Z\s.'-]+$/.test(trimmed)) {
          return 'Name can only contain letters and spaces.';
        }
        return undefined;
      case 'companyName':
        if (!trimmed) return 'Please enter your company name.';
        if (trimmed.length < 2) return 'Company name must be at least 2 characters.';
        return undefined;
      case 'designation':
        if (!trimmed) return 'Please enter your designation / role.';
        if (trimmed.length < 2) return 'Designation must be at least 2 characters.';
        return undefined;
      case 'email':
        if (!trimmed) return 'Please enter your work email address.';
        if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(trimmed)) {
          return 'Enter a valid email address (e.g. name@company.com).';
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
      case 'city':
        if (!trimmed) return 'Please enter your city / location.';
        if (trimmed.length < 2) return 'City must be at least 2 characters.';
        if (!/^[a-zA-Z\s,.-]+$/.test(trimmed)) {
          return 'City should contain only letters and spaces.';
        }
        return undefined;
      default:
        return undefined;
    }
  };

  const update =
    (key: keyof BrochureLeadFormState) =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      let val = event.target.value;
      if (key === 'mobile') {
        val = val.replace(/\D/g, '').slice(0, 10);
      }
      setForm((cur) => ({ ...cur, [key]: val }));
      if (hasSubmitted || errors[key]) {
        const fieldError = validateLeadField(key, val);
        setErrors((cur) => ({ ...cur, [key]: fieldError }));
      }
      setSubmitError(null);
    };

  const triggerBrowserDownload = () => {
    const link = document.createElement('a');
    link.href = brochure.directDownloadUrl;
    link.download = brochure.fileName;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setHasSubmitted(true);
    const requiredKeys: Array<keyof BrochureLeadFormState> = [
      'fullName',
      'companyName',
      'designation',
      'email',
      'mobile',
      'city'
    ];
    const next: Partial<Record<keyof BrochureLeadFormState, string>> = {};
    for (const k of requiredKeys) {
      const err = validateLeadField(k, form[k]);
      if (err) next[k] = err;
    }

    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const trimmedName = form.fullName.trim();
    const trimmedCompany = form.companyName.trim();
    const trimmedDesignation = form.designation.trim();
    const trimmedEmail = form.email.trim();
    const cleanMobile = form.mobile.replace(/\D/g, '');
    const formattedMobile = `${form.countryCode} ${cleanMobile}`;
    const trimmedCity = form.city.trim();

    setState('processing');
    setSubmitError(null);

    const catalogueRecordAdapter: CatalogueRecord = {
      id: brochure.id,
      group: 'Bearings',
      sequence: 1,
      title: brochure.title,
      image: brochure.image,
      description: brochure.description,
      keywords: [product.name, product.categoryName],
      series: brochure.series,
      pdfAvailable: true,
      pdfUrl: brochure.directDownloadUrl,
      pdfFileName: brochure.fileName,
      downloadType: 'pdf'
    };

    try {
      const emailResult = await sendCatalogueLeadEmail(catalogueRecordAdapter, {
        fullName: trimmedName,
        companyName: trimmedCompany,
        designation: trimmedDesignation,
        mobile: formattedMobile,
        email: trimmedEmail,
        city: trimmedCity,
        industry: `${trimmedDesignation} (${product.categoryName})`,
        message: form.message.trim()
      });

      if (!emailResult.success) {
        setState('error');
        setSubmitError(
          emailResult.error || 'Failed to submit brochure request. Please try again.'
        );
        return;
      }

      const leadRes = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: trimmedName,
          companyName: trimmedCompany,
          designation: trimmedDesignation,
          email: trimmedEmail,
          mobile: formattedMobile,
          city: trimmedCity,
          message: form.message.trim(),
          productId: product.id,
          productName: product.name,
          brochureTitle: brochure.title,
          source: 'product_brochure'
        })
      });

      if (!leadRes.ok) {
        const leadErr = await leadRes.json().catch(() => ({}));
        setState('error');
        setSubmitError(
          leadErr?.error || 'Failed to save your request. Please try again.'
        );
        return;
      }

      submitCatalogueLead(catalogueRecordAdapter, {
        fullName: trimmedName,
        companyName: trimmedCompany,
        mobile: formattedMobile,
        email: trimmedEmail,
        city: trimmedCity,
        industry: trimmedDesignation,
        message: form.message.trim()
      });

      triggerBrowserDownload();
      setState('success');
    } catch {
      setState('error');
      setSubmitError('Unable to process request right now. Please check your connection and try again.');
    }
  };

  return createPortal(
    <div
      data-lenis-prevent="true"
      className="fixed inset-0 z-[140] flex items-center justify-center overflow-y-auto overscroll-contain bg-black/85 px-4 py-6 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="brochure-download-heading"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && state !== 'processing') onClose();
      }}
    >
      <div
        data-lenis-prevent="true"
        className="relative my-auto grid max-h-[calc(100vh-3rem)] w-full max-w-4xl overflow-y-auto overscroll-contain rounded-2xl border border-white/15 bg-[#080B12] shadow-2xl lg:grid-cols-[0.82fr_1.18fr]"
      >
        {/* Left Side: Product Preview */}
        <div className="relative flex min-h-52 flex-col justify-between overflow-hidden border-b border-white/10 bg-[#0B0F18] p-7 lg:border-b-0 lg:border-r sm:p-8">
          <div className="industrial-grid absolute inset-0 opacity-20" aria-hidden />

          <div className="relative">
            <span className="inline-block rounded-full border border-signal/35 bg-signal/10 px-3 py-1 font-display text-xs font-semibold uppercase tracking-wider text-signal">
              Technical Brochure Download
            </span>
            <h2 className="mt-3 font-display text-2xl font-bold uppercase leading-tight text-white sm:text-3xl">
              {product.name}
            </h2>
            <p className="mt-2.5 text-xs sm:text-sm leading-relaxed text-steel-300">
              {brochure.title}
            </p>
          </div>

          <div className="relative my-6 flex h-36 items-center justify-center">
            {brochure.image ? (
              <img
                src={brochure.image}
                alt={product.name}
                className="max-h-full max-w-full object-contain drop-shadow-[0_12px_24px_rgba(0,0,0,0.65)]"
              />
            ) : (
              <BearingGlyph shape="ball" rollers={12} className="h-28 w-28" />
            )}
          </div>

          {onRequestView && (
            <div className="relative border-t border-white/10 pt-4">
              <p className="text-xs text-steel-400">Want to inspect specifications online first?</p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onRequestView(product);
                }}
                className="mt-2 inline-flex items-center gap-1.5 font-display text-xs font-bold uppercase tracking-wider text-signal hover:underline"
              >
                <EyeIcon className="h-3.5 w-3.5" aria-hidden />
                View Brochure Freely Without Form
              </button>
            </div>
          )}
        </div>

        {/* Right Side: Lead Capture Form */}
        <div className="relative p-6 sm:p-8">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            aria-label="Close download form"
            className="absolute right-4 top-4 z-20 cursor-pointer rounded-lg p-2 text-steel-400 transition-colors hover:bg-white/5 hover:text-signal"
          >
            <XIcon className="h-5 w-5" aria-hidden />
          </button>

          {state === 'success' ? (
            <div className="flex min-h-[400px] flex-col items-center justify-center text-center">
              <CheckCircle2Icon className="h-12 w-12 text-signal" aria-hidden />
              <p className="mt-4 font-display text-sm font-bold uppercase tracking-wider text-signal">
                Details Verified · Download Unlocked
              </p>
              <h3 className="mt-2 font-display text-3xl font-bold uppercase text-white">
                Your Brochure Is Ready!
              </h3>
              <p className="mt-3 max-w-sm text-xs sm:text-sm leading-relaxed text-steel-300">
                Thank you, <strong className="text-white">{form.fullName}</strong> ({form.designation}, {form.companyName}). Your brochure download has started automatically.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <a
                  href={brochure.directDownloadUrl}
                  download={brochure.fileName}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-signal bg-signal px-6 py-3 font-display text-xs font-bold uppercase tracking-wider text-ink-950 hover:bg-signal-bright"
                >
                  <DownloadIcon className="h-4 w-4" aria-hidden />
                  Download PDF Now
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-white/15 bg-white/[0.04] px-6 py-3 font-display text-xs font-bold uppercase tracking-wider text-steel-200 hover:border-signal hover:text-signal"
                >
                  Close
                </button>
              </div>
            </div>
          ) : (
            <>
              <p className="font-display text-xs font-bold uppercase tracking-widest text-signal">
                Instant PDF Download
              </p>
              <h2
                id="brochure-download-heading"
                className="mt-1.5 pr-8 font-display text-2xl sm:text-3xl font-bold uppercase leading-tight text-white"
              >
                Fill Details to Download Brochure
              </h2>
              <p className="mt-2 text-xs sm:text-sm text-steel-300">
                Please share your details below to unlock the direct PDF brochure download.
              </p>

              {state === 'error' && (
                <p
                  className="mt-4 rounded-xl border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-400"
                  role="alert"
                >
                  {submitError || 'An error occurred while submitting your details. Please try again.'}
                </p>
              )}

              <form onSubmit={submit} noValidate className="mt-5 grid gap-3.5 sm:grid-cols-2">
                <LeadField
                  ref={firstInputRef}
                  id="lead-name"
                  label="Full Name"
                  placeholder="e.g. Rahul Sharma"
                  value={form.fullName}
                  onChange={update('fullName')}
                  error={errors.fullName}
                  required
                />
                <LeadField
                  id="lead-company"
                  label="Company Name"
                  placeholder="e.g. Acme Engineering Pvt Ltd"
                  value={form.companyName}
                  onChange={update('companyName')}
                  error={errors.companyName}
                  required
                />
                <LeadField
                  id="lead-designation"
                  label="Designation / Role"
                  placeholder="e.g. Purchase Manager / Design Engineer"
                  value={form.designation}
                  onChange={update('designation')}
                  error={errors.designation}
                  required
                />
                <div className="flex flex-col">
                  <label htmlFor="lead-mobile" className="mb-1.5 text-xs font-medium text-steel-200">
                    Phone / Mobile Number <span className="text-signal">*</span>
                  </label>
                  <div className="flex gap-1.5">
                    <select
                      id="lead-country-code"
                      aria-label="Country code"
                      value={form.countryCode}
                      onChange={update('countryCode')}
                      className="w-[82px] shrink-0 rounded-xl border border-white/15 bg-[#05070B] px-1.5 py-2.5 text-[11px] text-white focus:border-signal focus:outline-none focus:ring-1 focus:ring-signal/40"
                    >
                      {COUNTRY_CODES.map((c) => (
                        <option key={`${c.iso}-${c.dialCode}`} value={c.dialCode} title={c.name}>
                          {c.iso} ({c.dialCode})
                        </option>
                      ))}
                    </select>
                    <input
                      id="lead-mobile"
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      placeholder="10-digit mobile number"
                      value={form.mobile}
                      onChange={update('mobile')}
                      required
                      className={`min-w-0 flex-1 rounded-xl border bg-[#05070B] px-3 py-2.5 text-xs text-white placeholder:text-steel-500 focus:outline-none focus:ring-1 ${
                        errors.mobile
                          ? 'border-red-400/80 focus:border-red-400 focus:ring-red-400/30'
                          : 'border-white/15 focus:border-signal focus:ring-signal/40'
                      }`}
                    />
                  </div>
                  {errors.mobile && (
                    <span className="mt-1 text-[11px] font-medium text-red-400" role="alert">
                      {errors.mobile}
                    </span>
                  )}
                </div>
                <LeadField
                  id="lead-email"
                  label="Work Email"
                  type="email"
                  placeholder="e.g. rahul@company.com"
                  value={form.email}
                  onChange={update('email')}
                  error={errors.email}
                  required
                />
                <LeadField
                  id="lead-city"
                  label="City / Location"
                  placeholder="e.g. Mumbai, Maharashtra"
                  value={form.city}
                  onChange={update('city')}
                  error={errors.city}
                  required
                />
                <div className="flex flex-col sm:col-span-2">
                  <label htmlFor="lead-msg" className="mb-1.5 text-xs font-medium text-steel-200">
                    Specific Part Number / Requirement (Optional)
                  </label>
                  <textarea
                    id="lead-msg"
                    rows={2}
                    value={form.message}
                    onChange={update('message')}
                    className="w-full rounded-xl border border-white/15 bg-[#05070B] px-3.5 py-2.5 text-xs text-white placeholder:text-steel-500 focus:border-signal focus:outline-none focus:ring-1 focus:ring-signal/40 resize-y"
                    placeholder="Optional: bearing series, shaft diameter, or quantity..."
                  />
                </div>
                <button
                  type="submit"
                  disabled={state === 'processing'}
                  className="mt-1 inline-flex items-center justify-center gap-2 rounded-xl bg-signal px-6 py-3.5 font-display text-sm font-bold uppercase tracking-wider text-ink-950 shadow-[0_4px_18px_rgba(245,196,0,0.3)] transition-all hover:bg-signal-bright disabled:cursor-wait disabled:opacity-75 sm:col-span-2"
                >
                  <DownloadIcon className="h-4 w-4" aria-hidden />
                  {state === 'processing' ? 'Unlocking Brochure...' : 'Submit & Download Brochure'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}

const LeadField = forwardRef<
  HTMLInputElement,
  {
    id: string;
    label: string;
    value: string;
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
    onBlur?: () => void;
    type?: string;
    error?: string;
    required?: boolean;
    placeholder?: string;
    maxLength?: number;
    inputMode?: 'text' | 'search' | 'none' | 'tel' | 'url' | 'email' | 'numeric' | 'decimal';
  }
>(
  (
    {
      id,
      label,
      value,
      onChange,
      onBlur,
      type = 'text',
      error,
      required,
      placeholder,
      maxLength,
      inputMode
    },
    ref
  ) => (
    <div className="flex flex-col">
      <label htmlFor={id} className="mb-1.5 text-xs font-medium text-steel-200">
        {label} {required && <span className="text-signal">*</span>}
      </label>
      <input
        ref={ref}
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        placeholder={placeholder}
        maxLength={maxLength}
        inputMode={inputMode}
        aria-invalid={Boolean(error)}
        className={`w-full rounded-xl border bg-[#05070B] px-3.5 py-2.5 text-xs text-white placeholder:text-steel-500 focus:outline-none focus:ring-1 ${
          error
            ? 'border-red-400/80 focus:border-red-400 focus:ring-red-400/30'
            : 'border-white/15 focus:border-signal focus:ring-signal/40'
        }`}
      />
      {error && (
        <p className="mt-1 text-[11px] font-medium text-red-400" role="alert">
          {error}
        </p>
      )}
    </div>
  )
);
