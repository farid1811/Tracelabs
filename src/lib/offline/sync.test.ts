import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { OrderPayload, ShiftPayload, SyncResult } from "@/lib/pos/payload";
import { PosDB, countUnsynced, queueOrder, queueShift, type ReceiptData } from "./db";
import { purgeSynced, retryFailed, syncNow, type Poster } from "./sync";

const receipt = { number: "1", lines: [] } as unknown as ReceiptData;
const order = (over: Partial<OrderPayload> = {}): OrderPayload => ({
  client_tx_id: crypto.randomUUID(), outlet_id: "o1", order_type: "takeaway", status: "paid", created_at: new Date().toISOString(),
  items: [{ variant_id: "v", name: "X", qty: 1, unit_price: 1000, modifiers: [] }], points_redeemed: 0, payments: [{ method: "cash", amount: 1000 }], total: 1000, ...over,
});

/** Server palsu yang idempotent seperti /api/sync. */
function fakeServer() {
  const seen = new Set<string>();
  const calls: { shifts: ShiftPayload[]; orders: OrderPayload[] }[] = [];
  const post: Poster = async (body) => {
    const b = body as { shifts: ShiftPayload[]; orders: OrderPayload[] };
    calls.push(b);
    const results: SyncResult[] = [
      ...b.shifts.map((s) => ({ shift_id: s.id, status: "updated" as const })),
      ...b.orders.map((o) => {
        if (o.total < 0) return { client_tx_id: o.client_tx_id, status: "rejected" as const, error: "TOTAL_MISMATCH" };
        const dup = seen.has(o.client_tx_id);
        seen.add(o.client_tx_id);
        return { client_tx_id: o.client_tx_id, status: dup ? ("duplicate" as const) : ("created" as const) };
      }),
    ];
    return { ok: true, status: 200, json: async () => ({ results }) };
  };
  return { post, calls, seen };
}

let db: PosDB;
beforeEach(() => {
  db = new PosDB(`test-${crypto.randomUUID()}`);
});
afterEach(() => db.delete());

describe("antrean offline", () => {
  it("order offline tersimpan dengan client_tx_id; edit memakai id yang sama", async () => {
    const o = order();
    await queueOrder(db, o, receipt);
    await queueOrder(db, { ...o, note: "ubah" }, receipt);
    expect(await db.pendingOrders.count()).toBe(1);
    expect(await countUnsynced(db)).toBe(1);
  });

  it("sync mengirim & menandai synced; kirim ulang tidak membuat dobel di server", async () => {
    const srv = fakeServer();
    const o = order();
    await queueOrder(db, o, receipt);
    expect(await syncNow(db, srv.post)).toMatchObject({ sent: 1, synced: 1 });
    expect(await countUnsynced(db)).toBe(0);
    await queueOrder(db, o, receipt); // misal perangkat mengirim ulang
    await syncNow(db, srv.post);
    expect(srv.seen.size).toBe(1);
    expect((await db.pendingOrders.get(o.client_tx_id))!.sync_status).toBe("synced");
  });

  it("error jaringan → tetap pending dengan backoff, tidak hilang", async () => {
    let t = 1_000_000;
    await queueOrder(db, order(), receipt);
    const r = await syncNow(db, async () => { throw new Error("offline"); }, () => t);
    expect(r.error).toBe("offline");
    const [p] = await db.pendingOrders.toArray();
    expect(p).toMatchObject({ sync_status: "pending", attempts: 1 });
    expect(p.next_try_at).toBeGreaterThan(t);
    const srv = fakeServer();
    expect((await syncNow(db, srv.post, () => t)).sent).toBe(0); // masih masa backoff
    t += 10 * 60_000;
    expect((await syncNow(db, srv.post, () => t)).synced).toBe(1);
  });

  it("respons 5xx diperlakukan seperti error jaringan", async () => {
    await queueOrder(db, order(), receipt);
    const r = await syncNow(db, async () => ({ ok: false, status: 503, json: async () => ({}) }));
    expect(r.error).toContain("503");
    expect((await db.pendingOrders.toArray())[0].sync_status).toBe("pending");
  });

  it("ditolak server → failed tanpa retry otomatis; retryFailed mengantrekan ulang", async () => {
    const srv = fakeServer();
    await queueOrder(db, order({ total: -1 }), receipt);
    expect((await syncNow(db, srv.post)).rejected).toBe(1);
    const [p] = await db.pendingOrders.toArray();
    expect(p).toMatchObject({ sync_status: "failed", last_error: "TOTAL_MISMATCH" });
    await syncNow(db, srv.post);
    expect(srv.calls.length).toBe(1);
    await retryFailed(db);
    expect((await db.pendingOrders.toArray())[0].sync_status).toBe("pending");
  });

  it("shift dikirim bersama (sebelum) order yang merujuknya", async () => {
    const srv = fakeServer();
    const shiftId = crypto.randomUUID();
    await queueShift(db, { id: shiftId, outlet_id: "o1", opened_at: new Date().toISOString(), opening_cash: 100000, movements: [] });
    await queueOrder(db, order({ shift_id: shiftId }), receipt);
    await syncNow(db, srv.post);
    expect(srv.calls[0].shifts[0].id).toBe(shiftId);
    expect(srv.calls[0].orders[0].shift_id).toBe(shiftId);
    expect((await db.pendingShifts.get(shiftId))!.sync_status).toBe("synced");
  });

  it("batch maksimal 20 order per request, berurutan waktu", async () => {
    const srv = fakeServer();
    for (let i = 0; i < 45; i++) await queueOrder(db, order({ created_at: new Date(1_700_000_000_000 + i * 1000).toISOString() }), receipt);
    expect((await syncNow(db, srv.post)).synced).toBe(45);
    expect(srv.calls.map((c) => c.orders.length)).toEqual([20, 20, 5]);
  });

  it("panggilan paralel memakai satu proses sync", async () => {
    const srv = fakeServer();
    await queueOrder(db, order(), receipt);
    await Promise.all([syncNow(db, srv.post), syncNow(db, srv.post)]);
    expect(srv.calls.length).toBe(1);
  });

  it("order lunas tersinkron > 7 hari dibersihkan, open bill tidak", async () => {
    const old = new Date(Date.now() - 8 * 86_400_000).toISOString();
    await queueOrder(db, order({ created_at: old }), receipt);
    await queueOrder(db, order({ created_at: old, status: "open", payments: [] }), receipt);
    await db.pendingOrders.toCollection().modify({ sync_status: "synced" });
    await purgeSynced(db, Date.now());
    const left = await db.pendingOrders.toArray();
    expect(left.length).toBe(1);
    expect(left[0].payload.status).toBe("open");
  });
});

describe("perubahan saat sync berjalan", () => {
  it("open bill yang diubah ketika sedang dikirim tidak ditandai synced sebelum versi terbaru terkirim", async () => {
    const o = order({ status: "open", payments: [] });
    await queueOrder(db, o, receipt);
    const srv = fakeServer();
    const slow: Poster = async (body) => {
      await queueOrder(db, { ...o, note: "tambah es" }, receipt);
      return srv.post(body);
    };
    await syncNow(db, slow, () => 0);
    expect(srv.calls.length).toBe(2); // versi lama terkirim, lalu versi terbaru dikirim ulang
    expect(srv.calls[0].orders[0].note).toBeUndefined();
    expect(srv.calls[1].orders[0].note).toBe("tambah es");
    expect((await db.pendingOrders.get(o.client_tx_id))!.sync_status).toBe("synced");
  });
});
