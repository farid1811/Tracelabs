import { HttpError, json, withSession } from "@/lib/api";
import type { TableName } from "@/lib/data/types";
import { resolve, strip } from "@/lib/data/route-helpers";

type Ctx = { params: Promise<{ table: string; id: string }> };
type AnyRow = Record<string, unknown> & { id: string };

async function load(s: Parameters<typeof resolve>[0], table: string, id: string) {
  const before = (await s.store.get(table as TableName, id)) as AnyRow | null;
  if (!before) throw new HttpError(404, "Data tidak ditemukan.", "NOT_FOUND");
  return before;
}

export const PATCH = withSession(async (s, req, { params }: Ctx) => {
  const { table, id } = await params;
  const res = resolve(s, table, true)!;
  const before = await load(s, table, id);
  const input = res.schema.partial().parse(await req.json()) as AnyRow;
  const prepared = res.prepare ? await res.prepare(s, { ...input }, before) : input;
  const after = (await s.store.update(table as TableName, id, prepared as never)) as unknown as AnyRow;
  await res.afterUpdate?.(s, before, after, input);
  return json(strip([after], res.hidden)[0]);
});

export const DELETE = withSession(async (s, _req, { params }: Ctx) => {
  const { table, id } = await params;
  resolve(s, table, true);
  const before = await load(s, table, id);
  if (table === "users_roles" && before.role === "owner" && s.user.role !== "owner") throw new HttpError(403, "Hanya pemilik yang bisa menghapus akun pemilik.", "FORBIDDEN");
  await s.store.remove(table as TableName, id);
  return json({ ok: true });
});
