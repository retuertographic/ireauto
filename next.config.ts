import type { NextConfig } from "next";

// STATIC_EXPORT=1 builds a static copy for GitHub Pages (served under /ireauto, no /api routes).
const isStatic = process.env.STATIC_EXPORT === "1";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const nextConfig: NextConfig = isStatic
  ? { output: "export", trailingSlash: true, basePath, images: { unoptimized: true } }
  : {
      output: "standalone",
      // WordPress URLs end with "/" — keep them identical for SEO continuity.
      trailingSlash: true,
    };

export default nextConfig;
