import type { NextConfig } from "next";

// Set by the Dockerfile: Liara's build machine has little memory, so the image build uses
// webpack with one worker and webpack's memory optimizations instead of Turbopack.
const lowMemoryBuild = process.env.LOW_MEMORY_BUILD === "1";

const nextConfig: NextConfig = {
  output: "standalone",
  typedRoutes: true,
  poweredByHeader: false,
  // PGlite ships WASM + data files that must not be bundled.
  serverExternalPackages: ["@electric-sql/pglite"],
  ...(lowMemoryBuild && {
    experimental: { cpus: 1, webpackMemoryOptimizations: true, webpackBuildWorker: true },
  }),
};

export default nextConfig;
