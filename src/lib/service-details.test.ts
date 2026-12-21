import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { SERVICE_CATEGORIES } from "./constants";
import { contactHref } from "./contact";
import { SERVICE_DETAILS, getService, serviceWaText } from "./service-details";

const SLUGS = [
  "software-web-development",
  "data-analytics-bi",
  "ai-solutions-agents",
  "business-process-automation",
  "digital-consulting-systems",
  "saas-product-development",
];

describe("halaman /services/[slug]", () => {
  it("6 slug valid, urut, unik, dan semuanya punya konten detail", () => {
    expect(SERVICE_CATEGORIES.map((c) => c.slug)).toEqual(SLUGS);
    expect(Object.keys(SERVICE_DETAILS).sort()).toEqual([...SLUGS].sort());
    for (const slug of SLUGS) {
      const s = getService(slug)!;
      expect(s.detail.problems).toHaveLength(3);
      expect(s.detail.phases).toHaveLength(4);
      expect(s.detail.deliverables.length).toBeGreaterThanOrEqual(4);
      expect(s.detail.fitFor.length && s.detail.notFor.length && s.detail.proof.length).toBeTruthy();
    }
    expect(getService("tidak-ada")).toBeNull();
  });

  it("Previous/Next melingkar: 01 ← … → 06 → 01", () => {
    expect(getService(SLUGS[0])!.prev.slug).toBe(SLUGS[5]);
    expect(getService(SLUGS[0])!.next.slug).toBe(SLUGS[1]);
    expect(getService(SLUGS[5])!.next.slug).toBe(SLUGS[0]);
  });

  it("footer, hero, dan kartu layanan menautkan ke slug yang ada (tanpa link mati / anchor lama)", () => {
    for (const f of ["src/components/layout/Footer.tsx", "src/components/sections/Hero.tsx", "src/components/sections/ServicesOverview.tsx"]) {
      const src = readFileSync(f, "utf8");
      expect(src).toMatch(/href=\{`\/services\/\$\{(service|category)\.slug\}`\}/);
      expect(src).not.toContain("/services#");
    }
    for (const c of SERVICE_CATEGORIES) expect(getService(c.slug)).not.toBeNull();
  });

  it("copy bebas buzzword klise", () => {
    const text = JSON.stringify(SERVICE_DETAILS).toLowerCase();
    for (const w of ["cutting-edge", "revolutioni", "unlock", "holistic", "holistik", "synerg", "sinergi", "seamless", "elevate", "future-proof", "mutakhir", "revolusi"]) {
      expect(text, w).not.toContain(w);
    }
  });
});

describe("CTA WhatsApp per layanan", () => {
  const prev = process.env.NEXT_PUBLIC_WA_NUMBER;
  afterEach(() => {
    process.env.NEXT_PUBLIC_WA_NUMBER = prev;
  });

  it("pesan pre-filled memuat nama layanan, nomor lokal dinormalisasi ke 62", () => {
    process.env.NEXT_PUBLIC_WA_NUMBER = "083817959112";
    const href = contactHref(serviceWaText("Data Analytics & Business Intelligence"));
    const url = new URL(href);
    expect(url.origin + url.pathname).toBe("https://wa.me/6283817959112");
    expect(url.searchParams.get("text")).toBe("Halo TRACE Labs, saya ingin diskusi tentang layanan Data Analytics & Business Intelligence. Kebutuhan saya: ");
  });
});
