import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon, ChevronRightIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCatalogData } from '../../hooks/useCatalogData';
import { cn } from '../../utils/cn';

interface MenuFamily {
  id: string;
  title: string;
  description: string;
  products: Array<{ id: string; title: string; sourceId: string }>;
}

function CategoryCard({
  family,
  mobile,
  onSelect
}: {
  family: MenuFamily;
  mobile?: boolean;
  onSelect: () => void;
}) {
  if (mobile) {
    return (
      <button
        type="button"
        onClick={onSelect}
        className="group flex w-full items-center justify-between border-b border-ink-800 py-2.5 text-left text-steel-200 transition-colors"
      >
        <span className="min-w-0 pr-3">
          <strong className="block font-display text-sm font-semibold uppercase tracking-[0.04em] text-steel-50 transition-colors group-hover:text-signal">
            {family.title}
          </strong>
          <small className="font-mono text-[9px] uppercase tracking-tech text-signal">
            {family.products.length} {family.products.length === 1 ? 'product' : 'products'}
          </small>
        </span>
        <ChevronRightIcon
          className="h-4 w-4 shrink-0 text-steel-500 transition-colors group-hover:text-signal"
          aria-hidden
        />
      </button>
    );
  }

  const previewText =
    family.description.trim() ||
    family.products
      .slice(0, 3)
      .map((p) => p.title)
      .join(' · ');

  return (
    <button
      type="button"
      onClick={onSelect}
      className="group relative flex flex-col justify-between overflow-hidden rounded-lg border border-ink-800 bg-ink-900/95 p-4 text-left transition-all duration-200 hover:border-signal/55 hover:bg-ink-850 hover:shadow-lg"
    >
      <span
        className="absolute left-0 top-0 h-0.5 w-8 bg-signal transition-all duration-300 group-hover:w-full"
        aria-hidden
      />

      <div>
        <div className="flex items-start justify-between gap-2">
          <span className="font-display text-lg font-bold uppercase leading-tight tracking-[0.03em] text-steel-50 transition-colors group-hover:text-signal">
            {family.title}
          </span>
          <ChevronRightIcon
            className="mt-0.5 h-4 w-4 shrink-0 text-steel-500 transition-all group-hover:translate-x-0.5 group-hover:text-signal"
            aria-hidden
          />
        </div>

        <p className="mt-1 font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-signal">
          {family.products.length} {family.products.length === 1 ? 'Product' : 'Products'}
        </p>

        <p className="mt-2 text-[11px] leading-relaxed text-steel-300 line-clamp-2">
          {previewText}
        </p>
      </div>
    </button>
  );
}

function ProductList({
  family,
  mobile,
  onBack,
  onNavigate
}: {
  family: MenuFamily;
  mobile?: boolean;
  onBack: () => void;
  onNavigate: () => void;
}) {
  return (
    <div className="animate-[fadeIn_180ms_ease-out]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-md border border-ink-700 bg-ink-900 px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-steel-100 transition-colors hover:border-signal/60 hover:text-signal"
        >
          <ArrowLeftIcon className="h-3.5 w-3.5 text-signal" aria-hidden />
          Back to categories
        </button>

        <Link
          to="/products"
          state={{ scrollToCategory: family.id }}
          onClick={onNavigate}
          className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-signal transition-colors hover:text-signal-bright"
        >
          View {family.title} section
          <ArrowUpRightIcon className="h-3.5 w-3.5" aria-hidden />
        </Link>
      </div>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-3 border-b border-ink-800 pb-3">
        <div>
          <h2 className="font-display text-xl font-bold uppercase tracking-[0.04em] text-steel-50">
            {family.title}
          </h2>
          <span className="mt-1.5 block h-0.5 w-10 bg-signal" aria-hidden />
        </div>
        <span className="rounded border border-signal/35 bg-signal/10 px-2.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-signal">
          {family.products.length} products
        </span>
      </div>

      <div className={cn('mt-4 grid gap-2.5', mobile ? 'grid-cols-1' : 'sm:grid-cols-2 lg:grid-cols-3')}>
        {family.products.map((product) => (
          <Link
            key={product.id}
            to="/products"
            state={{
              scrollToProduct: product.sourceId || product.id,
              scrollToCategory: family.id
            }}
            onClick={onNavigate}
            className="group relative flex min-w-0 items-center justify-between gap-3 overflow-hidden rounded-lg border border-ink-800 bg-ink-900/95 px-4 py-3 text-[13px] font-medium text-steel-50 transition-all duration-150 hover:border-signal/55 hover:bg-ink-850 hover:text-signal"
          >
            <span
              className="absolute inset-y-0 left-0 w-0.5 bg-signal/30 transition-colors group-hover:bg-signal"
              aria-hidden
            />
            <span className="min-w-0 truncate pl-1">{product.title}</span>
            <ArrowRightIcon
              className="h-3.5 w-3.5 shrink-0 text-steel-400 transition-all duration-150 group-hover:translate-x-0.5 group-hover:text-signal"
              aria-hidden
            />
          </Link>
        ))}
      </div>
    </div>
  );
}

function ProductMenuContent({ mobile, onNavigate }: { mobile?: boolean; onNavigate: () => void }) {
  const { categoriesTree } = useCatalogData();
  const menuFamilies = useMemo<MenuFamily[]>(
    () =>
      categoriesTree.map((cat) => ({
        id: cat.id,
        title: cat.name,
        description: cat.description || '',
        products: cat.subcategories.flatMap((sub) =>
          sub.products.map((p) => ({
            id: p.id,
            title: p.name,
            sourceId: p.id
          }))
        )
      })),
    [categoriesTree]
  );

  const [selectedFamily, setSelectedFamily] = useState<MenuFamily | null>(null);

  useEffect(() => {
    setSelectedFamily(null);
  }, [mobile]);

  return (
    <div className={cn(mobile ? 'space-y-2' : 'min-h-[210px]')}>
      {selectedFamily ? (
        <ProductList
          family={selectedFamily}
          mobile={mobile}
          onBack={() => setSelectedFamily(null)}
          onNavigate={onNavigate}
        />
      ) : (
        <div className="animate-[fadeIn_180ms_ease-out]">
          <div className={cn(mobile ? 'grid grid-cols-1' : 'grid gap-3.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4')}>
            {menuFamilies.map((family) => (
              <CategoryCard
                key={family.id}
                family={family}
                mobile={mobile}
                onSelect={() => setSelectedFamily(family)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function ProductMegaMenu({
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

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Element;
      if (target.closest('[data-product-menu-trigger]')) return;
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
      onMouseLeave={onMouseLeave}
      className={cn(
        'fixed inset-x-0 z-menu-panel h-auto border-y border-ink-700 bg-ink-950 shadow-2xl animate-[fadeIn_180ms_ease-out]',
        scrolled ? 'top-[64px] lg:top-[70px]' : 'top-16 lg:top-[84px]'
      )}
      role="region"
      aria-label="KHS-LG product navigation"
    >
      <div className="mx-auto max-h-[min(560px,calc(100vh-96px))] w-full max-w-[1500px] overflow-y-auto px-5 pt-5 pb-5 sm:px-8 lg:pt-6 lg:pb-6">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4 border-b border-ink-800 pb-4">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.25em] text-signal">
              KHS-LG Products
            </p>
            <p className="mt-1 text-xs text-steel-400">
              Explore our industrial bearing, linear motion and power transmission solutions.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <Link
              to="/bearing-search"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-tech text-steel-400 transition-colors hover:text-signal"
            >
              Dimensional search
              <ArrowUpRightIcon className="h-3.5 w-3.5" aria-hidden />
            </Link>
            <Link
              to="/products"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-tech text-steel-400 transition-colors hover:text-signal"
            >
              View all products
              <ArrowUpRightIcon className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>
        </div>

        <ProductMenuContent onNavigate={onClose} />
      </div>
    </div>
  );
}

export function ProductMobileMenu({ onNavigate }: { onNavigate: () => void }) {
  return (
    <div className="grid gap-2 border-l border-ink-700 pl-4">
      <ProductMenuContent mobile onNavigate={onNavigate} />
      <Link
        to="/products"
        onClick={onNavigate}
        className="pt-2 font-mono text-[10px] uppercase tracking-tech text-signal"
      >
        View all products &rarr;
      </Link>
    </div>
  );
}
