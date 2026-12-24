import { useEffect, useMemo, useRef } from 'react';
import { ChevronRightIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCatalogData } from '../../hooks/useCatalogData';
import { cn } from '../../utils/cn';

interface MenuFamily {
  id: string;
  title: string;
  description: string;
  productCount: number;
  previewTitles: string[];
}

function CategoryCard({
  family,
  mobile,
  onNavigate
}: {
  family: MenuFamily;
  mobile?: boolean;
  onNavigate: () => void;
}) {
  if (mobile) {
    return (
      <Link
        to="/products"
        state={{ scrollToCategory: family.id }}
        onClick={onNavigate}
        className="group flex w-full items-center justify-between border-b border-ink-800 py-2.5 text-left text-steel-200 transition-colors"
      >
        <span className="min-w-0 pr-3">
          <strong className="block font-display text-sm font-semibold uppercase tracking-[0.04em] text-steel-50 transition-colors group-hover:text-signal">
            {family.title}
          </strong>
          <small className="font-mono text-[9px] uppercase tracking-tech text-signal">
            {family.productCount} {family.productCount === 1 ? 'product' : 'products'}
          </small>
        </span>
        <ChevronRightIcon
          className="h-4 w-4 shrink-0 text-steel-500 transition-colors group-hover:text-signal"
          aria-hidden
        />
      </Link>
    );
  }

  const previewText =
    family.description.trim() ||
    family.previewTitles.slice(0, 3).join(' · ');

  return (
    <Link
      to="/products"
      state={{ scrollToCategory: family.id }}
      onClick={onNavigate}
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
          {family.productCount} {family.productCount === 1 ? 'Product' : 'Products'}
        </p>

        <p className="mt-2 text-[11px] leading-relaxed text-steel-300 line-clamp-2">
          {previewText}
        </p>
      </div>
    </Link>
  );
}

function ProductMenuContent({ mobile, onNavigate }: { mobile?: boolean; onNavigate: () => void }) {
  const { categoriesTree } = useCatalogData();
  const menuFamilies = useMemo<MenuFamily[]>(
    () =>
      categoriesTree.map((cat) => {
        const products = cat.subcategories.flatMap((sub) => sub.products);
        return {
          id: cat.id,
          title: cat.name,
          description: cat.description || '',
          productCount: products.length,
          previewTitles: products.slice(0, 3).map((p) => p.name)
        };
      }),
    [categoriesTree]
  );

  return (
    <div className={cn(mobile ? 'space-y-2' : 'min-h-[210px]')}>
      <div className="animate-[fadeIn_180ms_ease-out]">
        <div className={cn(mobile ? 'grid grid-cols-1' : 'grid gap-3.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4')}>
          {menuFamilies.map((family) => (
            <CategoryCard
              key={family.id}
              family={family}
              mobile={mobile}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      </div>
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
