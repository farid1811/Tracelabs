import { describe, expect, it } from "vitest";
import { staleGuard } from "./stale-guard";

describe("staleGuard", () => {
  it("polling yang dimulai sebelum atau selama penulisan dibuang; sesudahnya dipakai", async () => {
    const g = staleGuard();
    const before = g.begin();
    let release!: () => void;
    const w = g.write(() => new Promise<void>((r) => (release = r)));
    const during = g.begin();
    expect(g.fresh(before)).toBe(false);
    expect(g.fresh(during)).toBe(false); // penulisan belum selesai
    release();
    await w;
    expect(g.fresh(during)).toBe(false); // dimulai sebelum server menerima update
    expect(g.fresh(g.begin())).toBe(true);
  });

  it("penulisan gagal tetap membuka kunci", async () => {
    const g = staleGuard();
    await g.write(() => Promise.reject(new Error("x"))).catch(() => {});
    expect(g.fresh(g.begin())).toBe(true);
  });
});
