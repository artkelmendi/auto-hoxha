import { RATIOS } from "@/lib/data";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Prefix public files with the GitHub Pages base path. */
export const asset = (p: string) => `${BASE}${p}`;

/**
  Props for one of his photos (public/img/<name>.webp + a 480-px "-sm" twin for phones).
  `sizes` says how wide the photo shows, so phones pick the small file.
*/
export function photo(name: string, sizes = "(max-width: 700px) 100vw, 50vw") {
  return {
    src: asset(`/img/${name}.webp`),
    srcSet: `${asset(`/img/${name}-sm.webp`)} 480w, ${asset(`/img/${name}.webp`)} 1080w`,
    sizes,
    decoding: "async" as const,
  };
}

export const ratio = (name: string) => RATIOS[name] ?? 0.8;
