import { useEffect, useMemo, useState } from 'react';
import type { TreeCategory, TreeProduct } from '../data/productTree';

export interface DbCategory {
  id: string;
  name: string;
  code: string;
  brand?: string;
  description?: string;
  subcategories: Array<{ id: string; name: string }>;
}

interface CatalogCache {
  allProducts: TreeProduct[];
  allCategories: DbCategory[];
  loadedFromDb: boolean;
}

let catalogCache: CatalogCache | null = null;
let inflightPromise: Promise<CatalogCache> | null = null;

export function invalidateCatalogCache() {
  catalogCache = null;
  inflightPromise = null;
}

async function fetchCatalogOnce(): Promise<CatalogCache> {
  if (catalogCache) return catalogCache;
  if (inflightPromise) return inflightPromise;

  inflightPromise = (async () => {
    try {
      const [prodRes, catRes] = await Promise.all([
        fetch('/api/products', { cache: 'no-store' }),
        fetch('/api/categories', { cache: 'no-store' })
      ]);
      if (!prodRes.ok || !catRes.ok) {
        return { allProducts: [], allCategories: [], loadedFromDb: true };
      }
      const [prodData, catData] = await Promise.all([
        prodRes.json(),
        catRes.json()
      ]);
      const result: CatalogCache = {
        allProducts: Array.isArray(prodData.products) ? prodData.products : [],
        allCategories: Array.isArray(catData.categories) ? catData.categories : [],
        loadedFromDb: true
      };
      catalogCache = result;
      return result;
    } catch {
      return { allProducts: [], allCategories: [], loadedFromDb: true };
    } finally {
      inflightPromise = null;
    }
  })();

  return inflightPromise;
}

export function useCatalogData() {
  const [cache, setCache] = useState<CatalogCache>(
    () => catalogCache ?? { allProducts: [], allCategories: [], loadedFromDb: false }
  );

  useEffect(() => {
    if (catalogCache) {
      if (!cache.loadedFromDb) {
        setCache(catalogCache);
      }
      return;
    }

    let active = true;
    fetchCatalogOnce().then((data) => {
      if (active) setCache(data);
    });
    return () => {
      active = false;
    };
  }, [cache.loadedFromDb]);

  const { allProducts, allCategories, loadedFromDb } = cache;

  const products = useMemo(
    () => allProducts.filter((p) => !p.brand || p.brand === 'KHS-LG'),
    [allProducts]
  );

  const categories = useMemo(
    () => allCategories.filter((c) => !c.brand || c.brand === 'KHS-LG'),
    [allCategories]
  );

  const categoriesTree: TreeCategory[] = useMemo(() => {
    return categories.map((cat) => {
      const catProducts = products.filter((p) => p.categoryId === cat.id);
      return {
        id: cat.id,
        name: cat.name,
        code: cat.code,
        description: cat.description || '',
        subcategories: [
          {
            id: cat.id,
            name: cat.name,
            description: '',
            products: catProducts
          }
        ]
      };
    });
  }, [categories, products]);

  return {
    allProducts,
    allCategories,
    products,
    categories,
    categoriesTree,
    loadedFromDb
  };
}
