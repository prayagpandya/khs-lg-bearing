import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ChevronDownIcon,
  ChevronRightIcon,
  FileTextIcon,
  LayersIcon,
  SearchIcon,
  SlidersHorizontalIcon,
  XIcon
} from 'lucide-react';
import { PageHero } from '../components/layout/PageHero';
import { CTASection } from '../components/sections/CTASection';
import {
  PRODUCT_CATEGORIES_TREE,
  ALL_TREE_PRODUCTS,
  TreeProduct
} from '../data/productTree';
import { useCatalogData } from '../hooks/useCatalogData';
import { useSeo } from '../hooks/useSeo';
import { NoProductFoundNotice } from '../components/ui/NoProductFoundNotice';
import { ProductCard } from '../components/ui/ProductCard';
import {
  BrochureDownloadModal,
  BrochureViewerModal
} from '../components/ui/ProductBrochureModals';

interface ProductsLocationState {
  scrollToCategory?: string;
  scrollToSubcategory?: string;
  scrollToProduct?: string;
  searchQuery?: string;
}

export function Products() {
  const { products: dbProducts, categoriesTree: dbCategoriesTree } = useCatalogData();
  const [params] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  const [mobileTreeOpen, setMobileTreeOpen] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);

  // Brochure Modals: Free Viewer vs Lead-Gated Download
  const [viewingProduct, setViewingProduct] = useState<TreeProduct | null>(null);
  const [downloadingProduct, setDownloadingProduct] = useState<TreeProduct | null>(null);

  // Manual expand/collapse states in tree
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({});
  const [expandedSubcategories, setExpandedSubcategories] = useState<Record<string, boolean>>({});

  // Scroll-spy reactive state across all categories (always active when not typing a search query)
  const [scrolledCategoryId, setScrolledCategoryId] = useState<string>('');
  const [scrolledSubcategoryId, setScrolledSubcategoryId] = useState<string>('');
  const sidebarScrollRef = useRef<HTMLDivElement>(null);
  const isProgrammaticScroll = useRef(false);
  const programmaticTimerRef = useRef<number | null>(null);

  // Always show all categories sequentially so user can scroll through categories one by one
  // (only narrows cards locally when the user types text into the search box — never via URL query params)
  const isShowingAll = !query.trim();

  useSeo({
    title: 'Industrial Bearing & Motion Products Range',
    description:
      'Explore KHS-LG precision bearings, hard-chrome linear shafts, linear guideways, needle rollers and power transmission products with downloadable technical catalogues.',
    path: '/products'
  });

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

  const scrollToElementOffset = (el: HTMLElement | null, offset = 96) => {
    if (!el) return;
    lockProgrammaticScroll();
    const topOffset = el.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({
      top: Math.max(0, topOffset),
      behavior: 'smooth'
    });
  };

  // Handle incoming deep-links (from ProductMegaMenu, Navbar Search, Footer, Breadcrumbs, or legacy URL params)
  // Scrolls directly to the requested category / subcategory / product AND cleans the URL so NO query parameters remain!
  useEffect(() => {
    const navState = (location.state as ProductsLocationState | null) ?? null;
    const urlCategory = params.get('category') ?? '';
    const urlSub = params.get('sub') ?? '';
    const urlProduct = params.get('product') ?? '';
    const urlSearch = params.get('search') ?? '';
    const hashTarget = location.hash ? location.hash.slice(1) : '';

    const targetSearch = navState?.searchQuery ?? (urlSearch || '');
    const targetProduct =
      navState?.scrollToProduct ||
      urlProduct ||
      (hashTarget.startsWith('product-') ? hashTarget.replace(/^product-/, '') : '');
    const targetSub = navState?.scrollToSubcategory || urlSub;
    const targetCat = navState?.scrollToCategory || urlCategory;

    const hasIncomingDirective = Boolean(
      navState || urlCategory || urlSub || urlProduct || urlSearch || hashTarget.startsWith('product-')
    );
    if (!hasIncomingDirective) return;

    if (targetSearch) {
      setQuery(targetSearch);
    } else {
      setQuery('');
    }

    if (targetProduct) {
      const match = dbProducts.find((p) => p.id === targetProduct);
      if (match) {
        setExpandedCategories({ [match.categoryId]: true });
        setExpandedSubcategories({ [match.subcategoryId]: true });
        setScrolledCategoryId(match.categoryId);
        setScrolledSubcategoryId(match.subcategoryId);
        setSelectedProductId(match.id);
        window.setTimeout(() => {
          const el =
            document.getElementById(`product-${match.id}`) ??
            document.getElementById(`category-section-${match.categoryId}`);
          scrollToElementOffset(el, 110);
        }, 120);
      } else if (targetCat) {
        setExpandedCategories({ [targetCat]: true });
        setScrolledCategoryId(targetCat);
        window.setTimeout(() => {
          scrollToElementOffset(document.getElementById(`category-section-${targetCat}`), 96);
        }, 120);
      }
    } else if (targetSub) {
      let parentCatId = targetCat;
      if (!parentCatId) {
        const owner = dbCategoriesTree.find((c) =>
          c.subcategories.some((s) => s.id === targetSub)
        );
        parentCatId = owner?.id ?? '';
      }
      if (parentCatId) {
        setExpandedCategories({ [parentCatId]: true });
        setExpandedSubcategories({ [targetSub]: true });
        setScrolledCategoryId(parentCatId);
        setScrolledSubcategoryId(targetSub);
        window.setTimeout(() => {
          const subEl =
            document.querySelector<HTMLElement>(
              `#category-section-${parentCatId} [data-scroll-sub="${targetSub}"]`
            ) ?? document.getElementById(`category-section-${parentCatId}`);
          scrollToElementOffset(subEl, 108);
        }, 120);
      }
    } else if (targetCat) {
      const validCat = dbCategoriesTree.find((c) => c.id === targetCat);
      if (validCat) {
        setExpandedCategories({ [validCat.id]: true });
        setScrolledCategoryId(validCat.id);
        setScrolledSubcategoryId('');
        window.setTimeout(() => {
          scrollToElementOffset(document.getElementById(`category-section-${validCat.id}`), 96);
        }, 120);
      }
    }

    // Keep URL completely clean (/products) with NO query parameters or leftover router state
    if (location.search || location.state || hashTarget.startsWith('product-')) {
      navigate('/products', { replace: true, state: null });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.key, location.search, location.hash]);

  // Real-time Scroll-Spy: Reacts in the side navbar as user scrolls through categories & subcategories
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
        document.querySelectorAll<HTMLElement>('[data-scroll-category]')
      );
      if (sections.length === 0) return;

      const triggerY = window.innerHeight * 0.34;
      const firstRect = sections[0].getBoundingClientRect();

      // Before scrolling down into the first category section, keep "View All" highlighted cleanly
      if (firstRect.top > triggerY) {
        setScrolledCategoryId('');
        setScrolledSubcategoryId('');
        return;
      }

      let currentCatId = sections[0].dataset.scrollCategory ?? '';
      for (const sec of sections) {
        const rect = sec.getBoundingClientRect();
        if (rect.top <= triggerY) {
          currentCatId = sec.dataset.scrollCategory ?? currentCatId;
        } else {
          break;
        }
      }

      setScrolledCategoryId((prev) => (prev === currentCatId ? prev : currentCatId));

      // Detect active subcategory inside the currently explored category section
      const activeSec = sections.find((s) => s.dataset.scrollCategory === currentCatId);
      if (activeSec) {
        const cards = Array.from(
          activeSec.querySelectorAll<HTMLElement>('[data-scroll-sub]')
        );
        let currentSubId = cards[0]?.dataset.scrollSub ?? '';
        for (const card of cards) {
          const cRect = card.getBoundingClientRect();
          if (cRect.top <= triggerY + 80) {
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
  }, [isShowingAll]);

  // Keep only the currently scrolled category expanded in the sidebar
  useEffect(() => {
    if (!scrolledCategoryId) return;
    setExpandedCategories({ [scrolledCategoryId]: true });
  }, [scrolledCategoryId]);

  // Keep only the currently scrolled subcategory expanded in the sidebar so its product names appear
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
      `[data-sidebar-cat="${activeId}"]`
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

  // Toggle Category (accordion: only one category expanded at a time)
  const toggleCategory = (categoryId: string) => {
    setExpandedCategories((prev) => {
      const willBeExpanded = !prev[categoryId];
      if (!willBeExpanded) {
        setExpandedSubcategories({});
        return {};
      }
      return { [categoryId]: true };
    });
  };

  const scrollToProductsTop = () => {
    const target = document.getElementById('products-content-top');
    scrollToElementOffset(target, 90);
  };

  // Smoothly jump to a category section while keeping ALL categories scrollable & URL clean (/products)
  const selectCategory = (categoryId: string) => {
    setQuery('');
    setSelectedProductId(null);
    setExpandedCategories({ [categoryId]: true });
    setExpandedSubcategories({});
    setScrolledCategoryId(categoryId);
    setScrolledSubcategoryId('');
    setMobileTreeOpen(false);
    requestAnimationFrame(() => {
      const target = document.getElementById(`category-section-${categoryId}`);
      scrollToElementOffset(target, 96);
    });
  };

  // Smoothly jump to a subcategory's products while keeping ALL categories scrollable & URL clean (/products)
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
          `#category-section-${categoryId} [data-scroll-sub="${subcategoryId}"]`
        ) ?? document.getElementById(`category-section-${categoryId}`);
      scrollToElementOffset(target, 108);
    });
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
    scrollToProductsTop();
  };

  const selectProduct = (product: TreeProduct) => {
    setMobileTreeOpen(false);
    navigate(`/products/${product.id}`);
  };

  // Only narrows cards locally if the user actively types a text search query
  const filteredProducts = useMemo(() => {
    if (!query.trim()) return dbProducts;
    const q = query.trim().toLowerCase();
    return dbProducts.filter((p) =>
      [p.name, p.categoryName, p.subcategoryName, p.short, p.description, ...(p.series ?? [])]
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [query, dbProducts]);

  // Current active labels for breadcrumb (reacts continuously as user scrolls through categories)
  const effectiveCategoryId = isShowingAll ? scrolledCategoryId : '';
  const effectiveSubcategoryId = isShowingAll ? scrolledSubcategoryId : '';
  const currentCategory = dbCategoriesTree.find((c) => c.id === effectiveCategoryId);
  const currentSubcategory = currentCategory?.subcategories.find((s) => s.id === effectiveSubcategoryId);
  const currentProduct = selectedProductId
    ? dbProducts.find((p) => p.id === selectedProductId)
    : undefined;

  return (
    <main className="bg-[#05070B]">
      <PageHero
        code="Products"
        eyebrow="Precision Motion Solutions · 13,500+ Specifications"
        lines={['Engineered for', 'Every motion']}
        body="A complete bearing, linear shaft and motion guidance range from one verified source — selected with you for the load, speed and envelope your application actually works in."
        videoSrc="/assets/videos/products-hero.mp4?v=1"
        ctaHref="#products-explorer"
        ctaLabel="Browse All Products"
      />

      {/* Main Browse Section with Side Tree Navbar */}
      <section id="products-explorer" aria-label="Product Catalog Explorer" className="relative bg-[#05070B] pt-12 pb-10 lg:pt-18 lg:pb-16">
        {/* Seamless Cross-Boundary Shadow Bridge — Overlaps hero bottom edge (-top-6) to prevent any subpixel seam and melts smoothly into the Products section */}
        <div
          className="pointer-events-none absolute inset-x-0 -top-6 z-[3] h-52 sm:h-64 lg:h-80"
          style={{
            background:
              'linear-gradient(to bottom, rgba(5, 7, 11, 0) 0%, #05070B 9%, #05070B 18%, rgba(5, 7, 11, 0.92) 34%, rgba(5, 7, 11, 0.54) 62%, rgba(5, 7, 11, 0.18) 84%, transparent 100%)'
          }}
          aria-hidden
        />
        <div className="industrial-grid pointer-events-none absolute inset-0 opacity-15" aria-hidden />

        <div className="relative z-[4] mx-auto w-full max-w-[1700px] px-4 sm:px-6 lg:px-8">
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
                  Product Categories & Navigation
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
                placeholder="Search products, series, specifications..."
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

          {/* 2-Column Desktop Grid: Left Sidebar Tree + Right Product View */}
          <div className="grid items-start gap-8 lg:grid-cols-[330px_1fr] xl:grid-cols-[360px_1fr] lg:gap-10">
            {/* Desktop Side Product Navbar (Sticky & Scroll-Reactive Tree View) */}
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
                      placeholder="Search range & series..."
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
                  <div className="flex items-center gap-2">
                    <LayersIcon className="h-4 w-4 text-signal" aria-hidden />
                    <span className="font-display text-sm font-bold uppercase tracking-wider text-white">
                      Product Hierarchy
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={selectAll}
                    data-active={!query && !scrolledCategoryId}
                    className={`sidebar-view-all-btn inline-flex items-center gap-1.5 rounded-lg border px-3 py-1 font-display text-xs font-bold uppercase tracking-wider transition-all duration-200 ${
                      !query && !scrolledCategoryId
                        ? 'border-signal bg-signal/15 text-signal shadow-[0_0_12px_rgba(245,196,0,0.22)]'
                        : 'border-white/15 bg-[#06090F] text-steel-200 hover:border-signal/50 hover:text-signal'
                    }`}
                  >
                    <span>View All</span>
                    <span className="count-badge rounded bg-signal/20 px-1.5 py-0.5 font-sans text-[11px] font-bold tabular-nums text-signal">
                      {dbProducts.length}
                    </span>
                  </button>
                </div>

                {/* Tree View: Categories -> Subcategories -> Products */}
                <nav aria-label="Product Hierarchy Navigation" className="space-y-2.5">
                  {dbCategoriesTree.map((category) => {
                    const isScrollCat = isShowingAll && scrolledCategoryId === category.id;
                    const isCategoryExpanded = Boolean(expandedCategories[category.id]);
                    const isCategoryActive = isScrollCat;
                    const catProductCount = category.subcategories.reduce(
                      (acc, sub) => acc + sub.products.length,
                      0
                    );

                    return (
                      <div
                        key={category.id}
                        data-sidebar-cat={category.id}
                        className={`product-tree-category-box overflow-hidden rounded-xl border transition-all duration-200 ${
                          isCategoryActive
                            ? 'active-tree-category border-signal/65 bg-ink-800/90 shadow-[0_0_16px_rgba(245,196,0,0.12)]'
                            : 'border-white/10 bg-[#06090F]/80 hover:border-white/20'
                        }`}
                      >
                        {/* 1. Category Header Row */}
                        <button
                          type="button"
                          onClick={() => handleCategoryClick(category.id)}
                          aria-expanded={isCategoryExpanded}
                          data-active={isCategoryActive}
                          className={`product-tree-category-btn group flex w-full items-center justify-between px-3.5 py-3 text-left transition-colors ${
                            isCategoryActive
                              ? 'category-active-row bg-ink-800/90 text-signal'
                              : 'text-steel-100'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="category-code font-display text-sm font-bold tabular-nums text-signal">
                              {category.code}
                            </span>
                            <span className="category-name font-display text-sm font-bold uppercase tracking-wider truncate">
                              {category.name}
                            </span>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <span
                              className={`category-count font-sans text-xs font-semibold tabular-nums px-2 py-0.5 rounded-md ${
                                isCategoryActive
                                  ? 'bg-signal/20 text-signal border border-signal/30'
                                  : 'text-steel-300 bg-ink-900/80'
                              }`}
                            >
                              {catProductCount}
                            </span>
                            <span
                              role="button"
                              tabIndex={0}
                              aria-label={`Toggle ${category.name} subcategories`}
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleCategory(category.id);
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  toggleCategory(category.id);
                                }
                              }}
                              className="p-0.5 text-steel-400 group-hover:text-signal transition-colors"
                            >
                              {isCategoryExpanded ? (
                                <ChevronDownIcon className="h-4 w-4 text-signal" />
                              ) : (
                                <ChevronRightIcon className="h-4 w-4" />
                              )}
                            </span>
                          </div>
                        </button>

                        {/* 2. Subcategories List (Shown if Category is expanded or currently scrolled into view) */}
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
                                    data-active={isSubActive}
                                    className={`product-tree-subcat-btn group flex w-full items-center justify-between py-2 pr-2 text-left transition-colors ${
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

            {/* Right Column: Active Breadcrumbs, Filters, and Product Cards */}
            <div id="products-content-top" className="min-w-0 scroll-mt-24">
              {/* Header Bar with Breadcrumb Filter trail */}
              <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
                <div className="flex flex-wrap items-center gap-2 font-display text-sm font-semibold uppercase tracking-wider text-steel-300">
                  <button
                    type="button"
                    onClick={selectAll}
                    className={`transition-colors hover:text-signal ${
                      !currentCategory ? 'text-signal' : 'text-steel-200'
                    }`}
                  >
                    All Products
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
                    {dbProducts.length}
                  </span>

                  {query && (
                    <button
                      type="button"
                      onClick={selectAll}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-ink-900 px-3 py-1 font-display text-xs font-bold uppercase tracking-wider text-signal hover:bg-ink-800"
                    >
                      <XIcon className="h-3 w-3" /> Clear search
                    </button>
                  )}
                </div>
              </div>

              {/* No Results Fallback */}
              {filteredProducts.length === 0 ? (
                <NoProductFoundNotice query={query} onReset={selectAll} className="my-6" />
              ) : isShowingAll ? (
                /* Category-Sectioned All Products View — Powers real-time scroll-spy in side navbar */
                <div className="space-y-14">
                  {dbCategoriesTree.map((category) => {
                    const categoryProducts = category.subcategories.flatMap(
                      (sub) => sub.products
                    );
                    return (
                      <div
                        key={category.id}
                        id={`category-section-${category.id}`}
                        data-scroll-category={category.id}
                        className="scroll-mt-28"
                      >
                        {/* Category Section Header */}
                        <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-white/10 pb-3">
                          <div className="flex items-center gap-3">
                            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-signal/40 bg-signal/10 font-display text-sm font-bold text-signal">
                              {category.code}
                            </span>
                            <div>
                              <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-wide text-white">
                                {category.name}
                              </h2>
                            </div>
                          </div>
                          <span className="font-sans text-xs font-medium text-steel-400">
                            {categoryProducts.length} specifications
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
                                    <h3 className="font-display text-lg sm:text-xl font-bold uppercase tracking-wider text-signal">
                                      {sub.name}
                                    </h3>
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
      </section>

      {/* Mobile Tree Slide-Over Drawer */}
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
                Product Hierarchy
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
                View All Products ({dbProducts.length})
              </button>

              {dbCategoriesTree.map((category) => {
                const isCatExpanded = expandedCategories[category.id] ?? false;

                return (
                  <div
                    key={category.id}
                    className="rounded-xl border border-white/10 bg-[#06090F]/80 p-2.5"
                  >
                    <button
                      type="button"
                      onClick={() => selectCategory(category.id)}
                      className="flex w-full items-center justify-between py-1.5 text-left font-display text-sm font-bold uppercase tracking-wider text-white"
                    >
                      <span>
                        <span className="mr-2 text-signal">{category.code}</span>
                        {category.name}
                      </span>
                      <span
                        role="button"
                        tabIndex={0}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleCategory(category.id);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            e.stopPropagation();
                            toggleCategory(category.id);
                          }
                        }}
                        className="p-1"
                      >
                        {isCatExpanded ? (
                          <ChevronDownIcon className="h-4 w-4 text-signal" />
                        ) : (
                          <ChevronRightIcon className="h-4 w-4" />
                        )}
                      </span>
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
