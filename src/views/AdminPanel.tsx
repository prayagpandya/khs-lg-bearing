import { FormEvent, Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BriefcaseIcon,
  Building2Icon,
  CheckCircle2Icon,
  ChevronDownIcon,
  ChevronRightIcon,
  DatabaseIcon,
  DownloadIcon,
  Edit3Icon,
  EyeIcon,
  EyeOffIcon,
  FileTextIcon,
  GraduationCapIcon,
  LockIcon,
  LogOutIcon,
  MailIcon,
  MapPinIcon,
  MenuIcon,
  PhoneIcon,
  PlusIcon,
  RefreshCwIcon,
  SearchIcon,
  Trash2Icon,
  UsersIcon,
  XIcon
} from 'lucide-react';
import type { TreeProduct } from '../data/productTree';
import type { ArticleBlock, BlogPost } from '../data/blog';
import { invalidateCatalogCache, type DbCategory } from '../hooks/useCatalogData';
import { invalidateBlogsCache } from '../hooks/useBlogsData';
import { invalidateJobsCache } from '../hooks/useJobsData';

const TOKEN_STORAGE_KEY = 'khs_lg_admin_token';

interface BlogSectionDraft {
  heading: string;
  blocks: ArticleBlock[];
}

function blocksToSections(content: ArticleBlock[]): BlogSectionDraft[] {
  const sections: BlogSectionDraft[] = [];
  let current: BlogSectionDraft = { heading: '', blocks: [] };

  for (const block of content) {
    if (block.type === 'heading' && block.level !== 3) {
      if (current.heading || current.blocks.length > 0) {
        sections.push(current);
      }
      current = { heading: block.text, blocks: [] };
    } else {
      current.blocks.push({ ...block });
    }
  }

  if (current.heading || current.blocks.length > 0) {
    sections.push(current);
  }

  return sections.length > 0
    ? sections
    : [{ heading: '', blocks: [{ type: 'paragraph', text: '' }] }];
}

function sectionsToBlocks(sections: BlogSectionDraft[]): ArticleBlock[] {
  const result: ArticleBlock[] = [];
  for (const sec of sections) {
    const title = sec.heading.trim();
    if (title) {
      result.push({ type: 'heading', text: title, level: 2 });
    }
    for (const block of sec.blocks) {
      if (block.type === 'list') {
        const items = block.items.map((i) => i.trim()).filter(Boolean);
        if (items.length > 0) {
          result.push({ type: 'list', ordered: Boolean(block.ordered), items });
        }
      } else if (block.type === 'table') {
        const headers = block.headers.map((h, idx) => h.trim() || `Column ${idx + 1}`);
        const rows = block.rows
          .map((row) => headers.map((_, idx) => (row[idx] ?? '').trim()))
          .filter((row) => row.some((cell) => cell.length > 0));
        if (headers.length > 0) {
          result.push({
            type: 'table',
            headers,
            rows: rows.length > 0 ? rows : [headers.map(() => '-')]
          });
        }
      } else if (block.text.trim()) {
        result.push({ ...block, text: block.text.trim() });
      }
    }
  }
  return result;
}

interface BlogPostRecord extends BlogPost {
  _id?: string;
  isPublished?: boolean;
}

interface BlogFormState extends Omit<BlogPostRecord, '_id' | 'content'> {
  sections: BlogSectionDraft[];
}

const EMPTY_BLOG_FORM: BlogFormState = {
  slug: '',
  title: '',
  category: 'Industrial Applications',
  date: new Date().toISOString().slice(0, 10),
  author: 'KHS-LG',
  readTime: '5 min read',
  excerpt: '',
  tags: [],
  image: '',
  sections: [{ heading: '', blocks: [{ type: 'paragraph', text: '' }] }],
  isPublished: true
};

interface DepartmentRecord {
  _id?: string;
  id: string;
  name: string;
}

interface JobOpeningRecord {
  _id?: string;
  id: string;
  title: string;
  location: string;
  department: string;
  type: string;
  overview: string;
  responsibilities: string[];
  requirements: string[];
  isActive: boolean;
  createdAt?: string;
}

const EMPTY_JOB_FORM: Omit<JobOpeningRecord, '_id' | 'id'> = {
  title: '',
  location: 'Mumbai HO',
  department: 'Sales',
  type: 'Full Time',
  overview: '',
  responsibilities: [''],
  requirements: [''],
  isActive: true
};

const DEFAULT_BRAND_OPTIONS = ['KHS-LG', 'IKO', 'WON ST', 'STIEBER', 'TPI', 'HIWIN'] as const;

interface BrandRecord {
  _id?: string;
  id: string;
  name: string;
  country?: string;
  partnershipRole?: string;
  isDefault?: boolean;
}

type LeadStatus = 'new' | 'contacted' | 'qualified' | 'quoted' | 'converted' | 'closed';

interface BrochureLeadRecord {
  _id: string;
  fullName: string;
  companyName: string;
  designation: string;
  email: string;
  mobile: string;
  city: string;
  message: string;
  productId: string;
  productName: string;
  brochureTitle: string;
  source: 'product_brochure' | 'catalogue_brochure';
  status: LeadStatus;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

const LEAD_STATUS_OPTIONS: Array<{
  value: LeadStatus;
  label: string;
  badgeClass: string;
}> = [
  { value: 'new', label: 'New', badgeClass: 'border-signal/50 bg-signal/15 text-signal' },
  {
    value: 'contacted',
    label: 'Contacted',
    badgeClass: 'border-sky-400/50 bg-sky-500/15 text-sky-300'
  },
  {
    value: 'qualified',
    label: 'Qualified',
    badgeClass: 'border-indigo-400/50 bg-indigo-500/15 text-indigo-300'
  },
  {
    value: 'quoted',
    label: 'Quoted',
    badgeClass: 'border-amber-400/50 bg-amber-500/15 text-amber-300'
  },
  {
    value: 'converted',
    label: 'Converted',
    badgeClass: 'border-emerald-400/50 bg-emerald-500/15 text-emerald-300'
  },
  {
    value: 'closed',
    label: 'Closed',
    badgeClass: 'border-white/20 bg-white/5 text-steel-300'
  }
];

type CandidateStatus =
  | 'applied'
  | 'shortlisted'
  | 'interviewed'
  | 'offered'
  | 'hired'
  | 'rejected';

interface CandidateRecord {
  _id: string;
  fullName: string;
  mobile: string;
  email: string;
  location: string;
  qualification: string;
  experience: string;
  currentCompany: string;
  resumeLink: string;
  cvFileName: string;
  cvMimeType: string;
  message: string;
  jobId: string;
  jobTitle: string;
  department: string;
  status: CandidateStatus;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

const CANDIDATE_STATUS_OPTIONS: Array<{
  value: CandidateStatus;
  label: string;
  badgeClass: string;
}> = [
  { value: 'applied', label: 'Applied', badgeClass: 'border-signal/50 bg-signal/15 text-signal' },
  {
    value: 'shortlisted',
    label: 'Shortlisted',
    badgeClass: 'border-sky-400/50 bg-sky-500/15 text-sky-300'
  },
  {
    value: 'interviewed',
    label: 'Interviewed',
    badgeClass: 'border-indigo-400/50 bg-indigo-500/15 text-indigo-300'
  },
  {
    value: 'offered',
    label: 'Offered',
    badgeClass: 'border-amber-400/50 bg-amber-500/15 text-amber-300'
  },
  {
    value: 'hired',
    label: 'Hired',
    badgeClass: 'border-emerald-400/50 bg-emerald-500/15 text-emerald-300'
  },
  {
    value: 'rejected',
    label: 'Rejected',
    badgeClass: 'border-red-400/50 bg-red-500/15 text-red-300'
  }
];

interface ProductFormState {
  id: string;
  name: string;
  code: string;
  brand: string;
  categoryId: string;
  categoryName: string;
  subcategoryId: string;
  subcategoryName: string;
  short: string;
  description: string;
  motion: string;
  series: string[];
  applications: string[];
  features: string[];
  image: string;
  pdfUrl: string;
  pdfFileName: string;
  pdfTitle: string;
  qualityStandard: string;
  availability: string;
}

const EMPTY_FORM: ProductFormState = {
  id: '',
  name: '',
  code: '',
  brand: 'KHS-LG',
  categoryId: '',
  categoryName: '',
  subcategoryId: '',
  subcategoryName: '',
  short: '',
  description: '',
  motion: '',
  series: [],
  applications: [],
  features: [],
  image: '',
  pdfUrl: '',
  pdfFileName: '',
  pdfTitle: '',
  qualityStandard: 'ISO 9001:2015 Certified',
  availability: 'Ready Stock & OEM Schedules'
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function formatExperience(value: string) {
  const trimmed = (value || '').trim();
  if (!trimmed) return '—';
  if (/^\d+(\.\d+)?$/.test(trimmed)) {
    return `${trimmed} ${Number(trimmed) === 1 ? 'Year' : 'Years'}`;
  }
  return trimmed;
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
  const [brands, setBrands] = useState<BrandRecord[]>([]);
  const [brandFormOpen, setBrandFormOpen] = useState(false);
  const [editingBrandId, setEditingBrandId] = useState<string | null>(null);
  const [brandForm, setBrandForm] = useState({ name: '', country: '', partnershipRole: '' });
  const [savingBrand, setSavingBrand] = useState(false);
  const [leads, setLeads] = useState<BrochureLeadRecord[]>([]);
  const [candidates, setCandidates] = useState<CandidateRecord[]>([]);
  const [jobOpenings, setJobOpenings] = useState<JobOpeningRecord[]>([]);
  const [blogs, setBlogs] = useState<BlogPostRecord[]>([]);
  const [departments, setDepartments] = useState<DepartmentRecord[]>([]);
  const [deptModalOpen, setDeptModalOpen] = useState(false);
  const [newDeptName, setNewDeptName] = useState('');
  const [savingDept, setSavingDept] = useState(false);
  const [adminMenuOpen, setAdminMenuOpen] = useState(false);
  const adminMenuRef = useRef<HTMLDivElement>(null);
  const jobFormRef = useRef<HTMLFormElement>(null);
  const blogFormRef = useRef<HTMLFormElement>(null);
  const [activeTab, setActiveTab] = useState<
    'products' | 'product-form' | 'categories' | 'brands' | 'leads' | 'candidates' | 'careers' | 'blogs'
  >('products');

  const brandOptions = useMemo(() => {
    const names = new Set<string>();
    if (brands.length > 0) {
      brands.forEach((b) => {
        if (b.name?.trim()) names.add(b.name.trim());
      });
    } else {
      DEFAULT_BRAND_OPTIONS.forEach((b) => names.add(b));
    }
    products.forEach((p) => {
      if (p.brand?.trim()) names.add(p.brand.trim());
    });
    categories.forEach((c) => {
      if (c.brand?.trim()) names.add(c.brand.trim());
    });
    return Array.from(names);
  }, [brands, products, categories]);
  const [jobFormOpen, setJobFormOpen] = useState(false);
  const [editingJobId, setEditingJobId] = useState<string | null>(null);
  const [jobForm, setJobForm] = useState<Omit<JobOpeningRecord, '_id' | 'id'>>(EMPTY_JOB_FORM);
  const [savingJob, setSavingJob] = useState(false);
  const [blogFormOpen, setBlogFormOpen] = useState(false);
  const [editingBlogSlug, setEditingBlogSlug] = useState<string | null>(null);
  const [blogForm, setBlogForm] = useState<BlogFormState>(EMPTY_BLOG_FORM);
  const [newBlogTag, setNewBlogTag] = useState('');
  const [savingBlog, setSavingBlog] = useState(false);
  const [expandedCategoryId, setExpandedCategoryId] = useState<string | null>(null);
  const [expandedJobId, setExpandedJobId] = useState<string | null>(null);
  const [expandedBlogSlug, setExpandedBlogSlug] = useState<string | null>(null);
  const [leadSearch, setLeadSearch] = useState('');
  const [leadStatusFilter, setLeadStatusFilter] = useState<'all' | LeadStatus>('all');
  const [leadNotesDraft, setLeadNotesDraft] = useState<Record<string, string>>({});
  const [expandedLeadId, setExpandedLeadId] = useState<string | null>(null);
  const [updatingLeadId, setUpdatingLeadId] = useState<string | null>(null);

  const [candidateSearch, setCandidateSearch] = useState('');
  const [candidateStatusFilter, setCandidateStatusFilter] = useState<'all' | CandidateStatus>('all');
  const [candidateRoleFilter, setCandidateRoleFilter] = useState<string>('all');
  const [candidateAfterDate, setCandidateAfterDate] = useState<string>('');
  const [candidateNotesDraft, setCandidateNotesDraft] = useState<Record<string, string>>({});
  const [expandedCandidateId, setExpandedCandidateId] = useState<string | null>(null);
  const [updatingCandidateId, setUpdatingCandidateId] = useState<string | null>(null);
  const [downloadingCvId, setDownloadingCvId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  const [search, setSearch] = useState('');
  const [brandFilter, setBrandFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [newSeriesInput, setNewSeriesInput] = useState('');
  const [newFeatureInput, setNewFeatureInput] = useState('');
  const [newApplicationInput, setNewApplicationInput] = useState('');
  const [saving, setSaving] = useState(false);

  // Category & Subcategory modal state
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [catBrandFilter, setCatBrandFilter] = useState('all');
  const [catForm, setCatForm] = useState<{
    id: string;
    name: string;
    code: string;
    brand: string;
    description: string;
    subcategories: Array<{ id: string; name: string }>;
  }>({ id: '', name: '', code: '', brand: 'KHS-LG', description: '', subcategories: [] });
  const [newSubName, setNewSubName] = useState('');
  const [savingCat, setSavingCat] = useState(false);

  const handleSessionExpired = useCallback(() => {
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken('');
    setAuthError('Session expired or admin password changed. Please sign in again.');
  }, []);

  const fetchProducts = useCallback(async () => {
    invalidateCatalogCache();
    invalidateBlogsCache();
    invalidateJobsCache();
    setLoading(true);
    try {
      const [verifyRes, prodRes, catRes, brandsRes, leadsRes, candRes, jobsRes, deptsRes, blogsRes] = await Promise.all([
        token
          ? fetch('/api/admin/verify', {
              headers: { Authorization: `Bearer ${token}` },
              cache: 'no-store'
            })
          : Promise.resolve(null),
        fetch('/api/products', { cache: 'no-store' }),
        fetch('/api/categories', { cache: 'no-store' }),
        fetch('/api/brands', { cache: 'no-store' }),
        token
          ? fetch('/api/leads', {
              headers: { Authorization: `Bearer ${token}` },
              cache: 'no-store'
            })
          : Promise.resolve(null),
        token
          ? fetch('/api/candidates', {
              headers: { Authorization: `Bearer ${token}` },
              cache: 'no-store'
            })
          : Promise.resolve(null),
        fetch('/api/jobs', { cache: 'no-store' }),
        fetch('/api/departments', { cache: 'no-store' }),
        fetch('/api/blogs', { cache: 'no-store' })
      ]);
      if (verifyRes && verifyRes.status === 401) {
        handleSessionExpired();
        return;
      }
      const prodData = await prodRes.json();
      const catData = await catRes.json();
      if (!prodRes.ok) throw new Error(prodData.error || 'Failed to load products');
      setProducts(prodData.products || []);
      if (catRes.ok) {
        setCategories(catData.categories || []);
      }
      if (leadsRes && leadsRes.ok) {
        const leadsData = await leadsRes.json();
        const fetchedLeads: BrochureLeadRecord[] = leadsData.leads || [];
        setLeads(fetchedLeads);
        setLeadNotesDraft(
          fetchedLeads.reduce<Record<string, string>>((acc, item) => {
            acc[item._id] = item.notes || '';
            return acc;
          }, {})
        );
      }
      if (candRes && candRes.ok) {
        const candData = await candRes.json();
        const fetchedCandidates: CandidateRecord[] = candData.candidates || [];
        setCandidates(fetchedCandidates);
        setCandidateNotesDraft(
          fetchedCandidates.reduce<Record<string, string>>((acc, item) => {
            acc[item._id] = item.notes || '';
            return acc;
          }, {})
        );
      }
      if (jobsRes && jobsRes.ok) {
        const jobsData = await jobsRes.json();
        setJobOpenings(jobsData.jobs || []);
      }
      if (deptsRes && deptsRes.ok) {
        const deptsData = await deptsRes.json();
        setDepartments(deptsData.departments || []);
      }
      if (blogsRes && blogsRes.ok) {
        const blogsData = await blogsRes.json();
        setBlogs(blogsData.blogs || []);
      }
      if (brandsRes && brandsRes.ok) {
        const brandsData = await brandsRes.json();
        setBrands(brandsData.brands || []);
      }
    } catch (err) {
      setStatusMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to connect to MongoDB API'
      });
    } finally {
      setLoading(false);
    }
  }, [token, handleSessionExpired]);

  useEffect(() => {
    if (!adminMenuOpen) return;
    const onPointerDown = (event: MouseEvent) => {
      if (adminMenuRef.current && !adminMenuRef.current.contains(event.target as Node)) {
        setAdminMenuOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setAdminMenuOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [adminMenuOpen]);

  useEffect(() => {
    if (!token) return;
    fetchProducts();
  }, [token, fetchProducts]);

  const openAddBrandForm = () => {
    setEditingBrandId(null);
    setBrandForm({ name: '', country: '', partnershipRole: '' });
    setBrandFormOpen(true);
  };

  const openEditBrandForm = (b: BrandRecord) => {
    setEditingBrandId(b.id);
    setBrandForm({
      name: b.name || '',
      country: b.country || '',
      partnershipRole: b.partnershipRole || ''
    });
    setBrandFormOpen(true);
  };

  const handleSaveBrand = async (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = brandForm.name.trim();
    if (!trimmedName) return;
    setSavingBrand(true);
    setStatusMessage(null);
    try {
      const url = editingBrandId
        ? `/api/brands/${encodeURIComponent(editingBrandId)}`
        : '/api/brands';
      const method = editingBrandId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          name: trimmedName,
          country: brandForm.country.trim(),
          partnershipRole: brandForm.partnershipRole.trim()
        })
      });
      const data = await res.json();
      if (res.status === 401) {
        handleSessionExpired();
        return;
      }
      if (!res.ok) throw new Error(data.error || 'Failed to save brand');

      setBrandFormOpen(false);
      setEditingBrandId(null);
      setBrandForm({ name: '', country: '', partnershipRole: '' });
      setStatusMessage({
        type: 'ok',
        text: editingBrandId
          ? `Updated brand "${trimmedName}" across products & categories.`
          : `Added brand "${trimmedName}". It is now available everywhere in the Admin Panel.`
      });
      await fetchProducts();
    } catch (err) {
      setStatusMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to save brand'
      });
    } finally {
      setSavingBrand(false);
    }
  };

  const handleDeleteBrand = async (b: BrandRecord) => {
    if (!window.confirm(`Delete brand "${b.name}"?`)) return;
    setStatusMessage(null);
    try {
      const res = await fetch(`/api/brands/${encodeURIComponent(b.id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.status === 401) {
        handleSessionExpired();
        return;
      }
      if (!res.ok) throw new Error(data.error || 'Failed to delete brand');
      setStatusMessage({ type: 'ok', text: `Deleted brand "${b.name}".` });
      await fetchProducts();
    } catch (err) {
      setStatusMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to delete brand'
      });
    }
  };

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
      const res = await fetch('/api/admin/seed', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({})
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to sync snapshot');
      setStatusMessage({
        type: 'ok',
        text: `Synced ${data.productsSynced} products, ${data.categoriesSynced} categories, ${data.jobsSynced ?? 0} openings & ${data.departmentsSynced ?? 0} departments from latest snapshot.`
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
    const firstCat = categories.find((c) => (c.brand || 'KHS-LG') === 'KHS-LG') || categories[0];
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      categoryId: firstCat?.id || '',
      categoryName: firstCat?.name || ''
    });
    setNewSeriesInput('');
    setNewFeatureInput('');
    setNewApplicationInput('');
    setActiveTab('product-form');
  };

  const openEditModal = (product: TreeProduct) => {
    setEditingId(product.id);
    setForm({
      id: product.id,
      name: product.name,
      code: product.code,
      brand: product.brand || 'KHS-LG',
      categoryId: product.categoryId,
      categoryName: product.categoryName,
      subcategoryId: product.subcategoryId,
      subcategoryName: product.subcategoryName,
      short: product.short || '',
      description: product.description || '',
      motion: product.motion || '',
      series: [...(product.series || [])],
      applications: [...(product.applications || [])],
      features: [...(product.features || [])],
      image: product.image || '',
      pdfUrl: product.pdfUrl || '',
      pdfFileName: product.pdfFileName || '',
      pdfTitle: product.pdfTitle || '',
      qualityStandard:
        !product.brand || product.brand === 'KHS-LG'
          ? product.qualityStandard || 'ISO 9001:2015 Certified'
          : product.qualityStandard || 'OEM Factory Standard',
      availability: product.availability || 'Ready Stock & OEM Schedules'
    });
    setNewSeriesInput('');
    setNewFeatureInput('');
    setNewApplicationInput('');
    setActiveTab('product-form');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addListItem = (
    key: 'series' | 'applications' | 'features',
    value: string,
    clearFn: (v: string) => void
  ) => {
    const trimmed = value.trim();
    if (!trimmed) return;
    setForm((prev) => ({
      ...prev,
      [key]: [...prev[key], trimmed]
    }));
    clearFn('');
  };

  const updateListItem = (
    key: 'series' | 'applications' | 'features',
    index: number,
    value: string
  ) => {
    setForm((prev) => {
      const next = [...prev[key]];
      next[index] = value;
      return { ...prev, [key]: next };
    });
  };

  const removeListItem = (key: 'series' | 'applications' | 'features', index: number) => {
    setForm((prev) => ({
      ...prev,
      [key]: prev[key].filter((_, i) => i !== index)
    }));
  };

  const availableCategories = useMemo(() => {
    const targetBrand = form.brand || 'KHS-LG';
    const brandMatches = categories.filter((c) => (c.brand || 'KHS-LG') === targetBrand);
    return brandMatches.length > 0 ? brandMatches : categories;
  }, [categories, form.brand]);

  const handleCategoryChange = (catId: string) => {
    const cat = availableCategories.find((c) => c.id === catId);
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
    const cat = availableCategories.find((c) => c.id === form.categoryId);
    const sub = cat?.subcategories.find((s) => s.id === subId);
    if (!sub) return;
    setForm((prev) => ({
      ...prev,
      subcategoryId: sub.id,
      subcategoryName: sub.name
    }));
  };

  const [uploadingPdf, setUploadingPdf] = useState(false);

  const handleProductPdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isPdf =
      file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      e.target.value = '';
      setStatusMessage({ type: 'err', text: 'Only .pdf files are allowed for brochures.' });
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      e.target.value = '';
      setStatusMessage({ type: 'err', text: 'PDF file must be 25 MB or smaller.' });
      return;
    }

    setUploadingPdf(true);
    setStatusMessage(null);
    try {
      const body = new FormData();
      body.append('file', file);
      const res = await fetch('/api/admin/upload-pdf', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`
        },
        body
      });
      const data = await res.json();
      if (res.status === 401) {
        handleSessionExpired();
        return;
      }
      if (!res.ok) throw new Error(data.error || 'Failed to upload PDF');

      setForm((prev) => ({
        ...prev,
        pdfUrl: data.pdfUrl || '',
        pdfFileName: data.pdfFileName || file.name,
        pdfTitle: prev.pdfTitle.trim() || data.pdfTitle || file.name.replace(/\.pdf$/i, '')
      }));
      setStatusMessage({
        type: 'ok',
        text: `Uploaded brochure "${file.name}". Click Save to persist changes.`
      });
    } catch (err) {
      setStatusMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'PDF upload failed'
      });
    } finally {
      setUploadingPdf(false);
      e.target.value = '';
    }
  };

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMessage(null);

    const payload = {
      id: (form.id || slugify(form.name)).trim(),
      name: form.name.trim(),
      code: form.code.trim().toUpperCase(),
      brand: form.brand || 'KHS-LG',
      categoryId: form.categoryId,
      categoryName: form.categoryName,
      subcategoryId: form.subcategoryId,
      subcategoryName: form.subcategoryName,
      short: form.short.trim(),
      description: form.description.trim(),
      motion: form.motion.trim(),
      series: form.series.map((s) => s.trim()).filter(Boolean),
      applications: form.applications.map((s) => s.trim()).filter(Boolean),
      features: form.features.map((s) => s.trim()).filter(Boolean),
      image: form.image.trim(),
      pdfUrl: form.pdfUrl.trim() || null,
      pdfFileName: form.pdfFileName.trim() || null,
      pdfTitle: form.pdfTitle.trim() || null,
      qualityStandard:
        form.brand === 'KHS-LG'
          ? form.qualityStandard.trim() || 'ISO 9001:2015 Certified'
          : form.qualityStandard.trim() || 'OEM Factory Standard',
      availability: form.availability.trim() || 'Ready Stock & OEM Schedules'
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
      if (res.status === 401) {
        handleSessionExpired();
        return;
      }
      if (!res.ok) throw new Error(data.error || 'Failed to save product');

      setActiveTab('products');
      setEditingId(null);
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
      if (res.status === 401) {
        handleSessionExpired();
        return;
      }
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
    const defaultBrand = catBrandFilter !== 'all' ? catBrandFilter : 'KHS-LG';
    const brandCatCount = categories.filter(
      (c) => (c.brand || 'KHS-LG') === defaultBrand
    ).length;
    setCatForm({
      id: '',
      name: '',
      code: String(brandCatCount + 1).padStart(2, '0'),
      brand: defaultBrand,
      description: '',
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
      brand: cat.brand || 'KHS-LG',
      description: cat.description || '',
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
      brand: catForm.brand || 'KHS-LG',
      description: catForm.description.trim().slice(0, 110),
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

  const handleAddDepartment = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newDeptName.trim();
    if (!trimmed) return;
    setSavingDept(true);
    setStatusMessage(null);
    try {
      const res = await fetch('/api/departments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ name: trimmed })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to add department');
      setNewDeptName('');
      setStatusMessage({ type: 'ok', text: `Added department "${data.department?.name || trimmed}".` });
      await fetchProducts();
    } catch (err) {
      setStatusMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to add department'
      });
    } finally {
      setSavingDept(false);
    }
  };

  const handleDeleteDepartment = async (dept: DepartmentRecord) => {
    if (!window.confirm(`Delete department "${dept.name}"?`)) return;
    setStatusMessage(null);
    try {
      const res = await fetch(`/api/departments/${encodeURIComponent(dept.id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete department');
      setStatusMessage({ type: 'ok', text: `Deleted department "${dept.name}".` });
      await fetchProducts();
    } catch (err) {
      setStatusMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to delete department'
      });
    }
  };

  const scrollToJobForm = () => {
    window.setTimeout(() => {
      jobFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const openCreateJobForm = () => {
    setEditingJobId(null);
    setJobForm({
      ...EMPTY_JOB_FORM,
      department: departments[0]?.name || EMPTY_JOB_FORM.department,
      responsibilities: [''],
      requirements: ['']
    });
    setJobFormOpen(true);
    scrollToJobForm();
  };

  const scrollToBlogForm = () => {
    window.setTimeout(() => {
      blogFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const openCreateBlogForm = () => {
    setEditingBlogSlug(null);
    setBlogForm({
      ...EMPTY_BLOG_FORM,
      date: new Date().toISOString().slice(0, 10),
      tags: [],
      sections: [{ heading: '', blocks: [{ type: 'paragraph', text: '' }] }]
    });
    setNewBlogTag('');
    setBlogFormOpen(true);
    scrollToBlogForm();
  };

  const openEditBlogForm = (post: BlogPostRecord) => {
    setEditingBlogSlug(post.slug);
    setBlogForm({
      slug: post.slug,
      title: post.title,
      category: post.category || 'Industrial Applications',
      date: post.date || new Date().toISOString().slice(0, 10),
      author: post.author || 'KHS-LG',
      readTime: post.readTime || '5 min read',
      excerpt: post.excerpt || '',
      tags: [...(post.tags || [])],
      image: post.image || '',
      sections: blocksToSections(Array.isArray(post.content) ? post.content : []),
      isPublished: post.isPublished !== false
    });
    setNewBlogTag('');
    setBlogFormOpen(true);
    scrollToBlogForm();
  };

  const handleBlogImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isWebp =
      file.type === 'image/webp' || file.name.toLowerCase().endsWith('.webp');
    if (!isWebp) {
      e.target.value = '';
      setStatusMessage({
        type: 'err',
        text: 'Only .webp image files are allowed.'
      });
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      e.target.value = '';
      setStatusMessage({ type: 'err', text: 'Blog cover image must be under 4 MB.' });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setBlogForm((prev) => ({ ...prev, image: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const addBlogSection = () => {
    setBlogForm((prev) => ({
      ...prev,
      sections: [
        ...prev.sections,
        { heading: '', blocks: [{ type: 'paragraph', text: '' }] }
      ]
    }));
  };

  const updateBlogSectionHeading = (secIdx: number, heading: string) => {
    setBlogForm((prev) => ({
      ...prev,
      sections: prev.sections.map((sec, i) => (i === secIdx ? { ...sec, heading } : sec))
    }));
  };

  const removeBlogSection = (secIdx: number) => {
    setBlogForm((prev) => ({
      ...prev,
      sections: prev.sections.filter((_, i) => i !== secIdx)
    }));
  };

  const addBlockToSection = (secIdx: number, type: ArticleBlock['type'], headingLevel: 2 | 3 = 3) => {
    setBlogForm((prev) => {
      let block: ArticleBlock;
      if (type === 'heading') block = { type: 'heading', text: '', level: headingLevel };
      else if (type === 'list') block = { type: 'list', ordered: false, items: [''] };
      else if (type === 'quote') block = { type: 'quote', text: '' };
      else if (type === 'table')
        block = { type: 'table', headers: ['Column 1', 'Column 2'], rows: [['', '']] };
      else block = { type: 'paragraph', text: '' };

      return {
        ...prev,
        sections: prev.sections.map((sec, i) =>
          i === secIdx ? { ...sec, blocks: [...sec.blocks, block] } : sec
        )
      };
    });
  };

  const updateSectionBlock = (secIdx: number, blockIdx: number, nextBlock: ArticleBlock) => {
    setBlogForm((prev) => ({
      ...prev,
      sections: prev.sections.map((sec, i) =>
        i === secIdx
          ? { ...sec, blocks: sec.blocks.map((b, j) => (j === blockIdx ? nextBlock : b)) }
          : sec
      )
    }));
  };

  const removeSectionBlock = (secIdx: number, blockIdx: number) => {
    setBlogForm((prev) => ({
      ...prev,
      sections: prev.sections.map((sec, i) =>
        i === secIdx ? { ...sec, blocks: sec.blocks.filter((_, j) => j !== blockIdx) } : sec
      )
    }));
  };

  const handleSaveBlog = async (e: FormEvent) => {
    e.preventDefault();
    setSavingBlog(true);
    setStatusMessage(null);
    try {
      const content = sectionsToBlocks(blogForm.sections);
      const payload = {
        slug: blogForm.slug.trim() || slugify(blogForm.title),
        title: blogForm.title,
        category: blogForm.category,
        date: blogForm.date,
        author: blogForm.author,
        readTime: blogForm.readTime,
        excerpt: blogForm.excerpt,
        tags: blogForm.tags.map((t) => t.trim()).filter(Boolean),
        image: blogForm.image,
        isPublished: blogForm.isPublished,
        content
      };
      const url = editingBlogSlug
        ? `/api/blogs/${encodeURIComponent(editingBlogSlug)}`
        : '/api/blogs';
      const res = await fetch(url, {
        method: editingBlogSlug ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save blog post');
      setBlogFormOpen(false);
      setEditingBlogSlug(null);
      setStatusMessage({
        type: 'ok',
        text: editingBlogSlug
          ? `Updated blog "${payload.title}".`
          : `Published new blog "${payload.title}".`
      });
      await fetchProducts();
    } catch (err) {
      setStatusMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Save blog failed'
      });
    } finally {
      setSavingBlog(false);
    }
  };

  const handleToggleBlogPublished = async (post: BlogPostRecord) => {
    setStatusMessage(null);
    try {
      const nextPub = post.isPublished === false;
      const res = await fetch(`/api/blogs/${encodeURIComponent(post.slug)}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ isPublished: nextPub })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update blog status');
      setBlogs((prev) =>
        prev.map((item) => (item.slug === post.slug ? { ...item, isPublished: nextPub } : item))
      );
      setStatusMessage({
        type: 'ok',
        text: `"${post.title}" is now ${nextPub ? 'Published' : 'Draft'}.`
      });
    } catch (err) {
      setStatusMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to update blog status'
      });
    }
  };

  const handleDeleteBlog = async (post: BlogPostRecord) => {
    if (!window.confirm(`Delete blog "${post.title}"?`)) return;
    setStatusMessage(null);
    try {
      const res = await fetch(`/api/blogs/${encodeURIComponent(post.slug)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete blog');
      setStatusMessage({ type: 'ok', text: `Deleted blog "${post.title}".` });
      await fetchProducts();
    } catch (err) {
      setStatusMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Delete blog failed'
      });
    }
  };

  const openEditJobForm = (job: JobOpeningRecord) => {
    setEditingJobId(job.id);
    setJobForm({
      title: job.title,
      location: job.location || 'Mumbai HO',
      department: job.department || 'Sales',
      type: job.type || 'Full Time',
      overview: job.overview || '',
      responsibilities: job.responsibilities.length ? [...job.responsibilities] : [''],
      requirements: job.requirements.length ? [...job.requirements] : [''],
      isActive: job.isActive !== false
    });
    setJobFormOpen(true);
    scrollToJobForm();
  };

  const handleSaveJob = async (e: FormEvent) => {
    e.preventDefault();
    setSavingJob(true);
    setStatusMessage(null);
    try {
      const payload = {
        ...jobForm,
        responsibilities: jobForm.responsibilities.map((r) => r.trim()).filter(Boolean),
        requirements: jobForm.requirements.map((r) => r.trim()).filter(Boolean)
      };
      const url = editingJobId
        ? `/api/jobs/${encodeURIComponent(editingJobId)}`
        : '/api/jobs';
      const res = await fetch(url, {
        method: editingJobId ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save job opening');
      setJobFormOpen(false);
      setEditingJobId(null);
      setStatusMessage({
        type: 'ok',
        text: editingJobId
          ? `Updated job opening "${payload.title}".`
          : `Added new job opening "${payload.title}".`
      });
      await fetchProducts();
    } catch (err) {
      setStatusMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Save job opening failed'
      });
    } finally {
      setSavingJob(false);
    }
  };

  const handleToggleJobActive = async (job: JobOpeningRecord) => {
    setStatusMessage(null);
    try {
      const res = await fetch(`/api/jobs/${encodeURIComponent(job.id)}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ isActive: !job.isActive })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update job status');
      setJobOpenings((prev) =>
        prev.map((item) => (item.id === job.id ? { ...item, isActive: !job.isActive } : item))
      );
      setStatusMessage({
        type: 'ok',
        text: `"${job.title}" is now ${!job.isActive ? 'Active' : 'Paused'}.`
      });
    } catch (err) {
      setStatusMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to update job status'
      });
    }
  };

  const handleDeleteJob = async (job: JobOpeningRecord) => {
    if (!window.confirm(`Delete job opening "${job.title}"?`)) return;
    setStatusMessage(null);
    try {
      const res = await fetch(`/api/jobs/${encodeURIComponent(job.id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete job opening');
      setStatusMessage({ type: 'ok', text: `Deleted job opening "${job.title}".` });
      await fetchProducts();
    } catch (err) {
      setStatusMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Delete job opening failed'
      });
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

  const handleLeadStatusChange = async (leadId: string, nextStatus: LeadStatus) => {
    setUpdatingLeadId(leadId);
    try {
      const res = await fetch(`/api/leads/${encodeURIComponent(leadId)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: nextStatus })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update lead status');
      setLeads((prev) => prev.map((l) => (l._id === leadId ? data.lead : l)));
      setStatusMessage({
        type: 'ok',
        text: `Lead status updated to "${nextStatus.toUpperCase()}".`
      });
    } catch (err) {
      setStatusMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Status update failed'
      });
    } finally {
      setUpdatingLeadId(null);
    }
  };

  const handleLeadNotesSave = async (leadId: string) => {
    setUpdatingLeadId(leadId);
    try {
      const res = await fetch(`/api/leads/${encodeURIComponent(leadId)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ notes: leadNotesDraft[leadId] ?? '' })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save lead notes');
      setLeads((prev) => prev.map((l) => (l._id === leadId ? data.lead : l)));
      setStatusMessage({ type: 'ok', text: 'Lead notes saved.' });
    } catch (err) {
      setStatusMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to save notes'
      });
    } finally {
      setUpdatingLeadId(null);
    }
  };

  const handleDeleteLead = async (lead: BrochureLeadRecord) => {
    if (!window.confirm(`Delete lead from "${lead.fullName}" (${lead.companyName})?`)) return;
    try {
      const res = await fetch(`/api/leads/${encodeURIComponent(lead._id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete lead');
      setLeads((prev) => prev.filter((l) => l._id !== lead._id));
      setStatusMessage({ type: 'ok', text: `Deleted lead from ${lead.fullName}.` });
    } catch (err) {
      setStatusMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Delete lead failed'
      });
    }
  };

  const newLeadsCount = useMemo(
    () => leads.filter((l) => l.status === 'new').length,
    [leads]
  );

  const filteredLeads = useMemo(() => {
    return leads.filter((l) => {
      if (leadStatusFilter !== 'all' && l.status !== leadStatusFilter) return false;
      if (leadSearch.trim()) {
        const q = leadSearch.trim().toLowerCase();
        const hay = [
          l.fullName,
          l.companyName,
          l.designation,
          l.email,
          l.mobile,
          l.city,
          l.productName,
          l.brochureTitle,
          l.message
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [leads, leadStatusFilter, leadSearch]);

  const handleCandidateStatusChange = async (
    candidateId: string,
    nextStatus: CandidateStatus
  ) => {
    setUpdatingCandidateId(candidateId);
    try {
      const res = await fetch(`/api/candidates/${encodeURIComponent(candidateId)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: nextStatus })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update candidate status');
      setCandidates((prev) =>
        prev.map((c) => (c._id === candidateId ? data.candidate : c))
      );
      setStatusMessage({
        type: 'ok',
        text: `Candidate status updated to "${nextStatus.toUpperCase()}".`
      });
    } catch (err) {
      setStatusMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Status update failed'
      });
    } finally {
      setUpdatingCandidateId(null);
    }
  };

  const handleCandidateNotesSave = async (candidateId: string) => {
    setUpdatingCandidateId(candidateId);
    try {
      const res = await fetch(`/api/candidates/${encodeURIComponent(candidateId)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ notes: candidateNotesDraft[candidateId] ?? '' })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save candidate notes');
      setCandidates((prev) =>
        prev.map((c) => (c._id === candidateId ? data.candidate : c))
      );
      setStatusMessage({ type: 'ok', text: 'Candidate notes saved.' });
    } catch (err) {
      setStatusMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to save notes'
      });
    } finally {
      setUpdatingCandidateId(null);
    }
  };

  const handleDeleteCandidate = async (candidate: CandidateRecord) => {
    if (!window.confirm(`Delete application from "${candidate.fullName}"?`)) return;
    try {
      const res = await fetch(`/api/candidates/${encodeURIComponent(candidate._id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete candidate');
      setCandidates((prev) => prev.filter((c) => c._id !== candidate._id));
      setStatusMessage({
        type: 'ok',
        text: `Deleted candidate application from ${candidate.fullName}.`
      });
    } catch (err) {
      setStatusMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Delete candidate failed'
      });
    }
  };

  const handleDownloadCv = async (candidate: CandidateRecord) => {
    setDownloadingCvId(candidate._id);
    try {
      const res = await fetch(`/api/candidates/${encodeURIComponent(candidate._id)}/cv`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData?.error || 'Failed to download CV PDF');
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download =
        candidate.cvFileName || `${candidate.fullName.replace(/\s+/g, '_')}_CV.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setStatusMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to download CV PDF'
      });
    } finally {
      setDownloadingCvId(null);
    }
  };

  const newCandidatesCount = useMemo(
    () => candidates.filter((c) => c.status === 'applied').length,
    [candidates]
  );

  const candidateRoleOptions = useMemo(() => {
    const roles = new Set<string>();
    jobOpenings.forEach((j) => {
      if (j.title?.trim()) roles.add(j.title.trim());
    });
    candidates.forEach((c) => {
      if (c.jobTitle?.trim()) roles.add(c.jobTitle.trim());
    });
    return Array.from(roles).sort((a, b) => a.localeCompare(b));
  }, [jobOpenings, candidates]);

  const filteredCandidates = useMemo(() => {
    const afterTime = candidateAfterDate
      ? new Date(`${candidateAfterDate}T00:00:00`).getTime()
      : null;

    return candidates.filter((c) => {
      if (candidateStatusFilter !== 'all' && c.status !== candidateStatusFilter) return false;
      if (candidateRoleFilter !== 'all' && (c.jobTitle || '').trim() !== candidateRoleFilter) {
        return false;
      }
      if (afterTime !== null && Number.isFinite(afterTime)) {
        const appliedAt = c.createdAt ? new Date(c.createdAt).getTime() : NaN;
        if (!Number.isFinite(appliedAt) || appliedAt < afterTime) return false;
      }
      if (candidateSearch.trim()) {
        const q = candidateSearch.trim().toLowerCase();
        const hay = [
          c.fullName,
          c.email,
          c.mobile,
          c.location,
          c.qualification,
          c.experience,
          c.currentCompany,
          c.jobTitle,
          c.department
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [candidates, candidateStatusFilter, candidateRoleFilter, candidateAfterDate, candidateSearch]);

  const filteredCategories = useMemo(() => {
    if (catBrandFilter === 'all') return categories;
    return categories.filter((c) => (c.brand || 'KHS-LG') === catBrandFilter);
  }, [categories, catBrandFilter]);

  const brandScopedProducts = useMemo(() => {
    if (brandFilter === 'all') return products;
    return products.filter((p) => (p.brand || 'KHS-LG') === brandFilter);
  }, [products, brandFilter]);

  const productFilterCategories = useMemo(() => {
    const baseCats =
      brandFilter === 'all'
        ? categories
        : categories.filter((c) => (c.brand || 'KHS-LG') === brandFilter);
    return baseCats.map((cat) => ({
      id: cat.id,
      name: cat.name,
      brand: cat.brand || 'KHS-LG',
      count: brandScopedProducts.filter((p) => p.categoryId === cat.id).length
    }));
  }, [categories, brandFilter, brandScopedProducts]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const productBrand = p.brand || 'KHS-LG';
      if (brandFilter !== 'all' && productBrand !== brandFilter) return false;
      if (categoryFilter !== 'all' && p.categoryId !== categoryFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const hay = [
          p.name,
          p.code,
          productBrand,
          p.categoryName,
          p.subcategoryName,
          ...(p.series || [])
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [products, brandFilter, categoryFilter, search]);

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
        {/* Manage Departments Modal */}
      {deptModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="my-auto w-full max-w-lg rounded-2xl border border-white/15 bg-[#0B0F18] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <h2 className="font-display text-xl font-bold uppercase text-white">
                  Manage Departments ({departments.length})
                </h2>
                <p className="mt-0.5 text-xs text-steel-400">
                  Add or remove departments available in the Careers opening form.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDeptModalOpen(false)}
                className="rounded-lg p-1.5 text-steel-400 hover:text-signal"
              >
                <XIcon className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAddDepartment} className="mt-5 flex items-center gap-2">
              <input
                type="text"
                placeholder="New department name..."
                value={newDeptName}
                onChange={(e) => setNewDeptName(e.target.value)}
                className="flex-1 rounded-xl border border-white/15 bg-[#05070B] px-3.5 py-2.5 text-sm text-white placeholder:text-steel-500 focus:border-signal focus:outline-none"
              />
              <button
                type="submit"
                disabled={savingDept || !newDeptName.trim()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-signal px-4 py-2.5 font-display text-xs font-bold uppercase tracking-wider text-ink-950 hover:bg-signal-bright disabled:opacity-50"
              >
                <PlusIcon className="h-4 w-4" />
                {savingDept ? 'Adding...' : 'Add'}
              </button>
            </form>

            <div className="mt-5 max-h-64 overflow-y-auto flex flex-wrap gap-2">
              {departments.map((dept) => (
                <span
                  key={dept.id}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/12 bg-[#05070B] px-3 py-1.5 text-xs text-steel-200"
                >
                  <span>{dept.name}</span>
                  <button
                    type="button"
                    onClick={() => handleDeleteDepartment(dept)}
                    aria-label={`Delete ${dept.name}`}
                    className="text-steel-400 hover:text-red-400"
                  >
                    <XIcon className="h-3.5 w-3.5" />
                  </button>
                </span>
              ))}
            </div>

            <div className="mt-6 flex justify-end border-t border-white/10 pt-4">
              <button
                type="button"
                onClick={() => setDeptModalOpen(false)}
                className="rounded-xl border border-white/15 px-5 py-2 font-display text-xs font-bold uppercase tracking-wider text-steel-200 hover:border-signal hover:text-signal"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
    );
  }

  // 2. Main Admin Dashboard (No Navbar, No Footer)
  return (
    <main className="min-h-screen bg-[#05070B] text-white">
      {/* Top Navbar with Navigation Tabs */}
      <header className="sticky top-0 z-20 border-b border-white/10 bg-[#080B12]/95 px-5 py-3.5 backdrop-blur-md sm:px-8">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 shrink-0">
            <img src="/khslogo-clean.webp" alt="KHS-LG" className="h-9 w-auto object-contain" />
            <div className="border-l border-white/15 pl-3">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-signal">
                Product Manager
              </p>
              <h1 className="font-display text-lg font-bold uppercase tracking-wide text-white sm:text-xl">
                KHS-LG Admin Panel
              </h1>
            </div>
          </div>

          {/* Primary Navbar Tabs */}
          <nav className="flex flex-wrap items-center gap-1.5" aria-label="Admin sections">
            <button
              type="button"
              onClick={() => setActiveTab('products')}
              className={`rounded-xl border px-3 py-2 font-display text-xs font-bold uppercase tracking-wider transition-colors ${
                activeTab === 'products' || activeTab === 'product-form'
                  ? 'border-signal bg-signal text-ink-950'
                  : 'border-white/15 bg-white/[0.04] text-steel-200 hover:border-signal/60 hover:text-signal'
              }`}
            >
              Products ({products.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('categories')}
              className={`rounded-xl border px-3 py-2 font-display text-xs font-bold uppercase tracking-wider transition-colors ${
                activeTab === 'categories'
                  ? 'border-signal bg-signal text-ink-950'
                  : 'border-white/15 bg-white/[0.04] text-steel-200 hover:border-signal/60 hover:text-signal'
              }`}
            >
              Categories ({categories.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('brands')}
              className={`rounded-xl border px-3 py-2 font-display text-xs font-bold uppercase tracking-wider transition-colors ${
                activeTab === 'brands'
                  ? 'border-signal bg-signal text-ink-950'
                  : 'border-white/15 bg-white/[0.04] text-steel-200 hover:border-signal/60 hover:text-signal'
              }`}
            >
              Brands ({brandOptions.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('leads')}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 font-display text-xs font-bold uppercase tracking-wider transition-colors ${
                activeTab === 'leads'
                  ? 'border-signal bg-signal text-ink-950'
                  : 'border-white/15 bg-white/[0.04] text-steel-200 hover:border-signal/60 hover:text-signal'
              }`}
            >
              <UsersIcon className="h-3.5 w-3.5" />
              Brochure Leads ({leads.length})
              {newLeadsCount > 0 && (
                <span
                  className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                    activeTab === 'leads'
                      ? 'bg-ink-950/20 text-ink-950'
                      : 'bg-signal/20 text-signal'
                  }`}
                >
                  {newLeadsCount} new
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('candidates')}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 font-display text-xs font-bold uppercase tracking-wider transition-colors ${
                activeTab === 'candidates'
                  ? 'border-signal bg-signal text-ink-950'
                  : 'border-white/15 bg-white/[0.04] text-steel-200 hover:border-signal/60 hover:text-signal'
              }`}
            >
              <UsersIcon className="h-3.5 w-3.5" />
              Candidates ({candidates.length})
              {newCandidatesCount > 0 && (
                <span
                  className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                    activeTab === 'candidates'
                      ? 'bg-ink-950/20 text-ink-950'
                      : 'bg-signal/20 text-signal'
                  }`}
                >
                  {newCandidatesCount} new
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('careers')}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 font-display text-xs font-bold uppercase tracking-wider transition-colors ${
                activeTab === 'careers'
                  ? 'border-signal bg-signal text-ink-950'
                  : 'border-white/15 bg-white/[0.04] text-steel-200 hover:border-signal/60 hover:text-signal'
              }`}
            >
              <BriefcaseIcon className="h-3.5 w-3.5" />
              Careers ({jobOpenings.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('blogs')}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 font-display text-xs font-bold uppercase tracking-wider transition-colors ${
                activeTab === 'blogs'
                  ? 'border-signal bg-signal text-ink-950'
                  : 'border-white/15 bg-white/[0.04] text-steel-200 hover:border-signal/60 hover:text-signal'
              }`}
            >
              <FileTextIcon className="h-3.5 w-3.5" />
              Blogs ({blogs.length})
            </button>
          </nav>

          {/* Hamburger Action Menu */}
          <div className="relative shrink-0" ref={adminMenuRef}>
            <button
              type="button"
              onClick={() => setAdminMenuOpen((prev) => !prev)}
              aria-expanded={adminMenuOpen}
              aria-label="Open admin actions menu"
              className="inline-flex items-center justify-center rounded-xl border border-white/15 bg-white/[0.04] p-2.5 text-steel-200 transition-colors hover:border-signal hover:text-signal"
            >
              {adminMenuOpen ? <XIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
            </button>

            {adminMenuOpen && (
              <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-white/15 bg-[#0B0F18] p-2 shadow-2xl z-30 space-y-1">
                <button
                  type="button"
                  onClick={() => {
                    setAdminMenuOpen(false);
                    fetchProducts();
                  }}
                  disabled={loading}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left font-display text-xs font-bold uppercase tracking-wider text-steel-100 transition-colors hover:bg-white/[0.06] hover:text-signal disabled:opacity-50"
                >
                  <RefreshCwIcon className={`h-4 w-4 text-signal ${loading ? 'animate-spin' : ''}`} />
                  {loading ? 'Refreshing...' : 'Refresh Data'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setAdminMenuOpen(false);
                    handleSeedDatabase();
                  }}
                  disabled={seeding}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left font-display text-xs font-bold uppercase tracking-wider text-steel-100 transition-colors hover:bg-white/[0.06] hover:text-signal disabled:opacity-50"
                >
                  <DatabaseIcon className="h-4 w-4 text-signal" />
                  {seeding ? 'Syncing...' : 'Sync Default'}
                </button>

                <div className="my-1 border-t border-white/10" />

                <button
                  type="button"
                  onClick={() => {
                    setAdminMenuOpen(false);
                    handleLogout();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left font-display text-xs font-bold uppercase tracking-wider text-red-300 transition-colors hover:bg-red-500/15 hover:text-red-200"
                >
                  <LogOutIcon className="h-4 w-4" />
                  Logout
                </button>
              </div>
            )}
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
        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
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
              {new Set(products.map((p) => p.categoryId)).size || categories.length}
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
          <button
            type="button"
            onClick={() => setActiveTab('leads')}
            className="rounded-2xl border border-white/12 bg-[#0B0F18] p-5 text-left transition-colors hover:border-signal/60"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="font-mono text-[10px] uppercase tracking-wider text-steel-400">
                Brochure Leads
              </p>
              {newLeadsCount > 0 && (
                <span className="rounded-full bg-signal/20 px-2 py-0.5 font-mono text-[10px] font-bold text-signal">
                  {newLeadsCount} NEW
                </span>
              )}
            </div>
            <p className="mt-2 font-display text-3xl font-bold text-white">{leads.length}</p>
          </button>
        </div>

        {activeTab === 'product-form' ? (
          <form onSubmit={handleSaveProduct} className="space-y-6">
            {/* Form Header Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/12 bg-[#0B0F18] p-6">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-signal">
                  {editingId ? 'Update Existing Product' : 'Create New Product'}
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold uppercase text-white sm:text-3xl">
                  {editingId ? form.name || 'Edit Product' : 'Add New Product'}
                </h2>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setActiveTab('products');
                  }}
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
            </div>

            {/* Section 1: Basic Info & Classification */}
            <div className="rounded-2xl border border-white/12 bg-[#0B0F18] p-6">
              <h3 className="mb-4 border-b border-white/10 pb-3 font-display text-lg font-bold uppercase tracking-wide text-signal">
                1. Basic Information &amp; Category
              </h3>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-steel-200">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Deep Groove Ball Bearings"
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
                  <label className="mb-1.5 block text-xs font-medium text-steel-200">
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
                  <label className="mb-1.5 block text-xs font-medium text-steel-200">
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
                  <label className="mb-1.5 block text-xs font-medium text-steel-200">
                    Brand *
                  </label>
                  <select
                    value={form.brand}
                    onChange={(e) => {
                      const nextBrand = e.target.value;
                      const brandCats = categories.filter(
                        (c) => (c.brand || 'KHS-LG') === nextBrand
                      );
                      const firstCat = brandCats[0];
                      const firstSub = firstCat?.subcategories?.[0];
                      setForm((prev) => ({
                        ...prev,
                        brand: nextBrand,
                        ...(firstCat
                          ? {
                              categoryId: firstCat.id,
                              categoryName: firstCat.name,
                              subcategoryId: firstSub?.id ?? '',
                              subcategoryName: firstSub?.name ?? ''
                            }
                          : {})
                      }));
                    }}
                    className="w-full rounded-xl border border-white/15 bg-[#05070B] px-3.5 py-2.5 text-sm text-white focus:border-signal focus:outline-none"
                  >
                    {brandOptions.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-steel-200">
                    Product Category *
                  </label>
                  <select
                    value={form.categoryId}
                    onChange={(e) => handleCategoryChange(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-[#05070B] px-3.5 py-2.5 text-sm text-white focus:border-signal focus:outline-none"
                  >
                    {availableCategories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-steel-200">
                    Short Summary
                  </label>
                  <input
                    type="text"
                    placeholder="One-line engineering summary"
                    value={form.short}
                    onChange={(e) => setForm((prev) => ({ ...prev, short: e.target.value }))}
                    className="w-full rounded-xl border border-white/15 bg-[#05070B] px-3.5 py-2.5 text-sm text-white focus:border-signal focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2 lg:col-span-3">
                  <label className="mb-1.5 block text-xs font-medium text-steel-200">
                    Full Technical Description
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Detailed description displayed on the product page..."
                    value={form.description}
                    onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                    className="w-full rounded-xl border border-white/15 bg-[#05070B] px-3.5 py-2.5 text-sm text-white focus:border-signal focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Section 2: Media, Brochure & Available Series */}
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-white/12 bg-[#0B0F18] p-6 space-y-4">
                <h3 className="border-b border-white/10 pb-3 font-display text-lg font-bold uppercase tracking-wide text-signal">
                  2. Image &amp; Brochure PDF
                </h3>
                <div className="flex items-start gap-4">
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl border border-white/12 bg-[#05070B] p-2">
                    {form.image ? (
                      <img
                        src={form.image}
                        alt="Preview"
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <span className="text-[10px] text-steel-500">Preview</span>
                    )}
                  </div>
                  <div className="flex-1">
                    <label className="mb-1.5 block text-xs font-medium text-steel-200">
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
                </div>

                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <label className="block text-xs font-medium text-steel-200">
                      Brochure PDF URL or Upload Local PDF
                    </label>
                    {form.pdfUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            pdfUrl: '',
                            pdfFileName: '',
                            pdfTitle: ''
                          }))
                        }
                        className="text-[11px] font-medium text-steel-400 hover:text-red-400"
                      >
                        Clear PDF
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    placeholder="https://drive.google.com/... or /assets/brochures/..."
                    value={form.pdfUrl}
                    onChange={(e) => setForm((prev) => ({ ...prev, pdfUrl: e.target.value }))}
                    className="w-full rounded-xl border border-white/15 bg-[#05070B] px-3.5 py-2.5 text-sm text-white focus:border-signal focus:outline-none"
                  />
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-signal/50 bg-signal/10 px-3.5 py-2 text-xs font-semibold text-signal transition-colors hover:bg-signal hover:text-ink-950">
                      <FileTextIcon className="h-3.5 w-3.5" aria-hidden />
                      <span>{uploadingPdf ? 'Uploading PDF...' : 'Upload Local PDF'}</span>
                      <input
                        type="file"
                        accept=".pdf,application/pdf"
                        onChange={handleProductPdfUpload}
                        disabled={uploadingPdf}
                        className="hidden"
                      />
                    </label>
                    {form.pdfFileName && (
                      <span className="truncate max-w-[240px] text-xs text-steel-300">
                        File: {form.pdfFileName}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Dynamic Available Series & Designations */}
              <div className="rounded-2xl border border-white/12 bg-[#0B0F18] p-6">
                <h3 className="mb-4 border-b border-white/10 pb-3 font-display text-lg font-bold uppercase tracking-wide text-signal">
                  3. Available Series &amp; Designations
                </h3>

                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="e.g. 6000 Series"
                    value={newSeriesInput}
                    onChange={(e) => setNewSeriesInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addListItem('series', newSeriesInput, setNewSeriesInput);
                      }
                    }}
                    className="flex-1 rounded-xl border border-white/15 bg-[#05070B] px-3.5 py-2.5 text-sm text-white focus:border-signal focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => addListItem('series', newSeriesInput, setNewSeriesInput)}
                    aria-label="Add series"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-signal px-4 py-2.5 font-display text-xs font-bold uppercase tracking-wider text-ink-950 hover:bg-signal-bright"
                  >
                    <PlusIcon className="h-4 w-4" />
                    Add
                  </button>
                </div>

                <div className="mt-4 space-y-2">
                  {form.series.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={item}
                        onChange={(e) => updateListItem('series', idx, e.target.value)}
                        className="flex-1 rounded-xl border border-white/12 bg-[#05070B] px-3 py-2 text-xs text-white focus:border-signal focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => removeListItem('series', idx)}
                        aria-label="Remove series"
                        className="rounded-lg border border-white/12 bg-white/[0.03] p-2 text-steel-400 hover:border-red-400/60 hover:text-red-400"
                      >
                        <XIcon className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                  {form.series.length === 0 && (
                    <p className="text-xs text-steel-500">
                      No series added yet. Type above and click + Add.
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Section 4: Key Design Features & Industrial Applications (with + buttons) */}
            <div className="grid gap-6 lg:grid-cols-2">
              {/* Key Design Features */}
              <div className="rounded-2xl border border-white/12 bg-[#0B0F18] p-6">
                <h3 className="mb-4 border-b border-white/10 pb-3 font-display text-lg font-bold uppercase tracking-wide text-signal">
                  4. Key Design Features
                </h3>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Add a key design feature..."
                    value={newFeatureInput}
                    onChange={(e) => setNewFeatureInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addListItem('features', newFeatureInput, setNewFeatureInput);
                      }
                    }}
                    className="flex-1 rounded-xl border border-white/15 bg-[#05070B] px-3.5 py-2.5 text-sm text-white focus:border-signal focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => addListItem('features', newFeatureInput, setNewFeatureInput)}
                    aria-label="Add feature"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-signal px-4 py-2.5 font-display text-xs font-bold uppercase tracking-wider text-ink-950 hover:bg-signal-bright"
                  >
                    <PlusIcon className="h-4 w-4" />
                    Add
                  </button>
                </div>

                <div className="mt-4 space-y-2.5">
                  {form.features.map((feat, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={feat}
                        onChange={(e) => updateListItem('features', idx, e.target.value)}
                        className="flex-1 rounded-xl border border-white/12 bg-[#05070B] px-3 py-2 text-xs text-white focus:border-signal focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => removeListItem('features', idx)}
                        aria-label="Remove feature"
                        className="rounded-lg border border-white/12 bg-white/[0.03] p-2 text-steel-400 hover:border-red-400/60 hover:text-red-400"
                      >
                        <XIcon className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                  {form.features.length === 0 && (
                    <p className="text-xs text-steel-500">
                      No features added yet. Type above and click + Add.
                    </p>
                  )}
                </div>
              </div>

              {/* Industrial Applications */}
              <div className="rounded-2xl border border-white/12 bg-[#0B0F18] p-6">
                <h3 className="mb-4 border-b border-white/10 pb-3 font-display text-lg font-bold uppercase tracking-wide text-signal">
                  5. Industrial Applications
                </h3>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Add an industrial application..."
                    value={newApplicationInput}
                    onChange={(e) => setNewApplicationInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addListItem('applications', newApplicationInput, setNewApplicationInput);
                      }
                    }}
                    className="flex-1 rounded-xl border border-white/15 bg-[#05070B] px-3.5 py-2.5 text-sm text-white focus:border-signal focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      addListItem('applications', newApplicationInput, setNewApplicationInput)
                    }
                    aria-label="Add application"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-signal px-4 py-2.5 font-display text-xs font-bold uppercase tracking-wider text-ink-950 hover:bg-signal-bright"
                  >
                    <PlusIcon className="h-4 w-4" />
                    Add
                  </button>
                </div>

                <div className="mt-4 space-y-2.5">
                  {form.applications.map((app, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={app}
                        onChange={(e) => updateListItem('applications', idx, e.target.value)}
                        className="flex-1 rounded-xl border border-white/12 bg-[#05070B] px-3 py-2 text-xs text-white focus:border-signal focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => removeListItem('applications', idx)}
                        aria-label="Remove application"
                        className="rounded-lg border border-white/12 bg-white/[0.03] p-2 text-steel-400 hover:border-red-400/60 hover:text-red-400"
                      >
                        <XIcon className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                  {form.applications.length === 0 && (
                    <p className="text-xs text-steel-500">
                      No applications added yet. Type above and click + Add.
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Section 6: Technical Supply Profile */}
            <div className="rounded-2xl border border-white/12 bg-[#0B0F18] p-6">
              <h3 className="mb-4 border-b border-white/10 pb-3 font-display text-lg font-bold uppercase tracking-wide text-signal">
                6. Technical Supply Profile
              </h3>
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-steel-200">
                    Motion Classification
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. High Speed Rotation"
                    value={form.motion}
                    onChange={(e) => setForm((prev) => ({ ...prev, motion: e.target.value }))}
                    className="w-full rounded-xl border border-white/15 bg-[#05070B] px-3.5 py-2.5 text-sm text-white focus:border-signal focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-steel-200">
                    Quality Standard
                  </label>
                  <input
                    type="text"
                    placeholder="ISO 9001:2015 Certified"
                    value={form.qualityStandard}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, qualityStandard: e.target.value }))
                    }
                    className="w-full rounded-xl border border-white/15 bg-[#05070B] px-3.5 py-2.5 text-sm text-white focus:border-signal focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-steel-200">
                    Availability
                  </label>
                  <input
                    type="text"
                    placeholder="Ready Stock & OEM Schedules"
                    value={form.availability}
                    onChange={(e) => setForm((prev) => ({ ...prev, availability: e.target.value }))}
                    className="w-full rounded-xl border border-white/15 bg-[#05070B] px-3.5 py-2.5 text-sm text-white focus:border-signal focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Bottom Action Bar */}
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setActiveTab('products');
                }}
                className="rounded-xl border border-white/15 px-6 py-3 font-display text-xs font-bold uppercase tracking-wider text-steel-300 hover:border-white/30"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-signal px-8 py-3 font-display text-xs font-bold uppercase tracking-wider text-ink-950 hover:bg-signal-bright disabled:opacity-60"
              >
                {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Product'}
              </button>
            </div>
          </form>
        ) : activeTab === 'categories' ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/12 bg-[#0B0F18] p-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-steel-400">
                  Catalog Hierarchy
                </p>
                <h2 className="mt-0.5 font-display text-xl font-bold uppercase text-white">
                  Categories ({categories.length})
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <select
                  aria-label="Filter categories by brand"
                  value={catBrandFilter}
                  onChange={(e) => setCatBrandFilter(e.target.value)}
                  className="rounded-xl border border-white/15 bg-[#05070B] px-3.5 py-2.5 text-sm text-white focus:border-signal focus:outline-none"
                >
                  <option value="all">All Brands ({categories.length})</option>
                  {brandOptions.map((b) => {
                    const count = categories.filter((c) => (c.brand || 'KHS-LG') === b).length;
                    return (
                      <option key={b} value={b}>
                        {b} ({count})
                      </option>
                    );
                  })}
                </select>
                <button
                  type="button"
                  onClick={openAddCategoryModal}
                  className="inline-flex items-center gap-2 rounded-xl bg-signal px-4 py-2.5 font-display text-xs font-bold uppercase tracking-wider text-ink-950 transition-colors hover:bg-signal-bright"
                >
                  <PlusIcon className="h-4 w-4" />
                  Add Category
                </button>
              </div>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-white/12 bg-[#0B0F18]">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="border-b border-white/10 bg-[#05070B]/80 font-mono text-[11px] uppercase tracking-wider text-steel-400">
                  <tr>
                    <th className="w-10 px-4 py-3.5" aria-label="Expand" />
                    <th className="px-4 py-3.5">Code</th>
                    <th className="px-4 py-3.5">Category</th>
                    <th className="px-4 py-3.5">Brand</th>
                    <th className="px-4 py-3.5">Products</th>
                    <th className="px-4 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/8">
                  {filteredCategories.map((cat) => {
                    const isExpanded = expandedCategoryId === cat.id;
                    const catProducts = products.filter(
                      (p) =>
                        p.categoryId === cat.id &&
                        (p.brand || 'KHS-LG') === (cat.brand || 'KHS-LG')
                    );

                    return (
                      <Fragment key={cat.id}>
                        <tr
                          onClick={() =>
                            setExpandedCategoryId((prev) => (prev === cat.id ? null : cat.id))
                          }
                          className={`cursor-pointer transition-colors ${
                            isExpanded ? 'bg-white/[0.04]' : 'hover:bg-white/[0.025]'
                          }`}
                        >
                          <td className="px-4 py-3.5 text-steel-400">
                            {isExpanded ? (
                              <ChevronDownIcon className="h-4 w-4 text-signal" />
                            ) : (
                              <ChevronRightIcon className="h-4 w-4" />
                            )}
                          </td>
                          <td className="px-4 py-3.5 font-mono text-xs font-bold text-signal">
                            {cat.code}
                          </td>
                          <td className="px-4 py-3.5">
                            <p className="font-display text-sm font-bold uppercase text-white">
                              {cat.name}
                            </p>
                            <p className="font-mono text-[11px] text-steel-400">{cat.id}</p>
                          </td>
                          <td className="px-4 py-3.5">
                            <span className="inline-flex rounded-md border border-white/15 bg-[#05070B] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-steel-200">
                              {cat.brand || 'KHS-LG'}
                            </span>
                          </td>
                          <td className="px-4 py-3.5">
                            <span className="inline-flex rounded-full border border-signal/35 bg-signal/10 px-2.5 py-0.5 font-mono text-[11px] font-bold text-signal">
                              {catProducts.length}{' '}
                              {catProducts.length === 1 ? 'Product' : 'Products'}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                            <div className="inline-flex items-center gap-2">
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
                          </td>
                        </tr>
                        {isExpanded && (
                          <tr className="bg-[#080B12]">
                            <td colSpan={6} className="px-6 py-4">
                              <div className="space-y-3">
                                {cat.description && (
                                  <p className="text-xs leading-relaxed text-steel-300">
                                    <span className="mr-2 font-mono text-[10px] uppercase tracking-wider text-steel-400">
                                      Description:
                                    </span>
                                    {cat.description}
                                  </p>
                                )}
                                <div>
                                  <p className="mb-2 font-mono text-[10px] uppercase tracking-wider text-steel-400">
                                    Products ({catProducts.length})
                                  </p>
                                  {catProducts.length === 0 ? (
                                    <p className="text-xs text-steel-500">
                                      No products assigned to this category yet.
                                    </p>
                                  ) : (
                                    <div className="flex flex-wrap gap-2">
                                      {catProducts.map((prod) => (
                                        <span
                                          key={prod.id}
                                          className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-[#05070B] px-3 py-1 text-xs text-steel-200"
                                        >
                                          <span className="text-signal">&bull;</span>
                                          {prod.name}
                                        </span>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : activeTab === 'leads' ? (
          <div className="space-y-5">
            {/* Leads Filter Bar */}
            <div className="rounded-2xl border border-white/12 bg-[#0B0F18] p-4 space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative flex-1 min-w-[240px]">
                  <SearchIcon className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-steel-400" />
                  <input
                    type="text"
                    value={leadSearch}
                    onChange={(e) => setLeadSearch(e.target.value)}
                    placeholder="Search leads by name, company, email, phone, city or brochure..."
                    className="w-full rounded-xl border border-white/15 bg-[#05070B] py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-steel-500 focus:border-signal focus:outline-none"
                  />
                </div>

                <button
                  type="button"
                  onClick={fetchProducts}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#05070B] px-3.5 py-2.5 text-xs font-semibold uppercase tracking-wider text-steel-200 hover:border-signal hover:text-signal"
                >
                  <RefreshCwIcon className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
                  Refresh
                </button>
              </div>

              {/* Lead Status Filter Pills */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setLeadStatusFilter('all')}
                  className={`rounded-lg border px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider transition-colors ${
                    leadStatusFilter === 'all'
                      ? 'border-signal bg-signal text-ink-950'
                      : 'border-white/15 bg-[#05070B] text-steel-300 hover:border-signal/60 hover:text-signal'
                  }`}
                >
                  All ({leads.length})
                </button>
                {LEAD_STATUS_OPTIONS.map((opt) => {
                  const count = leads.filter((l) => l.status === opt.value).length;
                  const active = leadStatusFilter === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setLeadStatusFilter(opt.value)}
                      className={`rounded-lg border px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider transition-colors ${
                        active
                          ? 'border-signal bg-signal text-ink-950'
                          : 'border-white/15 bg-[#05070B] text-steel-300 hover:border-signal/60 hover:text-signal'
                      }`}
                    >
                      {opt.label} ({count})
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Leads List */}
            {filteredLeads.length === 0 ? (
              <div className="rounded-2xl border border-white/12 bg-[#0B0F18] p-10 text-center">
                <UsersIcon className="mx-auto h-8 w-8 text-steel-500" />
                <p className="mt-3 font-display text-lg font-bold uppercase text-white">
                  No Brochure Leads Found
                </p>
                <p className="mt-1 text-xs text-steel-400">
                  {leads.length === 0
                    ? 'When visitors submit the brochure download form, their details will appear here.'
                    : 'Try adjusting your search or status filter.'}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-white/12 bg-[#0B0F18]">
                <table className="w-full min-w-[780px] text-left text-xs">
                  <thead className="border-b border-white/10 bg-[#080B12] font-mono text-[10px] uppercase tracking-wider text-steel-400">
                    <tr>
                      <th className="px-4 py-3.5">Lead / Company</th>
                      <th className="px-4 py-3.5">Phone / City</th>
                      <th className="px-4 py-3.5">Requested Brochure</th>
                      <th className="px-4 py-3.5">Date</th>
                      <th className="px-4 py-3.5">Status</th>
                      <th className="px-4 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/8">
                    {filteredLeads.map((lead) => {
                      const statusMeta =
                        LEAD_STATUS_OPTIONS.find((s) => s.value === lead.status) ||
                        LEAD_STATUS_OPTIONS[0];
                      const isExpanded = expandedLeadId === lead._id;
                      const notesChanged =
                        (leadNotesDraft[lead._id] ?? '') !== (lead.notes ?? '');

                      return (
                        <Fragment key={lead._id}>
                          <tr
                            onClick={() =>
                              setExpandedLeadId((cur) =>
                                cur === lead._id ? null : lead._id
                              )
                            }
                            className={`cursor-pointer transition-colors hover:bg-white/[0.03] ${
                              isExpanded ? 'bg-white/[0.03]' : ''
                            }`}
                          >
                            <td className="px-4 py-3.5">
                              <div className="flex items-center gap-2.5">
                                {isExpanded ? (
                                  <ChevronDownIcon className="h-4 w-4 shrink-0 text-signal" />
                                ) : (
                                  <ChevronRightIcon className="h-4 w-4 shrink-0 text-steel-400" />
                                )}
                                <div>
                                  <p className="font-display text-sm font-bold uppercase text-white">
                                    {lead.fullName}
                                  </p>
                                  <p className="text-[11px] text-steel-400">
                                    {lead.companyName}
                                    {lead.designation ? ` · ${lead.designation}` : ''}
                                  </p>
                                </div>
                              </div>
                            </td>

                            <td className="px-4 py-3.5">
                              <p className="font-mono text-xs text-steel-200">
                                {lead.mobile.startsWith('+')
                                  ? lead.mobile
                                  : `+91 ${lead.mobile}`}
                              </p>
                              <p className="text-[11px] text-steel-400">{lead.city}</p>
                            </td>

                            <td className="px-4 py-3.5">
                              <p className="font-medium text-white">{lead.productName}</p>
                              <p className="text-[11px] text-steel-400">
                                {lead.source === 'catalogue_brochure'
                                  ? 'Catalogue Page'
                                  : 'Product Page'}
                              </p>
                            </td>

                            <td className="px-4 py-3.5 font-mono text-[11px] text-steel-300">
                              {new Date(lead.createdAt).toLocaleDateString('en-IN', {
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric'
                              })}
                            </td>

                            <td className="px-4 py-3.5">
                              <select
                                aria-label={`Lead status for ${lead.fullName}`}
                                value={lead.status}
                                disabled={updatingLeadId === lead._id}
                                onClick={(e) => e.stopPropagation()}
                                onChange={(e) =>
                                  handleLeadStatusChange(
                                    lead._id,
                                    e.target.value as LeadStatus
                                  )
                                }
                                className={`rounded-full border px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider focus:outline-none disabled:opacity-50 ${statusMeta.badgeClass}`}
                              >
                                {LEAD_STATUS_OPTIONS.map((opt) => (
                                  <option
                                    key={opt.value}
                                    value={opt.value}
                                    className="bg-[#0B0F18] text-white"
                                  >
                                    {opt.label}
                                  </option>
                                ))}
                              </select>
                            </td>

                            <td className="px-4 py-3.5 text-right">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteLead(lead);
                                }}
                                className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/[0.04] px-2.5 py-1.5 text-xs font-medium text-steel-300 hover:border-red-400/60 hover:text-red-400"
                                title="Delete lead"
                              >
                                <Trash2Icon className="h-3.5 w-3.5" />
                                Delete
                              </button>
                            </td>
                          </tr>

                          {isExpanded && (
                            <tr className="bg-[#080B12]/70">
                              <td colSpan={6} className="px-6 py-5">
                                <div className="grid gap-5 md:grid-cols-3">
                                  <div className="space-y-1.5 text-xs">
                                    <p className="font-mono text-[10px] uppercase tracking-wider text-steel-400">
                                      Contact Details
                                    </p>
                                    <p className="flex items-center gap-2 text-steel-200">
                                      <MailIcon className="h-3.5 w-3.5 shrink-0 text-signal" />
                                      <span className="text-steel-400">Email:</span>
                                      <a
                                        href={`mailto:${lead.email}`}
                                        className="break-all underline-offset-2 hover:text-signal hover:underline"
                                      >
                                        {lead.email}
                                      </a>
                                    </p>
                                    <p className="flex items-center gap-2 text-steel-200">
                                      <PhoneIcon className="h-3.5 w-3.5 shrink-0 text-signal" />
                                      <span className="text-steel-400">Phone:</span>
                                      <a
                                        href={`tel:${lead.mobile.replace(/\s+/g, '')}`}
                                        className="underline-offset-2 hover:text-signal hover:underline"
                                      >
                                        {lead.mobile.startsWith('+')
                                          ? lead.mobile
                                          : `+91 ${lead.mobile}`}
                                      </a>
                                    </p>
                                    <p className="flex items-center gap-2 text-steel-200">
                                      <MapPinIcon className="h-3.5 w-3.5 shrink-0 text-signal" />
                                      <span className="text-steel-400">City:</span>
                                      {lead.city}
                                    </p>
                                    <p className="flex items-center gap-2 text-steel-300">
                                      <Building2Icon className="h-3.5 w-3.5 shrink-0 text-signal" />
                                      <span className="text-steel-400">Company:</span>
                                      {lead.companyName}
                                      {lead.designation ? ` · ${lead.designation}` : ''}
                                    </p>
                                  </div>

                                  <div className="space-y-1.5 text-xs">
                                    <p className="font-mono text-[10px] uppercase tracking-wider text-steel-400">
                                      Brochure &amp; Requirement
                                    </p>
                                    <p className="flex items-start gap-2 font-medium text-white">
                                      <FileTextIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-signal" />
                                      <span>
                                        <span className="font-normal text-steel-400">Brochure: </span>
                                        {lead.productName}
                                      </span>
                                    </p>
                                    {lead.brochureTitle &&
                                      lead.brochureTitle !== lead.productName && (
                                        <p className="pl-5 text-steel-400">
                                          {lead.brochureTitle}
                                        </p>
                                      )}
                                    <p className="pl-5 font-mono text-[10px] text-steel-400">
                                      Submitted:{' '}
                                      {new Date(lead.createdAt).toLocaleString('en-IN', {
                                        day: '2-digit',
                                        month: 'short',
                                        year: 'numeric',
                                        hour: '2-digit',
                                        minute: '2-digit'
                                      })}
                                    </p>
                                    {lead.message && (
                                      <div className="mt-2 rounded-lg border border-white/10 bg-[#05070B] px-3 py-2 text-steel-300">
                                        <span className="mb-0.5 block font-mono text-[10px] uppercase tracking-wider text-steel-400">
                                          Requirement / Message
                                        </span>
                                        {lead.message}
                                      </div>
                                    )}
                                  </div>

                                  <div className="space-y-1.5 text-xs">
                                    <label className="block font-mono text-[10px] uppercase tracking-wider text-steel-400">
                                      Internal Follow-up Notes
                                    </label>
                                    <div className="flex gap-2">
                                      <input
                                        type="text"
                                        value={leadNotesDraft[lead._id] ?? ''}
                                        onChange={(e) =>
                                          setLeadNotesDraft((prev) => ({
                                            ...prev,
                                            [lead._id]: e.target.value
                                          }))
                                        }
                                        placeholder="Add call notes, quote ref, follow-up date..."
                                        className="flex-1 rounded-xl border border-white/15 bg-[#05070B] px-3 py-2 text-xs text-white placeholder:text-steel-500 focus:border-signal focus:outline-none"
                                      />
                                      {notesChanged && (
                                        <button
                                          type="button"
                                          disabled={updatingLeadId === lead._id}
                                          onClick={() => handleLeadNotesSave(lead._id)}
                                          className="rounded-xl bg-signal px-3.5 py-2 font-display text-[11px] font-bold uppercase tracking-wider text-ink-950 hover:bg-signal-bright disabled:opacity-50"
                                        >
                                          Save
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </td>
                            </tr>
                          )}
                        </Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : activeTab === 'candidates' ? (
          <div className="space-y-5">
            {/* Candidates Filter Bar */}
            <div className="space-y-4 rounded-2xl border border-white/12 bg-[#0B0F18] p-4">
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative min-w-[240px] flex-1">
                  <SearchIcon className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-steel-400" />
                  <input
                    type="text"
                    value={candidateSearch}
                    onChange={(e) => setCandidateSearch(e.target.value)}
                    placeholder="Search candidates by name, job title, qualification, location, email or phone..."
                    className="w-full rounded-xl border border-white/15 bg-[#05070B] py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-steel-500 focus:border-signal focus:outline-none"
                  />
                </div>

                <select
                  aria-label="Filter by role or opening"
                  value={candidateRoleFilter}
                  onChange={(e) => setCandidateRoleFilter(e.target.value)}
                  className="rounded-xl border border-white/15 bg-[#05070B] px-3.5 py-2.5 text-sm text-white focus:border-signal focus:outline-none"
                >
                  <option value="all">All Roles / Openings ({candidates.length})</option>
                  {candidateRoleOptions.map((role) => {
                    const count = candidates.filter((c) => (c.jobTitle || '').trim() === role).length;
                    return (
                      <option key={role} value={role}>
                        {role} ({count})
                      </option>
                    );
                  })}
                </select>

                <label className="flex items-center gap-2 rounded-xl border border-white/15 bg-[#05070B] px-3 py-2 text-xs text-steel-300">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-steel-400">
                    After Date:
                  </span>
                  <input
                    type="date"
                    aria-label="Applied after date"
                    value={candidateAfterDate}
                    onChange={(e) => setCandidateAfterDate(e.target.value)}
                    className="bg-transparent text-xs text-white focus:outline-none [color-scheme:dark]"
                  />
                </label>

                {(candidateRoleFilter !== 'all' || candidateAfterDate || candidateSearch) && (
                  <button
                    type="button"
                    onClick={() => {
                      setCandidateRoleFilter('all');
                      setCandidateAfterDate('');
                      setCandidateSearch('');
                    }}
                    className="rounded-xl border border-white/15 bg-[#05070B] px-3 py-2.5 text-xs font-semibold uppercase tracking-wider text-steel-300 hover:border-signal hover:text-signal"
                  >
                    Clear
                  </button>
                )}

                <button
                  type="button"
                  onClick={fetchProducts}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#05070B] px-3.5 py-2.5 text-xs font-semibold uppercase tracking-wider text-steel-200 hover:border-signal hover:text-signal"
                >
                  <RefreshCwIcon className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
                  Refresh
                </button>
              </div>

              {/* Candidate Status Filter Pills */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCandidateStatusFilter('all')}
                  className={`rounded-lg border px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider transition-colors ${
                    candidateStatusFilter === 'all'
                      ? 'border-signal bg-signal text-ink-950'
                      : 'border-white/15 bg-[#05070B] text-steel-300 hover:border-signal/60 hover:text-signal'
                  }`}
                >
                  All ({candidates.length})
                </button>
                {CANDIDATE_STATUS_OPTIONS.map((opt) => {
                  const count = candidates.filter((c) => c.status === opt.value).length;
                  const active = candidateStatusFilter === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setCandidateStatusFilter(opt.value)}
                      className={`rounded-lg border px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider transition-colors ${
                        active
                          ? 'border-signal bg-signal text-ink-950'
                          : 'border-white/15 bg-[#05070B] text-steel-300 hover:border-signal/60 hover:text-signal'
                      }`}
                    >
                      {opt.label} ({count})
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Candidates Table */}
            {filteredCandidates.length === 0 ? (
              <div className="rounded-2xl border border-white/12 bg-[#0B0F18] p-10 text-center">
                <BriefcaseIcon className="mx-auto h-8 w-8 text-steel-500" />
                <p className="mt-3 font-display text-lg font-bold uppercase text-white">
                  No Candidate Applications Found
                </p>
                <p className="mt-1 text-xs text-steel-400">
                  {candidates.length === 0
                    ? 'When applicants submit the Careers form, their profiles and CVs will appear here.'
                    : 'Try adjusting your search or status filter.'}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-white/12 bg-[#0B0F18]">
                <table className="w-full min-w-[820px] text-left text-xs">
                  <thead className="border-b border-white/10 bg-[#080B12] font-mono text-[10px] uppercase tracking-wider text-steel-400">
                    <tr>
                      <th className="px-4 py-3.5">Candidate / Applied Role</th>
                      <th className="px-4 py-3.5">Phone / Location</th>
                      <th className="px-4 py-3.5">Qualification &amp; Exp</th>
                      <th className="px-4 py-3.5">Applied Date</th>
                      <th className="px-4 py-3.5">Status</th>
                      <th className="px-4 py-3.5 text-right">CV &amp; Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/8">
                    {filteredCandidates.map((cand) => {
                      const statusMeta =
                        CANDIDATE_STATUS_OPTIONS.find((s) => s.value === cand.status) ||
                        CANDIDATE_STATUS_OPTIONS[0];
                      const isExpanded = expandedCandidateId === cand._id;
                      const notesChanged =
                        (candidateNotesDraft[cand._id] ?? '') !== (cand.notes ?? '');

                      return (
                        <Fragment key={cand._id}>
                          <tr
                            onClick={() =>
                              setExpandedCandidateId((cur) =>
                                cur === cand._id ? null : cand._id
                              )
                            }
                            className={`cursor-pointer transition-colors hover:bg-white/[0.03] ${
                              isExpanded ? 'bg-white/[0.03]' : ''
                            }`}
                          >
                            <td className="px-4 py-3.5">
                              <div className="flex items-center gap-2.5">
                                {isExpanded ? (
                                  <ChevronDownIcon className="h-4 w-4 shrink-0 text-signal" />
                                ) : (
                                  <ChevronRightIcon className="h-4 w-4 shrink-0 text-steel-400" />
                                )}
                                <div>
                                  <p className="font-display text-sm font-bold uppercase text-white">
                                    {cand.fullName}
                                  </p>
                                  <p className="text-[11px] text-signal">
                                    {cand.jobTitle}
                                    {cand.department ? ` · ${cand.department}` : ''}
                                  </p>
                                </div>
                              </div>
                            </td>

                            <td className="px-4 py-3.5">
                              <p className="font-mono text-xs text-steel-200">{cand.mobile}</p>
                              <p className="text-[11px] text-steel-400">
                                {cand.location || '—'}
                              </p>
                            </td>

                            <td className="px-4 py-3.5">
                              <p className="font-medium text-white">
                                <span className="font-normal text-steel-400">Qual: </span>
                                {cand.qualification || '—'}
                              </p>
                              <p className="text-[11px] text-steel-300">
                                <span className="text-steel-400">Exp: </span>
                                {formatExperience(cand.experience)}
                              </p>
                            </td>

                            <td className="px-4 py-3.5 font-mono text-[11px] text-steel-300">
                              {new Date(cand.createdAt).toLocaleDateString('en-IN', {
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric'
                              })}
                            </td>

                            <td className="px-4 py-3.5">
                              <select
                                aria-label={`Candidate status for ${cand.fullName}`}
                                value={cand.status}
                                disabled={updatingCandidateId === cand._id}
                                onClick={(e) => e.stopPropagation()}
                                onChange={(e) =>
                                  handleCandidateStatusChange(
                                    cand._id,
                                    e.target.value as CandidateStatus
                                  )
                                }
                                className={`rounded-full border px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider focus:outline-none disabled:opacity-50 ${statusMeta.badgeClass}`}
                              >
                                {CANDIDATE_STATUS_OPTIONS.map((opt) => (
                                  <option
                                    key={opt.value}
                                    value={opt.value}
                                    className="bg-[#0B0F18] text-white"
                                  >
                                    {opt.label}
                                  </option>
                                ))}
                              </select>
                            </td>

                            <td className="px-4 py-3.5 text-right">
                              <div className="inline-flex items-center gap-2">
                                {cand.cvFileName && (
                                  <button
                                    type="button"
                                    disabled={downloadingCvId === cand._id}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleDownloadCv(cand);
                                    }}
                                    className="inline-flex items-center gap-1 rounded-lg border border-signal/40 bg-signal/10 px-2.5 py-1.5 text-xs font-semibold text-signal hover:bg-signal hover:text-ink-950 disabled:opacity-50"
                                    title={`Download ${cand.cvFileName}`}
                                  >
                                    <DownloadIcon className="h-3.5 w-3.5" />
                                    {downloadingCvId === cand._id ? 'Loading...' : 'CV PDF'}
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteCandidate(cand);
                                  }}
                                  className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/[0.04] px-2.5 py-1.5 text-xs font-medium text-steel-300 hover:border-red-400/60 hover:text-red-400"
                                  title="Delete candidate"
                                >
                                  <Trash2Icon className="h-3.5 w-3.5" />
                                  Delete
                                </button>
                              </div>
                            </td>
                          </tr>

                          {isExpanded && (
                            <tr className="bg-[#080B12]/70">
                              <td colSpan={6} className="px-6 py-5">
                                <div className="grid gap-5 md:grid-cols-3">
                                  <div className="space-y-1.5 text-xs">
                                    <p className="font-mono text-[10px] uppercase tracking-wider text-steel-400">
                                      Contact &amp; Current Company
                                    </p>
                                    <p className="flex items-center gap-2 text-steel-200">
                                      <MailIcon className="h-3.5 w-3.5 shrink-0 text-signal" />
                                      <span className="text-steel-400">Email:</span>
                                      <a
                                        href={`mailto:${cand.email}`}
                                        className="break-all underline-offset-2 hover:text-signal hover:underline"
                                      >
                                        {cand.email}
                                      </a>
                                    </p>
                                    <p className="flex items-center gap-2 text-steel-200">
                                      <PhoneIcon className="h-3.5 w-3.5 shrink-0 text-signal" />
                                      <span className="text-steel-400">Phone:</span>
                                      <a
                                        href={`tel:${cand.mobile.replace(/\s+/g, '')}`}
                                        className="underline-offset-2 hover:text-signal hover:underline"
                                      >
                                        {cand.mobile}
                                      </a>
                                    </p>
                                    <p className="flex items-center gap-2 text-steel-200">
                                      <MapPinIcon className="h-3.5 w-3.5 shrink-0 text-signal" />
                                      <span className="text-steel-400">Location:</span>
                                      {cand.location || 'Not provided'}
                                    </p>
                                    {cand.currentCompany && (
                                      <p className="flex items-center gap-2 text-steel-300">
                                        <Building2Icon className="h-3.5 w-3.5 shrink-0 text-signal" />
                                        <span className="text-steel-400">Company:</span>
                                        {cand.currentCompany}
                                      </p>
                                    )}
                                  </div>

                                  <div className="space-y-1.5 text-xs">
                                    <p className="font-mono text-[10px] uppercase tracking-wider text-steel-400">
                                      Profile &amp; CV
                                    </p>
                                    <p className="flex items-center gap-2 text-white font-medium">
                                      <GraduationCapIcon className="h-3.5 w-3.5 shrink-0 text-signal" />
                                      <span>
                                        <span className="font-normal text-steel-400">Qual: </span>
                                        {cand.qualification || '—'}
                                        <span className="mx-1.5 text-steel-500">·</span>
                                        <span className="font-normal text-steel-400">Exp: </span>
                                        {formatExperience(cand.experience)}
                                      </span>
                                    </p>
                                    {cand.cvFileName && (
                                      <div className="pt-1">
                                        <button
                                          type="button"
                                          disabled={downloadingCvId === cand._id}
                                          onClick={() => handleDownloadCv(cand)}
                                          className="inline-flex items-center gap-2 rounded-xl border border-signal/40 bg-signal/15 px-3.5 py-2 font-display text-xs font-bold uppercase tracking-wider text-signal hover:bg-signal hover:text-ink-950 disabled:opacity-50"
                                        >
                                          <DownloadIcon className="h-3.5 w-3.5" />
                                          Download CV ({cand.cvFileName})
                                        </button>
                                      </div>
                                    )}
                                    {cand.resumeLink && (
                                      <p className="pt-1">
                                        <a
                                          href={cand.resumeLink}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="text-signal underline underline-offset-2 hover:text-signal-bright break-all"
                                        >
                                          External Resume / Portfolio Link
                                        </a>
                                      </p>
                                    )}
                                    {cand.message && (
                                      <div className="mt-2 rounded-lg border border-white/10 bg-[#05070B] px-3 py-2 text-steel-300">
                                        <span className="mb-0.5 block font-mono text-[10px] uppercase tracking-wider text-steel-400">
                                          Cover Note
                                        </span>
                                        {cand.message}
                                      </div>
                                    )}
                                  </div>

                                  <div className="space-y-1.5 text-xs">
                                    <label className="block font-mono text-[10px] uppercase tracking-wider text-steel-400">
                                      Internal HR Notes
                                    </label>
                                    <div className="flex gap-2">
                                      <input
                                        type="text"
                                        value={candidateNotesDraft[cand._id] ?? ''}
                                        onChange={(e) =>
                                          setCandidateNotesDraft((prev) => ({
                                            ...prev,
                                            [cand._id]: e.target.value
                                          }))
                                        }
                                        placeholder="Interview feedback, CTC, notice period..."
                                        className="flex-1 rounded-xl border border-white/15 bg-[#05070B] px-3 py-2 text-xs text-white placeholder:text-steel-500 focus:border-signal focus:outline-none"
                                      />
                                      {notesChanged && (
                                        <button
                                          type="button"
                                          disabled={updatingCandidateId === cand._id}
                                          onClick={() => handleCandidateNotesSave(cand._id)}
                                          className="rounded-xl bg-signal px-3.5 py-2 font-display text-[11px] font-bold uppercase tracking-wider text-ink-950 hover:bg-signal-bright disabled:opacity-50"
                                        >
                                          Save
                                        </button>
                                      )}
                                    </div>
                                    <p className="pt-1 font-mono text-[10px] text-steel-400">
                                      Applied:{' '}
                                      {new Date(cand.createdAt).toLocaleString('en-IN', {
                                        day: '2-digit',
                                        month: 'short',
                                        year: 'numeric',
                                        hour: '2-digit',
                                        minute: '2-digit'
                                      })}
                                    </p>
                                  </div>
                                </div>
                              </td>
                            </tr>
                          )}
                        </Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : activeTab === 'careers' ? (
          <div className="space-y-6">
            <div className="flex flex-col gap-4 rounded-2xl border border-white/12 bg-[#0B0F18] p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-display text-xl font-bold uppercase text-white">
                  Careers &amp; Job Openings Management
                </h2>
                <p className="mt-1 text-xs text-steel-400">
                  Publish new openings, pause/resume listings, and track candidate applications per role.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setActiveTab('candidates')}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 font-display text-xs font-bold uppercase tracking-wider text-steel-200 hover:border-signal/60 hover:text-signal"
                >
                  <UsersIcon className="h-3.5 w-3.5 text-signal" />
                  View Applications ({candidates.length})
                </button>
                <button
                  type="button"
                  onClick={openCreateJobForm}
                  className="inline-flex items-center gap-2 rounded-xl bg-signal px-4 py-2.5 font-display text-xs font-bold uppercase tracking-wider text-ink-950 hover:bg-signal-bright"
                >
                  <PlusIcon className="h-4 w-4" />
                  Add New Opening
                </button>
              </div>
            </div>

            {/* Careers Summary Cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-white/12 bg-[#0B0F18] p-4">
                <p className="font-mono text-[10px] uppercase tracking-wider text-steel-400">
                  Total Openings
                </p>
                <p className="mt-1 font-display text-2xl font-bold text-white">
                  {jobOpenings.length}
                </p>
              </div>
              <div className="rounded-2xl border border-emerald-400/25 bg-[#0B0F18] p-4">
                <p className="font-mono text-[10px] uppercase tracking-wider text-emerald-300">
                  Active on Careers Page
                </p>
                <p className="mt-1 font-display text-2xl font-bold text-emerald-300">
                  {jobOpenings.filter((j) => j.isActive).length}
                </p>
              </div>
              <div className="rounded-2xl border border-white/12 bg-[#0B0F18] p-4">
                <p className="font-mono text-[10px] uppercase tracking-wider text-steel-400">
                  Paused Openings
                </p>
                <p className="mt-1 font-display text-2xl font-bold text-steel-200">
                  {jobOpenings.filter((j) => !j.isActive).length}
                </p>
              </div>
              <div className="rounded-2xl border border-signal/30 bg-[#0B0F18] p-4">
                <p className="font-mono text-[10px] uppercase tracking-wider text-signal">
                  Candidate Applications
                </p>
                <p className="mt-1 font-display text-2xl font-bold text-signal">
                  {candidates.length}
                </p>
              </div>
            </div>

            {/* Add / Edit Job Opening Inline Form */}
            {jobFormOpen && (
              <form
                ref={jobFormRef}
                onSubmit={handleSaveJob}
                className="scroll-mt-24 rounded-2xl border border-signal/40 bg-[#0B0F18] p-6 space-y-5"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <h3 className="font-display text-lg font-bold uppercase text-white">
                    {editingJobId ? 'Edit Job Opening' : 'Post New Job Opening'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setJobFormOpen(false)}
                    className="rounded-lg p-1.5 text-steel-400 hover:text-signal"
                  >
                    <XIcon className="h-5 w-5" />
                  </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-medium text-steel-200">
                      Job Title *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Regional Sales Manager"
                      value={jobForm.title}
                      onChange={(e) => setJobForm((prev) => ({ ...prev, title: e.target.value }))}
                      className="w-full rounded-xl border border-white/15 bg-[#05070B] px-3.5 py-2.5 text-sm text-white focus:border-signal focus:outline-none"
                    />
                  </div>
                  <div>
                    <div className="mb-1 flex items-center justify-between gap-2">
                      <label className="block text-xs font-medium text-steel-200">
                        Department *
                      </label>
                      <button
                        type="button"
                        onClick={() => setDeptModalOpen(true)}
                        className="font-mono text-[10px] font-semibold uppercase tracking-wider text-signal hover:underline"
                      >
                        + Manage Departments
                      </button>
                    </div>
                    <select
                      required
                      value={jobForm.department}
                      onChange={(e) =>
                        setJobForm((prev) => ({ ...prev, department: e.target.value }))
                      }
                      className="w-full rounded-xl border border-white/15 bg-[#05070B] px-3.5 py-2.5 text-sm text-white focus:border-signal focus:outline-none"
                    >
                      {jobForm.department &&
                        !departments.some((d) => d.name === jobForm.department) && (
                          <option value={jobForm.department}>{jobForm.department}</option>
                        )}
                      {departments.map((dept) => (
                        <option key={dept.id} value={dept.name}>
                          {dept.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-steel-200">
                      Employment Type *
                    </label>
                    <select
                      value={jobForm.type}
                      onChange={(e) => setJobForm((prev) => ({ ...prev, type: e.target.value }))}
                      className="w-full rounded-xl border border-white/15 bg-[#05070B] px-3.5 py-2.5 text-sm text-white focus:border-signal focus:outline-none"
                    >
                      <option value="Full Time">Full Time</option>
                      <option value="Internship">Internship</option>
                      <option value="Part Time">Part Time</option>
                      <option value="Contract">Contract</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-medium text-steel-200">
                      Location
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Mumbai HO"
                      value={jobForm.location}
                      onChange={(e) =>
                        setJobForm((prev) => ({ ...prev, location: e.target.value }))
                      }
                      className="w-full rounded-xl border border-white/15 bg-[#05070B] px-3.5 py-2.5 text-sm text-white focus:border-signal focus:outline-none"
                    />
                  </div>
                  <div className="flex items-end pb-2 sm:col-span-2">
                    <label className="inline-flex cursor-pointer items-center gap-2.5 text-xs font-medium text-steel-200">
                      <input
                        type="checkbox"
                        checked={jobForm.isActive}
                        onChange={(e) =>
                          setJobForm((prev) => ({ ...prev, isActive: e.target.checked }))
                        }
                        className="h-4 w-4 accent-[#F5C400]"
                      />
                      Active (Visible on Careers Page)
                    </label>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-steel-200">
                    Job Overview *
                  </label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Brief description of the role and key objectives..."
                    value={jobForm.overview}
                    onChange={(e) => setJobForm((prev) => ({ ...prev, overview: e.target.value }))}
                    className="w-full rounded-xl border border-white/15 bg-[#05070B] px-3.5 py-2.5 text-sm text-white focus:border-signal focus:outline-none"
                  />
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  {/* Responsibilities */}
                  <div className="rounded-xl border border-white/10 bg-[#05070B]/70 p-4">
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-steel-200">
                        Responsibilities
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setJobForm((prev) => ({
                            ...prev,
                            responsibilities: [...prev.responsibilities, '']
                          }))
                        }
                        className="inline-flex items-center gap-1 rounded-lg border border-signal/50 bg-signal/15 px-2.5 py-1 text-[11px] font-bold uppercase text-signal hover:bg-signal hover:text-ink-950"
                      >
                        <PlusIcon className="h-3 w-3" /> Add
                      </button>
                    </div>
                    <div className="space-y-2">
                      {jobForm.responsibilities.map((item, idx) => (
                        <div key={idx} className="flex gap-2">
                          <input
                            type="text"
                            placeholder="Responsibility item..."
                            value={item}
                            onChange={(e) =>
                              setJobForm((prev) => ({
                                ...prev,
                                responsibilities: prev.responsibilities.map((r, i) =>
                                  i === idx ? e.target.value : r
                                )
                              }))
                            }
                            className="flex-1 rounded-lg border border-white/15 bg-[#0B0F18] px-3 py-1.5 text-xs text-white focus:border-signal focus:outline-none"
                          />
                          {jobForm.responsibilities.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                setJobForm((prev) => ({
                                  ...prev,
                                  responsibilities: prev.responsibilities.filter((_, i) => i !== idx)
                                }))
                              }
                              className="rounded-lg border border-white/10 px-2 text-steel-400 hover:text-red-400"
                            >
                              <Trash2Icon className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Requirements */}
                  <div className="rounded-xl border border-white/10 bg-[#05070B]/70 p-4">
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-steel-200">
                        Requirements
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setJobForm((prev) => ({
                            ...prev,
                            requirements: [...prev.requirements, '']
                          }))
                        }
                        className="inline-flex items-center gap-1 rounded-lg border border-signal/50 bg-signal/15 px-2.5 py-1 text-[11px] font-bold uppercase text-signal hover:bg-signal hover:text-ink-950"
                      >
                        <PlusIcon className="h-3 w-3" /> Add
                      </button>
                    </div>
                    <div className="space-y-2">
                      {jobForm.requirements.map((item, idx) => (
                        <div key={idx} className="flex gap-2">
                          <input
                            type="text"
                            placeholder="Requirement item..."
                            value={item}
                            onChange={(e) =>
                              setJobForm((prev) => ({
                                ...prev,
                                requirements: prev.requirements.map((r, i) =>
                                  i === idx ? e.target.value : r
                                )
                              }))
                            }
                            className="flex-1 rounded-lg border border-white/15 bg-[#0B0F18] px-3 py-1.5 text-xs text-white focus:border-signal focus:outline-none"
                          />
                          {jobForm.requirements.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                setJobForm((prev) => ({
                                  ...prev,
                                  requirements: prev.requirements.filter((_, i) => i !== idx)
                                }))
                              }
                              className="rounded-lg border border-white/10 px-2 text-steel-400 hover:text-red-400"
                            >
                              <Trash2Icon className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setJobFormOpen(false)}
                    className="rounded-xl border border-white/15 px-5 py-2 font-display text-xs font-bold uppercase tracking-wider text-steel-300 hover:border-white/30"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingJob}
                    className="rounded-xl bg-signal px-6 py-2 font-display text-xs font-bold uppercase tracking-wider text-ink-950 hover:bg-signal-bright disabled:opacity-60"
                  >
                    {savingJob
                      ? 'Saving...'
                      : editingJobId
                      ? 'Save Opening'
                      : 'Publish Opening'}
                  </button>
                </div>
              </form>
            )}

            {/* Openings Table */}
            {jobOpenings.length === 0 ? (
              <div className="rounded-2xl border border-white/12 bg-[#0B0F18] p-12 text-center text-sm text-steel-400">
                No job openings published yet. Click &ldquo;Add New Opening&rdquo; to create one.
              </div>
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-white/12 bg-[#0B0F18]">
                <table className="w-full min-w-[900px] text-left text-sm">
                  <thead className="border-b border-white/10 bg-[#05070B]/80 font-mono text-[11px] uppercase tracking-wider text-steel-400">
                    <tr>
                      <th className="w-10 px-4 py-3.5" aria-label="Expand" />
                      <th className="px-4 py-3.5">Role Title</th>
                      <th className="px-4 py-3.5">Department</th>
                      <th className="px-4 py-3.5">Location</th>
                      <th className="px-4 py-3.5">Type</th>
                      <th className="px-4 py-3.5">Status</th>
                      <th className="px-4 py-3.5">Applications</th>
                      <th className="px-4 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/8">
                    {jobOpenings.map((job) => {
                      const isExpanded = expandedJobId === job.id;
                      const applicantCount = candidates.filter(
                        (c) =>
                          c.jobId === job.id ||
                          c.jobTitle.toLowerCase() === job.title.toLowerCase()
                      ).length;

                      const typeBadgeClass =
                        job.type === 'Internship'
                          ? 'border-purple-400/50 bg-purple-500/15 text-purple-300'
                          : job.type === 'Contract'
                          ? 'border-amber-400/50 bg-amber-500/15 text-amber-300'
                          : job.type === 'Part Time'
                          ? 'border-indigo-400/50 bg-indigo-500/15 text-indigo-300'
                          : 'border-sky-400/50 bg-sky-500/15 text-sky-300';

                      return (
                        <Fragment key={job.id}>
                          <tr
                            onClick={() =>
                              setExpandedJobId((prev) => (prev === job.id ? null : job.id))
                            }
                            className={`cursor-pointer transition-colors ${
                              isExpanded ? 'bg-white/[0.04]' : 'hover:bg-white/[0.025]'
                            }`}
                          >
                            <td className="px-4 py-3.5 text-steel-400">
                              {isExpanded ? (
                                <ChevronDownIcon className="h-4 w-4 text-signal" />
                              ) : (
                                <ChevronRightIcon className="h-4 w-4" />
                              )}
                            </td>
                            <td className="px-4 py-3.5 font-display text-sm font-bold uppercase text-white">
                              {job.title}
                            </td>
                            <td className="px-4 py-3.5 text-xs text-steel-200">{job.department}</td>
                            <td className="px-4 py-3.5 text-xs text-steel-300">{job.location}</td>
                            <td className="px-4 py-3.5">
                              <span
                                className={`inline-flex rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${typeBadgeClass}`}
                              >
                                {job.type}
                              </span>
                            </td>
                            <td className="px-4 py-3.5">
                              <span
                                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                                  job.isActive
                                    ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-300 shadow-[0_0_10px_rgba(16,185,129,0.2)]'
                                    : 'border-amber-400/60 bg-amber-500/20 text-amber-300'
                                }`}
                              >
                                <span
                                  className={`h-1.5 w-1.5 rounded-full ${
                                    job.isActive ? 'bg-emerald-400' : 'bg-amber-400'
                                  }`}
                                />
                                {job.isActive ? 'Active' : 'Paused'}
                              </span>
                            </td>
                            <td className="px-4 py-3.5" onClick={(e) => e.stopPropagation()}>
                              <button
                                type="button"
                                onClick={() => {
                                  setCandidateSearch(job.title);
                                  setActiveTab('candidates');
                                }}
                                className="rounded-lg border border-signal/40 bg-signal/15 px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-signal hover:bg-signal hover:text-ink-950"
                              >
                                {applicantCount}{' '}
                                {applicantCount === 1 ? 'Applicant' : 'Applicants'}
                              </button>
                            </td>
                            <td
                              className="px-4 py-3.5 text-right"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleToggleJobActive(job)}
                                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                                    job.isActive
                                      ? 'border-amber-400/40 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20'
                                      : 'border-emerald-400/40 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20'
                                  }`}
                                >
                                  {job.isActive ? 'Pause' : 'Activate'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => openEditJobForm(job)}
                                  className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/[0.04] px-2.5 py-1.5 text-xs font-medium text-steel-200 hover:border-signal hover:text-signal"
                                >
                                  <Edit3Icon className="h-3.5 w-3.5" />
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteJob(job)}
                                  className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/[0.04] px-2.5 py-1.5 text-xs font-medium text-steel-300 hover:border-red-400/60 hover:text-red-400"
                                >
                                  <Trash2Icon className="h-3.5 w-3.5" />
                                  Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                          {isExpanded && (
                            <tr className="bg-[#080B12]">
                              <td colSpan={8} className="px-6 py-4">
                                <div className="grid gap-6 md:grid-cols-3 text-xs">
                                  <div>
                                    <p className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-signal">
                                      Job Overview
                                    </p>
                                    <p className="leading-relaxed text-steel-200">
                                      {job.overview}
                                    </p>
                                  </div>
                                  <div>
                                    <p className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-signal">
                                      Responsibilities
                                    </p>
                                    <ul className="space-y-1 text-steel-300">
                                      {(job.responsibilities || []).map((item, i) => (
                                        <li key={i} className="flex items-start gap-2">
                                          <span className="text-signal">&bull;</span>
                                          <span>{item}</span>
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                  <div>
                                    <p className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-signal">
                                      Requirements
                                    </p>
                                    <ul className="space-y-1 text-steel-300">
                                      {(job.requirements || []).map((item, i) => (
                                        <li key={i} className="flex items-start gap-2">
                                          <span className="text-signal">&bull;</span>
                                          <span>{item}</span>
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                </div>
                              </td>
                            </tr>
                          )}
                        </Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : activeTab === 'brands' ? (
          <div className="space-y-6">
            <div className="flex flex-col gap-4 rounded-2xl border border-white/12 bg-[#0B0F18] p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-steel-400">
                  Brand Registry
                </p>
                <h2 className="mt-0.5 font-display text-xl font-bold uppercase text-white">
                  Manage Brands ({brandOptions.length})
                </h2>
                <p className="mt-1 text-xs text-steel-400">
                  Add, rename, or remove brands. Changes reflect immediately across all brand dropdowns and filters in the Admin Panel.
                </p>
              </div>
              <button
                type="button"
                onClick={openAddBrandForm}
                className="inline-flex items-center gap-2 rounded-xl bg-signal px-4 py-2.5 font-display text-xs font-bold uppercase tracking-wider text-ink-950 transition-colors hover:bg-signal-bright"
              >
                <PlusIcon className="h-4 w-4" />
                Add New Brand
              </button>
            </div>

            {brandFormOpen && (
              <form
                onSubmit={handleSaveBrand}
                className="rounded-2xl border border-signal/35 bg-[#0B0F18] p-6 space-y-4"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <h3 className="font-display text-lg font-bold uppercase text-signal">
                    {editingBrandId ? 'Edit Brand' : 'Add New Brand'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setBrandFormOpen(false)}
                    className="rounded-lg p-1.5 text-steel-400 hover:bg-white/5 hover:text-white"
                    aria-label="Close brand form"
                  >
                    <XIcon className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-steel-200">
                      Brand Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. NTN, NSK, SKF"
                      value={brandForm.name}
                      onChange={(e) => setBrandForm((prev) => ({ ...prev, name: e.target.value }))}
                      className="w-full rounded-xl border border-white/15 bg-[#05070B] px-3.5 py-2.5 text-sm text-white focus:border-signal focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-steel-200">
                      Country / Origin
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Japan, Germany"
                      value={brandForm.country}
                      onChange={(e) => setBrandForm((prev) => ({ ...prev, country: e.target.value }))}
                      className="w-full rounded-xl border border-white/15 bg-[#05070B] px-3.5 py-2.5 text-sm text-white focus:border-signal focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-steel-200">
                      Partnership Role
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Authorized Distributor"
                      value={brandForm.partnershipRole}
                      onChange={(e) =>
                        setBrandForm((prev) => ({ ...prev, partnershipRole: e.target.value }))
                      }
                      className="w-full rounded-xl border border-white/15 bg-[#05070B] px-3.5 py-2.5 text-sm text-white focus:border-signal focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setBrandFormOpen(false)}
                    className="rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-steel-300 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingBrand}
                    className="rounded-xl bg-signal px-5 py-2 font-display text-xs font-bold uppercase tracking-wider text-ink-950 transition-colors hover:bg-signal-bright disabled:opacity-60"
                  >
                    {savingBrand ? 'Saving...' : editingBrandId ? 'Update Brand' : 'Create Brand'}
                  </button>
                </div>
              </form>
            )}

            <div className="overflow-x-auto rounded-2xl border border-white/12 bg-[#0B0F18]">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-white/10 bg-[#05070B] font-mono text-[11px] uppercase tracking-wider text-steel-400">
                  <tr>
                    <th className="px-5 py-3.5">Brand Name</th>
                    <th className="px-4 py-3.5">Country</th>
                    <th className="px-4 py-3.5">Partnership Role</th>
                    <th className="px-4 py-3.5 text-center">Categories</th>
                    <th className="px-4 py-3.5 text-center">Products</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {brands.map((b) => {
                    const catCount = categories.filter((c) => (c.brand || 'KHS-LG') === b.name).length;
                    const prodCount = products.filter((p) => (p.brand || 'KHS-LG') === b.name).length;
                    return (
                      <tr key={b.id} className="hover:bg-white/[0.02]">
                        <td className="px-5 py-3.5 font-display text-base font-bold uppercase text-white">
                          {b.name}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-steel-300">{b.country || '—'}</td>
                        <td className="px-4 py-3.5 text-xs text-steel-300">
                          {b.partnershipRole || '—'}
                        </td>
                        <td className="px-4 py-3.5 text-center font-mono text-xs text-signal">
                          {catCount}
                        </td>
                        <td className="px-4 py-3.5 text-center font-mono text-xs text-signal">
                          {prodCount}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openEditBrandForm(b)}
                              className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1.5 text-xs font-medium text-steel-200 hover:border-signal hover:text-signal"
                            >
                              <Edit3Icon className="h-3.5 w-3.5" />
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteBrand(b)}
                              className="inline-flex items-center gap-1 rounded-lg border border-red-500/30 px-2.5 py-1.5 text-xs font-medium text-red-300 hover:bg-red-500/15"
                            >
                              <Trash2Icon className="h-3.5 w-3.5" />
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : activeTab === 'blogs' ? (
          <div className="space-y-6">
            <div className="flex flex-col gap-4 rounded-2xl border border-white/12 bg-[#0B0F18] p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-display text-xl font-bold uppercase text-white">
                  Blog &amp; Engineering Insights Management
                </h2>
                <p className="mt-1 text-xs text-steel-400">
                  Write, publish, edit, and manage engineering articles displayed on the Blog page.
                </p>
              </div>
              <button
                type="button"
                onClick={openCreateBlogForm}
                className="inline-flex items-center gap-2 rounded-xl bg-signal px-4 py-2.5 font-display text-xs font-bold uppercase tracking-wider text-ink-950 hover:bg-signal-bright"
              >
                <PlusIcon className="h-4 w-4" />
                Post New Blog
              </button>
            </div>

            {/* Blogs Summary Cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-white/12 bg-[#0B0F18] p-4">
                <p className="font-mono text-[10px] uppercase tracking-wider text-steel-400">
                  Total Articles
                </p>
                <p className="mt-1 font-display text-2xl font-bold text-white">{blogs.length}</p>
              </div>
              <div className="rounded-2xl border border-emerald-400/25 bg-[#0B0F18] p-4">
                <p className="font-mono text-[10px] uppercase tracking-wider text-emerald-300">
                  Published
                </p>
                <p className="mt-1 font-display text-2xl font-bold text-emerald-300">
                  {blogs.filter((b) => b.isPublished !== false).length}
                </p>
              </div>
              <div className="rounded-2xl border border-amber-400/25 bg-[#0B0F18] p-4">
                <p className="font-mono text-[10px] uppercase tracking-wider text-amber-300">
                  Drafts
                </p>
                <p className="mt-1 font-display text-2xl font-bold text-amber-300">
                  {blogs.filter((b) => b.isPublished === false).length}
                </p>
              </div>
              <div className="rounded-2xl border border-signal/30 bg-[#0B0F18] p-4">
                <p className="font-mono text-[10px] uppercase tracking-wider text-signal">
                  Categories
                </p>
                <p className="mt-1 font-display text-2xl font-bold text-signal">
                  {new Set(blogs.map((b) => b.category)).size}
                </p>
              </div>
            </div>

            {/* Post / Edit Blog Form */}
            {blogFormOpen && (
              <form
                ref={blogFormRef}
                onSubmit={handleSaveBlog}
                className="scroll-mt-24 space-y-5 rounded-2xl border border-signal/40 bg-[#0B0F18] p-6"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <h3 className="font-display text-lg font-bold uppercase text-white">
                    {editingBlogSlug ? 'Edit Blog Post' : 'Post New Blog Article'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setBlogFormOpen(false)}
                    className="rounded-lg p-1.5 text-steel-400 hover:text-signal"
                  >
                    <XIcon className="h-5 w-5" />
                  </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-medium text-steel-200">
                      Article Title *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Selecting High-Speed Spindle Bearings for CNC"
                      value={blogForm.title}
                      onChange={(e) => {
                        const title = e.target.value;
                        setBlogForm((prev) => ({
                          ...prev,
                          title,
                          slug: editingBlogSlug ? prev.slug : slugify(title)
                        }));
                      }}
                      className="w-full rounded-xl border border-white/15 bg-[#05070B] px-3.5 py-2.5 text-sm text-white focus:border-signal focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-steel-200">
                      URL Slug *
                    </label>
                    <input
                      type="text"
                      required
                      disabled={Boolean(editingBlogSlug)}
                      placeholder="auto-generated-slug"
                      value={blogForm.slug}
                      onChange={(e) =>
                        setBlogForm((prev) => ({ ...prev, slug: slugify(e.target.value) }))
                      }
                      className="w-full rounded-xl border border-white/15 bg-[#05070B] px-3.5 py-2.5 font-mono text-xs text-white focus:border-signal focus:outline-none disabled:opacity-60"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-steel-200">
                      Category *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Industrial Applications, Buying Guides, Engineering"
                      value={blogForm.category}
                      onChange={(e) =>
                        setBlogForm((prev) => ({ ...prev, category: e.target.value }))
                      }
                      className="w-full rounded-xl border border-white/15 bg-[#05070B] px-3.5 py-2.5 text-sm text-white focus:border-signal focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-steel-200">
                      Author
                    </label>
                    <input
                      type="text"
                      value={blogForm.author}
                      onChange={(e) =>
                        setBlogForm((prev) => ({ ...prev, author: e.target.value }))
                      }
                      className="w-full rounded-xl border border-white/15 bg-[#05070B] px-3.5 py-2.5 text-sm text-white focus:border-signal focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-steel-200">
                        Publish Date *
                      </label>
                      <input
                        type="date"
                        required
                        value={blogForm.date}
                        onChange={(e) =>
                          setBlogForm((prev) => ({ ...prev, date: e.target.value }))
                        }
                        className="w-full rounded-xl border border-white/15 bg-[#05070B] px-3 py-2.5 text-xs text-white focus:border-signal focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-steel-200">
                        Read Time
                      </label>
                      <input
                        type="text"
                        placeholder="5 min read"
                        value={blogForm.readTime}
                        onChange={(e) =>
                          setBlogForm((prev) => ({ ...prev, readTime: e.target.value }))
                        }
                        className="w-full rounded-xl border border-white/15 bg-[#05070B] px-3 py-2.5 text-xs text-white focus:border-signal focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Cover Image & Published Toggle */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-steel-200">
                      Cover Image (URL or .webp Upload)
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="/blog/blog-1.webp or https://..."
                        value={blogForm.image || ''}
                        onChange={(e) =>
                          setBlogForm((prev) => ({ ...prev, image: e.target.value }))
                        }
                        className="flex-1 rounded-xl border border-white/15 bg-[#05070B] px-3.5 py-2 text-xs text-white focus:border-signal focus:outline-none"
                      />
                      <label className="cursor-pointer rounded-xl border border-signal/50 bg-signal/15 px-3.5 py-2 font-display text-xs font-bold uppercase text-signal hover:bg-signal hover:text-ink-950">
                        Upload .webp
                        <input
                          type="file"
                          accept=".webp,image/webp"
                          onChange={handleBlogImageUpload}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>
                  <div className="flex items-end pb-2">
                    <label className="inline-flex cursor-pointer items-center gap-2.5 text-xs font-medium text-steel-200">
                      <input
                        type="checkbox"
                        checked={blogForm.isPublished !== false}
                        onChange={(e) =>
                          setBlogForm((prev) => ({ ...prev, isPublished: e.target.checked }))
                        }
                        className="h-4 w-4 accent-[#F5C400]"
                      />
                      Published (Visible on Blog Page)
                    </label>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-steel-200">
                    Excerpt / Short Summary *
                  </label>
                  <textarea
                    rows={2}
                    required
                    placeholder="Concise summary shown on the blog listing card..."
                    value={blogForm.excerpt}
                    onChange={(e) =>
                      setBlogForm((prev) => ({ ...prev, excerpt: e.target.value }))
                    }
                    className="w-full rounded-xl border border-white/15 bg-[#05070B] px-3.5 py-2.5 text-sm text-white focus:border-signal focus:outline-none"
                  />
                </div>

                {/* Tags */}
                <div>
                  <label className="mb-1 block text-xs font-medium text-steel-200">Tags</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Add tag (e.g. bearing selection)..."
                      value={newBlogTag}
                      onChange={(e) => setNewBlogTag(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          const tag = newBlogTag.trim();
                          if (tag && !blogForm.tags.includes(tag)) {
                            setBlogForm((prev) => ({ ...prev, tags: [...prev.tags, tag] }));
                            setNewBlogTag('');
                          }
                        }
                      }}
                      className="flex-1 rounded-xl border border-white/15 bg-[#05070B] px-3.5 py-2 text-xs text-white focus:border-signal focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const tag = newBlogTag.trim();
                        if (tag && !blogForm.tags.includes(tag)) {
                          setBlogForm((prev) => ({ ...prev, tags: [...prev.tags, tag] }));
                          setNewBlogTag('');
                        }
                      }}
                      className="rounded-xl border border-signal/50 bg-signal/15 px-3.5 py-2 font-display text-xs font-bold uppercase text-signal hover:bg-signal hover:text-ink-950"
                    >
                      + Tag
                    </button>
                  </div>
                  {blogForm.tags.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {blogForm.tags.map((tag) => (
                        <span
                          key={tag}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#05070B] px-2.5 py-1 text-xs text-steel-200"
                        >
                          {tag}
                          <button
                            type="button"
                            onClick={() =>
                              setBlogForm((prev) => ({
                                ...prev,
                                tags: prev.tags.filter((t) => t !== tag)
                              }))
                            }
                            className="text-steel-400 hover:text-red-400"
                          >
                            <XIcon className="h-3 w-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Section-Based Article Builder */}
                <div className="rounded-xl border border-white/12 bg-[#05070B]/70 p-4 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                    <div>
                      <span className="font-display text-sm font-bold uppercase tracking-wider text-signal">
                        Article Sections ({blogForm.sections.length})
                      </span>
                      <p className="mt-0.5 text-[11px] text-steel-400">
                        Organize the article into clear sections. Named sections automatically appear in the Table of Contents.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={addBlogSection}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-signal/50 bg-signal/15 px-3 py-1.5 font-display text-xs font-bold uppercase text-signal hover:bg-signal hover:text-ink-950"
                    >
                      <PlusIcon className="h-3.5 w-3.5" />
                      Add Section
                    </button>
                  </div>

                  <div className="space-y-4">
                    {blogForm.sections.map((section, secIdx) => (
                      <div
                        key={secIdx}
                        className="rounded-xl border border-white/12 bg-[#0B0F18] p-4 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
                          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-signal">
                            {secIdx === 0 && !section.heading
                              ? 'Intro / Opening Section'
                              : `Section #${secIdx + 1}`}
                          </span>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => addBlockToSection(secIdx, 'heading', 2)}
                              className="rounded-lg border border-white/15 bg-white/[0.04] px-2 py-1 text-[10px] font-semibold text-steel-100 hover:border-signal hover:text-signal"
                            >
                              + Heading
                            </button>
                            <button
                              type="button"
                              onClick={() => addBlockToSection(secIdx, 'paragraph')}
                              className="rounded-lg border border-white/15 bg-white/[0.04] px-2 py-1 text-[10px] font-semibold text-steel-100 hover:border-signal hover:text-signal"
                            >
                              + Text / Paragraph
                            </button>
                            <button
                              type="button"
                              onClick={() => addBlockToSection(secIdx, 'list')}
                              className="rounded-lg border border-white/15 bg-white/[0.04] px-2 py-1 text-[10px] font-semibold text-steel-100 hover:border-signal hover:text-signal"
                            >
                              + List
                            </button>
                            <button
                              type="button"
                              onClick={() => addBlockToSection(secIdx, 'quote')}
                              className="rounded-lg border border-white/15 bg-white/[0.04] px-2 py-1 text-[10px] font-semibold text-steel-100 hover:border-signal hover:text-signal"
                            >
                              + Quote
                            </button>
                            <button
                              type="button"
                              onClick={() => addBlockToSection(secIdx, 'table')}
                              className="rounded-lg border border-white/15 bg-white/[0.04] px-2 py-1 text-[10px] font-semibold text-steel-100 hover:border-signal hover:text-signal"
                            >
                              + Table
                            </button>
                            {blogForm.sections.length > 1 && (
                              <button
                                type="button"
                                onClick={() => removeBlogSection(secIdx)}
                                className="ml-1 rounded-lg border border-white/10 p-1 text-steel-400 hover:border-red-400/60 hover:text-red-400"
                                title="Remove section"
                              >
                                <Trash2Icon className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        <input
                          type="text"
                          placeholder="Section heading (appears in Table of Contents)..."
                          value={section.heading}
                          onChange={(e) => updateBlogSectionHeading(secIdx, e.target.value)}
                          className="w-full rounded-lg border border-white/15 bg-[#05070B] px-3 py-2 text-sm font-semibold text-white placeholder:text-steel-500 focus:border-signal focus:outline-none"
                        />

                        <div className="space-y-2.5 pl-2 border-l border-white/10">
                          {section.blocks.map((block, bIdx) => (
                            <div
                              key={bIdx}
                              className="rounded-lg border border-white/10 bg-[#05070B]/80 p-3 space-y-2"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-mono text-[10px] uppercase tracking-wider text-steel-300">
                                  {block.type === 'heading'
                                    ? block.level === 3
                                      ? 'Subheading'
                                      : 'Heading'
                                    : block.type === 'paragraph'
                                      ? 'Text / Paragraph'
                                      : block.type === 'list'
                                        ? 'List'
                                        : block.type === 'quote'
                                          ? 'Quote'
                                          : 'Table'}
                                </span>
                                <div className="flex items-center gap-2">
                                  {block.type === 'list' && (
                                    <label className="inline-flex items-center gap-1.5 text-[11px] text-steel-300">
                                      <input
                                        type="checkbox"
                                        checked={Boolean(block.ordered)}
                                        onChange={(e) =>
                                          updateSectionBlock(secIdx, bIdx, {
                                            ...block,
                                            ordered: e.target.checked
                                          })
                                        }
                                      />
                                      Numbered
                                    </label>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => removeSectionBlock(secIdx, bIdx)}
                                    className="text-steel-400 hover:text-red-400"
                                    title="Remove item"
                                  >
                                    <XIcon className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </div>

                              {block.type === 'heading' && (
                                <input
                                  type="text"
                                  placeholder={block.level === 3 ? 'Subheading text...' : 'Heading text...'}
                                  value={block.text}
                                  onChange={(e) =>
                                    updateSectionBlock(secIdx, bIdx, {
                                      ...block,
                                      level: block.level ?? 2,
                                      text: e.target.value
                                    })
                                  }
                                  className="w-full rounded-lg border border-white/15 bg-[#0B0F18] px-3 py-1.5 text-xs font-semibold text-white focus:border-signal focus:outline-none"
                                />
                              )}
                              {(block.type === 'paragraph' || block.type === 'quote') && (
                                <textarea
                                  rows={block.type === 'quote' ? 2 : 3}
                                  placeholder={
                                    block.type === 'quote'
                                      ? 'Highlighted quote...'
                                      : 'Paragraph text...'
                                  }
                                  value={block.text}
                                  onChange={(e) =>
                                    updateSectionBlock(secIdx, bIdx, {
                                      ...block,
                                      text: e.target.value
                                    })
                                  }
                                  className="w-full rounded-lg border border-white/15 bg-[#0B0F18] px-3 py-2 text-xs text-white focus:border-signal focus:outline-none"
                                />
                              )}
                              {block.type === 'list' && (
                                <textarea
                                  rows={3}
                                  placeholder="One list item per line..."
                                  value={block.items.join('\n')}
                                  onChange={(e) =>
                                    updateSectionBlock(secIdx, bIdx, {
                                      ...block,
                                      items: e.target.value.split('\n')
                                    })
                                  }
                                  className="w-full rounded-lg border border-white/15 bg-[#0B0F18] px-3 py-2 text-xs text-white focus:border-signal focus:outline-none"
                                />
                              )}
                              {block.type === 'table' && (
                                <div className="space-y-2.5">
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="text-[11px] text-steel-400">
                                      {block.headers.length} {block.headers.length === 1 ? 'column' : 'columns'} &middot; {block.rows.length} {block.rows.length === 1 ? 'row' : 'rows'}
                                    </span>
                                    <div className="flex items-center gap-2">
                                      <button
                                        type="button"
                                        onClick={() =>
                                          updateSectionBlock(secIdx, bIdx, {
                                            ...block,
                                            headers: [
                                              ...block.headers,
                                              `Column ${block.headers.length + 1}`
                                            ],
                                            rows: block.rows.map((r) => [...r, ''])
                                          })
                                        }
                                        className="rounded-lg border border-white/15 bg-white/[0.04] px-2.5 py-1 text-[10px] font-semibold text-steel-100 hover:border-signal hover:text-signal"
                                      >
                                        + Add Column
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          updateSectionBlock(secIdx, bIdx, {
                                            ...block,
                                            rows: [
                                              ...block.rows,
                                              block.headers.map(() => '')
                                            ]
                                          })
                                        }
                                        className="rounded-lg border border-white/15 bg-white/[0.04] px-2.5 py-1 text-[10px] font-semibold text-steel-100 hover:border-signal hover:text-signal"
                                      >
                                        + Add Row
                                      </button>
                                    </div>
                                  </div>

                                  <div className="overflow-x-auto rounded-lg border border-white/12 bg-[#0B0F18]">
                                    <table className="w-full min-w-[420px] border-collapse text-left">
                                      <thead>
                                        <tr className="border-b border-white/12 bg-white/[0.04]">
                                          {block.headers.map((header, colIdx) => (
                                            <th key={colIdx} className="p-2">
                                              <div className="flex items-center gap-1">
                                                <input
                                                  type="text"
                                                  placeholder={`Header ${colIdx + 1}`}
                                                  value={header}
                                                  onChange={(e) => {
                                                    const nextHeaders = [...block.headers];
                                                    nextHeaders[colIdx] = e.target.value;
                                                    updateSectionBlock(secIdx, bIdx, {
                                                      ...block,
                                                      headers: nextHeaders
                                                    });
                                                  }}
                                                  className="w-full rounded border border-white/15 bg-[#05070B] px-2 py-1 text-xs font-semibold text-signal focus:border-signal focus:outline-none"
                                                />
                                                {block.headers.length > 1 && (
                                                  <button
                                                    type="button"
                                                    onClick={() =>
                                                      updateSectionBlock(secIdx, bIdx, {
                                                        ...block,
                                                        headers: block.headers.filter(
                                                          (_, i) => i !== colIdx
                                                        ),
                                                        rows: block.rows.map((r) =>
                                                          r.filter((_, i) => i !== colIdx)
                                                        )
                                                      })
                                                    }
                                                    className="shrink-0 rounded p-1 text-steel-400 hover:text-red-400"
                                                    title="Remove column"
                                                  >
                                                    <XIcon className="h-3 w-3" />
                                                  </button>
                                                )}
                                              </div>
                                            </th>
                                          ))}
                                          <th className="w-8 p-2" />
                                        </tr>
                                      </thead>
                                      <tbody>
                                        {block.rows.map((row, rowIdx) => (
                                          <tr
                                            key={rowIdx}
                                            className="border-b border-white/10 last:border-b-0"
                                          >
                                            {block.headers.map((_, colIdx) => (
                                              <td key={colIdx} className="p-2">
                                                <input
                                                  type="text"
                                                  placeholder="Cell value..."
                                                  value={row[colIdx] ?? ''}
                                                  onChange={(e) => {
                                                    const nextRows = block.rows.map((r, rI) =>
                                                      rI === rowIdx
                                                        ? block.headers.map((_, cI) =>
                                                            cI === colIdx
                                                              ? e.target.value
                                                              : r[cI] ?? ''
                                                          )
                                                        : r
                                                    );
                                                    updateSectionBlock(secIdx, bIdx, {
                                                      ...block,
                                                      rows: nextRows
                                                    });
                                                  }}
                                                  className="w-full rounded border border-white/12 bg-[#05070B] px-2 py-1 text-xs text-white focus:border-signal focus:outline-none"
                                                />
                                              </td>
                                            ))}
                                            <td className="p-2 text-center">
                                              {block.rows.length > 1 && (
                                                <button
                                                  type="button"
                                                  onClick={() =>
                                                    updateSectionBlock(secIdx, bIdx, {
                                                      ...block,
                                                      rows: block.rows.filter(
                                                        (_, rI) => rI !== rowIdx
                                                      )
                                                    })
                                                  }
                                                  className="rounded p-1 text-steel-400 hover:text-red-400"
                                                  title="Remove row"
                                                >
                                                  <Trash2Icon className="h-3.5 w-3.5" />
                                                </button>
                                              )}
                                            </td>
                                          </tr>
                                        ))}
                                      </tbody>
                                    </table>
                                  </div>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setBlogFormOpen(false)}
                    className="rounded-xl border border-white/15 px-5 py-2 font-display text-xs font-bold uppercase tracking-wider text-steel-300 hover:border-white/30"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingBlog}
                    className="rounded-xl bg-signal px-6 py-2 font-display text-xs font-bold uppercase tracking-wider text-ink-950 hover:bg-signal-bright disabled:opacity-60"
                  >
                    {savingBlog
                      ? 'Saving...'
                      : editingBlogSlug
                      ? 'Save Changes'
                      : 'Publish Blog'}
                  </button>
                </div>
              </form>
            )}

            {/* Blogs Table */}
            {blogs.length === 0 ? (
              <div className="rounded-2xl border border-white/12 bg-[#0B0F18] p-12 text-center text-sm text-steel-400">
                No blog articles yet. Click &ldquo;Post New Blog&rdquo; to publish one.
              </div>
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-white/12 bg-[#0B0F18]">
                <table className="w-full min-w-[860px] text-left text-sm">
                  <thead className="border-b border-white/10 bg-[#05070B]/80 font-mono text-[11px] uppercase tracking-wider text-steel-400">
                    <tr>
                      <th className="w-10 px-4 py-3.5" aria-label="Expand" />
                      <th className="px-4 py-3.5">Title</th>
                      <th className="px-4 py-3.5">Category</th>
                      <th className="px-4 py-3.5">Date</th>
                      <th className="px-4 py-3.5">Status</th>
                      <th className="px-4 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/8">
                    {blogs.map((post) => {
                      const isExpanded = expandedBlogSlug === post.slug;
                      const published = post.isPublished !== false;
                      return (
                        <Fragment key={post.slug}>
                          <tr
                            onClick={() =>
                              setExpandedBlogSlug((prev) =>
                                prev === post.slug ? null : post.slug
                              )
                            }
                            className={`cursor-pointer transition-colors ${
                              isExpanded ? 'bg-white/[0.04]' : 'hover:bg-white/[0.025]'
                            }`}
                          >
                            <td className="px-4 py-3.5 text-steel-400">
                              {isExpanded ? (
                                <ChevronDownIcon className="h-4 w-4 text-signal" />
                              ) : (
                                <ChevronRightIcon className="h-4 w-4" />
                              )}
                            </td>
                            <td className="px-4 py-3.5">
                              <p className="font-display text-sm font-bold uppercase text-white line-clamp-1">
                                {post.title}
                              </p>
                              <p className="font-mono text-[11px] text-steel-400">
                                /blog/{post.slug}
                              </p>
                            </td>
                            <td className="px-4 py-3.5 text-xs text-steel-200">{post.category}</td>
                            <td className="px-4 py-3.5 font-mono text-xs text-steel-300">
                              {post.date} · {post.readTime}
                            </td>
                            <td className="px-4 py-3.5">
                              <span
                                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                                  published
                                    ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-300'
                                    : 'border-amber-400/60 bg-amber-500/20 text-amber-300'
                                }`}
                              >
                                <span
                                  className={`h-1.5 w-1.5 rounded-full ${
                                    published ? 'bg-emerald-400' : 'bg-amber-400'
                                  }`}
                                />
                                {published ? 'Published' : 'Draft'}
                              </span>
                            </td>
                            <td
                              className="px-4 py-3.5 text-right"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleToggleBlogPublished(post)}
                                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                                    published
                                      ? 'border-amber-400/40 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20'
                                      : 'border-emerald-400/40 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20'
                                  }`}
                                >
                                  {published ? 'Unpublish' : 'Publish'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => openEditBlogForm(post)}
                                  className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/[0.04] px-2.5 py-1.5 text-xs font-medium text-steel-200 hover:border-signal hover:text-signal"
                                >
                                  <Edit3Icon className="h-3.5 w-3.5" />
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteBlog(post)}
                                  className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/[0.04] px-2.5 py-1.5 text-xs font-medium text-steel-300 hover:border-red-400/60 hover:text-red-400"
                                >
                                  <Trash2Icon className="h-3.5 w-3.5" />
                                  Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                          {isExpanded && (
                            <tr className="bg-[#080B12]">
                              <td colSpan={6} className="px-6 py-4 text-xs">
                                <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                                  {post.image && (
                                    <img
                                      src={post.image}
                                      alt={post.title}
                                      className="h-24 w-36 shrink-0 rounded-lg border border-white/10 object-cover"
                                    />
                                  )}
                                  <div className="space-y-2">
                                    <p className="text-steel-200 leading-relaxed">{post.excerpt}</p>
                                    <div className="flex flex-wrap items-center gap-2">
                                      <span className="font-mono text-[10px] text-steel-400">
                                        {post.content?.length || 0} content blocks · Author:{' '}
                                        {post.author}
                                      </span>
                                      {(post.tags || []).map((t) => (
                                        <span
                                          key={t}
                                          className="rounded border border-white/12 bg-[#05070B] px-2 py-0.5 text-[11px] text-steel-300"
                                        >
                                          #{t}
                                        </span>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                              </td>
                            </tr>
                          )}
                        </Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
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

          <div className="flex flex-wrap items-center gap-3">
            <select
              aria-label="Filter by brand"
              value={brandFilter}
              onChange={(e) => {
                setBrandFilter(e.target.value);
                setCategoryFilter('all');
              }}
              className="rounded-xl border border-white/15 bg-[#05070B] px-3.5 py-2.5 text-sm text-white focus:border-signal focus:outline-none"
            >
              <option value="all">All Brands ({products.length})</option>
              {brandOptions.map((b) => {
                const count = products.filter((p) => (p.brand || 'KHS-LG') === b).length;
                return (
                  <option key={b} value={b}>
                    {b} ({count})
                  </option>
                );
              })}
            </select>

            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-xl border border-white/15 bg-[#05070B] px-3.5 py-2.5 text-sm text-white focus:border-signal focus:outline-none"
            >
              <option value="all">All Categories ({brandScopedProducts.length})</option>
              {productFilterCategories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {brandFilter === 'all'
                    ? `${cat.name} [${cat.brand}] (${cat.count})`
                    : `${cat.name} (${cat.count})`}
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

            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center gap-1.5 rounded-xl bg-signal px-4 py-2.5 font-display text-xs font-bold uppercase tracking-wider text-ink-950 transition-colors hover:bg-signal-bright"
            >
              <PlusIcon className="h-4 w-4" />
              Add Product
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
              Click <strong>Sync Default Products</strong> above to import the latest saved catalog snapshot into MongoDB, or add a new product manually.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-white/12 bg-[#0B0F18]">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="border-b border-white/10 bg-white/[0.03] font-mono text-[10px] uppercase tracking-wider text-steel-400">
                <tr>
                  <th className="px-4 py-3.5">Product</th>
                  <th className="px-4 py-3.5">Brand</th>
                  <th className="px-4 py-3.5">Code</th>
                  <th className="px-4 py-3.5">Category</th>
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
                    <td className="px-4 py-3">
                      <span className="rounded-md border border-white/15 bg-[#05070B] px-2.5 py-1 font-mono text-[11px] font-semibold text-steel-200">
                        {product.brand || 'KHS-LG'}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs font-bold text-signal">
                      {product.code}
                    </td>
                    <td className="px-4 py-3 text-steel-200">{product.categoryName}</td>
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

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-steel-200">
                    Brand *
                  </label>
                  <select
                    value={catForm.brand}
                    onChange={(e) => setCatForm((prev) => ({ ...prev, brand: e.target.value }))}
                    className="w-full rounded-xl border border-white/15 bg-[#05070B] px-3.5 py-2.5 text-sm text-white focus:border-signal focus:outline-none"
                  >
                    {brandOptions.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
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
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label className="block text-xs font-medium text-steel-200">
                    Dropdown Description (shown in Products menu)
                  </label>
                  <span className="font-mono text-[10px] text-steel-400">
                    {catForm.description.length}/110
                  </span>
                </div>
                <textarea
                  rows={2}
                  maxLength={110}
                  value={catForm.description}
                  onChange={(e) =>
                    setCatForm((prev) => ({
                      ...prev,
                      description: e.target.value.slice(0, 110)
                    }))
                  }
                  placeholder="Short summary for Products dropdown (max 110 characters)..."
                  className="w-full rounded-xl border border-white/15 bg-[#05070B] px-3.5 py-2 text-xs text-white placeholder:text-steel-500 focus:border-signal focus:outline-none resize-none"
                />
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
      {/* Manage Departments Modal */}
      {deptModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="my-auto w-full max-w-lg rounded-2xl border border-white/15 bg-[#0B0F18] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <h2 className="font-display text-xl font-bold uppercase text-white">
                  Manage Departments ({departments.length})
                </h2>
                <p className="mt-0.5 text-xs text-steel-400">
                  Add or remove departments available in the Careers opening form.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDeptModalOpen(false)}
                className="rounded-lg p-1.5 text-steel-400 hover:text-signal"
              >
                <XIcon className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAddDepartment} className="mt-5 flex items-center gap-2">
              <input
                type="text"
                placeholder="New department name..."
                value={newDeptName}
                onChange={(e) => setNewDeptName(e.target.value)}
                className="flex-1 rounded-xl border border-white/15 bg-[#05070B] px-3.5 py-2.5 text-sm text-white placeholder:text-steel-500 focus:border-signal focus:outline-none"
              />
              <button
                type="submit"
                disabled={savingDept || !newDeptName.trim()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-signal px-4 py-2.5 font-display text-xs font-bold uppercase tracking-wider text-ink-950 hover:bg-signal-bright disabled:opacity-50"
              >
                <PlusIcon className="h-4 w-4" />
                {savingDept ? 'Adding...' : 'Add'}
              </button>
            </form>

            <div className="mt-5 max-h-64 overflow-y-auto flex flex-wrap gap-2">
              {departments.map((dept) => (
                <span
                  key={dept.id}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/12 bg-[#05070B] px-3 py-1.5 text-xs text-steel-200"
                >
                  <span>{dept.name}</span>
                  <button
                    type="button"
                    onClick={() => handleDeleteDepartment(dept)}
                    aria-label={`Delete ${dept.name}`}
                    className="text-steel-400 hover:text-red-400"
                  >
                    <XIcon className="h-3.5 w-3.5" />
                  </button>
                </span>
              ))}
            </div>

            <div className="mt-6 flex justify-end border-t border-white/10 pt-4">
              <button
                type="button"
                onClick={() => setDeptModalOpen(false)}
                className="rounded-xl border border-white/15 px-5 py-2 font-display text-xs font-bold uppercase tracking-wider text-steel-200 hover:border-signal hover:text-signal"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
