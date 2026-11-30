import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  // WordPress URLs end with "/" — keep them identical for SEO continuity.
  trailingSlash: true,
};

export default nextConfig;
