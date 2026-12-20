import { describe, expect, it } from "vitest";
import { SIGNATURE_HEADER, deliverWebhook, signWebhook, verifyWebhook } from "./webhook";

const res = (status: number) => new Response(null, { status });

describe("signWebhook / verifyWebhook", () => {
  it("valid hanya dengan secret & body yang sama, dalam toleransi waktu", () => {
    const sig = signWebhook("whsec_a", '{"x":1}', 1000);
    expect(sig).toMatch(/^t=1000,v1=[0-9a-f]{64}$/);
    expect(verifyWebhook("whsec_a", '{"x":1}', sig, 300, 1100)).toBe(true);
    expect(verifyWebhook("whsec_b", '{"x":1}', sig, 300, 1100)).toBe(false);
    expect(verifyWebhook("whsec_a", '{"x":2}', sig, 300, 1100)).toBe(false);
    expect(verifyWebhook("whsec_a", '{"x":1}', sig, 300, 2000)).toBe(false);
    expect(verifyWebhook("whsec_a", '{"x":1}', "t=1000,v1=zz", 300, 1000)).toBe(false);
  });
});

describe("deliverWebhook", () => {
  const run = (statuses: (number | Error)[], attempts = 3) => {
    const calls: { headers: Record<string, string>; body: string }[] = [];
    const delays: number[] = [];
    const fetchImpl = (async (_url: string, init: RequestInit) => {
      calls.push({ headers: init.headers as Record<string, string>, body: String(init.body) });
      const s = statuses[calls.length - 1];
      if (s instanceof Error) throw s;
      return res(s);
    }) as typeof fetch;
    return deliverWebhook("https://x.test/hook", "whsec_k", "order.paid", { id: "o1" }, { attempts, fetchImpl, sleep: async (ms) => void delays.push(ms) })
      .then((r) => ({ r, calls, delays }));
  };

  it("retry dengan backoff pada error jaringan & 5xx, lalu sukses; tanda tangan valid", async () => {
    const { r, calls, delays } = await run([new Error("ECONNRESET"), 503, 200]);
    expect(r).toEqual({ ok: true, attempts: 3 });
    expect(delays).toEqual([500, 2000]);
    const last = calls[2];
    expect(verifyWebhook("whsec_k", last.body, last.headers[SIGNATURE_HEADER])).toBe(true);
    expect(JSON.parse(last.body)).toMatchObject({ event: "order.paid", data: { id: "o1" } });
    expect(new Set(calls.map((c) => c.headers["X-TraceLabs-Delivery"])).size).toBe(1); // id sama untuk dedup penerima
  });

  it("4xx tidak diulang; 429 diulang; berhenti setelah batas percobaan", async () => {
    expect((await run([400, 200])).calls.length).toBe(1);
    expect((await run([429, 200])).r.ok).toBe(true);
    const fail = await run([500, 500, 500, 500]);
    expect(fail.calls.length).toBe(3);
    expect(fail.r).toMatchObject({ ok: false, error: "HTTP 500" });
  });
});
