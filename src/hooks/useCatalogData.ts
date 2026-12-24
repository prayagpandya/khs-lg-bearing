import { useEffect, useMemo, useState } from 'react';
import {
  ALL_TREE_PRODUCTS,
  PRODUCT_CATEGORIES_TREE,
  type TreeCategory,
  type TreeProduct
} from '../data/productTree';

export interface DbCategory {
  id: string;
  name: string;
  code: string;
  brand?: string;
  description?: string;
  subcategories: Array<{ id: string; name: string }>;
}

export function useCatalogData() {
  const [products, setProducts] = useState<TreeProduct[]>(ALL_TREE_PRODUCTS);
  const [categories, setCategories] = useState<DbCategory[]>(() =>
    PRODUCT_CATEGORIES_TREE.map((c) => ({
      id: c.id,
      name: c.name,
      code: c.code,
      description: c.description,
      subcategories: c.subcategories.map((s) => ({ id: s.id, name: s.name }))
    }))
  );
  const [loadedFromDb, setLoadedFromDb] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [prodRes, catRes] = await Promise.all([
          fetch('/api/products'),
          fetch('/api/categories')
        ]);
        if (!prodRes.ok || !catRes.ok) return;
        const prodData = await prodRes.json();
        const catData = await catRes.json();
        if (!active) return;

        if (Array.isArray(prodData.products) && prodData.products.length > 0) {
          const khsProducts = prodData.products.filter(
            (p: TreeProduct) => !p.brand || p.brand === 'KHS-LG'
          );
          if (khsProducts.length > 0) {
            setProducts(khsProducts);
          }
        }
        if (Array.isArray(catData.categories) && catData.categories.length > 0) {
          const khsCategories = catData.categories.filter(
            (c: DbCategory) => !c.brand || c.brand === 'KHS-LG'
          );
          if (khsCategories.length > 0) {
            const staticDescById = new Map(
              PRODUCT_CATEGORIES_TREE.map((c) => [c.id, c.description])
            );
            setCategories(
              khsCategories.map((c: DbCategory) => ({
                ...c,
                description: c.description || staticDescById.get(c.id) || ''
              }))
            );
          }
        }
        setLoadedFromDb(true);
      } catch {
        // Fallback to static data if API is unavailable
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const categoriesTree: TreeCategory[] = useMemo(() => {
    return categories.map((cat) => ({
      id: cat.id,
      name: cat.name,
      code: cat.code,
      description: cat.description || '',
      subcategories: (cat.subcategories || []).map((sub) => ({
        id: sub.id,
        name: sub.name,
        description: '',
        products: products.filter(
          (p) => p.categoryId === cat.id && p.subcategoryId === sub.id
        )
      }))
    }));
  }, [categories, products]);

  return { products, categories, categoriesTree, loadedFromDb };
}
