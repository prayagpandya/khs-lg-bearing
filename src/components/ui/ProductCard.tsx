import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowUpRightIcon, DownloadIcon, EyeIcon } from 'lucide-react';
import type { TreeProduct } from '../../data/productTree';
import { BearingGlyph } from './BearingGlyph';

export interface ProductCardProps {
  product: TreeProduct;
  isSelected?: boolean;
  brandName?: string;
  scrollSubcategoryId?: string;
  onViewBrochure: (product: TreeProduct) => void;
  onDownloadBrochure: (product: TreeProduct) => void;
}

/**
 * Clean, clickable industrial product card:
 * - No top-left yellow code badges (DGBB, MBB, etc. removed)
 * - Prominent product image + larger uppercase product title
 * - Only essential actions: View Brochure (free), Download Brochure (lead-gated), and Inquire
 * - Clicking anywhere on the card navigates to the dedicated product detail page (/products/:id)
 */
export function ProductCard({
  product,
  isSelected = false,
  brandName,
  scrollSubcategoryId,
  onViewBrochure,
  onDownloadBrochure
}: ProductCardProps) {
  const navigate = useNavigate();
  const detailPath = `/products/${product.id}`;
  const inquirePath = brandName
    ? `/contact?brand=${encodeURIComponent(brandName)}&product=${encodeURIComponent(product.name)}`
    : `/contact?product=${encodeURIComponent(product.name)}`;

  const handleCardClick = (e: React.MouseEvent<HTMLElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('button, a')) return;
    navigate(detailPath);
  };

  const handleCardKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.target !== e.currentTarget) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      navigate(detailPath);
    }
  };

  return (
    <article
      id={`product-${product.id}`}
      data-scroll-sub={scrollSubcategoryId ?? product.subcategoryId}
      role="link"
      tabIndex={0}
      aria-label={`View full specifications for ${product.name}`}
      onClick={handleCardClick}
      onKeyDown={handleCardKeyDown}
      className={`matte-glass-card group relative flex flex-col overflow-hidden rounded-2xl border transition-all duration-300 hover:-translate-y-1 cursor-pointer ${
        isSelected
          ? 'border-signal ring-1 ring-signal shadow-[0_0_24px_rgba(245,196,0,0.25)]'
          : 'border-white/15'
      }`}
    >
      {/* Image Showcase Container — Neutral Translucent Matte Glass Stage */}
      <div className="relative flex h-52 w-full items-center justify-center overflow-hidden border-b border-white/[0.08] bg-white/[0.02] p-6 sm:h-60">
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            className="relative z-10 max-h-44 max-w-[220px] object-contain drop-shadow-[0_14px_26px_rgba(0,0,0,0.75)] transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="h-32 w-32">
            <BearingGlyph
              shape={product.id.includes('shaft') || product.id.includes('linear') ? 'linear' : 'ball'}
              rollers={12}
            />
          </div>
        )}
      </div>

      {/* Minimal Card Body: Prominent Product Name + Brochure & Inquire Actions */}
      <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
        <h3 className="font-display text-2xl sm:text-[1.7rem] font-bold uppercase leading-[1.06] tracking-wide text-white transition-colors group-hover:text-signal">
          <Link
            to={detailPath}
            onClick={(e) => e.stopPropagation()}
            className="focus:outline-none"
          >
            {product.name}
          </Link>
        </h3>

        {/* Action Buttons: View Brochure (Free), Download Brochure (Lead Form), Inquire */}
        <div className="mt-6 border-t border-white/10 pt-4 flex flex-col gap-2.5">
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onViewBrochure(product);
              }}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/20 bg-white/[0.04] px-3 py-2.5 font-display text-xs sm:text-[13px] font-bold uppercase tracking-wider text-white transition-all duration-200 hover:border-signal hover:bg-signal/10 hover:text-signal"
            >
              <EyeIcon className="h-3.5 w-3.5 shrink-0" aria-hidden />
              <span>View Brochure</span>
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDownloadBrochure(product);
              }}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-signal px-3 py-2.5 font-display text-xs sm:text-[13px] font-bold uppercase tracking-wider text-ink-950 transition-all duration-200 hover:bg-signal-bright hover:shadow-[0_4px_16px_rgba(245,196,0,0.35)]"
            >
              <DownloadIcon className="h-3.5 w-3.5 shrink-0" aria-hidden />
              <span>Download Brochure</span>
            </button>
          </div>

          <Link
            to={inquirePath}
            onClick={(e) => e.stopPropagation()}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-signal/35 bg-signal/10 px-4 py-2.5 font-display text-xs sm:text-[13px] font-bold uppercase tracking-widest text-signal transition-all duration-200 hover:bg-signal hover:text-ink-950"
          >
            <span>Inquire</span>
            <ArrowUpRightIcon className="h-3.5 w-3.5" aria-hidden />
          </Link>
        </div>
      </div>
    </article>
  );
}
