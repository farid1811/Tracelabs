import { HttpError, assertCan } from "@/lib/api";
import { assertFeature, assertQuota, assertWritable, countQuota } from "@/lib/entitlements/server";
import { READ_ONLY, RESOURCES } from "./resources";
import type { Session } from "./session";
import type { TableName } from "./types";

export function resolve(s: Session, table: string, write: boolean) {
  const res = RESOURCES[table as TableName];
  if (!res && (write || !(table in READ_ONLY))) throw new HttpError(404, "Data tidak ditemukan.", "NOT_FOUND");
  const feature = res ? res.feature : READ_ONLY[table as TableName];
  if (feature) assertFeature(s, feature);
  if (write) {
    assertWritable(s);
    assertCan(s, res?.perm ?? "manage");
  }
  return res;
}

export function strip(rows: Record<string, unknown>[], hidden: string[] = []) {
  return rows.map((r) => Object.fromEntries(Object.entries(r).filter(([k]) => !hidden.includes(k))));
}


/** Buat satu baris lewat konfigurasi RESOURCES (izin, kuota, Zod, hook). Dipakai POST generik & impor. */
export async function createRow(s: Session, table: string, raw: unknown) {
  const res = resolve(s, table, true)!;
  if (res.quota) assertQuota(s, res.quota, await countQuota(s, res.quota));
  const input = res.schema.parse(raw) as Record<string, unknown> & { id: string };
  const prepared = res.prepare ? await res.prepare(s, { ...input }) : input;
  // field berawalan __ = nilai sekali-tampil (mis. API key), tidak disimpan
  const once = Object.fromEntries(Object.entries(prepared).filter(([k]) => k.startsWith("__")).map(([k, v]) => [k.slice(2), v]));
  const data = Object.fromEntries(Object.entries(prepared).filter(([k]) => !k.startsWith("__")));
  const row = (await s.store.insert(table as TableName, data as never)) as unknown as Record<string, unknown> & { id: string };
  await res.afterInsert?.(s, row, input);
  return { ...strip([row], res.hidden)[0], ...once };
}
