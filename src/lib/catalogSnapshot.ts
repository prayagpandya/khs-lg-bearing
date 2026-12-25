import fs from 'fs';
import path from 'path';
import { Product } from '../../server/models/Product.js';
import { Category } from '../../server/models/Category.js';
import { JobOpening } from '../../server/models/JobOpening.js';
import { Department } from '../../server/models/Department.js';

export interface CatalogSnapshot {
  updatedAt: string;
  categories: Array<Record<string, unknown>>;
  products: Array<Record<string, unknown>>;
  jobs: Array<Record<string, unknown>>;
  departments: Array<Record<string, unknown>>;
}

const SNAPSHOT_PATH = path.join(process.cwd(), 'server', 'data', 'catalogSnapshot.json');

export function readCatalogSnapshot(): CatalogSnapshot {
  try {
    if (fs.existsSync(SNAPSHOT_PATH)) {
      const raw = fs.readFileSync(SNAPSHOT_PATH, 'utf-8');
      const parsed = JSON.parse(raw);
      return {
        updatedAt: parsed.updatedAt || new Date().toISOString(),
        categories: Array.isArray(parsed.categories) ? parsed.categories : [],
        products: Array.isArray(parsed.products) ? parsed.products : [],
        jobs: Array.isArray(parsed.jobs) ? parsed.jobs : [],
        departments: Array.isArray(parsed.departments) ? parsed.departments : []
      };
    }
  } catch {
    // Return empty snapshot if unreadable
  }
  return {
    updatedAt: new Date().toISOString(),
    categories: [],
    products: [],
    jobs: [],
    departments: []
  };
}

export async function syncCatalogSnapshot(): Promise<void> {
  try {
    const [products, categories, jobs, departments] = await Promise.all([
      Product.find({}).select('-_id -__v -createdAt -updatedAt').sort({ categoryId: 1, name: 1 }).lean(),
      Category.find({}).select('-_id -__v -createdAt -updatedAt').sort({ code: 1 }).lean(),
      JobOpening.find({}).select('-_id -__v -createdAt -updatedAt').sort({ createdAt: 1 }).lean(),
      Department.find({}).select('-_id -__v -createdAt -updatedAt').sort({ name: 1 }).lean()
    ]);

    fs.mkdirSync(path.dirname(SNAPSHOT_PATH), { recursive: true });
    fs.writeFileSync(
      SNAPSHOT_PATH,
      JSON.stringify(
        {
          updatedAt: new Date().toISOString(),
          categories,
          products,
          jobs,
          departments
        },
        null,
        2
      )
    );
  } catch {
    // Never fail an API request if the runtime filesystem is read-only (e.g. serverless)
  }
}
