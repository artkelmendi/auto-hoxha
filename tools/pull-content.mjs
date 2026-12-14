// Before every build: if Supabase is set up (.env locally, repo variables on GitHub), read the
// catalogue from it into content/*.json; otherwise the JSON files in content/ are used as they are.
import { readFileSync, writeFileSync, existsSync } from "node:fs";

for (const f of [".env.local", ".env"]) {
  if (!existsSync(f)) continue;
  for (const line of readFileSync(f, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}
const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
if (!URL || !KEY) {
  console.log("content: no Supabase settings, using content/*.json");
  process.exit(0);
}

const get = async (path) => {
  const r = await fetch(`${URL}/rest/v1/${path}`, { headers: { apikey: KEY } });
  if (!r.ok) throw new Error(`Supabase ${path}: ${r.status} ${await r.text()}`);
  return r.json();
};
const list = async (t) => (await get(`${t}?select=data&order=sort.asc,slug.asc`)).map((r) => r.data);
const [makes, categories, products, meta] = await Promise.all([list("makes"), list("categories"), list("products"), get("site_meta?select=changed_at")]);
if (!categories.length) throw new Error("Supabase has no categories: refusing to build an empty shop");

for (const c of categories) c.subs ??= [];
// a product whose category was deleted would break its page: leave it out and say so
const ok = products.filter((p) => {
  const cat = categories.find((c) => c.slug === p.category);
  if (!cat) return console.warn(`skipped ${p.slug}: category "${p.category}" not found`), false;
  if (p.sub && !cat.subs.some((s) => s.slug === p.sub)) delete p.sub;
  p.placeholders ??= [];
  p.details ??= [];
  p.images ??= [];
  p.source ??= [];
  p.fits ??= "universal";
  p.featured ??= false;
  return true;
});

const save = (f, d) => writeFileSync(`content/${f}.json`, JSON.stringify(d, null, 2) + "\n");
save("cars", makes);
save("categories", categories);
save("products", ok);
writeFileSync("public/content-version.txt", (meta?.[0]?.changed_at ?? "") + "\n");
console.log(`content (supabase): ${ok.length} products, ${categories.length} categories, ${makes.length} makes`);
