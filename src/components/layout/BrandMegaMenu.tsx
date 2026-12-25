import { useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { ArrowUpRightIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { brands } from '../../data/brands';
import { BRAND_NAME_BY_SLUG } from '../../data/brandTree';
import { useCatalogData } from '../../hooks/useCatalogData';
import { cn } from '../../utils/cn';

interface BrandMenuProduct {
  id: string;
  name: string;
}

interface BrandMenuCategory {
  id: string;
  name: string;
  code: string;
  products: BrandMenuProduct[];
}

export function BrandMegaMenu({
  open,
  onClose,
  scrolled = false,
  onMouseEnter,
  onMouseLeave
}: {
  open: boolean;
  onClose: () => void;
  scrolled?: boolean;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}) {
  const menuRef = useRef<HTMLDivElement>(null);
  const [hoveredBrandSlug, setHoveredBrandSlug] = useState<string | null>(null);
  const { allCategories: dbBrandCats, allProducts: dbBrandProducts } = useCatalogData();

  useEffect(() => {
    if (!open) {
      setHoveredBrandSlug(null);
    }
  }, [open]);

  const hoveredBrand = useMemo(
    () => brands.find((b) => b.slug === hoveredBrandSlug) ?? null,
    [hoveredBrandSlug]
  );

  const hoveredBrandCategories = useMemo<BrandMenuCategory[]>(() => {
    if (!hoveredBrand) return [];
    const brandName = BRAND_NAME_BY_SLUG[hoveredBrand.slug] || hoveredBrand.name;
    const dbMatches = dbBrandCats.filter((c) => c.brand === brandName);
    const dbProdMatches = dbBrandProducts.filter((p) => p.brand === brandName);

    const baseCats: BrandMenuCategory[] = dbMatches.map((c) => ({
      id: c.id,
      name: c.name,
      code: c.code,
      products: []
    }));

    for (const p of dbProdMatches) {
      let targetCat = baseCats.find((m) => m.id === p.categoryId);
      if (!targetCat) {
        targetCat = {
          id: p.categoryId,
          name: p.categoryId,
          code: String(baseCats.length + 1).padStart(2, '0'),
          products: []
        };
        baseCats.push(targetCat);
      }
      if (!targetCat.products.some((ep) => ep.id === p.id)) {
        targetCat.products.push({ id: p.id, name: p.name });
      }
    }
    return baseCats;
  }, [hoveredBrand, dbBrandCats, dbBrandProducts]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Element;
      if (target.closest('[data-brand-menu-trigger]')) return;
      if (!menuRef.current?.contains(target)) onClose();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      ref={menuRef}
      onMouseEnter={onMouseEnter}
      onMouseLeave={() => {
        setHoveredBrandSlug(null);
        onMouseLeave?.();
      }}
      className={cn('fixed inset-x-0 z-menu-panel h-auto border-y border-ink-700 bg-ink-950 shadow-2xl animate-[fadeIn_180ms_ease-out]', scrolled ? 'top-[64px] lg:top-[70px]' : 'top-16 lg:top-[84px]')}
      role="region"
      aria-label="KHS-LG brand navigation">
        <div className="mx-auto max-h-[min(560px,calc(100vh-96px))] w-full max-w-[1500px] overflow-y-auto px-5 pt-5 pb-5 sm:px-8 lg:pt-6 lg:pb-6">
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            {brands.map((brand) => (
              <Link
                key={brand.slug}
                to={`/our-brands/${brand.slug}`}
                onClick={onClose}
                onMouseEnter={() => {
                  if (hoveredBrandSlug !== brand.slug) {
                    setHoveredBrandSlug(brand.slug);
                  }
                }}
                onFocus={() => {
                  if (hoveredBrandSlug !== brand.slug) {
                    setHoveredBrandSlug(brand.slug);
                  }
                }}
                className={cn(
                  'group relative flex flex-col justify-between overflow-hidden rounded-lg border bg-ink-950/90 p-4 transition-all duration-200 hover:border-signal/50 hover:bg-ink-900 hover:shadow-lg',
                  hoveredBrandSlug === brand.slug ? 'border-signal/60 bg-ink-900' : 'border-ink-800'
                )}
                style={{ '--brand-accent': brand.accent, '--brand-accent-soft': brand.accentSoft } as CSSProperties}
              >
                <span
                  className="absolute left-0 top-0 h-0.5 w-8 bg-[var(--brand-accent)] transition-all duration-300 group-hover:w-full"
                  aria-hidden
                />

                <div>
                  {/* Clean Logo Container (No white background) */}
                  <div className="mb-3 flex h-14 w-full items-center justify-center rounded-md bg-white/[0.04] p-2.5 border border-white/10 transition-transform duration-200 group-hover:scale-[1.02] group-hover:bg-white/[0.08]">
                    <img
                      src={brand.logo}
                      alt={`${brand.name} logo`}
                      className="max-h-10 max-w-full object-contain filter drop-shadow-[0_2px_8px_rgba(255,255,255,0.12)]"
                      loading="lazy"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-lg font-bold uppercase tracking-[0.03em] text-steel-50 group-hover:text-signal transition-colors">
                      {brand.name}
                    </span>
                    <ArrowUpRightIcon
                      className="h-3.5 w-3.5 text-steel-600 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-signal"
                      aria-hidden
                    />
                  </div>
                  <p className="mt-0.5 font-mono text-[8px] uppercase tracking-[0.12em]" style={{ color: brand.accent }}>
                    {brand.tag}
                  </p>
                  <p className="mt-2 text-[11px] leading-relaxed text-steel-400 line-clamp-2">
                    {brand.summary}
                  </p>
                </div>
              </Link>
            ))}
          </div>

          {hoveredBrand && hoveredBrandCategories.length > 0 && (
            <div className="mt-4 min-h-[150px] border-t border-ink-800 pt-4 animate-[fadeIn_150ms_ease-out]">
              <div className="mb-3 flex items-center justify-between gap-2">
                <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: hoveredBrand.accent }}>
                  {hoveredBrand.name} Categories ({hoveredBrandCategories.length})
                </p>
                <span className="font-mono text-xs text-steel-400">
                  Click any category to view products
                </span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {hoveredBrandCategories.map((cat) => {
                  const previewNames = cat.products.map((p) => p.name).join(' · ');
                  return (
                    <Link
                      key={cat.id}
                      to={`/our-brands/${hoveredBrand.slug}`}
                      state={{ scrollToCategory: cat.id }}
                      onClick={onClose}
                      className="group/cat flex flex-col justify-between gap-1.5 rounded-lg border border-white/10 bg-ink-900/80 px-4 py-3 text-left transition-colors hover:border-signal/55"
                    >
                      <div className="flex w-full items-center justify-between gap-2.5">
                        <span className="flex min-w-0 items-center gap-2.5 text-sm sm:text-[15px] text-steel-100 group-hover/cat:text-signal">
                          <span className="font-mono text-xs font-bold text-signal">{cat.code}</span>
                          <span className="truncate font-display font-semibold uppercase tracking-wide">
                            {cat.name}
                          </span>
                        </span>
                        <ArrowUpRightIcon className="h-4 w-4 shrink-0 text-steel-500 transition-transform group-hover/cat:-translate-y-0.5 group-hover/cat:translate-x-0.5 group-hover/cat:text-signal" aria-hidden />
                      </div>
                      {previewNames && (
                        <p className="text-[11px] leading-relaxed text-steel-300 line-clamp-2">
                          {previewNames}
                        </p>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
  );
}

export function BrandMobileMenu({ onNavigate }: { onNavigate: () => void }) {
  return (
    <div className="grid gap-2 border-l border-ink-700 pl-4">
      {brands.map((brand) => (
        <Link
          key={brand.slug}
          to={`/our-brands/${brand.slug}`}
          onClick={onNavigate}
          className="group flex items-center justify-between border-b border-ink-800 py-2.5 text-steel-300"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-20 items-center justify-center rounded bg-white/[0.04] p-1.5 border border-white/10">
              <img src={brand.logo} alt={brand.name} className="max-h-7 max-w-full object-contain filter drop-shadow-[0_2px_6px_rgba(255,255,255,0.12)]" />
            </div>
            <span>
              <strong className="block font-display text-sm uppercase text-steel-50 group-hover:text-signal">
                {brand.name}
              </strong>
              <small className="font-mono text-[9px] uppercase tracking-tech" style={{ color: brand.accent }}>
                {brand.country}
              </small>
            </span>
          </div>
          <ArrowUpRightIcon className="h-4 w-4 text-steel-600 group-hover:text-signal" aria-hidden />
        </Link>
      ))}
      <Link to="/our-brands" onClick={onNavigate} className="pt-2 font-mono text-[10px] uppercase tracking-tech text-signal">
        View all brands &rarr;
      </Link>
    </div>
  );
}
