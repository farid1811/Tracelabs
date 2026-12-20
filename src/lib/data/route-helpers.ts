import { HttpError, assertCan } from "@/lib/api";
import { assertFeature, assertWritable } from "@/lib/entitlements/server";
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

