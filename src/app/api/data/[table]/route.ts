import { json, withSession } from "@/lib/api";
import { resolve, strip } from "@/lib/data/route-helpers";
import type { TableName } from "@/lib/data/types";
import { assertQuota, countQuota } from "@/lib/entitlements/server";

type Ctx = { params: Promise<{ table: string }> };

export const GET = withSession(async (s, _req, { params }: Ctx) => {
  const { table } = await params;
  const res = resolve(s, table, false);
  let rows = (await s.store.list(table as TableName)) as unknown as (Record<string, unknown> & { id: string })[];
  if (res?.decorate) rows = await res.decorate(s, rows);
  rows.sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
  return json(strip(rows, res?.hidden));
});

export const POST = withSession(async (s, req, { params }: Ctx) => {
  const { table } = await params;
  const res = resolve(s, table, true)!;
  if (res.quota) assertQuota(s, res.quota, await countQuota(s, res.quota));
  const input = res.schema.parse(await req.json()) as Record<string, unknown> & { id: string };
  const prepared = res.prepare ? await res.prepare(s, { ...input }) : input;
  // field berawalan __ = nilai sekali-tampil (mis. API key), tidak disimpan
  const once = Object.fromEntries(Object.entries(prepared).filter(([k]) => k.startsWith("__")).map(([k, v]) => [k.slice(2), v]));
  const data = Object.fromEntries(Object.entries(prepared).filter(([k]) => !k.startsWith("__")));
  const row = (await s.store.insert(table as TableName, data as never)) as unknown as Record<string, unknown> & { id: string };
  await res.afterInsert?.(s, row, input);
  return json({ ...strip([row], res.hidden)[0], ...once }, 201);
});
