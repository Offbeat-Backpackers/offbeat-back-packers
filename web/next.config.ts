import type { NextConfig } from "next";

// The site is fully static. Cloudflare serves ./out, and worker/ answers /api/*.
const config: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  turbopack: { root: import.meta.dirname },
};
export default config;
