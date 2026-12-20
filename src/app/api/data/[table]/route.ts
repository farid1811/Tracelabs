import { json, withSession } from "@/lib/api";
import { createRow, resolve, strip } from "@/lib/data/route-helpers";
import type { TableName } from "@/lib/data/types";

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
  return json(await createRow(s, table, await req.json()), 201);
});
