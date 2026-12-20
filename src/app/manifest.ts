import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "TRACE POS — Kasir",
    short_name: "TRACE POS",
    description: "Kasir offline-first untuk usaha F&B dan Retail.",
    start_url: "/pos",
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#0F172A",
    theme_color: "#0F172A",
    lang: "id",
    shortcuts: [
      { name: "Kasir", url: "/pos" },
      { name: "Laporan", url: "/dashboard/reports" },
    ],
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
