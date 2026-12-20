import { assertCan, json, withSession } from "@/lib/api";
import { loadReport } from "@/lib/data/reports";
import { assertFeature } from "@/lib/entitlements/server";

export const GET = withSession(async (s, req) => {
  assertFeature(s, "report_daily");
  assertCan(s, "reports");
  const { report } = await loadReport(s, Object.fromEntries(new URL(req.url).searchParams));
  return json(report);
});
