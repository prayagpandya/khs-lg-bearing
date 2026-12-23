import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeftIcon,
  ArrowUpRightIcon,
  CheckCircle2Icon,
  CheckIcon,
  DownloadIcon,
  EyeIcon,
  LayersIcon,
  MessageCircleIcon,
  ShieldCheckIcon,
  SparklesIcon
} from 'lucide-react';
import { MagneticButton } from '../components/ui/MagneticButton';
import { BearingGlyph } from '../components/ui/BearingGlyph';
import { WhatsAppIcon } from '../components/ui/SocialIcons';
import { CTASection } from '../components/sections/CTASection';
import { ProductCard } from '../components/ui/ProductCard';
import {
  BrochureDownloadModal,
  BrochureViewerModal
} from '../components/ui/ProductBrochureModals';
import {
  ALL_TREE_PRODUCTS,
  getTreeProductById,
  TreeProduct
} from '../data/productTree';
import {
  findBrandProductById,
  getAllBrandProducts
} from '../data/brandTree';
import { getBrand } from '../data/brands';
import { productFamilies } from '../data/productFamilies';
import { bearingRecords } from '../data/bearingSearch';
import { COMPANY_WHATSAPP_URL } from '../data/company';
import { ProductFamily } from './ProductFamily';
import { useSeo } from '../hooks/useSeo';
import { useCatalogData } from '../hooks/useCatalogData';

const LEGACY_SLUG_ALIASES: Record<string, string> = {
  'cylindrical-ball-bearings': 'cylindrical-roller-bearings'
};

export function ProductDetail() {
  const { slug } = useParams();
  const normalizedSlug = slug ? LEGACY_SLUG_ALIASES[slug] ?? slug : undefined;
  const { products: dbProducts } = useCatalogData();

  // 1. Resolve KHS-LG Tree Product (from MongoDB) or Partner Brand Product
  const khsProduct =
    dbProducts.find((p) => p.id === normalizedSlug) ?? getTreeProductById(normalizedSlug);
  const brandMatch = !khsProduct ? findBrandProductById(normalizedSlug) : undefined;
  const product: TreeProduct | undefined = khsProduct ?? brandMatch?.product;
  const brand = brandMatch ? getBrand(brandMatch.brandSlug) : undefined;

  // 2. Check if URL is one of the 8 Product Family slugs (e.g. /products/rolling-bearings)
  const isFamilySlug =
    !product && Boolean(slug && productFamilies.some((item) => item.id === slug));

  const [viewingProduct, setViewingProduct] = useState<TreeProduct | null>(null);
  const [downloadingProduct, setDownloadingProduct] = useState<TreeProduct | null>(null);

  useSeo({
    title: product
      ? `${product.name}${brand ? ` (${brand.name})` : ''} — Specifications & Brochure`
      : isFamilySlug
      ? 'Product Family — KHS-LG'
      : 'Product Not Found',
    description: product
      ? `${product.name} from ${brand ? `${brand.name} supplied by KHS-LG` : 'KHS-LG'} — ${product.short} View technical brochure, series designations, applications, and request a quote.`
      : 'Explore KHS-LG precision industrial bearings, linear motion, and power transmission solutions.',
    path: `/products/${slug ?? ''}`,
    structuredData: product
      ? {
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: product.name,
          description: product.description,
          category: product.categoryName,
          brand: { '@type': 'Brand', name: brand ? brand.name : 'KHS-LG' }
        }
      : undefined
  });

  if (isFamilySlug) {
    return <ProductFamily />;
  }

  if (!product) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#05070B] px-5 pt-24">
        <div className="text-center">
          <p className="font-display text-sm font-bold uppercase tracking-widest text-signal">
            404 · Specification Not Found
          </p>
          <h1 className="mt-4 font-display text-4xl font-bold uppercase text-white sm:text-5xl">
            Product Not Found
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm text-steel-300">
            The requested bearing or linear motion specification could not be found. Browse our complete product range below.
          </p>
          <div className="mt-8 flex justify-center">
            <MagneticButton to="/products" variant="yellow">
              Browse All Products
            </MagneticButton>
          </div>
        </div>
      </main>
    );
  }

  // Matching dimensional records from bearingSearch if available
  const dimensionalSpecs = bearingRecords.filter((rec) => rec.slug === product.id);

  // Related products from same brand or same category
  const siblingPool = brandMatch
    ? getAllBrandProducts(brandMatch.brandSlug)
    : ALL_TREE_PRODUCTS.filter((p) => p.categoryId === product.categoryId);
  const relatedProducts = (
    siblingPool.filter((p) => p.id !== product.id).length >= 3
      ? siblingPool.filter((p) => p.id !== product.id)
      : ALL_TREE_PRODUCTS.filter((p) => p.id !== product.id)
  ).slice(0, 3);

  const inquirePath = brand
    ? `/contact?brand=${encodeURIComponent(brand.name)}&product=${encodeURIComponent(product.name)}`
    : `/contact?product=${encodeURIComponent(product.name)}`;

  const whatsappText = `Hello KHS-LG, I would like technical specifications and quotation for ${
    brand ? `${brand.name} ` : ''
  }${product.name}.`;

  return (
    <main className="bg-[#05070B] text-white">
      {/* 1. Product Hero & Studio Overview */}
      <section className="relative overflow-hidden pb-14 pt-24 sm:pb-16 sm:pt-28 lg:pb-20 lg:pt-32">
        <div className="industrial-grid pointer-events-none absolute inset-0 opacity-20" aria-hidden />

        <div className="relative mx-auto w-full max-w-[1600px] px-5 sm:px-8">
          {/* Breadcrumb Bar */}
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 font-display text-sm font-semibold uppercase tracking-wider text-steel-300"
          >
            <Link
              to={brand ? `/our-brands/${brand.slug}` : '/products'}
              className="inline-flex items-center gap-1.5 text-steel-200 transition-colors hover:text-signal"
            >
              <ArrowLeftIcon className="h-3.5 w-3.5 text-signal" aria-hidden />
              <span>{brand ? `${brand.name} Products` : 'All Products'}</span>
            </Link>
            <span className="text-steel-600">/</span>
            <Link
              to={
                brand
                  ? `/our-brands/${brand.slug}?category=${encodeURIComponent(product.categoryId)}`
                  : '/products'
              }
              state={brand ? undefined : { scrollToCategory: product.categoryId }}
              className="text-steel-300 transition-colors hover:text-signal"
            >
              {product.categoryName}
            </Link>
            <span className="text-steel-600">/</span>
            <span className="text-signal font-bold">{product.name}</span>
          </nav>

          {/* Main 2-Column Product Hero */}
          <div className="mt-8 grid items-start gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-14 xl:gap-16">
            {/* Left: High-Resolution Product Studio Frame */}
            <div className="matte-glass-card relative overflow-hidden rounded-3xl p-8 sm:p-12">
              {/* Top Studio Badges */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-signal/35 bg-black/70 px-3.5 py-1 font-display text-xs font-bold uppercase tracking-wider text-signal backdrop-blur-md">
                  <ShieldCheckIcon className="h-3.5 w-3.5" aria-hidden />
                  {brand ? `Authorized ${brand.name} Supply` : 'KHS-LG Verified Quality'}
                </span>
                <span className="rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1 font-display text-xs font-semibold uppercase tracking-wider text-steel-200">
                  {product.motion}
                </span>
              </div>

              {/* Product Image */}
              <div className="relative z-10 my-10 flex min-h-[260px] sm:min-h-[340px] items-center justify-center">
                {product.image ? (
                  <img
                    src={product.image}
                    alt={product.name}
                    className="max-h-[320px] sm:max-h-[360px] w-auto max-w-full object-contain drop-shadow-[0_24px_40px_rgba(0,0,0,0.85)] transition-transform duration-500 hover:scale-105"
                  />
                ) : (
                  <div className="h-48 w-48">
                    <BearingGlyph
                      shape={
                        product.id.includes('shaft') || product.id.includes('linear')
                          ? 'linear'
                          : 'ball'
                      }
                      rollers={12}
                    />
                  </div>
                )}
              </div>

              {/* Studio Footer Metadata */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 text-xs text-steel-300">
                <span>
                  Category: <strong className="text-white">{product.subcategoryName}</strong>
                </span>
                <span>ISO 9001:2015 Quality Controlled</span>
              </div>
            </div>

            {/* Right: Detailed Product Overview, Series & Brochure/Inquiry Actions */}
            <div>
              {brand?.logo && (
                <div className="brand-logo-dark-box mb-5 inline-flex items-center rounded-xl border border-white/10 bg-black px-4 py-2.5">
                  <img
                    src={brand.logo}
                    alt={`${brand.name} logo`}
                    className="h-8 w-auto object-contain"
                  />
                </div>
              )}

              <p className="font-display text-sm font-bold uppercase tracking-widest text-signal">
                {product.categoryName} · {product.subcategoryName}
              </p>

              <h1 className="mt-2.5 font-display text-[clamp(2.4rem,5vw,4.4rem)] font-bold uppercase leading-[0.94] tracking-tight text-white">
                {product.name}
              </h1>

              <p className="mt-5 text-lg sm:text-xl font-medium leading-snug text-steel-100">
                {product.short}
              </p>

              <p className="mt-4 text-sm sm:text-base leading-relaxed text-steel-300">
                {product.description}
              </p>

              {/* Standard Series Covered */}
              {product.series && product.series.length > 0 && (
                <div className="matte-glass-card mt-7 rounded-2xl p-5">
                  <div className="flex items-center gap-2 font-display text-xs font-bold uppercase tracking-widest text-signal">
                    <LayersIcon className="h-3.5 w-3.5" aria-hidden />
                    <span>Available Series & Designations</span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {product.series.map((seriesName) => (
                      <span
                        key={seriesName}
                        className="matte-glass-subcard rounded-lg px-3 py-1.5 font-sans text-xs font-semibold text-white"
                      >
                        {seriesName}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Primary Action Suite: View Brochure (Free), Download Brochure (Lead Form), Inquire */}
              <div className="matte-glass-card mt-8 rounded-2xl p-5 sm:p-6">
                <p className="font-display text-xs font-bold uppercase tracking-widest text-steel-300">
                  Technical Documentation & Engineering Quotation
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setViewingProduct(product)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/[0.05] px-5 py-3.5 font-display text-xs sm:text-sm font-bold uppercase tracking-wider text-white transition-all hover:border-signal hover:bg-signal/10 hover:text-signal"
                  >
                    <EyeIcon className="h-4 w-4 text-signal" aria-hidden />
                    View Brochure
                  </button>

                  <button
                    type="button"
                    onClick={() => setDownloadingProduct(product)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-signal px-5 py-3.5 font-display text-xs sm:text-sm font-bold uppercase tracking-wider text-ink-950 shadow-[0_4px_20px_rgba(245,196,0,0.3)] transition-all hover:bg-signal-bright hover:shadow-[0_6px_26px_rgba(245,196,0,0.5)]"
                  >
                    <DownloadIcon className="h-4 w-4" aria-hidden />
                    Download Brochure
                  </button>

                  <Link
                    to={inquirePath}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-signal/45 bg-signal/15 px-5 py-3.5 font-display text-xs sm:text-sm font-bold uppercase tracking-wider text-signal transition-all hover:bg-signal hover:text-ink-950"
                  >
                    <span>Inquire Now</span>
                    <ArrowUpRightIcon className="h-4 w-4" aria-hidden />
                  </Link>

                  <a
                    href={`${COMPANY_WHATSAPP_URL}?text=${encodeURIComponent(whatsappText)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-3.5 font-display text-xs sm:text-sm font-bold uppercase tracking-wider text-emerald-300 transition-all hover:border-emerald-400 hover:bg-emerald-500/20"
                  >
                    <WhatsAppIcon className="h-4 w-4 shrink-0 text-[#25D366]" aria-hidden />
                    WhatsApp
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* 2. In-Depth Engineering Details Grid */}
          <div className="mt-14 grid gap-6 lg:grid-cols-3">
            {/* Design & Construction Features */}
            <div className="matte-glass-card rounded-2xl p-7 sm:p-8">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-signal/30 bg-signal/10 text-signal">
                  <SparklesIcon className="h-4 w-4" aria-hidden />
                </span>
                <h2 className="font-display text-2xl font-bold uppercase tracking-wide text-white">
                  Key Design Features
                </h2>
              </div>
              <ul className="mt-6 space-y-3.5">
                {product.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-3 text-sm leading-relaxed text-steel-200">
                    <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-signal" aria-hidden />
                    <span>{feature}</span>
                  </li>
                ))}
                <li className="flex items-start gap-3 text-sm leading-relaxed text-steel-200">
                  <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-signal" aria-hidden />
                  <span>Precision ground raceways and strict dimensional quality inspection</span>
                </li>
              </ul>
            </div>

            {/* Industrial Applications */}
            <div className="matte-glass-card rounded-2xl p-7 sm:p-8">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-signal/30 bg-signal/10 text-signal">
                  <CheckCircle2Icon className="h-4 w-4" aria-hidden />
                </span>
                <h2 className="font-display text-2xl font-bold uppercase tracking-wide text-white">
                  Industrial Applications
                </h2>
              </div>
              <ul className="mt-6 space-y-3.5">
                {product.applications.map((app) => (
                  <li key={app} className="flex items-start gap-3 text-sm leading-relaxed text-steel-200">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-signal" aria-hidden />
                    <span>{app}</span>
                  </li>
                ))}
                <li className="flex items-start gap-3 text-sm leading-relaxed text-steel-200">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-signal" aria-hidden />
                  <span>OEM production machinery & scheduled industrial MRO replacements</span>
                </li>
              </ul>
            </div>

            {/* Technical Specification Summary */}
            <div className="matte-glass-card rounded-2xl p-7 sm:p-8">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-signal/30 bg-signal/10 text-signal">
                  <ShieldCheckIcon className="h-4 w-4" aria-hidden />
                </span>
                <h2 className="font-display text-2xl font-bold uppercase tracking-wide text-white">
                  Technical Supply Profile
                </h2>
              </div>

              <dl className="mt-6 divide-y divide-white/10 text-sm">
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-steel-400">Motion Classification</dt>
                  <dd className="font-semibold text-white text-right">{product.motion}</dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-steel-400">Product Category</dt>
                  <dd className="font-semibold text-white text-right">{product.categoryName}</dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-steel-400">Sub-Group</dt>
                  <dd className="font-semibold text-white text-right">{product.subcategoryName}</dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-steel-400">Quality Standard</dt>
                  <dd className="font-semibold text-signal text-right">
                    {product.qualityStandard || 'ISO 9001:2015 Certified'}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-steel-400">Availability</dt>
                  <dd className="font-semibold text-white text-right">
                    {product.availability || 'Ready Stock & OEM Schedules'}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {/* 3. Representative Dimensional & Load Rating Table (When Available) */}
          {dimensionalSpecs.length > 0 && (
            <div className="matte-glass-card mt-14 overflow-hidden rounded-2xl">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 px-6 py-5 sm:px-8">
                <div>
                  <p className="font-display text-xs font-bold uppercase tracking-widest text-signal">
                    Dimensional Reference Table
                  </p>
                  <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold uppercase text-white">
                    Popular Part Numbers & Load Ratings
                  </h2>
                </div>
                <Link
                  to={`/bearing-search?q=${encodeURIComponent(product.name.split(' ')[0])}`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-signal/40 bg-signal/10 px-4 py-2 font-display text-xs font-bold uppercase tracking-wider text-signal transition-colors hover:bg-signal hover:text-ink-950"
                >
                  <span>Open Full Dimension Finder</span>
                  <ArrowUpRightIcon className="h-3.5 w-3.5" aria-hidden />
                </Link>
              </div>

              <div className="table-scroll-container">
                <table className="w-full min-w-[680px] text-left text-sm">
                  <thead className="border-b border-white/10 bg-[#0B0F18] font-display text-xs uppercase tracking-wider text-steel-300">
                    <tr>
                      <th className="px-6 py-3.5">Part Number</th>
                      <th className="px-6 py-3.5">Series</th>
                      <th className="px-6 py-3.5">Bore d (mm)</th>
                      <th className="px-6 py-3.5">Outer D (mm)</th>
                      <th className="px-6 py-3.5">Width B (mm)</th>
                      <th className="px-6 py-3.5">Dynamic Cr (kN)</th>
                      <th className="px-6 py-3.5">Static C0r (kN)</th>
                      <th className="px-6 py-3.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {dimensionalSpecs.slice(0, 12).map((spec) => (
                      <tr key={spec.id} className="transition-colors hover:bg-white/[0.03]">
                        <td className="px-6 py-3.5 font-semibold text-signal">{spec.partNumber}</td>
                        <td className="px-6 py-3.5 text-steel-300">{spec.series}</td>
                        <td className="px-6 py-3.5 tabular-nums text-white">{spec.innerDiameter}</td>
                        <td className="px-6 py-3.5 tabular-nums text-white">{spec.outerDiameter}</td>
                        <td className="px-6 py-3.5 tabular-nums text-white">{spec.width}</td>
                        <td className="px-6 py-3.5 tabular-nums text-steel-200">
                          {spec.dynamicLoadRating}
                        </td>
                        <td className="px-6 py-3.5 tabular-nums text-steel-200">
                          {spec.staticLoadRating}
                        </td>
                        <td className="px-6 py-3.5 text-right">
                          <Link
                            to={`/contact?product=${encodeURIComponent(
                              `${product.name} (${spec.partNumber})`
                            )}`}
                            className="inline-flex items-center gap-1 font-display text-xs font-bold uppercase tracking-wider text-signal hover:underline"
                          >
                            Inquire <ArrowUpRightIcon className="h-3 w-3" aria-hidden />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 4. Related Products Grid */}
          {relatedProducts.length > 0 && (
            <div className="mt-16">
              <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-4">
                <div>
                  <p className="font-display text-xs font-bold uppercase tracking-widest text-signal">
                    Explore More Specifications
                  </p>
                  <h2 className="mt-1 font-display text-3xl sm:text-4xl font-bold uppercase text-white">
                    Related Products
                  </h2>
                </div>
                <Link
                  to={brand ? `/our-brands/${brand.slug}` : '/products'}
                  className="inline-flex items-center gap-1.5 font-display text-sm font-bold uppercase tracking-wider text-signal hover:underline"
                >
                  <span>View Complete Range</span>
                  <ArrowUpRightIcon className="h-4 w-4" aria-hidden />
                </Link>
              </div>

              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {relatedProducts.map((rel) => (
                  <ProductCard
                    key={rel.id}
                    product={rel}
                    brandName={brand?.name}
                    onViewBrochure={setViewingProduct}
                    onDownloadBrochure={setDownloadingProduct}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Free Brochure Preview Modal */}
      {viewingProduct && (
        <BrochureViewerModal
          product={viewingProduct}
          onClose={() => setViewingProduct(null)}
          onRequestDownload={(prod) => setDownloadingProduct(prod)}
        />
      )}

      {/* Lead-Capture Brochure Download Modal */}
      {downloadingProduct && (
        <BrochureDownloadModal
          product={downloadingProduct}
          onClose={() => setDownloadingProduct(null)}
          onRequestView={(prod) => setViewingProduct(prod)}
        />
      )}

      <CTASection />
    </main>
  );
}
