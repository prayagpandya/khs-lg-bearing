import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeftIcon,
  ArrowUpRightIcon,
  DownloadIcon,
  FileTextIcon
} from 'lucide-react';
import {
  BrochureDownloadModal,
  catalogueToTreeProduct,
  ProtectedPdfViewerFrame,
  resolveProductBrochure
} from '../components/ui/ProductBrochureModals';
import { getTreeProductById, type TreeProduct } from '../data/productTree';
import { findBrandProductById } from '../data/brandTree';
import { getCatalogueById } from '../data/catalogues';
import { useSeo } from '../hooks/useSeo';

const LEGACY_SLUG_ALIASES: Record<string, string> = {
  'cylindrical-ball-bearings': 'cylindrical-roller-bearings'
};

export function BrochureViewerPage() {
  const { slug } = useParams();
  const normalizedSlug = slug ? LEGACY_SLUG_ALIASES[slug] ?? slug : undefined;

  const khsProduct = getTreeProductById(normalizedSlug);
  const brandMatch = !khsProduct ? findBrandProductById(normalizedSlug) : undefined;
  const catalogueMatch =
    !khsProduct && !brandMatch ? getCatalogueById(normalizedSlug) : undefined;

  const product: TreeProduct | undefined =
    khsProduct ??
    brandMatch?.product ??
    (catalogueMatch ? catalogueToTreeProduct(catalogueMatch) : undefined);

  const [downloadOpen, setDownloadOpen] = useState(false);

  useSeo({
    title: product
      ? `${product.name} — Online Brochure Preview`
      : 'Brochure Preview — KHS-LG',
    description: product
      ? `Read-only online technical brochure preview for ${product.name}. Complete the request form to download the PDF.`
      : 'KHS-LG technical brochure online preview.',
    path: `/brochure-viewer/${slug ?? ''}`
  });

  useEffect(() => {
    if (!product) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        (event.ctrlKey || event.metaKey) &&
        (event.key.toLowerCase() === 's' || event.key.toLowerCase() === 'p')
      ) {
        event.preventDefault();
        event.stopPropagation();
        setDownloadOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', onKeyDown, { capture: true });
  }, [product]);

  if (!product) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#05070B] px-5 text-center text-white">
        <p className="font-display text-sm font-bold uppercase tracking-widest text-signal">
          404 · Brochure Not Found
        </p>
        <h1 className="mt-3 font-display text-4xl font-bold uppercase text-white sm:text-5xl">
          Document Unavailable
        </h1>
        <p className="mt-3 max-w-md text-sm text-steel-300">
          The requested technical brochure preview could not be found. Browse our product range to view or request brochures.
        </p>
        <Link
          to="/products"
          className="mt-7 inline-flex items-center gap-2 rounded-xl bg-signal px-6 py-3 font-display text-xs font-bold uppercase tracking-wider text-ink-950 transition-all hover:bg-signal-bright"
        >
          <ArrowLeftIcon className="h-4 w-4" aria-hidden />
          Browse All Products
        </Link>
      </main>
    );
  }

  const brochure = resolveProductBrochure(product);
  const backPath = catalogueMatch
    ? `/catalogue/${encodeURIComponent(catalogueMatch.id)}`
    : `/products/${encodeURIComponent(product.id)}`;

  return (
    <main
      className="fixed inset-0 z-[120] flex h-screen w-screen flex-col overflow-hidden bg-[#05070B] text-white select-none"
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* Top Protected Reader Header */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#0B0F18] px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            to={backPath}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 font-display text-xs font-semibold uppercase tracking-wider text-steel-200 transition-colors hover:border-signal hover:text-signal shrink-0"
            title="View product page"
          >
            <ArrowLeftIcon className="h-3.5 w-3.5 text-signal" aria-hidden />
            <span className="hidden sm:inline">Product Details</span>
          </Link>

          <span className="hidden sm:flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-signal/30 bg-signal/10 text-signal">
            <FileTextIcon className="h-4 w-4" aria-hidden />
          </span>

          <div className="min-w-0">
            <h1 className="truncate font-display text-base sm:text-xl font-bold uppercase tracking-wide text-white">
              {product.name} — Technical Brochure
            </h1>
            <p className="truncate text-[11px] sm:text-xs text-steel-300">
              Read-only online catalogue preview · Fill form to download PDF
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            to={`/contact?product=${encodeURIComponent(product.name)}`}
            className="hidden md:inline-flex items-center gap-1.5 rounded-xl border border-signal/40 bg-signal/10 px-3.5 py-2 font-display text-xs font-bold uppercase tracking-wider text-signal transition-colors hover:bg-signal hover:text-ink-950"
          >
            <span>Inquire</span>
            <ArrowUpRightIcon className="h-3.5 w-3.5" aria-hidden />
          </Link>

          <button
            type="button"
            onClick={() => setDownloadOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-signal px-4 py-2 font-display text-xs font-bold uppercase tracking-wider text-ink-950 shadow-[0_0_16px_rgba(245,196,0,0.3)] transition-all hover:bg-signal-bright"
          >
            <DownloadIcon className="h-3.5 w-3.5" aria-hidden />
            <span>Download Brochure</span>
          </button>
        </div>
      </header>

      {/* Full-Viewport Sandboxed & Shielded PDF Viewer */}
      <ProtectedPdfViewerFrame
        brochure={brochure}
        onRequestDownload={() => setDownloadOpen(true)}
      />

      {/* Gated Download Lead Form Modal */}
      {downloadOpen && (
        <BrochureDownloadModal
          product={product}
          onClose={() => setDownloadOpen(false)}
        />
      )}
    </main>
  );
}
