export interface TreeProduct {
  id: string;
  name: string;
  code: string;
  brand?: string;
  categoryId: string;
  categoryName: string;
  subcategoryId: string;
  subcategoryName: string;
  short: string;
  description: string;
  motion: string;
  applications: string[];
  features: string[];
  series: string[];
  image: string;
  pdfUrl: string | null;
  pdfFileName: string | null;
  pdfTitle: string | null;
  qualityStandard?: string;
  availability?: string;
}

export interface TreeSubcategory {
  id: string;
  name: string;
  code?: string;
  description: string;
  products: TreeProduct[];
}

export interface TreeCategory {
  id: string;
  name: string;
  code: string;
  description: string;
  subcategories: TreeSubcategory[];
}
