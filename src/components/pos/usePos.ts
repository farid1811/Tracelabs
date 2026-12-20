"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { countUnsynced, getDb, getMeta, saveCatalog, setMeta, type CatalogMeta } from "@/lib/offline/db";
import { syncNow, type SyncSummary } from "@/lib/offline/sync";

const subscribe = (cb: () => void) => {
  window.addEventListener("online", cb);
  window.addEventListener("offline", cb);
  return () => {
    window.removeEventListener("online", cb);
    window.removeEventListener("offline", cb);
  };
};
export const useOnline = () => useSyncExternalStore(subscribe, () => navigator.onLine, () => true);

/** State kasir yang hidup di IndexedDB + sinkronisasi otomatis. */
export function usePosData() {
  const db = getDb();
  const router = useRouter();
  const online = useOnline();
  const catalog = useLiveQuery(() => getMeta<CatalogMeta>(db, "catalog"));
  const products = useLiveQuery(() => db.localProducts.orderBy("name").toArray(), [], []);
  const categories = useLiveQuery(() => db.localCategories.orderBy("sort_order").toArray(), [], []);
  const customers = useLiveQuery(() => db.localCustomers.orderBy("name").toArray(), [], []);
  const pending = useLiveQuery(() => countUnsynced(db), [], 0);
  const failed = useLiveQuery(() => db.pendingOrders.where("sync_status").equals("failed").toArray(), [], []);
  const openBills = useLiveQuery(() => db.pendingOrders.filter((o) => o.payload.status === "open").toArray(), [], []);
  const outletId = useLiveQuery(() => getMeta<string>(db, "outletId"));
  const cashier = useLiveQuery(() => getMeta<{ id: string; name: string }>(db, "cashier"));
  // undefined = masih memuat, null = tidak ada shift terbuka
  const shiftId = useLiveQuery(async () => (await getMeta<string | null>(db, "shiftId")) ?? null);
  const shift = useLiveQuery(() => (shiftId ? db.pendingShifts.get(shiftId) : undefined), [shiftId]);
  const [syncing, setSyncing] = useState(false);
  const [lastSync, setLastSync] = useState<SyncSummary | null>(null);
  const [loadError, setLoadError] = useState("");

  const sync = useCallback(async () => {
    if (!navigator.onLine) return;
    setSyncing(true);
    try {
      setLastSync(await syncNow(db));
    } finally {
      setSyncing(false);
    }
  }, [db]);

  const loadCatalog = useCallback(
    async (outlet?: string) => {
      try {
        const res = await fetch(`/api/pos/catalog${outlet ? `?outlet=${outlet}` : ""}`);
        if (res.status === 401) return router.push("/login");
        if (!res.ok) throw new Error(`Gagal memuat katalog (${res.status})`);
        const data = await res.json();
        // bisnis berganti di perangkat ini: shift & kasir lama tidak berlaku
        const prev = await getMeta<CatalogMeta>(db, "catalog");
        if (prev && prev.business.id !== data.business.id) {
          await Promise.all([setMeta(db, "shiftId", null), setMeta(db, "cashier", null), setMeta(db, "outletId", null)]);
        }
        await saveCatalog(db, data);
        const current = await getMeta<string>(db, "outletId");
        if (!current || !data.outlets.some((o: { id: string }) => o.id === current)) await setMeta(db, "outletId", data.outlets[0]?.id ?? null);
        setLoadError("");
      } catch (e) {
        setLoadError(navigator.onLine ? (e as Error).message : "");
      }
    },
    [db, router],
  );

  useEffect(() => {
    // muat katalog terbaru sekali saat layar kasir dibuka; selebihnya data dibaca dari IndexedDB
    getMeta<string>(db, "outletId").then((o) => loadCatalog(o ?? undefined).then(sync));
    const onOnline = () => sync().then(() => loadCatalog());
    window.addEventListener("online", onOnline);
    const timer = setInterval(sync, 30_000);
    return () => {
      window.removeEventListener("online", onOnline);
      clearInterval(timer);
    };
  }, [db, loadCatalog, sync]);

  return { db, online, catalog, products, categories, customers, pending, failed, openBills, outletId, cashier, shift, shiftId, syncing, lastSync, loadError, sync, loadCatalog };
}
