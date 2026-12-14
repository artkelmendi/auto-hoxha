import type { NextConfig } from "next";

// Static export for GitHub Pages. A project page lives under /<repo>; set BASE_PATH for that build
// (e.g. BASE_PATH=/auto-hoxha). Leave it empty for a custom domain or local preview.
const base = process.env.BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  basePath: base,
  env: { NEXT_PUBLIC_BASE_PATH: base },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
