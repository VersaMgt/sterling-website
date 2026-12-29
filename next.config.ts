import type { NextConfig } from "next";

/** The full address of the GitHub Pages preview. Only its workflow sets this. */
const previewUrl = process.env.PAGES_URL;
const basePath = previewUrl ? new URL(previewUrl).pathname.replace(/\/$/, "") : "";

/** GitHub Pages only serves files, so the preview is exported and has no server. */
const preview: NextConfig = {
  output: "export",
  basePath,
  // Leaves out robots.ts and sitemap.ts, which do nothing in a subfolder.
  pageExtensions: ["tsx"],
  // Exports cannot use `cacheComponents`, which otherwise allows "use cache".
  experimental: { useCache: true },
};

const nextConfig: NextConfig = {
  ...(previewUrl ? preview : { cacheComponents: true, partialPrefetching: true }),
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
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
