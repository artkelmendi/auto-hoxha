// content/*.json → supabase/seed.sql (run once after schema.sql to load the current catalogue)
import { readFileSync, writeFileSync } from "node:fs";

const Q = "$" + "j" + "$"; // dollar quote, so apostrophes in the text need no escaping
const rows = (table, file) => {
  const list = JSON.parse(readFileSync(`content/${file}.json`, "utf8"));
  const vals = list.map((x, i) => `('${x.slug}', ${Q}${JSON.stringify(x)}${Q}::jsonb, ${(i + 1) * 10})`);
  return `insert into public.${table} (slug, data, sort) values\n${vals.join(",\n")}\non conflict (slug) do update set data = excluded.data, sort = excluded.sort;\n\n`;
};
writeFileSync(
  "supabase/seed.sql",
  "-- The catalogue as it is on the site today. Run once after schema.sql.\n\n" +
    rows("makes", "cars") +
    rows("categories", "categories") +
    rows("products", "products") +
    "select (select count(*) from public.products) as products, (select count(*) from public.categories) as categories, (select count(*) from public.makes) as makes;\n",
);
console.log("supabase/seed.sql written");
