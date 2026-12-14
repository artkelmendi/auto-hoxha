import siteJson from "@/content/site.json";
import carsJson from "@/content/cars.json";
import categoriesJson from "@/content/categories.json";
import productsJson from "@/content/products.json";
import servicesJson from "@/content/services.json";
import projectsJson from "@/content/projects.json";
import ratiosJson from "@/content/photo-ratios.json";

/*
  All shop data lives in content/*.json for now (no database yet).
  Each file maps 1:1 to a future table: products, categories, cars (makes + models),
  services, projects. Fields marked in `placeholders` are not confirmed by the owner yet.
*/

export type Fitting = "included" | "ask" | "extra";
export type Price = { lek: number; fitting: Fitting; /** "nga 6.000 Lekë" */ from?: boolean } | null;

export type Product = {
  slug: string;
  name: string;
  category: string;
  /** sub-category slug inside the category (categories.json → subs) */
  sub?: string;
  /** "universal" or a list of "make/model" keys from cars.json */
  fits: "universal" | string[];
  fitNote?: string;
  price: Price;
  priceNote?: string;
  /** a made-up sample price for the preview, never from the shop */
  priceDummy?: boolean;
  /** ready to ship: shows the \"24–48h\" delivery badge (time not confirmed by the owner yet) */
  fast?: boolean;
  summary: string;
  details: string[];
  includes?: string[];
  images: string[];
  featured: boolean;
  source: string[];
  placeholders: string[];
};

export type Sub = { slug: string; name: string; image: string };
export type Category = { slug: string; name: string; short: string; image: string; subs: Sub[] };
export type Model = { slug: string; name: string };
export type Make = { slug: string; name: string; models: Model[] };
export type Service = {
  slug: string;
  name: string;
  summary: string;
  points: string[];
  price: Price;
  priceDummy?: boolean;
  product?: string;
  images: string[];
  duration: string | null;
  placeholders: string[];
};
export type Project = {
  slug: string;
  car: string;
  title: string;
  type: "ambient" | "veshje" | "pjese" | "fenere";
  before?: string[];
  after: string[];
  featured?: boolean;
};

export const SITE = siteJson;
export const MAKES = carsJson as Make[];
export const CATEGORIES = categoriesJson as Category[];
export const PRODUCTS = productsJson as Product[];
export const SERVICES = servicesJson as Service[];
export const PROJECTS = projectsJson as Project[];
export const RATIOS = ratiosJson as Record<string, number>;

export const PROJECT_TYPES: { slug: Project["type"]; name: string }[] = [
  { slug: "ambient", name: "Dritë ambienti" },
  { slug: "veshje", name: "Karbon & piano black" },
  { slug: "pjese", name: "Body kit & pjesë" },
  { slug: "fenere", name: "Fenerë" },
];

export const getProduct = (slug: string) => PRODUCTS.find((p) => p.slug === slug);
export const getCategory = (slug: string) => CATEGORIES.find((c) => c.slug === slug);
export const getMake = (slug: string) => MAKES.find((m) => m.slug === slug);

/** "volkswagen/golf-5" -> "Volkswagen Golf 5" */
export function carName(key: string, short = false) {
  const [mk, md] = key.split("/");
  const make = getMake(mk);
  const model = make?.models.find((m) => m.slug === md);
  if (!make) return key;
  if (!model) return make.name;
  return short ? model.name : `${make.name} ${model.name}`;
}

/** Does a product fit a car key? A make-only key ("audi") matches any model of that make. */
export function fits(p: Product, car: string | null) {
  if (!car || p.fits === "universal") return true;
  return p.fits.some((k) => k === car || (!car.includes("/") && k.startsWith(car + "/")));
}

/** The single make a product is for (shows its logo), or null if universal / several makes. */
export function fitMake(p: Product) {
  if (p.fits === "universal") return null;
  const mk = p.fits[0].split("/")[0];
  return p.fits.every((k) => k.split("/")[0] === mk) ? mk : null;
}

const lekFmt = new Intl.NumberFormat("de-DE"); // 13.000 — dot thousands, as written in Albania
export const lek = (n: number) => `${lekFmt.format(n)} Lekë`;

export const isPh = (list: string[], field: string) => list.includes(field);

/** a category or sub-category slug → where it sits (both get their own catalogue page) */
export function findSection(slug: string): { cat: Category; sub?: Sub } | undefined {
  for (const cat of CATEGORIES) {
    if (cat.slug === slug) return { cat };
    const sub = cat.subs.find((s) => s.slug === slug);
    if (sub) return { cat, sub };
  }
}

/** lowest price among products, for "Duke filluar nga …" */
export function fromPrice(list: Product[]) {
  const ps = list.map((p) => p.price?.lek).filter((n): n is number => typeof n === "number");
  return ps.length ? Math.min(...ps) : null;
}
