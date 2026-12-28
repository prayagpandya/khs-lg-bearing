import { useEffect, useMemo, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  SearchIcon,
  RotateCcwIcon,
  ArrowUpRightIcon,
  TableIcon,
  LayoutGridIcon,
  CopyIcon,
  CheckCheckIcon,
  XIcon
} from 'lucide-react';
import { PageHero } from '../components/layout/PageHero';
import {
  BEARING_CATEGORIES,
  BearingFilters,
  FinderDataset,
  GroupedFinderResult,
  loadFinderData,
  searchFinderIndex
} from '../data/bearingSearch';
import { WhatsAppIcon } from '../components/ui/SocialIcons';
import { useSeo } from '../hooks/useSeo';
import { NoProductFoundNotice } from '../components/ui/NoProductFoundNotice';

const RANGE_FIELDS = [
  { key: 'innerDiameter', label: 'Inner Diameter / Bore', symbol: 'd', unit: 'mm' },
  { key: 'outerDiameter', label: 'Outer Diameter', symbol: 'D', unit: 'mm' },
  { key: 'width', label: 'Width / Height', symbol: 'B', unit: 'mm' }
] as const;

const PAGE_SIZE = 60;

export function BearingSearchPage() {
  const [params, setParams] = useSearchParams();

  const [dataset, setDataset] = useState<FinderDataset>({ pages: [], records: [] });
  const [loading, setLoading] = useState(true);

  const [query, setQuery] = useState(() => params.get('q') ?? params.get('search') ?? '');
  const [selectedCategory, setSelectedCategory] = useState(() => params.get('category') ?? 'All Categories');
  const [innerDiameter, setInnerDiameter] = useState(() => ({
    min: params.get('d_min') ?? '',
    max: params.get('d_max') ?? ''
  }));
  const [outerDiameter, setOuterDiameter] = useState(() => ({
    min: params.get('D_min') ?? '',
    max: params.get('D_max') ?? ''
  }));
  const [width, setWidth] = useState(() => ({
    min: params.get('B_min') ?? '',
    max: params.get('B_max') ?? ''
  }));
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [sortBy, setSortBy] = useState<'relevance' | 'innerDiameter' | 'outerDiameter' | 'partNumber'>('relevance');
  const [visibleLimit, setVisibleLimit] = useState(PAGE_SIZE);

  useSeo({
    title: 'KHS-LG Dimensional Search & Bearing Finder',
    description:
      'Search 14,000+ KHS-LG SKUs by part number, designation, inner diameter (d), outer diameter (D), and width (B).',
    path: '/bearing-search'
  });

  // Load 6,441 KHS-LG finder records once and cache in memory
  useEffect(() => {
    let active = true;
    loadFinderData().then((data) => {
      if (!active) return;
      setDataset(data);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  // Consume any incoming URL query parameters once into local state, keeping /bearing-search URL clean
  useEffect(() => {
    if (!params.toString()) return;
    const q = params.get('q') ?? params.get('search') ?? '';
    const dMin = params.get('d_min') ?? '';
    const dMax = params.get('d_max') ?? '';
    const DMin = params.get('D_min') ?? '';
    const DMax = params.get('D_max') ?? '';
    const BMin = params.get('B_min') ?? '';
    const BMax = params.get('B_max') ?? '';
    const cat = params.get('category') ?? 'All Categories';

    setQuery(q);
    setInnerDiameter({ min: dMin, max: dMax });
    setOuterDiameter({ min: DMin, max: DMax });
    setWidth({ min: BMin, max: BMax });
    setSelectedCategory(cat);
    setParams({}, { replace: true });
  }, [params, setParams]);

  // Reset pagination when filters change
  useEffect(() => {
    setVisibleLimit(PAGE_SIZE);
  }, [query, selectedCategory, innerDiameter, outerDiameter, width]);

  const handleRangeChange = (
    key: 'innerDiameter' | 'outerDiameter' | 'width',
    side: 'min' | 'max',
    val: string
  ) => {
    if (val && !/^\d*(\.\d*)?$/.test(val)) return;

    if (key === 'innerDiameter') {
      setInnerDiameter((prev) => ({ ...prev, [side]: val }));
    } else if (key === 'outerDiameter') {
      setOuterDiameter((prev) => ({ ...prev, [side]: val }));
    } else {
      setWidth((prev) => ({ ...prev, [side]: val }));
    }
  };

  const handleReset = () => {
    setQuery('');
    setSelectedCategory('All Categories');
    setInnerDiameter({ min: '', max: '' });
    setOuterDiameter({ min: '', max: '' });
    setWidth({ min: '', max: '' });
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredResults = useMemo(() => {
    const filters: BearingFilters = {
      query,
      innerDiameter,
      outerDiameter,
      width,
      category: selectedCategory
    };

    const grouped = searchFinderIndex(dataset.records, filters);
    if (sortBy === 'relevance') return grouped;

    return [...grouped].sort((a, b) => {
      if (sortBy === 'innerDiameter') {
        return (a.d ?? Number.MAX_SAFE_INTEGER) - (b.d ?? Number.MAX_SAFE_INTEGER);
      }
      if (sortBy === 'outerDiameter') {
        return (a.D ?? Number.MAX_SAFE_INTEGER) - (b.D ?? Number.MAX_SAFE_INTEGER);
      }
      return a.displayTitle.localeCompare(b.displayTitle);
    });
  }, [dataset.records, query, selectedCategory, innerDiameter, outerDiameter, width, sortBy]);

  const visibleResults = useMemo(
    () => filteredResults.slice(0, visibleLimit),
    [filteredResults, visibleLimit]
  );

  const hasActiveFilters = Boolean(
    query.trim() ||
      selectedCategory !== 'All Categories' ||
      innerDiameter.min ||
      innerDiameter.max ||
      outerDiameter.min ||
      outerDiameter.max ||
      width.min ||
      width.max
  );

  const formatDimensionsSummary = (item: GroupedFinderResult) => {
    if (item.isShaft && item.d !== null) {
      return `Shaft Ø${item.d} mm`;
    }
    if (item.isBelt) {
      return `${item.beltSection ? `${item.beltSection} · ` : ''}${item.lengths.join(', ')}`;
    }
    if (item.d !== null && item.D !== null && item.B !== null) {
      return `${item.d} × ${item.D} × ${item.B} mm`;
    }
    if (item.d !== null && item.B !== null) {
      return `d ${item.d} × B ${item.B} mm`;
    }
    if (item.d !== null) {
      return `Shaft / Bore Ø${item.d} mm`;
    }
    return 'Standard Specification';
  };

  const buildWhatsappUrl = (item: GroupedFinderResult) => {
    const firstPart = item.variants[0]?.partNumber || item.displayTitle;
    const sizeText = formatDimensionsSummary(item);
    const msg = `Hello KHS-LG, I need a quotation for KHS-LG Part Number: ${firstPart} (${item.productPage}, ${sizeText}).`;
    return `https://wa.me/919175275964?text=${encodeURIComponent(msg)}`;
  };

  return (
    <main className="bg-ink-950 min-h-screen">
      <PageHero
        code="KHS-LG Product Finder · KHS-LG Brand Only"
        eyebrow="Search 14,000+ SKUs · Dimensional Search Engine"
        lines={['Search by Dimensions,', 'Part Number or Series']}
        body="Search KHS-LG bearings, linear shafts, pillow blocks, rod ends, one-way clutches and belts by part number, designation, or metric dimensions (d, D, B)."
      />

      <section className="relative border-b border-ink-800 bg-ink-900 py-10 lg:py-14">
        <div className="industrial-grid pointer-events-none absolute inset-0 opacity-20" aria-hidden />

        <div className="relative mx-auto w-full max-w-[1600px] px-4 sm:px-8">
          {/* Main Search Panel */}
          <div className="matte-glass-card rounded-2xl p-5 md:p-8">
            {/* Top Search Input */}
            <div className="relative">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="search-input"
                  className="font-mono text-xs uppercase tracking-tech text-steel-300 font-semibold"
                >
                  Part Number / Designation / Product Name (KHS-LG Only)
                </label>
                <span className="rounded-full border border-signal/35 bg-signal/10 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-signal">
                  {dataset.records.length.toLocaleString()} Indexed KHS-LG SKUs
                </span>
              </div>
              <div className="relative flex items-center">
                <SearchIcon className="pointer-events-none absolute left-4 h-5 w-5 text-signal" />
                <input
                  id="search-input"
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="e.g. 6205 2RS, 6205-2rs skf, NJ 205, KCS 25, hollow shaft 25, SPB 1600, pillow block..."
                  className="w-full rounded-lg border border-ink-700 bg-ink-900 px-12 py-3.5 font-mono text-sm text-steel-50 placeholder:text-steel-500 focus:border-signal focus:outline-none focus:ring-1 focus:ring-signal/40"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="absolute right-4 text-steel-400 hover:text-signal p-1"
                    aria-label="Clear query"
                  >
                    <XIcon className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Category Filter Chips */}
            <div className="mt-6">
              <span className="font-mono text-[10px] uppercase tracking-tech text-steel-500 block mb-2">
                Filter by Category
              </span>
              <div className="flex flex-wrap gap-2">
                {BEARING_CATEGORIES.map((cat) => {
                  const isSelected = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`rounded-md border px-3 py-1.5 font-mono text-[11px] uppercase tracking-wide transition-all ${
                        isSelected
                          ? 'border-signal bg-signal text-ink-950 font-bold shadow-[0_0_12px_rgba(245,196,0,0.3)]'
                          : 'border-ink-700 bg-ink-900/60 text-steel-300 hover:border-steel-500 hover:text-steel-100'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Dimensional Search Fields */}
            <div className="mt-8 border-t border-ink-800 pt-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
                <div>
                  <h3 className="font-display text-sm font-bold uppercase tracking-wider text-signal">
                    Dimensional Filter (Metric mm)
                  </h3>
                  <p className="font-mono text-xs text-steel-400 mt-0.5">
                    Enter Min &amp; Max, or enter a single Min or Max value for ±0.5 mm tolerance. Leave empty to ignore.
                  </p>
                </div>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-1.5 border border-ink-700 bg-ink-900 px-3 py-1.5 font-mono text-xs text-steel-400 hover:border-signal hover:text-signal transition-colors self-start sm:self-auto rounded"
                  >
                    <RotateCcwIcon className="h-3.5 w-3.5" />
                    Reset All Filters
                  </button>
                )}
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                {RANGE_FIELDS.map(({ key, label, symbol }) => {
                  const range =
                    key === 'innerDiameter' ? innerDiameter : key === 'outerDiameter' ? outerDiameter : width;
                  const isInvalid =
                    range.min && range.max && Number(range.min) > Number(range.max);

                  return (
                    <div key={key} className="matte-glass-subcard rounded-xl p-3.5">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-display text-xs font-semibold uppercase text-steel-200">
                          {label}{' '}
                          <span className="font-mono text-signal">({symbol})</span>
                        </span>
                        <span className="font-mono text-[10px] text-steel-500">mm</span>
                      </div>

                      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                        <input
                          type="text"
                          inputMode="decimal"
                          value={range.min}
                          onChange={(e) => handleRangeChange(key, 'min', e.target.value)}
                          placeholder="Min mm"
                          className={`w-full rounded border bg-ink-950 px-3 py-2 font-mono text-xs text-steel-50 placeholder:text-steel-600 focus:outline-none focus:ring-1 ${
                            isInvalid
                              ? 'border-red-500 focus:border-red-500 focus:ring-red-500/30'
                              : 'border-ink-700 focus:border-signal focus:ring-signal/30'
                          }`}
                        />
                        <span className="text-steel-600 font-mono text-xs">-</span>
                        <input
                          type="text"
                          inputMode="decimal"
                          value={range.max}
                          onChange={(e) => handleRangeChange(key, 'max', e.target.value)}
                          placeholder="Max mm"
                          className={`w-full rounded border bg-ink-950 px-3 py-2 font-mono text-xs text-steel-50 placeholder:text-steel-600 focus:outline-none focus:ring-1 ${
                            isInvalid
                              ? 'border-red-500 focus:border-red-500 focus:ring-red-500/30'
                              : 'border-ink-700 focus:border-signal focus:ring-signal/30'
                          }`}
                        />
                      </div>
                      {isInvalid && (
                        <p className="text-[10px] text-red-400 mt-1 font-mono">
                          Min cannot be greater than Max
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Results Bar: Count, Sort, View Mode */}
          <div className="matte-glass-bar mt-10 flex flex-col gap-4 rounded-2xl px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-display text-lg font-bold uppercase tracking-wider text-steel-100">
                KHS-LG Results{' '}
                <span className="text-signal">({filteredResults.length.toLocaleString()})</span>
              </p>
              <p className="font-mono text-xs text-steel-400">
                {loading
                  ? 'Loading KHS-LG finder index...'
                  : hasActiveFilters
                  ? `Showing ${visibleResults.length} of ${filteredResults.length} grouped matches across ${dataset.records.length.toLocaleString()} KHS-LG SKUs.`
                  : `Showing ${visibleResults.length} of ${filteredResults.length} grouped product families (${dataset.records.length.toLocaleString()} KHS-LG SKUs).`}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-steel-400">Sort:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  className="rounded border border-ink-700 bg-ink-950 px-2.5 py-1.5 font-mono text-xs text-steel-200 focus:border-signal focus:outline-none"
                >
                  <option value="relevance">Best Match / Dimension</option>
                  <option value="innerDiameter">Bore / Shaft (d) Min → Max</option>
                  <option value="outerDiameter">Outer Dia (D)</option>
                  <option value="partNumber">Part Number (A-Z)</option>
                </select>
              </div>

              <div className="flex rounded border border-ink-700 bg-ink-950 p-0.5">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  aria-label="Grid view"
                  className={`p-1.5 rounded transition-colors ${
                    viewMode === 'grid' ? 'bg-signal text-ink-950' : 'text-steel-400 hover:text-steel-100'
                  }`}
                >
                  <LayoutGridIcon className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('table')}
                  aria-label="Table view"
                  className={`p-1.5 rounded transition-colors ${
                    viewMode === 'table' ? 'bg-signal text-ink-950' : 'text-steel-400 hover:text-steel-100'
                  }`}
                >
                  <TableIcon className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Results Display */}
          {loading ? (
            <div className="matte-glass-panel mt-6 rounded-2xl p-12 text-center font-mono text-sm text-steel-300">
              Loading 6,441 KHS-LG specifications...
            </div>
          ) : visibleResults.length > 0 ? (
            <>
              {viewMode === 'table' ? (
                <div className="matte-glass-panel mt-6 overflow-x-auto rounded-2xl">
                  <table className="w-full text-left font-mono text-xs">
                    <thead className="border-b border-white/10 bg-white/[0.04] text-[10px] uppercase tracking-tech text-steel-300">
                      <tr>
                        <th className="py-3.5 pl-5 pr-3">Designation / Part</th>
                        <th className="py-3.5 px-3">Product Page</th>
                        <th className="py-3.5 px-3">Variants / Lengths</th>
                        <th className="py-3.5 px-3 text-center">d (mm)</th>
                        <th className="py-3.5 px-3 text-center">D (mm)</th>
                        <th className="py-3.5 px-3 text-center">B (mm)</th>
                        <th className="py-3.5 pl-3 pr-5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-ink-800">
                      {visibleResults.map((item) => (
                        <tr key={item.id} className="transition-colors hover:bg-ink-900/80 group">
                          <td className="py-3.5 pl-5 pr-3 font-semibold text-steel-50">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-sm text-signal">
                                {item.displayTitle}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  copyToClipboard(item.variants[0]?.partNumber || item.displayTitle, item.id)
                                }
                                title="Copy Part Number"
                                className="text-steel-600 hover:text-steel-200 p-1"
                              >
                                {copiedId === item.id ? (
                                  <CheckCheckIcon className="h-3.5 w-3.5 text-emerald-400" />
                                ) : (
                                  <CopyIcon className="h-3.5 w-3.5" />
                                )}
                              </button>
                            </div>
                            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 font-sans text-[11px] text-steel-400">
                              <span>{item.series || item.category}</span>
                              {item.hasOldStock && !item.hasActiveStock && (
                                <span className="rounded bg-amber-500/15 px-1.5 py-0.5 font-mono text-[9px] text-amber-300">
                                  Old stock only
                                </span>
                              )}
                            </div>
                          </td>

                          <td className="py-3.5 px-3 text-steel-200 font-sans">
                            <Link
                              to={`/products/${item.slug}`}
                              className="hover:text-signal transition-colors font-medium"
                            >
                              {item.productPage}
                            </Link>
                          </td>

                          <td className="py-3.5 px-3 max-w-[260px]">
                            {item.isShaft ? (
                              <span className="font-sans text-[11px] text-steel-300">
                                {item.lengths.length > 0
                                  ? `Lengths: ${item.lengths.join(', ')} mm, cut to any length`
                                  : 'Cut to any length'}
                              </span>
                            ) : item.isBelt ? (
                              <span className="font-sans text-[11px] text-steel-300">
                                {item.beltSection ? `Section ${item.beltSection} · ` : ''}
                                {item.lengths.join(', ')}
                              </span>
                            ) : (
                              <div className="flex flex-wrap gap-1">
                                {item.variants.slice(0, 6).map((v) => (
                                  <span
                                    key={v.partNumber}
                                    className="rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 text-[10px] text-steel-200"
                                  >
                                    {v.partNumber}
                                  </span>
                                ))}
                                {item.variants.length > 6 && (
                                  <span className="text-[10px] text-steel-400">
                                    +{item.variants.length - 6} more
                                  </span>
                                )}
                              </div>
                            )}
                          </td>

                          <td className="py-3.5 px-3 text-center">
                            {item.d !== null ? (
                              <span className="inline-block rounded bg-ink-900 px-2 py-0.5 text-signal font-bold">
                                {item.d}
                              </span>
                            ) : (
                              <span className="text-steel-600">—</span>
                            )}
                          </td>
                          <td className="py-3.5 px-3 text-center">
                            {item.D !== null ? (
                              <span className="inline-block rounded bg-ink-900 px-2 py-0.5 text-steel-200">
                                {item.D}
                              </span>
                            ) : (
                              <span className="text-steel-600">—</span>
                            )}
                          </td>
                          <td className="py-3.5 px-3 text-center">
                            {item.B !== null ? (
                              <span className="inline-block rounded bg-ink-900 px-2 py-0.5 text-steel-300">
                                {item.B}
                              </span>
                            ) : (
                              <span className="text-steel-600">—</span>
                            )}
                          </td>

                          <td className="py-3.5 pl-3 pr-5 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Link
                                to={`/products/${item.slug}`}
                                className="rounded border border-white/15 px-2 py-1 text-[11px] font-semibold text-steel-200 hover:border-signal hover:text-signal transition-colors"
                              >
                                View product
                              </Link>
                              <a
                                href={buildWhatsappUrl(item)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 rounded bg-[#25D366]/15 px-2 py-1 text-[11px] font-semibold text-[#25D366] hover:bg-[#25D366] hover:text-ink-950 transition-colors"
                              >
                                <WhatsAppIcon className="h-3 w-3" />
                                <span>Enquire</span>
                              </a>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {visibleResults.map((item) => {
                    const firstPart = item.variants[0]?.partNumber || item.displayTitle;
                    return (
                      <div
                        key={item.id}
                        className="matte-glass-card flex flex-col rounded-2xl p-5 transition-all hover:-translate-y-0.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono text-base font-bold text-signal truncate">
                                {item.displayTitle}
                              </span>
                              <button
                                type="button"
                                onClick={() => copyToClipboard(firstPart, item.id)}
                                title="Copy Part Number"
                                className="text-steel-500 hover:text-signal shrink-0"
                              >
                                {copiedId === item.id ? (
                                  <CheckCheckIcon className="h-3.5 w-3.5 text-emerald-400" />
                                ) : (
                                  <CopyIcon className="h-3.5 w-3.5" />
                                )}
                              </button>
                            </div>
                            <p className="mt-0.5 text-xs font-medium text-steel-200 font-sans">
                              {item.productPage}
                            </p>
                          </div>
                          <span className="shrink-0 rounded bg-ink-900 px-2 py-0.5 font-mono text-[9px] uppercase tracking-wide text-steel-400">
                            {item.series || 'KHS-LG'}
                          </span>
                        </div>

                        {/* Dimensions or Shaft / Belt Info */}
                        {item.isShaft ? (
                          <div className="mt-4 rounded-lg border border-ink-800 bg-ink-900/80 p-3 font-mono text-xs">
                            <div className="flex items-center justify-between">
                              <span className="text-steel-400 uppercase text-[10px]">Shaft Diameter</span>
                              <span className="font-bold text-signal">Ø {item.d ?? '—'} mm</span>
                            </div>
                            <p className="mt-2 font-sans text-[11px] text-steel-300 leading-relaxed">
                              {item.lengths.length > 0
                                ? `Lengths: ${item.lengths.join(', ')} mm, cut to any length`
                                : 'Standard lengths, cut to any length'}
                            </p>
                          </div>
                        ) : item.isBelt ? (
                          <div className="mt-4 rounded-lg border border-ink-800 bg-ink-900/80 p-3 font-mono text-xs">
                            <div className="flex items-center justify-between">
                              <span className="text-steel-400 uppercase text-[10px]">Section / Profile</span>
                              <span className="font-bold text-signal">{item.beltSection || 'Standard'}</span>
                            </div>
                            <div className="mt-1.5 flex items-center justify-between">
                              <span className="text-steel-400 uppercase text-[10px]">Belt Size / Length</span>
                              <span className="font-bold text-steel-100">{item.lengths.join(', ') || '—'}</span>
                            </div>
                          </div>
                        ) : (
                          <div className="mt-4 grid grid-cols-3 gap-2 rounded-lg border border-ink-800 bg-ink-900/80 p-2.5 text-center font-mono">
                            <div>
                              <span className="text-[10px] text-steel-500 uppercase block">d (bore)</span>
                              <span className="text-sm font-bold text-signal">
                                {item.d !== null ? `${item.d} mm` : '—'}
                              </span>
                            </div>
                            <div>
                              <span className="text-[10px] text-steel-500 uppercase block">D (outer)</span>
                              <span className="text-sm font-bold text-steel-200">
                                {item.D !== null ? `${item.D} mm` : '—'}
                              </span>
                            </div>
                            <div>
                              <span className="text-[10px] text-steel-500 uppercase block">B (width)</span>
                              <span className="text-sm font-bold text-steel-300">
                                {item.B !== null ? `${item.B} mm` : '—'}
                              </span>
                            </div>
                          </div>
                        )}

                        {/* Grouped Variants */}
                        {!item.isShaft && item.variants.length > 0 && (
                          <div className="mt-3">
                            <span className="block font-mono text-[10px] uppercase tracking-wider text-steel-500 mb-1.5">
                              Available Variants ({item.variants.length})
                            </span>
                            <div className="flex flex-wrap gap-1.5 max-h-20 overflow-y-auto pr-1">
                              {item.variants.slice(0, 12).map((v) => (
                                <span
                                  key={v.partNumber}
                                  className={`rounded border px-2 py-0.5 font-mono text-[10px] ${
                                    v.oldStockOnly
                                      ? 'border-amber-500/30 bg-amber-500/10 text-amber-200'
                                      : 'border-white/10 bg-white/[0.04] text-steel-200'
                                  }`}
                                  title={v.oldStockOnly ? 'Old stock only' : 'Active stock'}
                                >
                                  {v.partNumber}
                                </span>
                              ))}
                              {item.variants.length > 12 && (
                                <span className="font-mono text-[10px] text-steel-400 self-center">
                                  +{item.variants.length - 12} more
                                </span>
                              )}
                            </div>
                          </div>
                        )}

                        {item.hasOldStock && (
                          <div className="mt-2.5">
                            <span className="inline-block rounded bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] text-amber-300">
                              {item.hasActiveStock ? 'Includes old stock variants' : 'Old stock only'}
                            </span>
                          </div>
                        )}

                        {/* Action Buttons */}
                        <div className="mt-auto pt-4 border-t border-ink-800/80 flex items-center justify-between gap-2">
                          <Link
                            to={`/products/${item.slug}`}
                            className="inline-flex items-center gap-1 font-mono text-xs text-steel-300 hover:text-signal transition-colors"
                          >
                            <span>View product</span>
                            <ArrowUpRightIcon className="h-3.5 w-3.5" />
                          </Link>

                          <div className="flex items-center gap-1.5">
                            <Link
                              to={`/contact?subject=${encodeURIComponent(`Inquiry for KHS-LG ${firstPart}`)}`}
                              className="rounded border border-white/15 px-2.5 py-1.5 font-mono text-[11px] text-steel-200 hover:border-signal hover:text-signal transition-colors"
                            >
                              Enquire
                            </Link>
                            <a
                              href={buildWhatsappUrl(item)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-md bg-signal px-2.5 py-1.5 font-display text-[11px] font-bold uppercase tracking-wider text-ink-950 transition-all hover:bg-signal-bright"
                            >
                              <WhatsAppIcon className="h-3 w-3" />
                              WhatsApp
                            </a>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {visibleLimit < filteredResults.length && (
                <div className="mt-8 text-center">
                  <button
                    type="button"
                    onClick={() => setVisibleLimit((prev) => prev + PAGE_SIZE)}
                    className="rounded-xl border border-signal/50 bg-signal/10 px-6 py-3 font-display text-xs font-bold uppercase tracking-wider text-signal transition-all hover:bg-signal hover:text-ink-950"
                  >
                    Load More Results ({(filteredResults.length - visibleLimit).toLocaleString()} remaining)
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="mt-8">
              <NoProductFoundNotice
                title="Not found online - we stock 14,000+ items. Send us the number"
                subtitle="Send us the part number or dimensions on WhatsApp or via our enquiry form and our team will respond promptly."
                query={query}
                dimensions={
                  innerDiameter.min || innerDiameter.max || outerDiameter.min || outerDiameter.max || width.min || width.max
                    ? `d=${innerDiameter.min || 'any'}-${innerDiameter.max || 'any'}mm, D=${outerDiameter.min || 'any'}-${outerDiameter.max || 'any'}mm, B=${width.min || 'any'}-${width.max || 'any'}mm`
                    : undefined
                }
                onReset={handleReset}
              />
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
