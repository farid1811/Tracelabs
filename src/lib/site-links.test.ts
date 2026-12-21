import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import nextConfig from "../../next.config";
import sitemap from "../app/sitemap";
import { NAV_LINKS, SERVICE_CATEGORIES } from "./constants";

/** Path publik → file page.tsx yang melayaninya (route group (site)/(auth) tidak muncul di URL). */
function pageExists(path: string) {
  if (path.startsWith("/services/")) return SERVICE_CATEGORIES.some((c) => `/services/${c.slug}` === path);
  const seg = path === "/" ? "" : path;
  return ["src/app/(site)", "src/app/(auth)", "src/app"].some((d) => existsSync(`${d}${seg}/page.tsx`));
}

describe("struktur situs: / = TRACE Labs, /kasir = TRACE POS", () => {
  it("semua link navbar, footer, dan tombol Masuk POS menuju halaman yang ada", () => {
    for (const href of [...NAV_LINKS.map((l) => l.href), "/solutions", "/login"]) expect(pageExists(href), href).toBe(true);
    expect(NAV_LINKS.map((l) => l.href)).toEqual(["/", "/services", "/kasir", "/about", "/contact"]);
  });

  it("sitemap: tanpa /studio, ada /kasir dan 6 halaman layanan, semuanya halaman yang ada", () => {
    const paths = sitemap().map((e) => new URL(e.url).pathname);
    expect(paths).not.toContain("/studio");
    expect(paths).toContain("/kasir");
    expect(paths.filter((p) => p.startsWith("/services/"))).toHaveLength(6);
    for (const p of paths) expect(pageExists(p), p).toBe(true);
  });

  it("/studio dialihkan permanen ke / (halaman lama sudah dihapus)", async () => {
    expect(await nextConfig.redirects!()).toContainEqual({ source: "/studio", destination: "/", permanent: true });
    expect(existsSync("src/app/(site)/studio/page.tsx")).toBe(false);
  });

  it("rute aplikasi POS tetap ada", () => {
    for (const p of ["/login", "/onboarding", "/pos", "/kds", "/dashboard", "/admin"]) expect(pageExists(p), p).toBe(true);
  });
});
