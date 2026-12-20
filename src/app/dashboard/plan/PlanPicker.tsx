"use client";

import { useState } from "react";
import { PlanTable } from "@/components/app/plan";
import { api } from "@/lib/client-api";
import type { Plan } from "@/lib/entitlements/plans";

export function PlanPicker({ current }: { current: Plan }) {
  const [busy, setBusy] = useState(false);
  return (
    <PlanTable current={current} busy={busy} onPick={async (p) => {
      setBusy(true);
      await api("/api/demo", { body: { plan: p } });
      window.location.reload();
    }} />
  );
}
