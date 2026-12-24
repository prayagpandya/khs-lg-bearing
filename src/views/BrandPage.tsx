import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { CSSProperties } from 'react';
import {
  ArrowUpRightIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  FileTextIcon,
  LayersIcon,
  SearchIcon,
  SlidersHorizontalIcon,
  XIcon
} from 'lucide-react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { brands, getBrand } from '../data/brands';
import { TechnicalLabel } from '../components/ui/SectionHeading';
import { MagneticButton } from '../components/ui/MagneticButton';
import { WhatsAppIcon } from '../components/ui/SocialIcons';
import { company, COMPANY_WHATSAPP_URL } from '../data/company';
import {
  getBrandProductTree,
  getAllBrandProducts
} from '../data/brandTree';
import type { TreeProduct } from '../data/productTree';
import { useSeo } from '../hooks/useSeo';
import { NoProductFoundNotice } from '../components/ui/NoProductFoundNotice';
import { ProductCard } from '../components/ui/ProductCard';
import {
  BrochureDownloadModal,
  BrochureViewerModal
} from '../components/ui/ProductBrochureModals';

export function BrandPage() {
  const { slug } = useParams();
  const brand = getBrand(slug);

  if (!brand) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#05070B] px-5 pt-24">
        <div className="text-center">
          <TechnicalLabel code="404" className="justify-center">
            Brand not found
          </TechnicalLabel>
          <h1 className="mt-5 font-display text-5xl font-bold uppercase text-white">
            No such brand
          </h1>
          <Link
            to="/our-brands"
            className="mt-8 inline-flex font-display text-sm font-bold uppercase tracking-wider text-signal hover:underline"
          >
            Back to Our Brands
          </Link>
        </div>
      </main>
    );
  }

  return <BrandPageContent brand={brand} />;
}

interface BrandLocationState {
  scrollToCategory?: string;
  scrollToSubcategory?: string;
  scrollToProduct?: string;
}

function BrandPageContent({ brand }: { brand: (typeof brands)[number] }) {
  const [params] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [mobileTreeOpen, setMobileTreeOpen] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(params.get('product'));

  // Brochure Modals: Free Viewer vs Lead-Gated Download (identical to Products page)
  const [viewingProduct, setViewingProduct] = useState<TreeProduct | null>(null);
  const [downloadingProduct, setDownloadingProduct] = useState<TreeProduct | null>(null);

  // Categories & Subcategories expanded state
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({});
  const [expandedSubcategories, setExpandedSubcategories] = useState<Record<string, boolean>>({});

  // Scroll-spy reactive state when viewing all brand products
  const [scrolledCategoryId, setScrolledCategoryId] = useState<string>('');
  const [scrolledSubcategoryId, setScrolledSubcategoryId] = useState<string>('');
  const sidebarScrollRef = useRef<HTMLDivElement>(null);
  const isProgrammaticScroll = useRef(false);
  const programmaticTimerRef = useRef<number | null>(null);

  const lockProgrammaticScroll = (durationMs = 680) => {
    isProgrammaticScroll.current = true;
    if (programmaticTimerRef.current) {
      window.clearTimeout(programmaticTimerRef.current);
    }
    programmaticTimerRef.current = window.setTimeout(() => {
      isProgrammaticScroll.current = false;
    }, durationMs);
  };

  useEffect(() => {
    return () => {
      if (programmaticTimerRef.current) {
        window.clearTimeout(programmaticTimerRef.current);
      }
    };
  }, []);

  const isShowingAll = !query.trim();

  const staticBrandTree = useMemo(() => getBrandProductTree(brand.slug), [brand.slug]);
  const [dbBrandProducts, setDbBrandProducts] = useState<TreeProduct[]>([]);
  const [dbBrandCategories, setDbBrandCategories] = useState<
    Array<{
      id: string;
      name: string;
      code: string;
      description?: string;
      subcategories: Array<{ id: string; name: string }>;
    }>
  >([]);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch(`/api/products?brand=${encodeURIComponent(brand.name)}`).then((r) =>
        r.ok ? r.json() : null
      ),
      fetch(`/api/categories?brand=${encodeURIComponent(brand.name)}`).then((r) =>
        r.ok ? r.json() : null
      )
    ])
      .then(([prodData, catData]) => {
        if (!active) return;
        if (Array.isArray(prodData?.products)) {
          setDbBrandProducts(prodData.products);
        }
        if (Array.isArray(catData?.categories)) {
          setDbBrandCategories(catData.categories);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [brand.name]);

  const brandTree = useMemo(() => {
    if (dbBrandProducts.length === 0 && dbBrandCategories.length === 0) return staticBrandTree;
    const dbById = new Map(dbBrandProducts.map((p) => [p.id, p]));
    const mergedTree = staticBrandTree.map((cat) => ({
      ...cat,
      subcategories: cat.subcategories.map((sub) => ({
        ...sub,
        products: sub.products.map((p) => dbById.get(p.id) ?? p)
      }))
    }));

    // Merge DB categories & subcategories for this brand
    for (const dbCat of dbBrandCategories) {
      let targetCat = mergedTree.find((c) => c.id === dbCat.id);
      if (!targetCat) {
        targetCat = {
          id: dbCat.id,
          name: dbCat.name,
          code: dbCat.code,
          description: dbCat.description || '',
          subcategories: []
        };
        mergedTree.push(targetCat);
      } else {
        targetCat.name = dbCat.name;
        targetCat.code = dbCat.code;
        if (dbCat.description) targetCat.description = dbCat.description;
      }
      for (const dbSub of dbCat.subcategories || []) {
        if (!targetCat.subcategories.some((s) => s.id === dbSub.id)) {
          targetCat.subcategories.push({
            id: dbSub.id,
            name: dbSub.name,
            description: '',
            products: []
          });
        }
      }
    }
    const existingIds = new Set(
      mergedTree.flatMap((c) => c.subcategories.flatMap((s) => s.products.map((p) => p.id)))
    );
    for (const dbProd of dbBrandProducts) {
      if (existingIds.has(dbProd.id)) continue;
      let targetCat = mergedTree.find((c) => c.id === dbProd.categoryId);
      if (!targetCat) {
        targetCat = {
          id: dbProd.categoryId,
          name: dbProd.categoryName || dbProd.categoryId,
          code: String(mergedTree.length + 1).padStart(2, '0'),
          description: '',
          subcategories: []
        };
        mergedTree.push(targetCat);
      }
      let targetSub = targetCat.subcategories.find((s) => s.id === dbProd.subcategoryId);
      if (!targetSub) {
        targetSub = {
          id: dbProd.subcategoryId || `${dbProd.categoryId}-sub`,
          name: dbProd.subcategoryName || targetCat.name,
          description: '',
          products: []
        };
        targetCat.subcategories.push(targetSub);
      }
      targetSub.products.push(dbProd);
    }
    return mergedTree;
  }, [staticBrandTree, dbBrandProducts]);

  const brandProducts = useMemo(
    () => brandTree.flatMap((c) => c.subcategories.flatMap((s) => s.products)),
    [brandTree]
  );

  useSeo({
    title: `${brand.name} | ${brand.category} - KHS-LG`,
    description: `KHS-LG supplies authentic ${brand.name} (${brand.company}) ${brand.category}. Sourcing, quotes, technical specifications, and factory supply for industrial machinery and automation.`,
    path: `/our-brands/${brand.slug}`
  });

  // Reset local states cleanly when switching between different partner brand pages
  useEffect(() => {
    setQuery('');
    setExpandedCategories({});
    setExpandedSubcategories({});
    setScrolledCategoryId('');
    setScrolledSubcategoryId('');
  }, [brand.slug]);

  // Handle incoming deep-links (from BrandMegaMenu or external URL params), scroll directly, and keep URL clean
  useEffect(() => {
    const navState = (location.state as BrandLocationState | null) ?? null;
    const paramCat = navState?.scrollToCategory || params.get('category') || '';
    const paramSub = navState?.scrollToSubcategory || params.get('sub') || '';
    const paramProd = navState?.scrollToProduct || params.get('product') || '';

    if (!navState && !params.get('category') && !params.get('sub') && !params.get('product')) {
      return;
    }

    setQuery('');

    if (paramProd) {
      const match = brandProducts.find((p) => p.id === paramProd);
      if (match) {
        setExpandedCategories({ [match.categoryId]: true });
        setExpandedSubcategories({ [match.subcategoryId]: true });
        setSelectedProductId(match.id);
        setScrolledCategoryId(match.categoryId);
        setScrolledSubcategoryId(match.subcategoryId);
        window.setTimeout(() => {
          const el =
            document.getElementById(`product-${match.id}`) ??
            document.getElementById(`brand-category-section-${match.categoryId}`);
          scrollToElementOffset(el, 110);
        }, 120);
      }
    } else if (paramSub) {
      for (const cat of brandTree) {
        const sub = cat.subcategories.find((s) => s.id === paramSub);
        if (sub) {
          setExpandedCategories({ [cat.id]: true });
          setExpandedSubcategories({ [sub.id]: true });
          setScrolledCategoryId(cat.id);
          setScrolledSubcategoryId(sub.id);
          window.setTimeout(() => {
            const subEl =
              document.querySelector<HTMLElement>(
                `#brand-category-section-${cat.id} [data-scroll-sub="${sub.id}"]`
              ) ?? document.getElementById(`brand-category-section-${cat.id}`);
            scrollToElementOffset(subEl, 108);
          }, 120);
          break;
        }
      }
    } else if (paramCat) {
      const validCat = brandTree.find((c) => c.id === paramCat);
      if (validCat) {
        setExpandedCategories({ [validCat.id]: true });
        setScrolledCategoryId(validCat.id);
        setScrolledSubcategoryId('');
        window.setTimeout(() => {
          scrollToElementOffset(
            document.getElementById(`brand-category-section-${validCat.id}`),
            96
          );
        }, 120);
      }
    }

    if (location.search || location.state) {
      navigate(`/our-brands/${brand.slug}`, { replace: true, state: null });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.key, location.search, brand.slug, brandTree]);

  // Real-time Scroll-Spy: Highlights & expands active category + subcategory in sidebar as user scrolls
  useEffect(() => {
    if (!isShowingAll) {
      setScrolledCategoryId('');
      setScrolledSubcategoryId('');
      return;
    }

    let rafId = 0;

    const updateScrollSpy = () => {
      if (isProgrammaticScroll.current) return;
      const sections = Array.from(
        document.querySelectorAll<HTMLElement>('[data-brand-scroll-category]')
      );
      if (sections.length === 0) return;

      const triggerY = window.innerHeight * 0.34;
      const firstRect = sections[0].getBoundingClientRect();

      if (firstRect.top > triggerY * 0.9) {
        setScrolledCategoryId('');
        setScrolledSubcategoryId('');
        return;
      }

      let currentCatId = sections[0].dataset.brandScrollCategory ?? '';
      for (const sec of sections) {
        const rect = sec.getBoundingClientRect();
        if (rect.top <= triggerY) {
          currentCatId = sec.dataset.brandScrollCategory ?? currentCatId;
        } else {
          break;
        }
      }

      setScrolledCategoryId((prev) => (prev === currentCatId ? prev : currentCatId));

      const activeSec = sections.find((s) => s.dataset.brandScrollCategory === currentCatId);
      if (activeSec) {
        const cards = Array.from(
          activeSec.querySelectorAll<HTMLElement>('[data-scroll-sub]')
        );
        let currentSubId = cards[0]?.dataset.scrollSub ?? '';
        for (const card of cards) {
          if (card.getBoundingClientRect().top <= triggerY + 80) {
            currentSubId = card.dataset.scrollSub ?? currentSubId;
          }
        }
        setScrolledSubcategoryId((prev) => (prev === currentSubId ? prev : currentSubId));
      }
    };

    let ticking = false;

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        rafId = requestAnimationFrame(() => {
          ticking = false;
          updateScrollSpy();
        });
      }
    };

    updateScrollSpy();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [isShowingAll, brand.slug]);

  // Keep active category & subcategory expanded in sidebar as user scrolls
  useEffect(() => {
    if (!scrolledCategoryId) return;
    setExpandedCategories({ [scrolledCategoryId]: true });
  }, [scrolledCategoryId]);

  useEffect(() => {
    if (!scrolledSubcategoryId) {
      setExpandedSubcategories({});
      return;
    }
    setExpandedSubcategories({ [scrolledSubcategoryId]: true });
  }, [scrolledSubcategoryId]);

  // Keep active category button visible inside sticky sidebar WITHOUT calling scrollIntoView (which fights window scrolling!)
  useEffect(() => {
    const activeId = scrolledCategoryId;
    if (!activeId || !sidebarScrollRef.current) return;
    const navBtn = sidebarScrollRef.current.querySelector<HTMLElement>(
      `[data-brand-sidebar-cat="${activeId}"]`
    );
    if (navBtn) {
      const container = sidebarScrollRef.current;
      const btnTop = navBtn.offsetTop;
      const btnBottom = btnTop + navBtn.offsetHeight;
      if (btnTop < container.scrollTop + 20) {
        container.scrollTo({ top: Math.max(0, btnTop - 20), behavior: 'auto' });
      } else if (btnBottom > container.scrollTop + container.clientHeight - 20) {
        container.scrollTo({
          top: Math.max(0, btnBottom - container.clientHeight + 20),
          behavior: 'auto'
        });
      }
    }
  }, [scrolledCategoryId]);

  const hasExpandedItems =
    Boolean(scrolledCategoryId && isShowingAll) ||
    Object.values(expandedCategories).some(Boolean) ||
    Object.values(expandedSubcategories).some(Boolean);

  const scrollToElementOffset = (el: HTMLElement | null, offsetPx: number) => {
    if (!el) return;
    lockProgrammaticScroll();
    const topOffset = el.getBoundingClientRect().top + window.scrollY - offsetPx;
    window.scrollTo({
      top: Math.max(0, topOffset),
      behavior: 'smooth'
    });
  };

  const scrollToBrandProductsTop = () => {
    const target = document.getElementById('brand-products-content-top');
    scrollToElementOffset(target, 90);
  };

  // Smoothly jump to a category section while keeping ALL categories scrollable & URL clean (matching Products page)
  const selectCategory = (categoryId: string) => {
    setQuery('');
    setSelectedProductId(null);
    setExpandedCategories({ [categoryId]: true });
    setExpandedSubcategories({});
    setScrolledCategoryId(categoryId);
    setScrolledSubcategoryId('');
    setMobileTreeOpen(false);
    requestAnimationFrame(() => {
      const target = document.getElementById(`brand-category-section-${categoryId}`);
      scrollToElementOffset(target, 96);
    });
  };

  // Smoothly jump to a subcategory's products while keeping ALL categories scrollable & URL clean
  const selectSubcategory = (categoryId: string, subcategoryId: string) => {
    setQuery('');
    setSelectedProductId(null);
    setExpandedCategories({ [categoryId]: true });
    setExpandedSubcategories({ [subcategoryId]: true });
    setScrolledCategoryId(categoryId);
    setScrolledSubcategoryId(subcategoryId);
    setMobileTreeOpen(false);
    requestAnimationFrame(() => {
      const target =
        document.querySelector<HTMLElement>(
          `#brand-category-section-${categoryId} [data-scroll-sub="${subcategoryId}"]`
        ) ?? document.getElementById(`brand-category-section-${categoryId}`);
      scrollToElementOffset(target, 108);
    });
  };

  const toggleCategory = (categoryId: string) => {
    setExpandedCategories((prev) => ({ [categoryId]: !prev[categoryId] }));
  };

  const handleCategoryClick = (categoryId: string) => {
    selectCategory(categoryId);
  };

  const handleSubcategoryClick = (categoryId: string, subcategoryId: string) => {
    const isExpanded = expandedSubcategories[subcategoryId] ?? false;
    setExpandedSubcategories((prev) => ({
      ...prev,
      [subcategoryId]: !isExpanded || scrolledSubcategoryId !== subcategoryId
    }));
    selectSubcategory(categoryId, subcategoryId);
  };

  const selectAll = () => {
    setSelectedProductId(null);
    setQuery('');
    setExpandedCategories({});
    setExpandedSubcategories({});
    setScrolledCategoryId('');
    setScrolledSubcategoryId('');
    setMobileTreeOpen(false);
    scrollToBrandProductsTop();
  };

  const selectProduct = (product: TreeProduct) => {
    setMobileTreeOpen(false);
    navigate(`/products/${product.id}`);
  };

  // Only narrows cards locally if the user actively types a text search query
  const filteredProducts = useMemo(() => {
    if (!query.trim()) return brandProducts;
    const q = query.trim().toLowerCase();
    return brandProducts.filter((p) =>
      [p.name, p.categoryName, p.subcategoryName, p.short, p.description, ...(p.series ?? [])]
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [brandProducts, query]);

  // Effective breadcrumb labels (reacting to scroll in View All mode)
  const effectiveCategoryId = isShowingAll ? scrolledCategoryId : '';
  const effectiveSubcategoryId = isShowingAll ? scrolledSubcategoryId : '';
  const currentCategory = brandTree.find((c) => c.id === effectiveCategoryId);
  const currentSubcategory = currentCategory?.subcategories.find(
    (s) => s.id === effectiveSubcategoryId
  );
  const currentProduct = selectedProductId
    ? brandProducts.find((p) => p.id === selectedProductId)
    : undefined;

  const quoteHref = `/contact?brand=${encodeURIComponent(brand.name)}`;
  const whatsappMessage = `Hello KHS-LG, I am looking for a ${brand.name} product. Product/Series: ______. Please assist.`;
  const accentStyle = {
    '--brand-accent': brand.accent,
    '--brand-accent-soft': brand.accentSoft
  } as CSSProperties;

  return (
    <main style={accentStyle} className="bg-[#05070B]">
      {/* 1. Hero Header */}
      <section className="relative overflow-hidden border-b border-white/10 bg-[#05070B] pb-8 pt-24 sm:pb-10 sm:pt-24 lg:pb-10 lg:pt-[100px]">
        <div className="industrial-grid pointer-events-none absolute inset-0 opacity-25" aria-hidden />
        <div
          className="pointer-events-none absolute right-0 top-0 h-full w-1/2 opacity-20"
          style={{ background: `radial-gradient(circle at 60% 35%, ${brand.accentSoft}, transparent 55%)` }}
          aria-hidden
        />
        <div className="relative mx-auto grid w-full max-w-[1380px] items-center gap-8 px-5 sm:px-8 lg:grid-cols-[1.08fr_0.92fr] lg:gap-10">
          <div className="min-w-0">
            <div>
              {brand.logo && (
                <div className="brand-logo-dark-box mb-5 inline-flex items-center rounded-xl border border-white/10 bg-black px-5 py-3 shadow-[0_6px_20px_rgba(0,0,0,0.6)]">
                  <img
                    src={brand.logo}
                    alt={`${brand.name} official logo`}
                    className="h-11 sm:h-14 w-auto object-contain"
                  />
                </div>
              )}
              <TechnicalLabel code={brand.tag}>{brand.company}</TechnicalLabel>
              <div className="mt-3 flex items-center gap-3">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: brand.accent, boxShadow: `0 0 24px ${brand.accent}` }}
                  aria-hidden
                />
                <span className="font-display text-xs sm:text-sm font-bold uppercase tracking-widest text-steel-200 text-readable-shadow">
                  {brand.company} · {brand.country}
                </span>
              </div>
              <h1 className="mt-3.5 font-display text-[clamp(2.75rem,5.2vw,5.25rem)] font-bold uppercase leading-[0.88] text-white heading-readable-shadow">
                {brand.heroHeading[0]}
                <br />
                <span style={{ color: brand.accent }}>{brand.heroHeading[1]}</span>
              </h1>
              <p className="mt-4 max-w-xl text-sm sm:text-base leading-relaxed text-steel-200 text-readable-shadow">
                {brand.heroDescription}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <MagneticButton to={quoteHref} variant="yellow">
                  Request a Quote
                </MagneticButton>
                <MagneticButton
                  href={`${COMPANY_WHATSAPP_URL}?text=${encodeURIComponent(whatsappMessage)}`}
                  variant="ghost"
                  icon={<WhatsAppIcon className="h-4 w-4 text-[#25D366]" aria-hidden />}
                >
                  WhatsApp
                </MagneticButton>
              </div>
            </div>
          </div>

          <div className="matte-glass-card relative mx-auto flex aspect-square w-full max-w-[520px] max-h-[calc(100vh-140px)] items-center justify-center overflow-hidden rounded-3xl p-8 lg:p-10">
            <div className="industrial-grid absolute inset-0 opacity-20" aria-hidden />
            <div
              className="absolute inset-12 rounded-full border"
              style={{ borderColor: brand.accentSoft }}
              aria-hidden
            />
            <div
              className="absolute inset-24 rounded-full border"
              style={{ borderColor: brand.accentSoft }}
              aria-hidden
            />
            <img
              src={brand.productImage}
              alt={`${brand.name} ${brand.productLabel}`}
              className="relative z-10 max-h-full w-full object-contain drop-shadow-[0_20px_40px_rgba(0,0,0,0.65)] transition-transform duration-700 ease-out hover:scale-105"
            />
            <span className="absolute bottom-5 left-6 font-display text-xs font-semibold uppercase tracking-widest text-steel-400">
              {brand.productLabel}
            </span>
            <span
              className="absolute right-6 top-5 font-display text-xs font-bold uppercase tracking-widest"
              style={{ color: brand.accent }}
            >
              {brand.name}
            </span>
          </div>
        </div>
      </section>

      {/* 2. Brand Products Explorer Section — Mirrors Products Page Layout & Functionality 1-to-1 */}
      <section
        id="brand-products"
        aria-label={`${brand.name} Product Catalog`}
        className="relative bg-[#05070B] py-12 lg:py-16"
      >
        <div className="industrial-grid pointer-events-none absolute inset-0 opacity-15" aria-hidden />

        <div className="relative mx-auto w-full max-w-[1700px] px-4 sm:px-6 lg:px-8">
          {/* Section Heading */}
          <div className="mb-8 flex flex-col gap-3 border-b border-white/10 pb-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <TechnicalLabel code={`02 / ${brand.name} Products`}>
                {brand.categoriesHeading}
              </TechnicalLabel>
              <h2 className="mt-2 font-display text-3xl font-bold uppercase text-white sm:text-5xl">
                {brand.name} Products & Series
              </h2>
            </div>
            <p className="max-w-md text-sm text-steel-300">
              Explore specialized {brand.name} precision motion products — click any card for full technical details, view brochures freely, or download PDF documentation.
            </p>
          </div>

          {/* Mobile Filter & Search Bar */}
          <div className="mb-6 flex flex-col gap-3 lg:hidden">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileTreeOpen(true)}
                className="matte-glass-bar flex flex-1 items-center justify-between rounded-xl px-4 py-3 font-display text-xs font-bold uppercase tracking-wider text-white hover:border-signal"
              >
                <span className="flex items-center gap-2">
                  <SlidersHorizontalIcon className="h-4 w-4 text-signal" aria-hidden />
                  {brand.name} Categories & Navigation
                </span>
                <span className="rounded-md bg-signal/20 px-2 py-0.5 font-sans text-[11px] font-semibold text-signal">
                  {filteredProducts.length} items
                </span>
              </button>
            </div>

            <div className="relative">
              <SearchIcon
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-steel-400"
                aria-hidden
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Search ${brand.name} products, series, specifications...`}
                className="matte-glass-bar w-full rounded-xl py-2.5 pl-10 pr-8 font-sans text-xs text-white placeholder:text-steel-400 focus:border-signal focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-steel-400 hover:text-white"
                >
                  <XIcon className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* 2-Column Grid: Left Sticky Scroll-Reactive Side Navbar + Right Products Grid */}
          <div className="grid items-start gap-8 lg:grid-cols-[310px_1fr] xl:grid-cols-[340px_1fr] lg:gap-10">
            {/* Desktop Side Product Navbar */}
            <aside
              data-lenis-prevent
              className="hidden lg:block lg:sticky lg:top-24 lg:self-start lg:z-10"
            >
              <div
                ref={sidebarScrollRef}
                data-lenis-prevent
                className={`matte-glass-panel rounded-2xl p-5 transition-all duration-300 overscroll-contain ${
                  hasExpandedItems
                    ? 'catalogue-sidebar-scroll max-h-[calc(100vh-120px)] overflow-y-auto pr-2.5'
                    : 'overflow-hidden'
                }`}
              >
                {brand.logo && (
                  <div className="brand-logo-dark-box mb-4 flex items-center justify-center rounded-xl border border-white/10 bg-black p-3">
                    <img
                      src={brand.logo}
                      alt={`${brand.name} logo`}
                      className="max-h-9 max-w-full object-contain"
                    />
                  </div>
                )}

                {/* Search Bar in Sidebar */}
                <div className="mb-5">
                  <div className="relative">
                    <SearchIcon
                      className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-steel-400"
                      aria-hidden
                    />
                    <input
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder={`Search ${brand.name} range...`}
                      className="w-full rounded-xl border border-white/15 bg-[#06090F] py-2.5 pl-9 pr-8 font-sans text-xs font-normal text-white placeholder:text-steel-400 focus:border-signal focus:outline-none"
                    />
                    {query && (
                      <button
                        type="button"
                        onClick={() => setQuery('')}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-steel-400 hover:text-white"
                      >
                        <XIcon className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Sidebar Header & All Products Reset — Matched to site display font */}
                <div className="mb-4 flex items-center justify-between gap-2 border-b border-white/10 pb-3.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <LayersIcon className="h-4 w-4 shrink-0 text-signal" aria-hidden />
                    <span className="truncate font-display text-sm font-bold uppercase tracking-wider text-white">
                      {brand.name} Hierarchy
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={selectAll}
                    data-active={!scrolledCategoryId && !query.trim()}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1 font-display text-xs font-bold uppercase tracking-wider transition-all duration-200 ${
                      !scrolledCategoryId && !query.trim()
                        ? 'border-signal bg-signal/15 text-signal shadow-[0_0_12px_rgba(245,196,0,0.22)]'
                        : 'border-white/15 bg-[#06090F] text-steel-200 hover:border-signal/50 hover:text-signal'
                    }`}
                  >
                    <span>View All</span>
                    <span className="rounded bg-signal/20 px-1.5 py-0.5 font-sans text-[11px] font-bold tabular-nums text-signal">
                      {brandProducts.length}
                    </span>
                  </button>
                </div>

                {/* Tree View: Categories -> Subcategories -> Products */}
                <nav aria-label={`${brand.name} Hierarchy Navigation`} className="space-y-2.5">
                  {brandTree.map((category) => {
                    const isScrollCat = isShowingAll && scrolledCategoryId === category.id;
                    const isCategoryExpanded =
                      (expandedCategories[category.id] ?? false) || isScrollCat;
                    const isCategoryActive = isScrollCat;
                    const catProductCount = category.subcategories.reduce(
                      (acc, sub) => acc + sub.products.length,
                      0
                    );

                    return (
                      <div
                        key={category.id}
                        data-brand-sidebar-cat={category.id}
                        className={`overflow-hidden rounded-xl border transition-all duration-200 ${
                          isCategoryActive
                            ? 'border-signal/65 bg-ink-800/90 shadow-[0_0_16px_rgba(245,196,0,0.12)]'
                            : 'border-white/10 bg-[#06090F]/80 hover:border-white/20'
                        }`}
                      >
                        {/* 1. Category Header Row */}
                        <button
                          type="button"
                          onClick={() => handleCategoryClick(category.id)}
                          aria-expanded={isCategoryExpanded}
                          className={`group flex w-full items-center justify-between px-3.5 py-3 text-left transition-colors ${
                            isCategoryActive
                              ? 'bg-ink-800/90 text-signal'
                              : 'text-steel-100 hover:bg-white/[0.03]'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="font-display text-sm font-bold tabular-nums text-signal">
                              {category.code}
                            </span>
                            <span className="font-display text-sm font-bold uppercase tracking-wider truncate">
                              {category.name}
                            </span>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <span
                              className={`font-sans text-xs font-semibold tabular-nums px-2 py-0.5 rounded-md ${
                                isCategoryActive
                                  ? 'bg-signal/20 text-signal border border-signal/30'
                                  : 'text-steel-300 bg-ink-900/80'
                              }`}
                            >
                              {catProductCount}
                            </span>
                            <span className="p-0.5 text-steel-400 group-hover:text-signal transition-colors">
                              {isCategoryExpanded ? (
                                <ChevronDownIcon className="h-4 w-4 text-signal" />
                              ) : (
                                <ChevronRightIcon className="h-4 w-4" />
                              )}
                            </span>
                          </div>
                        </button>

                        {/* 2. Subcategories List */}
                        {isCategoryExpanded && (
                          <div className="border-t border-white/10 py-2">
                            {category.subcategories.map((subcategory) => {
                              const isScrollSub =
                                isScrollCat && scrolledSubcategoryId === subcategory.id;
                              const isSubExpanded =
                                expandedSubcategories[subcategory.id] ?? false;
                              const isSubActive = isScrollSub;

                              return (
                                <div
                                  key={subcategory.id}
                                  className="ml-3.5 border-l border-white/10 pl-2.5"
                                >
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleSubcategoryClick(category.id, subcategory.id)
                                    }
                                    aria-expanded={isSubExpanded}
                                    className={`group flex w-full items-center justify-between py-2 pr-2 text-left transition-colors ${
                                      isSubActive
                                        ? 'text-signal font-semibold'
                                        : 'text-steel-200 hover:text-white'
                                    }`}
                                  >
                                    <div className="flex items-center gap-2 truncate min-w-0 font-display text-[13px] font-semibold uppercase tracking-wide">
                                      <span
                                        className={
                                          isSubActive ? 'text-signal' : 'text-steel-500'
                                        }
                                      >
                                        &bull;
                                      </span>
                                      <span className="truncate">{subcategory.name}</span>
                                    </div>

                                    <div className="flex items-center gap-1.5 shrink-0">
                                      <span className="font-sans text-[11px] tabular-nums text-steel-400">
                                        ({subcategory.products.length})
                                      </span>
                                      <span className="p-0.5 text-steel-400 group-hover:text-signal transition-colors">
                                        {isSubExpanded ? (
                                          <ChevronDownIcon className="h-3.5 w-3.5 text-signal" />
                                        ) : (
                                          <ChevronRightIcon className="h-3.5 w-3.5" />
                                        )}
                                      </span>
                                    </div>
                                  </button>

                                  {/* 3. Products List */}
                                  {isSubExpanded && (
                                    <div className="ml-3.5 space-y-1.5 border-l border-white/10 py-1.5 pl-2.5">
                                      {subcategory.products.map((prod) => {
                                        const isProdActive = selectedProductId === prod.id;

                                        return (
                                          <button
                                            key={prod.id}
                                            type="button"
                                            onClick={() => selectProduct(prod)}
                                            className={`group flex w-full items-center justify-between py-1 text-left font-sans text-xs transition-colors ${
                                              isProdActive
                                                ? 'font-semibold text-signal'
                                                : 'text-steel-300 hover:text-white'
                                            }`}
                                          >
                                            <span className="truncate pr-2">- {prod.name}</span>
                                            {prod.pdfUrl && (
                                              <span
                                                className="shrink-0 text-signal/80 group-hover:text-signal"
                                                title="Brochure available"
                                              >
                                                <FileTextIcon className="h-3 w-3" />
                                              </span>
                                            )}
                                          </button>
                                        );
                                      })}
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </nav>
              </div>
            </aside>

            {/* Right Product Grid & Breadcrumbs */}
            <div id="brand-products-content-top" className="min-w-0 scroll-mt-24">
              {/* Active Filter Bar & Breadcrumb */}
              <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
                <div className="flex flex-wrap items-center gap-2 font-display text-sm font-semibold uppercase tracking-wider text-steel-300">
                  <button
                    type="button"
                    onClick={selectAll}
                    className={`transition-colors hover:text-signal ${
                      !currentCategory ? 'text-signal' : 'text-steel-200'
                    }`}
                  >
                    All {brand.name} Products
                  </button>

                  {currentCategory && (
                    <>
                      <span className="text-steel-500">/</span>
                      <button
                        type="button"
                        onClick={() => selectCategory(currentCategory.id)}
                        className={`transition-colors hover:text-signal ${
                          !currentSubcategory ? 'text-signal' : 'text-steel-200'
                        }`}
                      >
                        {currentCategory.name}
                      </button>
                    </>
                  )}

                  {currentSubcategory && (
                    <>
                      <span className="text-steel-500">/</span>
                      <button
                        type="button"
                        onClick={() =>
                          selectSubcategory(currentCategory!.id, currentSubcategory.id)
                        }
                        className={`transition-colors hover:text-signal ${
                          !currentProduct ? 'text-signal' : 'text-steel-200'
                        }`}
                      >
                        {currentSubcategory.name}
                      </button>
                    </>
                  )}

                  {currentProduct && (
                    <>
                      <span className="text-steel-500">/</span>
                      <span className="text-signal font-bold">{currentProduct.name}</span>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <span className="font-sans text-xs font-medium uppercase tracking-wider text-steel-300">
                    Showing <strong className="text-white">{filteredProducts.length}</strong> of{' '}
                    {brandProducts.length}
                  </span>

                  {query.trim() && (
                    <button
                      type="button"
                      onClick={selectAll}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-ink-900 px-3 py-1 font-display text-xs font-bold uppercase tracking-wider text-signal hover:bg-ink-800"
                    >
                      <XIcon className="h-3 w-3" /> Clear filters
                    </button>
                  )}
                </div>
              </div>

              {/* No Results Fallback */}
              {filteredProducts.length === 0 ? (
                <NoProductFoundNotice query={query} onReset={selectAll} className="my-6" />
              ) : isShowingAll ? (
                /* Category-Sectioned All Brand Products View — Powers real-time scroll-spy */
                <div className="space-y-14">
                  {brandTree.map((category) => {
                    const catProducts = category.subcategories.flatMap((s) => s.products);
                    return (
                      <div
                        key={category.id}
                        id={`brand-category-section-${category.id}`}
                        data-brand-scroll-category={category.id}
                        className="scroll-mt-28"
                      >
                        <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-white/10 pb-3">
                          <div className="flex items-center gap-3">
                            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-signal/40 bg-signal/10 font-display text-sm font-bold text-signal">
                              {category.code}
                            </span>
                            <h3 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-wide text-white">
                              {category.name}
                            </h3>
                          </div>
                          <span className="font-sans text-xs font-medium text-steel-400">
                            {catProducts.length} specifications
                          </span>
                        </div>

                        <div className="space-y-10">
                          {category.subcategories
                            .filter((sub) => sub.products.length > 0)
                            .map((sub) => (
                              <div key={sub.id} data-scroll-sub={sub.id} className="scroll-mt-28">
                                <div className="mb-4 flex items-center justify-between gap-3">
                                  <div className="flex items-center gap-2.5">
                                    <span className="h-2 w-2 rounded-full bg-signal" aria-hidden />
                                    <h4 className="font-display text-lg sm:text-xl font-bold uppercase tracking-wider text-signal">
                                      {sub.name}
                                    </h4>
                                  </div>
                                  <span className="font-mono text-[11px] uppercase tracking-wider text-steel-400">
                                    {sub.products.length}{' '}
                                    {sub.products.length === 1 ? 'product' : 'products'}
                                  </span>
                                </div>

                                <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-2 2xl:grid-cols-3">
                                  {sub.products.map((product) => (
                                    <ProductCard
                                      key={product.id}
                                      product={product}
                                      brandName={brand.name}
                                      isSelected={selectedProductId === product.id}
                                      scrollSubcategoryId={product.subcategoryId}
                                      onViewBrochure={setViewingProduct}
                                      onDownloadBrochure={setDownloadingProduct}
                                    />
                                  ))}
                                </div>
                              </div>
                            ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                /* Filtered Products Cards Grid */
                <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-2 2xl:grid-cols-3">
                  {filteredProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      brandName={brand.name}
                      isSelected={selectedProductId === product.id}
                      onViewBrochure={setViewingProduct}
                      onDownloadBrochure={setDownloadingProduct}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Sidebar Drawer Modal */}
        {mobileTreeOpen &&
          createPortal(
            <div className="fixed inset-0 z-[130] flex lg:hidden">
            <div
              className="fixed inset-0 bg-black/80 backdrop-blur-sm"
              onClick={() => setMobileTreeOpen(false)}
              aria-hidden
            />
            <div
              data-lenis-prevent
              className="relative ml-auto flex h-full w-full max-w-sm flex-col bg-[#0B0F17] p-5 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <span className="font-display text-base font-bold uppercase tracking-wider text-white">
                  {brand.name} Hierarchy
                </span>
                <button
                  type="button"
                  onClick={() => setMobileTreeOpen(false)}
                  className="p-1 text-steel-400 hover:text-signal"
                >
                  <XIcon className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-4 flex-1 overflow-y-auto space-y-2.5">
                <button
                  type="button"
                  onClick={selectAll}
                  className="w-full rounded-xl border border-white/15 bg-[#06090F] p-3 text-left font-display text-sm font-bold uppercase tracking-wider text-signal"
                >
                  View All Products ({brandProducts.length})
                </button>

                {brandTree.map((category) => {
                  const isCatExpanded = expandedCategories[category.id] ?? false;

                  return (
                    <div
                      key={category.id}
                      className="rounded-xl border border-white/10 bg-[#06090F]/80 p-2.5"
                    >
                      <button
                        type="button"
                        onClick={() => toggleCategory(category.id)}
                        className="flex w-full items-center justify-between py-1.5 text-left font-display text-sm font-bold uppercase tracking-wider text-white"
                      >
                        <span>
                          <span className="mr-2 text-signal">{category.code}</span>
                          {category.name}
                        </span>
                        {isCatExpanded ? (
                          <ChevronDownIcon className="h-4 w-4 text-signal" />
                        ) : (
                          <ChevronRightIcon className="h-4 w-4" />
                        )}
                      </button>

                      {isCatExpanded && (
                        <div className="mt-2 space-y-2 border-l border-white/10 pl-3">
                          {category.subcategories.map((sub) => (
                            <div key={sub.id}>
                              <button
                                type="button"
                                onClick={() => selectSubcategory(category.id, sub.id)}
                                className="w-full py-1.5 text-left font-display text-xs font-semibold uppercase tracking-wide text-steel-200 hover:text-signal"
                              >
                                &bull; {sub.name} ({sub.products.length})
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>,
          document.body
        )}
      </section>

      {/* 3. About Section */}
      <section className="border-t border-white/10 bg-[#080B12] py-14 lg:py-20">
        <div className="mx-auto grid w-full max-w-[1400px] gap-10 px-5 sm:px-8 lg:grid-cols-[0.7fr_1.3fr] lg:gap-16">
          <div>
            <TechnicalLabel code="03 / About">About {brand.name}</TechnicalLabel>
            <h2 className="mt-4 max-w-md font-display text-4xl font-bold uppercase leading-none text-white sm:text-5xl">
              {brand.aboutHeading}
            </h2>
          </div>
          <div className="max-w-3xl space-y-5 text-base leading-relaxed text-steel-300">
            {brand.about.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Engineering Section */}
      <section className="relative overflow-hidden bg-[#05070B] py-14 lg:py-20">
        <div className="industrial-grid pointer-events-none absolute inset-0 opacity-15" aria-hidden />
        <div className="relative mx-auto w-full max-w-[1600px] px-5 sm:px-8">
          <TechnicalLabel code="04 / Engineering">{brand.whyHeading}</TechnicalLabel>
          <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {brand.features.map((feature, index) => (
              <article
                key={feature.title}
                className="rounded-2xl border border-white/10 bg-[#080B12] p-6 sm:p-8"
              >
                <div className="flex items-start justify-between">
                  <span
                    className="flex h-9 w-9 items-center justify-center rounded-xl border"
                    style={{ borderColor: brand.accentSoft }}
                  >
                    <CheckIcon className="h-4 w-4" style={{ color: brand.accent }} aria-hidden />
                  </span>
                  <span className="font-display text-sm font-bold tabular-nums text-steel-500">
                    0{index + 1}
                  </span>
                </div>
                <h3 className="mt-8 font-display text-xl font-bold uppercase text-white">
                  {feature.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-steel-300">{feature.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Applications Section */}
      <section className="border-t border-white/10 bg-[#080B12] py-14 lg:py-20">
        <div className="mx-auto grid w-full max-w-[1400px] items-center gap-10 px-5 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-white/10 bg-[#05070B]">
            <div className="industrial-grid absolute inset-0 opacity-20" aria-hidden />
            <img
              src={brand.applicationImage}
              alt={`${brand.name} application component`}
              className="relative h-full w-full object-contain p-10 transition-transform duration-700 hover:scale-105"
            />
            <span className="absolute bottom-4 left-5 font-display text-xs font-semibold uppercase tracking-widest text-steel-400">
              {brand.name} / application focus
            </span>
          </div>
          <div>
            <TechnicalLabel code="05 / Applications">{brand.applicationsHeading}</TechnicalLabel>
            <h2 className="mt-4 font-display text-4xl font-bold uppercase text-white sm:text-6xl">
              Motion, specified.
            </h2>
            <ul className="mt-8 grid gap-x-8 gap-y-4 sm:grid-cols-2">
              {brand.applications.map((application) => (
                <li
                  key={application}
                  className="flex items-center gap-3 border-b border-white/10 pb-3 font-display text-base font-semibold uppercase text-steel-200"
                >
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: brand.accent }}
                    aria-hidden
                  />
                  {application}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 6. CTA Next Step Section */}
      <section className="relative overflow-hidden border-t border-white/10 bg-[#05070B] py-16 lg:py-24">
        <div className="industrial-grid pointer-events-none absolute inset-0 opacity-20" aria-hidden />
        <div className="relative mx-auto w-full max-w-[1100px] px-5 text-center sm:px-8">
          <TechnicalLabel code="06 / Next step" className="justify-center">
            Talk to KHS-LG about {brand.name}
          </TechnicalLabel>
          <h2 className="mx-auto mt-6 max-w-4xl font-display text-[clamp(2.8rem,7vw,6.5rem)] font-bold uppercase leading-[0.88] text-white">
            {brand.ctaHeading}
          </h2>
          <p className="mx-auto mt-7 max-w-2xl text-base leading-relaxed text-steel-300">
            {brand.ctaDescription}
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <MagneticButton to={quoteHref} variant="yellow">
              Request a Quote
            </MagneticButton>
            <MagneticButton
              href={`${COMPANY_WHATSAPP_URL}?text=${encodeURIComponent(whatsappMessage)}`}
              variant="ghost"
              icon={<WhatsAppIcon className="h-4 w-4 text-[#25D366]" aria-hidden />}
            >
              Send part number on WhatsApp
            </MagneticButton>
          </div>
          <p className="mt-7 font-sans text-xs font-medium uppercase tracking-widest text-steel-400">
            {company.email} · {company.phone}
          </p>
        </div>
      </section>

      {/* 7. Continue Through Portfolio */}
      <section className="border-t border-white/10 bg-[#080B12] py-16">
        <div className="mx-auto w-full max-w-[1400px] px-5 sm:px-8">
          <TechnicalLabel code="Explore other brands">Continue through the portfolio</TechnicalLabel>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {brands
              .filter((item) => item.slug !== brand.slug)
              .map((item) => (
                <Link
                  key={item.slug}
                  to={`/our-brands/${item.slug}`}
                  className="group flex items-center justify-between rounded-2xl border border-white/10 bg-[#05070B] p-6 transition-all hover:border-signal/50 hover:bg-ink-900"
                >
                  <span>
                    <strong
                      className="block font-display text-2xl uppercase text-white group-hover:text-[var(--brand-accent)]"
                      style={{ '--brand-accent': item.accent } as CSSProperties}
                    >
                      {item.name}
                    </strong>
                    <small className="font-sans text-[11px] font-medium uppercase tracking-wider text-steel-400">
                      {item.tag}
                    </small>
                  </span>
                  <ArrowUpRightIcon
                    className="h-4 w-4 text-steel-400 transition-colors group-hover:text-signal"
                    aria-hidden
                  />
                </Link>
              ))}
          </div>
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
    </main>
  );
}
