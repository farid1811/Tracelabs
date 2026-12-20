import { describe, expect, it } from "vitest";
import { MemoryStore, demoDb } from "./memory";
import { DEMO_RETAIL_ID } from "./demo-ids";
import { dashboardSummary, trend } from "./dashboard";
import type { Session } from "./session";

describe("dashboard", () => {
  it("tren persen vs kemarin, null bila kemarin kosong", () => {
    expect(trend(150, 100)).toBe(50);
    expect(trend(50, 200)).toBe(-75);
    expect(trend(10, 0)).toBeNull();
  });

  it("checklist bisnis baru belum selesai, bisnis demo selesai", async () => {
    const id = crypto.randomUUID();
    demoDb().businesses.push({ id, name: "Baru", mode: "retail", owner_id: null, created_at: new Date().toISOString() });
    const fresh = await dashboardSummary({ store: new MemoryStore(id), plan: "growing" } as unknown as Session);
    expect(fresh.checklist.every((c) => !c.done)).toBe(true);
    expect(fresh.lowStock).toBeNull(); // belum ada outlet
    const demo = await dashboardSummary({ store: new MemoryStore(DEMO_RETAIL_ID), plan: "growing" } as unknown as Session);
    expect(demo.checklist.slice(0, 2).every((c) => c.done)).toBe(true);
    expect(demo.lowStock).toBeGreaterThanOrEqual(0);
  });
});
