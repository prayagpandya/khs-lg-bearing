export interface BearingRecord {
  id: string;
  partNumber: string;
  name: string;
  category: string;
  series: string;
  innerDiameter: number; // d (mm)
  outerDiameter: number; // D (mm)
  width: number;         // B / T / H (mm)
  dynamicLoadRating: number; // Cr (kN)
  staticLoadRating: number;  // C0r (kN)
  slug: string;
  pdfUrl?: string;
  pdfFileName?: string;
}

export interface DimensionRange {
  min: string;
  max: string;
}

export interface BearingFilters {
  query: string;
  innerDiameter: DimensionRange;
  outerDiameter: DimensionRange;
  width: DimensionRange;
  category?: string;
}

export interface FinderPageMeta {
  category: string;
  productPage: string;
  url: string;
  slug: string;
  dMeans: string;
  d2Means: string;
  bMeans: string;
  lengthMeans: string;
  dimensionalSearch: string;
  filtersToShow: string;
  partCount: number;
  sizeSearchCount: number;
}

export interface FinderRecord {
  sb: 'ddb' | 'd' | 'name'; // Search by mode
  pn: string;  // Part number (display)
  sk: string;  // Search key
  bd: string;  // Base designation
  bk: string;  // Base key
  cat: string; // Category
  pg: string;  // Product page
  slug: string;
  ser: string; // Series / type
  seal: string;
  clr: string; // Clearance
  oth: string; // Other codes
  d: number | null;
  D: number | null;
  B: number | null;
  len: string; // Length (mm / belt size)
  belt: string; // Belt section / profile
  grp: string; // Result group
  alt: string; // Alternate searches
  old: 0 | 1;  // 1 = Old stock only, 0 = Active
}

export interface FinderVariant {
  partNumber: string;
  searchKey: string;
  seal: string;
  clearance: string;
  otherCodes: string;
  length: string;
  beltSection: string;
  oldStockOnly: boolean;
}

export interface GroupedFinderResult {
  id: string;
  groupKey: string;
  displayTitle: string;
  baseDesignation: string;
  category: string;
  productPage: string;
  slug: string;
  series: string;
  searchBy: 'ddb' | 'd' | 'name';
  d: number | null;
  D: number | null;
  B: number | null;
  lengths: string[];
  beltSection: string;
  isShaft: boolean;
  isBelt: boolean;
  hasActiveStock: boolean;
  hasOldStock: boolean;
  variants: FinderVariant[];
  matchScore: number;
}

export interface FinderDataset {
  pages: FinderPageMeta[];
  records: FinderRecord[];
}

export const BEARING_CATEGORIES = [
  'All Categories',
  'Ball Bearings',
  'Roller Bearings',
  'Needle Bearings',
  'Track Rollers & Cam Followers',
  'Pillow Blocks & Housings',
  'Linear Bushings & Guides',
  'Linear Shafts & Supports',
  'Rod Ends & Spherical Bearings',
  'Dry & Bronze Bushes',
  'One Way Clutches',
  'V-Belts & Timing Belts'
] as const;

let cachedDataset: FinderDataset | null = null;
let loadPromise: Promise<FinderDataset> | null = null;

export function getCachedFinderData(): FinderDataset | null {
  return cachedDataset;
}

export async function loadFinderData(): Promise<FinderDataset> {
  if (cachedDataset) return cachedDataset;
  if (loadPromise) return loadPromise;

  loadPromise = fetch('/data/finder-index.json')
    .then((res) => {
      if (!res.ok) throw new Error('Failed to load KHS-LG finder index');
      return res.json();
    })
    .then((data: FinderDataset) => {
      cachedDataset = {
        pages: Array.isArray(data?.pages) ? data.pages : [],
        records: Array.isArray(data?.records) ? data.records : []
      };
      return cachedDataset;
    })
    .catch(() => ({ pages: [], records: [] }));

  return loadPromise;
}

const BRAND_WORDS_REGEX = /\b(KHS-LG|KHS|LG|SKF|FAG|NSK|NTN|KOYO|TIMKEN|INA|IKO)\b/gi;

/**
 * Rule 1: Upper-case, remove brand words, strip spaces, dashes, dots, slashes, brackets.
 */
export function normaliseFinderQuery(raw: string): string {
  return raw
    .toUpperCase()
    .replace(BRAND_WORDS_REGEX, ' ')
    .replace(/[\s\-./()[\]]+/g, '')
    .trim();
}

/**
 * Rules 5 & 6: Apply seal/shield and other bearing suffix equivalents for matching.
 */
function canonicaliseCode(code: string): string {
  let c = code.toUpperCase().replace(/[\s\-./()[\]]+/g, '');
  // Rule 5: Seal / shield equivalents
  c = c.replace(/(2RS1|2RSH|2RSR|DDU|LLU|LLB|2LS)/g, '2RS');
  c = c.replace(/(2ZR|ZZC|2Z)/g, 'ZZ');
  c = c.replace(/OPEN$/g, '');
  // Rule 6: Other equivalents
  c = c.replace(/W33/g, '');
  c = c.replace(/ECP/g, 'E').replace(/EC/g, 'E');
  c = c.replace(/CC/g, 'E').replace(/EK/g, 'EK');
  c = c.replace(/(J2|\/Q|Q)$/g, '');
  return c;
}

function tokenizeQuery(raw: string): string[] {
  return raw
    .toLowerCase()
    .replace(BRAND_WORDS_REGEX, ' ')
    .split(/[\s\-_/(),.&]+/)
    .filter(Boolean);
}

function numericValue(value: string): number | undefined {
  if (!value || !value.trim()) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

/**
 * Rules 9 & 10: Dimensional range match.
 * - If only Min or only Max is provided, treat as exact value ±0.5 mm.
 * - If both Min and Max are provided, inclusive [min, max].
 * - Blank dimension values on a row are excluded when that field is filled.
 */
export function matchesFinderDimension(value: number | null, range: DimensionRange): boolean {
  const min = numericValue(range.min);
  const max = numericValue(range.max);
  if (min === undefined && max === undefined) return true;
  if (value === null || !Number.isFinite(value)) return false;

  if (min !== undefined && max !== undefined) {
    return value >= min && value <= max;
  }
  const single = min !== undefined ? min : (max as number);
  return value >= single - 0.5 && value <= single + 0.5;
}

export function matchesDimension(value: number, range: DimensionRange): boolean {
  return matchesFinderDimension(value, range);
}

export function searchFinderIndex(
  records: FinderRecord[],
  filters: BearingFilters
): GroupedFinderResult[] {
  const rawQuery = filters.query.trim();
  const hasDimFilter = Boolean(
    numericValue(filters.innerDiameter.min) !== undefined ||
      numericValue(filters.innerDiameter.max) !== undefined ||
      numericValue(filters.outerDiameter.min) !== undefined ||
      numericValue(filters.outerDiameter.max) !== undefined ||
      numericValue(filters.width.min) !== undefined ||
      numericValue(filters.width.max) !== undefined
  );

  // Filter by category first if selected
  let pool = records;
  if (filters.category && filters.category !== 'All Categories') {
    pool = pool.filter((r) => r.cat === filters.category);
  }

  // Rule 9 & 11: Dimensional search excludes "Part number / name only" rows
  if (hasDimFilter) {
    pool = pool.filter((r) => {
      if (r.sb === 'name') return false;
      return (
        matchesFinderDimension(r.d, filters.innerDiameter) &&
        matchesFinderDimension(r.D, filters.outerDiameter) &&
        matchesFinderDimension(r.B, filters.width)
      );
    });
  }

  const matchedWithScore: Array<{ record: FinderRecord; score: number }> = [];

  if (!rawQuery) {
    for (const r of pool) {
      matchedWithScore.push({ record: r, score: 10 });
    }
  } else {
    const normQuery = normaliseFinderQuery(rawQuery);
    const canonQuery = canonicaliseCode(normQuery);
    const tokens = tokenizeQuery(rawQuery);
    const isWordsOnly = /^[a-z\s\-/()]+$/i.test(rawQuery.replace(BRAND_WORDS_REGEX, '').trim());

    const exactMatches: FinderRecord[] = [];
    const baseMatches: FinderRecord[] = [];
    const startsWithMatches: FinderRecord[] = [];
    const altOrBeltMatches: FinderRecord[] = [];
    const nameMatches: FinderRecord[] = [];

    for (const r of pool) {
      const sk = r.sk.toUpperCase();
      const bk = r.bk.toUpperCase();
      const canonSk = canonicaliseCode(sk);
      const canonBk = canonicaliseCode(bk);

      // Rule 2: Exact match
      if (normQuery && (sk === normQuery || canonSk === canonQuery)) {
        exactMatches.push(r);
        continue;
      }

      // Rule 3: Base match
      if (normQuery && (bk === normQuery || (canonBk && canonBk === canonQuery))) {
        baseMatches.push(r);
        continue;
      }

      // Rule 4: Starts-with match (when not words-only)
      if (!isWordsOnly && normQuery && (sk.startsWith(normQuery) || canonSk.startsWith(canonQuery))) {
        startsWithMatches.push(r);
        continue;
      }

      // Rule 7 & 13: Alternate searches + Belt section + length
      const altText = `${r.alt} ${r.pn} ${r.belt} ${r.len}`.toLowerCase();
      const altNorm = normaliseFinderQuery(`${r.belt}${r.len}`);
      if (
        (normQuery && altNorm && altNorm === normQuery) ||
        (tokens.length > 0 && r.alt && tokens.every((t) => r.alt.toLowerCase().includes(t))) ||
        (tokens.length > 0 && (r.belt || r.len) && tokens.every((t) => altText.includes(t)))
      ) {
        altOrBeltMatches.push(r);
        continue;
      }

      // Rule 8: Product name / series / category search
      if (tokens.length > 0) {
        const haystack = `${r.pn} ${r.bd} ${r.pg} ${r.cat} ${r.ser} ${r.alt}`.toLowerCase();
        if (tokens.every((t) => haystack.includes(t))) {
          nameMatches.push(r);
        }
      }
    }

    // Rule 4: If no exact or base match, use starts-with (limit 50)
    for (const r of exactMatches) matchedWithScore.push({ record: r, score: 0 });
    for (const r of baseMatches) matchedWithScore.push({ record: r, score: 1 });
    if (exactMatches.length === 0 && baseMatches.length === 0) {
      for (const r of startsWithMatches.slice(0, 50)) {
        matchedWithScore.push({ record: r, score: 2 });
      }
    } else {
      for (const r of startsWithMatches.slice(0, 25)) {
        matchedWithScore.push({ record: r, score: 3 });
      }
    }
    for (const r of altOrBeltMatches) matchedWithScore.push({ record: r, score: 4 });
    for (const r of nameMatches) matchedWithScore.push({ record: r, score: 5 });
  }

  // Group by Result group (Rule: Result group column)
  const groupMap = new Map<string, GroupedFinderResult>();

  for (const { record: r, score } of matchedWithScore) {
    const groupKey = `${r.slug}::${r.grp || r.bk || r.pn}`;
    const isShaft = r.cat === 'Linear Shafts & Supports' && r.pg.toLowerCase().includes('shaft');
    const isBelt = r.cat === 'V-Belts & Timing Belts';

    const variant: FinderVariant = {
      partNumber: r.pn,
      searchKey: r.sk,
      seal: r.seal,
      clearance: r.clr,
      otherCodes: r.oth,
      length: r.len,
      beltSection: r.belt,
      oldStockOnly: r.old === 1
    };

    const existing = groupMap.get(groupKey);
    if (!existing) {
      const displayTitle = isShaft && r.d !== null
        ? `${r.pg.replace(/s$/, '')} Ø${r.d}`
        : r.bd || r.pn;

      groupMap.set(groupKey, {
        id: groupKey,
        groupKey,
        displayTitle,
        baseDesignation: r.bd || r.pn,
        category: r.cat,
        productPage: r.pg,
        slug: r.slug,
        series: r.ser,
        searchBy: r.sb,
        d: r.d,
        D: r.D,
        B: r.B,
        lengths: r.len ? [r.len] : [],
        beltSection: r.belt,
        isShaft,
        isBelt,
        hasActiveStock: r.old === 0,
        hasOldStock: r.old === 1,
        variants: [variant],
        matchScore: score
      });
    } else {
      if (score < existing.matchScore) existing.matchScore = score;
      if (r.old === 0) existing.hasActiveStock = true;
      if (r.old === 1) existing.hasOldStock = true;
      if (r.len && !existing.lengths.includes(r.len)) {
        existing.lengths.push(r.len);
      }
      if (!existing.variants.some((v) => v.partNumber === variant.partNumber)) {
        existing.variants.push(variant);
      }
    }
  }

  const grouped = Array.from(groupMap.values());

  grouped.sort((a, b) => {
    if (rawQuery && a.matchScore !== b.matchScore) {
      return a.matchScore - b.matchScore;
    }
    if (hasDimFilter || !rawQuery) {
      const da = a.d ?? Number.MAX_SAFE_INTEGER;
      const db = b.d ?? Number.MAX_SAFE_INTEGER;
      if (da !== db) return da - db;
      const Da = a.D ?? Number.MAX_SAFE_INTEGER;
      const Db = b.D ?? Number.MAX_SAFE_INTEGER;
      if (Da !== Db) return Da - Db;
      const Ba = a.B ?? Number.MAX_SAFE_INTEGER;
      const Bb = b.B ?? Number.MAX_SAFE_INTEGER;
      if (Ba !== Bb) return Ba - Bb;
    }
    return a.displayTitle.localeCompare(b.displayTitle);
  });

  return grouped;
}

// Legacy compatibility exports for BearingSearch.tsx (Home page quick lookup)
export const bearingRecords: BearingRecord[] = [];

function toLegacyRecord(g: GroupedFinderResult): BearingRecord {
  const first = g.variants[0];
  return {
    id: g.id,
    partNumber: first?.partNumber || g.displayTitle,
    name: g.productPage,
    category: g.category,
    series: g.series || g.category,
    innerDiameter: g.d ?? 0,
    outerDiameter: g.D ?? 0,
    width: g.B ?? 0,
    dynamicLoadRating: 0,
    staticLoadRating: 0,
    slug: g.slug
  };
}

export function filterProducts(filters: BearingFilters): BearingRecord[] {
  if (!cachedDataset) return [];
  return searchFinderIndex(cachedDataset.records, filters).slice(0, 60).map(toLegacyRecord);
}

export function getProductSuggestions(query: string, limit = 8): BearingRecord[] {
  if (!cachedDataset || !query.trim()) return [];
  return searchFinderIndex(cachedDataset.records, {
    query,
    innerDiameter: { min: '', max: '' },
    outerDiameter: { min: '', max: '' },
    width: { min: '', max: '' }
  })
    .slice(0, limit)
    .map(toLegacyRecord);
}
