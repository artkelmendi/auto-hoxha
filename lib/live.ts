"use client";

import { useEffect, useSyncExternalStore } from "react";
import { CATEGORIES, MAKES, PRODUCTS, type Category, type Make, type Product } from "./data";
import { SUPABASE_KEY, SUPABASE_URL, hasSupabase } from "./supabase";

/*
  Pages ship with the catalogue as it was at build time. On the catalogue, product pages, the home
  "Më të kërkuarat" row and the order sheet we also fetch the current one from Supabase and swap it
  in, so a product, price or photo the owner saves in /admin shows up on the next page load, without
  waiting for a rebuild (same as Tuning Shop / FA Tuning).

  Cost on the free plan: three small JSON reads per visit (~5-10 KB gzipped), cached per tab for 60 s.
  Falls back to the build-time catalogue when offline or if Supabase is down.
*/
let version = 0;
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();
const CACHE = "ah-catalogue-1";

type Data = { products: Product[]; categories: Category[]; makes: Make[] };

async function fetchCatalogue(): Promise<Data> {
  const get = async <T,>(t: string) => {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/${t}?select=data&order=sort.asc,slug.asc`, {
      headers: { apikey: SUPABASE_KEY },
      cache: "no-store",
    });
    if (!r.ok) throw new Error(`Supabase ${t}: ${r.status}`);
    return ((await r.json()) as { data: T }[]).map((x) => x.data);
  };
  const [makes, categories, products] = await Promise.all([get<Make>("makes"), get<Category>("categories"), get<Product>("products")]);
  if (!categories.length) throw new Error("empty catalogue");
  // same clean-up as tools/pull-content.mjs, so a half-filled product can't break a page
  for (const c of categories) c.subs ??= [];
  const ok = products.filter((p) => {
    const cat = categories.find((c) => c.slug === p.category);
    if (!cat) return false;
    if (p.sub && !cat.subs.some((s) => s.slug === p.sub)) delete p.sub;
    p.placeholders ??= [];
    p.details ??= [];
    p.images ??= [];
    p.source ??= [];
    p.fits ??= "universal";
    p.featured ??= false;
    return true;
  });
  return { products: ok, categories, makes };
}

function apply(d: Data) {
  PRODUCTS.splice(0, PRODUCTS.length, ...d.products);
  CATEGORIES.splice(0, CATEGORIES.length, ...d.categories);
  MAKES.splice(0, MAKES.length, ...d.makes);
  version++;
  listeners.forEach((l) => l());
}

export function loadLive() {
  if (!hasSupabase || typeof window === "undefined") return Promise.resolve();
  if (!loading) {
    loading = (async () => {
      // swap only after React has hydrated the static HTML, or the two would disagree
      if (document.readyState !== "complete") await new Promise((r) => addEventListener("load", r, { once: true }));
      await new Promise((r) => setTimeout(r, 60));
      try {
        const c = JSON.parse(sessionStorage.getItem(CACHE) || "null");
        if (c && Date.now() - c.at < 60_000) return apply(c.data);
      } catch {}
      try {
        const data = await fetchCatalogue();
        try {
          sessionStorage.setItem(CACHE, JSON.stringify({ at: Date.now(), data }));
        } catch {}
        apply(data);
      } catch {
        // offline or Supabase down: keep the build-time catalogue
      }
    })();
  }
  return loading;
}

/** Re-render when the live catalogue arrives; returns its version number (0 = build-time data). */
export function useLive() {
  const v = useSyncExternalStore(
    (cb) => (listeners.add(cb), () => listeners.delete(cb)),
    () => version,
    () => 0
  );
  useEffect(() => void loadLive(), []);
  return v;
}

/** Drop the cached copy (the admin calls this after saving, so the shop shows it at once). */
export const forgetLive = () => {
  try {
    sessionStorage.removeItem(CACHE);
  } catch {}
};
