import type { SyncResult } from "@/lib/pos/payload";
import type { PosDB } from "./db";

export type Poster = (body: unknown) => Promise<{ ok: boolean; status: number; json: () => Promise<{ results?: SyncResult[] }> }>;

const defaultPost: Poster = (body) =>
  fetch("/api/sync", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

export const BATCH = 20;
const backoff = (attempts: number) => Math.min(5 * 60_000, 5000 * 2 ** attempts);

let running: Promise<SyncSummary> | null = null;
export type SyncSummary = { sent: number; synced: number; rejected: number; error?: string };

/** Kirim antrean ke server. Hanya satu proses berjalan; panggilan paralel menunggu hasil yang sama. */
export function syncNow(db: PosDB, post: Poster = defaultPost, now = () => Date.now()): Promise<SyncSummary> {
  running ??= run(db, post, now).finally(() => (running = null));
  return running;
}

async function run(db: PosDB, post: Poster, now: () => number): Promise<SyncSummary> {
  const sum: SyncSummary = { sent: 0, synced: 0, rejected: 0 };
  for (let guard = 0; guard < 50; guard++) {
    const shifts = await db.pendingShifts.where("sync_status").equals("pending").toArray();
    const orders = (await db.pendingOrders.where("sync_status").equals("pending").toArray())
      .filter((o) => o.next_try_at <= now())
      .sort((a, b) => a.created_at.localeCompare(b.created_at))
      .slice(0, BATCH);
    if (!shifts.length && !orders.length) break;

    const ids = orders.map((o) => o.client_tx_id);
    await db.pendingOrders.where("client_tx_id").anyOf(ids).modify({ sync_status: "syncing" });
    let results: SyncResult[];
    try {
      const res = await post({ shifts: shifts.map((s) => s.payload), orders: orders.map((o) => o.payload) });
      if (!res.ok) throw new Error(`Server ${res.status}`);
      results = (await res.json()).results ?? [];
    } catch (e) {
      // jaringan/5xx: tetap pending dengan backoff, tidak ada data yang hilang
      for (const o of orders)
        await db.pendingOrders.update(o.client_tx_id, { sync_status: "pending", attempts: o.attempts + 1, next_try_at: now() + backoff(o.attempts), last_error: (e as Error).message });
      return { ...sum, error: (e as Error).message };
    }
    sum.sent += orders.length;
    const sentOrders = new Map(orders.map((o) => [o.client_tx_id, JSON.stringify(o.payload)]));
    const sentShifts = new Map(shifts.map((x) => [x.client_shift_id, JSON.stringify(x.payload)]));
    for (const r of results) {
      const ok = r.status !== "rejected";
      const error = r.error ?? r.code ?? "Ditolak server";
      if (r.client_tx_id && sentOrders.has(r.client_tx_id)) {
        const cur = await db.pendingOrders.get(r.client_tx_id);
        // diubah kasir saat sedang dikirim (mis. open bill ditambah item) → biarkan pending untuk kirim ulang
        if (cur && JSON.stringify(cur.payload) !== sentOrders.get(r.client_tx_id)) continue;
        await db.pendingOrders.update(r.client_tx_id, ok ? { sync_status: "synced", last_error: null } : { sync_status: "failed", last_error: error });
        if (ok) sum.synced++;
        else sum.rejected++;
      }
      if (r.shift_id && sentShifts.has(r.shift_id)) {
        const cur = await db.pendingShifts.get(r.shift_id);
        if (cur && JSON.stringify(cur.payload) !== sentShifts.get(r.shift_id)) continue;
        await db.pendingShifts.update(r.shift_id, ok ? { sync_status: "synced", last_error: null } : { sync_status: "failed", last_error: error });
      }
    }
    // order/shift tanpa hasil dari server dikembalikan ke antrean (dicoba lagi di sync berikutnya)
    await db.pendingOrders.where("sync_status").equals("syncing").modify({ sync_status: "pending", next_try_at: now() + backoff(0) });
    if (results.length === 0) break;
  }
  await purgeSynced(db, now());
  return sum;
}

/** Order lunas yang sudah tersinkron dihapus setelah 7 hari (open bill tetap disimpan). */
export async function purgeSynced(db: PosDB, now: number) {
  const cutoff = new Date(now - 7 * 86_400_000).toISOString();
  await db.pendingOrders.where("sync_status").equals("synced").filter((o) => o.payload.status !== "open" && o.created_at < cutoff).delete();
}

/** Coba kirim ulang order yang ditolak (mis. setelah upgrade paket). */
export async function retryFailed(db: PosDB) {
  await db.pendingOrders.where("sync_status").equals("failed").modify({ sync_status: "pending", next_try_at: 0, attempts: 0 });
}
