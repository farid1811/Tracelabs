import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError, OFFLINE_MESSAGE, api, formError } from "./client-api";

afterEach(() => vi.unstubAllGlobals());

describe("client api errors", () => {
  it("jaringan putus → pesan Indonesia, bukan 'Failed to fetch'", async () => {
    vi.stubGlobal("fetch", () => Promise.reject(new TypeError("Failed to fetch")));
    await expect(api("/api/x")).rejects.toThrow(OFFLINE_MESSAGE);
  });

  it("issue Zod: tanpa nama kolom teknis; form memakai label", async () => {
    const body = { code: "VALIDATION_ERROR", message: "Data tidak valid.", issues: [{ path: ["price"], message: "Terlalu kecil: diharapkan number >=0" }] };
    vi.stubGlobal("fetch", () => Promise.resolve(new Response(JSON.stringify(body), { status: 400 })));
    const e = (await api("/api/x").catch((x) => x)) as ApiError;
    expect(e).toBeInstanceOf(ApiError);
    expect(e.message).toBe("Terlalu kecil: diharapkan number >=0");
    expect(formError(e, { price: "Harga jual" })).toBe("Harga jual: Terlalu kecil: diharapkan number >=0");
    expect(formError(new Error("x"), { price: "Harga jual" })).toBe("x");
  });
});
