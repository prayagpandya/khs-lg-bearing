import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2Icon,
  DatabaseIcon,
  Edit3Icon,
  EyeIcon,
  EyeOffIcon,
  LockIcon,
  LogOutIcon,
  PlusIcon,
  RefreshCwIcon,
  SearchIcon,
  Trash2Icon,
  XIcon
} from 'lucide-react';
import {
  ALL_TREE_PRODUCTS,
  PRODUCT_CATEGORIES_TREE,
  type TreeProduct
} from '../data/productTree';
import type { DbCategory } from '../hooks/useCatalogData';

const TOKEN_STORAGE_KEY = 'khs_lg_admin_token';

interface ProductFormState {
  id: string;
  name: string;
  code: string;
  categoryId: string;
  categoryName: string;
  subcategoryId: string;
  subcategoryName: string;
  short: string;
  description: string;
  motion: string;
  seriesText: string;
  applicationsText: string;
  featuresText: string;
  image: string;
  pdfUrl: string;
  pdfFileName: string;
  pdfTitle: string;
}

const DEFAULT_CAT = PRODUCT_CATEGORIES_TREE[0];
const DEFAULT_SUB = DEFAULT_CAT.subcategories[0];

const EMPTY_FORM: ProductFormState = {
  id: '',
  name: '',
  code: '',
  categoryId: DEFAULT_CAT.id,
  categoryName: DEFAULT_CAT.name,
  subcategoryId: DEFAULT_SUB.id,
  subcategoryName: DEFAULT_SUB.name,
  short: '',
  description: '',
  motion: '',
  seriesText: '',
  applicationsText: '',
  featuresText: '',
  image: '',
  pdfUrl: '',
  pdfFileName: '',
  pdfTitle: ''
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function AdminPanel() {
  const [token, setToken] = useState<string>(() =>
    typeof window !== 'undefined' ? sessionStorage.getItem(TOKEN_STORAGE_KEY) ?? '' : ''
  );
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [products, setProducts] = useState<TreeProduct[]>([]);
  const [categories, setCategories] = useState<DbCategory[]>([]);
  const [activeTab, setActiveTab] = useState<'products' | 'categories'>('products');
  const [loading, setLoading] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  // Category & Subcategory modal state
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [catForm, setCatForm] = useState<{
    id: string;
    name: string;
    code: string;
    subcategories: Array<{ id: string; name: string }>;
  }>({ id: '', name: '', code: '', subcategories: [] });
  const [newSubName, setNewSubName] = useState('');
  const [savingCat, setSavingCat] = useState(false);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        fetch('/api/products'),
        fetch('/api/categories')
      ]);
      const prodData = await prodRes.json();
      const catData = await catRes.json();
      if (!prodRes.ok) throw new Error(prodData.error || 'Failed to load products');
      setProducts(prodData.products || []);
      if (catRes.ok) {
        setCategories(catData.categories || []);
      }
    } catch (err) {
      setStatusMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to connect to MongoDB API'
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!token) return;
    fetchProducts();
  }, [token, fetchProducts]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Incorrect password');
        return;
      }
      sessionStorage.setItem(TOKEN_STORAGE_KEY, data.token);
      setToken(data.token);
      setPassword('');
    } catch {
      setAuthError('Cannot reach API server. Make sure `npm run server` is running.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken('');
    setProducts([]);
  };

  const handleSeedDatabase = async () => {
    setSeeding(true);
    setStatusMessage(null);
    try {
      const categories = PRODUCT_CATEGORIES_TREE.map((cat) => ({
        id: cat.id,
        name: cat.name,
        code: cat.code,
        subcategories: cat.subcategories.map((sub) => ({ id: sub.id, name: sub.name }))
      }));

      const res = await fetch('/api/admin/seed', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ products: ALL_TREE_PRODUCTS, categories })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to sync products');
      setStatusMessage({
        type: 'ok',
        text: `Synced ${data.productsSynced} products & ${data.categoriesSynced} categories to MongoDB.`
      });
      await fetchProducts();
    } catch (err) {
      setStatusMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Seed failed'
      });
    } finally {
      setSeeding(false);
    }
  };

  const openAddModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEditModal = (product: TreeProduct) => {
    setEditingId(product.id);
    setForm({
      id: product.id,
      name: product.name,
      code: product.code,
      categoryId: product.categoryId,
      categoryName: product.categoryName,
      subcategoryId: product.subcategoryId,
      subcategoryName: product.subcategoryName,
      short: product.short || '',
      description: product.description || '',
      motion: product.motion || '',
      seriesText: (product.series || []).join(', '),
      applicationsText: (product.applications || []).join(', '),
      featuresText: (product.features || []).join(', '),
      image: product.image || '',
      pdfUrl: product.pdfUrl || '',
      pdfFileName: product.pdfFileName || '',
      pdfTitle: product.pdfTitle || ''
    });
    setModalOpen(true);
  };

  const handleCategoryChange = (catId: string) => {
    const cat = PRODUCT_CATEGORIES_TREE.find((c) => c.id === catId);
    if (!cat) return;
    const firstSub = cat.subcategories[0];
    setForm((prev) => ({
      ...prev,
      categoryId: cat.id,
      categoryName: cat.name,
      subcategoryId: firstSub?.id ?? '',
      subcategoryName: firstSub?.name ?? ''
    }));
  };

  const handleSubcategoryChange = (subId: string) => {
    const cat = PRODUCT_CATEGORIES_TREE.find((c) => c.id === form.categoryId);
    const sub = cat?.subcategories.find((s) => s.id === subId);
    if (!sub) return;
    setForm((prev) => ({
      ...prev,
      subcategoryId: sub.id,
      subcategoryName: sub.name
    }));
  };

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMessage(null);

    const payload = {
      id: (form.id || slugify(form.name)).trim(),
      name: form.name.trim(),
      code: form.code.trim().toUpperCase(),
      categoryId: form.categoryId,
      categoryName: form.categoryName,
      subcategoryId: form.subcategoryId,
      subcategoryName: form.subcategoryName,
      short: form.short.trim(),
      description: form.description.trim(),
      motion: form.motion.trim(),
      series: form.seriesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      applications: form.applicationsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      features: form.featuresText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      image: form.image.trim(),
      pdfUrl: form.pdfUrl.trim() || null,
      pdfFileName: form.pdfFileName.trim() || null,
      pdfTitle: form.pdfTitle.trim() || null
    };

    try {
      const url = editingId ? `/api/products/${encodeURIComponent(editingId)}` : '/api/products';
      const method = editingId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save product');

      setModalOpen(false);
      setStatusMessage({
        type: 'ok',
        text: editingId
          ? `Updated "${payload.name}" successfully.`
          : `Added "${payload.name}" to MongoDB.`
      });
      await fetchProducts();
    } catch (err) {
      setStatusMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Save failed'
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProduct = async (product: TreeProduct) => {
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) return;
    setStatusMessage(null);
    try {
      const res = await fetch(`/api/products/${encodeURIComponent(product.id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete product');
      setStatusMessage({ type: 'ok', text: `Deleted "${product.name}".` });
      await fetchProducts();
    } catch (err) {
      setStatusMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Delete failed'
      });
    }
  };

  const openAddCategoryModal = () => {
    setEditingCatId(null);
    setCatForm({
      id: '',
      name: '',
      code: String(categories.length + 1).padStart(2, '0'),
      subcategories: []
    });
    setNewSubName('');
    setCatModalOpen(true);
  };

  const openEditCategoryModal = (cat: DbCategory) => {
    setEditingCatId(cat.id);
    setCatForm({
      id: cat.id,
      name: cat.name,
      code: cat.code,
      subcategories: [...(cat.subcategories || [])]
    });
    setNewSubName('');
    setCatModalOpen(true);
  };

  const handleAddSubcategoryToForm = () => {
    const trimmed = newSubName.trim();
    if (!trimmed) return;
    const subId = slugify(trimmed);
    if (catForm.subcategories.some((s) => s.id === subId)) return;
    setCatForm((prev) => ({
      ...prev,
      subcategories: [...prev.subcategories, { id: subId, name: trimmed }]
    }));
    setNewSubName('');
  };

  const handleRemoveSubcategoryFromForm = (subId: string) => {
    setCatForm((prev) => ({
      ...prev,
      subcategories: prev.subcategories.filter((s) => s.id !== subId)
    }));
  };

  const handleSaveCategory = async (e: FormEvent) => {
    e.preventDefault();
    setSavingCat(true);
    setStatusMessage(null);
    const payload = {
      id: (catForm.id || slugify(catForm.name)).trim(),
      name: catForm.name.trim(),
      code: catForm.code.trim(),
      subcategories: catForm.subcategories
    };
    try {
      const url = editingCatId
        ? `/api/categories/${encodeURIComponent(editingCatId)}`
        : '/api/categories';
      const method = editingCatId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save category');
      setCatModalOpen(false);
      setStatusMessage({
        type: 'ok',
        text: editingCatId
          ? `Updated category "${payload.name}".`
          : `Added category "${payload.name}".`
      });
      await fetchProducts();
    } catch (err) {
      setStatusMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Save category failed'
      });
    } finally {
      setSavingCat(false);
    }
  };

  const handleDeleteCategory = async (cat: DbCategory) => {
    if (!window.confirm(`Delete category "${cat.name}"?`)) return;
    setStatusMessage(null);
    try {
      const res = await fetch(`/api/categories/${encodeURIComponent(cat.id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete category');
      setStatusMessage({ type: 'ok', text: `Deleted category "${cat.name}".` });
      await fetchProducts();
    } catch (err) {
      setStatusMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Delete category failed'
      });
    }
  };

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (categoryFilter !== 'all' && p.categoryId !== categoryFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const hay = [p.name, p.code, p.categoryName, p.subcategoryName, ...(p.series || [])]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [products, categoryFilter, search]);

  // 1. Password Login Screen
  if (!token) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#05070B] px-4 py-12 text-white">
        <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#0B0F18] p-7 sm:p-9 shadow-2xl">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-signal/35 bg-signal/10 text-signal">
              <LockIcon className="h-5 w-5" aria-hidden />
            </div>
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-signal">
                KHS-LG Internal
              </p>
              <h1 className="font-display text-2xl font-bold uppercase tracking-wide text-white">
                Admin Panel
              </h1>
            </div>
          </div>

          <p className="mt-4 text-sm text-steel-300">
            Enter the admin password to manage KHS-LG products in MongoDB.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-password" className="mb-1.5 block text-xs font-medium text-steel-200">
                Admin Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password..."
                  required
                  autoFocus
                  className="w-full rounded-xl border border-white/15 bg-[#05070B] py-3 pl-4 pr-11 text-sm text-white placeholder:text-steel-500 focus:border-signal focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-steel-400 hover:text-signal"
                >
                  {showPassword ? <EyeOffIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {authError && (
              <p className="rounded-xl border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-400">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full rounded-xl bg-signal px-5 py-3 font-display text-sm font-bold uppercase tracking-wider text-ink-950 transition-colors hover:bg-signal-bright disabled:opacity-60"
            >
              {authLoading ? 'Verifying...' : 'Unlock Admin Panel'}
            </button>
          </form>
        </div>
      </main>
    );
  }

  // 2. Main Admin Dashboard (No Navbar, No Footer)
  return (
    <main className="min-h-screen bg-[#05070B] text-white">
      {/* Simple Top Bar */}
      <header className="sticky top-0 z-20 border-b border-white/10 bg-[#080B12]/95 px-5 py-4 backdrop-blur-md sm:px-8">
        <div className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img src="/khslogo-clean.webp" alt="KHS-LG" className="h-9 w-auto object-contain" />
            <div className="border-l border-white/15 pl-3">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-signal">
                Product Manager
              </p>
              <h1 className="font-display text-xl font-bold uppercase tracking-wide text-white">
                KHS-LG Admin Panel
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleSeedDatabase}
              disabled={seeding}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 font-display text-xs font-bold uppercase tracking-wider text-steel-200 transition-colors hover:border-signal hover:text-signal disabled:opacity-50"
            >
              <DatabaseIcon className="h-3.5 w-3.5 text-signal" />
              {seeding ? 'Syncing...' : 'Sync Default Products'}
            </button>

            <button
              type="button"
              onClick={activeTab === 'products' ? openAddModal : openAddCategoryModal}
              className="inline-flex items-center gap-2 rounded-xl bg-signal px-4 py-2.5 font-display text-xs font-bold uppercase tracking-wider text-ink-950 transition-colors hover:bg-signal-bright"
            >
              <PlusIcon className="h-4 w-4" />
              {activeTab === 'products' ? 'Add Product' : 'Add Category'}
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2.5 font-display text-xs font-bold uppercase tracking-wider text-steel-300 transition-colors hover:border-red-400/60 hover:text-red-400"
            >
              <LogOutIcon className="h-3.5 w-3.5" />
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1500px] px-5 py-8 sm:px-8">
        {/* Status Banner */}
        {statusMessage && (
          <div
            className={`mb-6 flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
              statusMessage.type === 'ok'
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                : 'border-red-500/40 bg-red-500/10 text-red-300'
            }`}
          >
            <span className="flex items-center gap-2">
              <CheckCircle2Icon className="h-4 w-4 shrink-0" />
              {statusMessage.text}
            </span>
            <button
              type="button"
              onClick={() => setStatusMessage(null)}
              className="text-current opacity-70 hover:opacity-100"
            >
              <XIcon className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Statistics Cards */}
        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-white/12 bg-[#0B0F18] p-5">
            <p className="font-mono text-[10px] uppercase tracking-wider text-steel-400">
              Total Products
            </p>
            <p className="mt-2 font-display text-3xl font-bold text-signal">{products.length}</p>
          </div>
          <div className="rounded-2xl border border-white/12 bg-[#0B0F18] p-5">
            <p className="font-mono text-[10px] uppercase tracking-wider text-steel-400">
              Total Categories
            </p>
            <p className="mt-2 font-display text-3xl font-bold text-white">
              {new Set(products.map((p) => p.categoryId)).size || PRODUCT_CATEGORIES_TREE.length}
            </p>
          </div>
          <div className="rounded-2xl border border-white/12 bg-[#0B0F18] p-5">
            <p className="font-mono text-[10px] uppercase tracking-wider text-steel-400">
              With Product Images
            </p>
            <p className="mt-2 font-display text-3xl font-bold text-white">
              {products.filter((p) => Boolean(p.image)).length}
            </p>
          </div>
          <div className="rounded-2xl border border-white/12 bg-[#0B0F18] p-5">
            <p className="font-mono text-[10px] uppercase tracking-wider text-steel-400">
              With PDF Brochures
            </p>
            <p className="mt-2 font-display text-3xl font-bold text-emerald-400">
              {products.filter((p) => Boolean(p.pdfUrl)).length}
            </p>
          </div>
        </div>

        {/* Tab Switcher: Products vs Categories & Subcategories */}
        <div className="mb-6 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('products')}
            className={`rounded-xl border px-5 py-2.5 font-display text-xs font-bold uppercase tracking-wider transition-colors ${
              activeTab === 'products'
                ? 'border-signal bg-signal text-ink-950'
                : 'border-white/15 bg-[#0B0F18] text-steel-300 hover:border-signal/60 hover:text-signal'
            }`}
          >
            Products ({products.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('categories')}
            className={`rounded-xl border px-5 py-2.5 font-display text-xs font-bold uppercase tracking-wider transition-colors ${
              activeTab === 'categories'
                ? 'border-signal bg-signal text-ink-950'
                : 'border-white/15 bg-[#0B0F18] text-steel-300 hover:border-signal/60 hover:text-signal'
            }`}
          >
            Categories &amp; Subcategories ({categories.length})
          </button>
        </div>

        {activeTab === 'categories' ? (
          <div className="grid gap-4 md:grid-cols-2">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="flex flex-col justify-between rounded-2xl border border-white/12 bg-[#0B0F18] p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="font-mono text-xs font-bold text-signal">{cat.code}</span>
                      <h3 className="mt-1 font-display text-xl font-bold uppercase text-white">
                        {cat.name}
                      </h3>
                      <p className="font-mono text-[11px] text-steel-400">{cat.id}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditCategoryModal(cat)}
                        className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/[0.04] px-2.5 py-1.5 text-xs font-medium text-steel-200 hover:border-signal hover:text-signal"
                      >
                        <Edit3Icon className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCategory(cat)}
                        className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/[0.04] px-2.5 py-1.5 text-xs font-medium text-steel-300 hover:border-red-400/60 hover:text-red-400"
                      >
                        <Trash2Icon className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 border-t border-white/10 pt-3">
                    <p className="mb-2 font-mono text-[10px] uppercase tracking-wider text-steel-400">
                      Subcategories ({cat.subcategories?.length || 0})
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {(cat.subcategories || []).map((sub) => (
                        <span
                          key={sub.id}
                          className="rounded-lg border border-white/10 bg-[#05070B] px-2.5 py-1 text-xs text-steel-200"
                        >
                          {sub.name}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <>
        {/* Filter & Search Bar */}
        <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-white/12 bg-[#0B0F18] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-steel-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products by name, code, category, or series..."
              className="w-full rounded-xl border border-white/15 bg-[#05070B] py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-steel-500 focus:border-signal focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-3">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-xl border border-white/15 bg-[#05070B] px-3.5 py-2.5 text-sm text-white focus:border-signal focus:outline-none"
            >
              <option value="all">All Categories ({products.length})</option>
              {PRODUCT_CATEGORIES_TREE.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={fetchProducts}
              title="Refresh list"
              className="rounded-xl border border-white/15 bg-[#05070B] p-2.5 text-steel-300 hover:border-signal hover:text-signal"
            >
              <RefreshCwIcon className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Products Table */}
        {loading && products.length === 0 ? (
          <div className="rounded-2xl border border-white/12 bg-[#0B0F18] p-12 text-center text-sm text-steel-400">
            Loading products from MongoDB...
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-2xl border border-white/12 bg-[#0B0F18] p-12 text-center">
            <p className="font-display text-2xl font-bold uppercase text-white">
              No Products in MongoDB Yet
            </p>
            <p className="mt-2 text-sm text-steel-400">
              Click <strong>Sync Default Products</strong> above to import all {ALL_TREE_PRODUCTS.length} KHS-LG products into MongoDB, or add a new product manually.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-white/12 bg-[#0B0F18]">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="border-b border-white/10 bg-white/[0.03] font-mono text-[10px] uppercase tracking-wider text-steel-400">
                <tr>
                  <th className="px-4 py-3.5">Product</th>
                  <th className="px-4 py-3.5">Code</th>
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Subcategory</th>
                  <th className="px-4 py-3.5">Brochure</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.07]">
                {filteredProducts.map((product) => (
                  <tr key={product.id} className="transition-colors hover:bg-white/[0.025]">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#05070B] p-1">
                          {product.image ? (
                            <img
                              src={product.image}
                              alt={product.name}
                              className="h-full w-full object-contain"
                            />
                          ) : (
                            <span className="text-[10px] text-steel-600">N/A</span>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-white">{product.name}</p>
                          <p className="truncate text-xs text-steel-400 max-w-xs">{product.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs font-bold text-signal">
                      {product.code}
                    </td>
                    <td className="px-4 py-3 text-steel-200">{product.categoryName}</td>
                    <td className="px-4 py-3 text-steel-400">{product.subcategoryName}</td>
                    <td className="px-4 py-3">
                      {product.pdfUrl ? (
                        <span className="rounded-full border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                          Linked
                        </span>
                      ) : (
                        <span className="text-xs text-steel-500">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(product)}
                          className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/[0.04] px-2.5 py-1.5 text-xs font-medium text-steel-200 hover:border-signal hover:text-signal"
                        >
                          <Edit3Icon className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(product)}
                          className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/[0.04] px-2.5 py-1.5 text-xs font-medium text-steel-300 hover:border-red-400/60 hover:text-red-400"
                        >
                          <Trash2Icon className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
          </>
        )}
      </div>

      {/* Add / Edit Category & Subcategories Modal */}
      {catModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="my-auto max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-white/15 bg-[#0B0F18] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h2 className="font-display text-2xl font-bold uppercase text-white">
                {editingCatId ? 'Edit Category' : 'Add New Category'}
              </h2>
              <button
                type="button"
                onClick={() => setCatModalOpen(false)}
                className="rounded-lg p-1.5 text-steel-400 hover:text-signal"
              >
                <XIcon className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCategory} className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-steel-200">
                    Category Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={catForm.name}
                    onChange={(e) => {
                      const name = e.target.value;
                      setCatForm((prev) => ({
                        ...prev,
                        name,
                        id: editingCatId ? prev.id : slugify(name)
                      }));
                    }}
                    className="w-full rounded-xl border border-white/15 bg-[#05070B] px-3.5 py-2.5 text-sm text-white focus:border-signal focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-steel-200">
                    Code *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 09"
                    value={catForm.code}
                    onChange={(e) => setCatForm((prev) => ({ ...prev, code: e.target.value }))}
                    className="w-full rounded-xl border border-white/15 bg-[#05070B] px-3.5 py-2.5 text-sm text-white focus:border-signal focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-steel-200">
                  Category ID *
                </label>
                <input
                  type="text"
                  required
                  disabled={Boolean(editingCatId)}
                  value={catForm.id}
                  onChange={(e) => setCatForm((prev) => ({ ...prev, id: slugify(e.target.value) }))}
                  className="w-full rounded-xl border border-white/15 bg-[#05070B] px-3.5 py-2.5 text-sm text-white disabled:opacity-60 focus:border-signal focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-steel-200">
                  Subcategories
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newSubName}
                    onChange={(e) => setNewSubName(e.target.value)}
                    placeholder="Add subcategory name..."
                    className="flex-1 rounded-xl border border-white/15 bg-[#05070B] px-3.5 py-2 text-sm text-white focus:border-signal focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddSubcategoryToForm}
                    className="rounded-xl border border-signal/50 bg-signal/15 px-4 py-2 font-display text-xs font-bold uppercase tracking-wider text-signal hover:bg-signal hover:text-ink-950"
                  >
                    Add
                  </button>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  {catForm.subcategories.map((sub) => (
                    <span
                      key={sub.id}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#05070B] px-2.5 py-1 text-xs text-steel-200"
                    >
                      {sub.name}
                      <button
                        type="button"
                        onClick={() => handleRemoveSubcategoryFromForm(sub.id)}
                        className="text-steel-400 hover:text-red-400"
                      >
                        <XIcon className="h-3.5 w-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setCatModalOpen(false)}
                  className="rounded-xl border border-white/15 px-5 py-2.5 font-display text-xs font-bold uppercase tracking-wider text-steel-300 hover:border-white/30"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingCat}
                  className="rounded-xl bg-signal px-6 py-2.5 font-display text-xs font-bold uppercase tracking-wider text-ink-950 hover:bg-signal-bright disabled:opacity-60"
                >
                  {savingCat ? 'Saving...' : editingCatId ? 'Save Category' : 'Create Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add / Edit Product Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="my-auto max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/15 bg-[#0B0F18] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h2 className="font-display text-2xl font-bold uppercase text-white">
                {editingId ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-steel-400 hover:text-signal"
              >
                <XIcon className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-steel-200">
                  Product Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => {
                    const name = e.target.value;
                    setForm((prev) => ({
                      ...prev,
                      name,
                      id: editingId ? prev.id : slugify(name)
                    }));
                  }}
                  className="w-full rounded-xl border border-white/15 bg-[#05070B] px-3.5 py-2.5 text-sm text-white focus:border-signal focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-steel-200">
                  Product Code *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. DGBB"
                  value={form.code}
                  onChange={(e) => setForm((prev) => ({ ...prev, code: e.target.value }))}
                  className="w-full rounded-xl border border-white/15 bg-[#05070B] px-3.5 py-2.5 text-sm text-white focus:border-signal focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-steel-200">
                  URL Slug / ID *
                </label>
                <input
                  type="text"
                  required
                  disabled={Boolean(editingId)}
                  value={form.id}
                  onChange={(e) => setForm((prev) => ({ ...prev, id: slugify(e.target.value) }))}
                  className="w-full rounded-xl border border-white/15 bg-[#05070B] px-3.5 py-2.5 text-sm text-white disabled:opacity-60 focus:border-signal focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-steel-200">
                  Motion Type
                </label>
                <input
                  type="text"
                  placeholder="e.g. Rotary High-Speed"
                  value={form.motion}
                  onChange={(e) => setForm((prev) => ({ ...prev, motion: e.target.value }))}
                  className="w-full rounded-xl border border-white/15 bg-[#05070B] px-3.5 py-2.5 text-sm text-white focus:border-signal focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-steel-200">Category *</label>
                <select
                  value={form.categoryId}
                  onChange={(e) => handleCategoryChange(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#05070B] px-3.5 py-2.5 text-sm text-white focus:border-signal focus:outline-none"
                >
                  {PRODUCT_CATEGORIES_TREE.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-steel-200">
                  Subcategory *
                </label>
                <select
                  value={form.subcategoryId}
                  onChange={(e) => handleSubcategoryChange(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#05070B] px-3.5 py-2.5 text-sm text-white focus:border-signal focus:outline-none"
                >
                  {(
                    PRODUCT_CATEGORIES_TREE.find((c) => c.id === form.categoryId)?.subcategories ||
                    []
                  ).map((sub) => (
                    <option key={sub.id} value={sub.id}>
                      {sub.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-steel-200">
                  Short Summary
                </label>
                <input
                  type="text"
                  value={form.short}
                  onChange={(e) => setForm((prev) => ({ ...prev, short: e.target.value }))}
                  className="w-full rounded-xl border border-white/15 bg-[#05070B] px-3.5 py-2.5 text-sm text-white focus:border-signal focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-steel-200">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                  className="w-full rounded-xl border border-white/15 bg-[#05070B] px-3.5 py-2.5 text-sm text-white focus:border-signal focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-steel-200">
                  Image Path / URL
                </label>
                <input
                  type="text"
                  placeholder="/assets/products/deep-groove-ball-bearing.webp"
                  value={form.image}
                  onChange={(e) => setForm((prev) => ({ ...prev, image: e.target.value }))}
                  className="w-full rounded-xl border border-white/15 bg-[#05070B] px-3.5 py-2.5 text-sm text-white focus:border-signal focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-steel-200">
                  Brochure PDF URL
                </label>
                <input
                  type="text"
                  placeholder="https://drive.google.com/..."
                  value={form.pdfUrl}
                  onChange={(e) => setForm((prev) => ({ ...prev, pdfUrl: e.target.value }))}
                  className="w-full rounded-xl border border-white/15 bg-[#05070B] px-3.5 py-2.5 text-sm text-white focus:border-signal focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-steel-200">
                  Series (comma separated)
                </label>
                <input
                  type="text"
                  placeholder="6000 Series, 6200 Series, 6300 Series"
                  value={form.seriesText}
                  onChange={(e) => setForm((prev) => ({ ...prev, seriesText: e.target.value }))}
                  className="w-full rounded-xl border border-white/15 bg-[#05070B] px-3.5 py-2.5 text-sm text-white focus:border-signal focus:outline-none"
                />
              </div>

              <div className="mt-2 flex justify-end gap-3 sm:col-span-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-white/15 px-5 py-2.5 font-display text-xs font-bold uppercase tracking-wider text-steel-300 hover:border-white/30"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-signal px-6 py-2.5 font-display text-xs font-bold uppercase tracking-wider text-ink-950 hover:bg-signal-bright disabled:opacity-60"
                >
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
