import { RATIOS } from "@/lib/data";
import mdJson from "@/content/photo-md.json";

const MD = new Set(mdJson as string[]);

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Prefix public files with the GitHub Pages base path. */
export const asset = (p: string) => `${BASE}${p}`;

/**
  A photo by name, in one of three sizes ("" 1080 px, "-sm" 480 px, "-xs" 128 px).
  His original photos live in public/img/<name>.webp; photos added in /admin are full
  storage URLs without the extension (…/p/abc-r750), with the same three twins.
*/
export const img = (name: string, size: "" | "-sm" | "-xs" = "") =>
  name.startsWith("http") ? `${name}${size}.webp` : asset(`/img/${name}${size}.webp`);

/** Props for a responsive photo; `sizes` says how wide it shows, so phones pick the small file. */
export function photo(name: string, sizes = "(max-width: 700px) 100vw, 50vw") {
  return {
    src: img(name),
    srcSet: `${img(name, "-sm")} 480w, ${MD.has(name) ? `${asset(`/img/${name}-md.webp`)} 720w, ` : ""}${img(name)} 1080w`,
    sizes,
    decoding: "async" as const,
  };
}

/** height / width; uploads carry it in their name ("-r750" = 0.75) */
export const ratio = (name: string) => {
  const m = name.match(/-r(\d{3,4})$/);
  return m ? +m[1] / 1000 : (RATIOS[name] ?? 0.8);
};
