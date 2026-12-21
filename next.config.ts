import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  // Beranda studio pindah ke "/" (landing TRACE POS di /kasir); link lama tetap jalan.
  async redirects() {
    return [{ source: "/studio", destination: "/", permanent: true }];
  },
  partialPrefetching: true,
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
