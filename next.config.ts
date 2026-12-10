import type { NextConfig } from "next";
import { DEVICE_SIZES, IMAGE_SIZES, VARIANT_DIR } from "./src/lib/image-variants";

// Map selections live in the query string (?creature=, ?tab=, …). /maps/<slug> itself is
// prerendered, so any URL carrying one of these is served by the dynamic explore route instead.
const MAP_QUERY_KEYS = ["creature", "resource", "place", "tab", "q"];

const nextConfig: NextConfig = {
  // public/ is served from the CDN, never read by server code. Keep it out of
  // traced function bundles so a dynamic fs path can't pull in ~800 MB of images.
  outputFileTracingExcludes: {
    "/*": ["public/**/*"],
  },
  // No Vercel Image Optimization: on Hobby, transformations are capped and exceeding them
  // pauses the project. Variants are pre-rendered at build (scripts/image-variants.ts) and
  // served as plain static files; these sizes must match what that script renders.
  images: {
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
    imageSizes: IMAGE_SIZES,
    deviceSizes: DEVICE_SIZES,
  },
  async headers() {
    return [
      {
        source: `/${VARIANT_DIR}/:path*`,
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
      },
    ];
  },
  async rewrites() {
    return {
      beforeFiles: MAP_QUERY_KEYS.map((key) => ({
        source: "/maps/:slug",
        has: [{ type: "query" as const, key }],
        destination: "/maps/:slug/explore",
      })),
    };
  },
};

export default nextConfig;
