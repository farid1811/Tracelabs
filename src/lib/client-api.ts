"use client";

export class ApiError extends Error {
  constructor(public status: number, message: string, public body: Record<string, unknown>) {
    super(message);
  }
}

export const PLAN_EVENT = "trace:plan-upgrade";

/** fetch JSON ke API internal. 403 PLAN_UPGRADE_REQUIRED otomatis membuka modal upgrade. */
export async function api<T = unknown>(path: string, init?: { method?: string; body?: unknown }): Promise<T> {
  const res = await fetch(path, {
    method: init?.method ?? (init?.body ? "POST" : "GET"),
    headers: init?.body ? { "Content-Type": "application/json" } : undefined,
    body: init?.body ? JSON.stringify(init.body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (data?.code === "PLAN_UPGRADE_REQUIRED") window.dispatchEvent(new CustomEvent(PLAN_EVENT, { detail: data }));
    const issue = data?.issues?.[0];
    throw new ApiError(res.status, issue ? `${issue.path?.join(".")}: ${issue.message}` : data?.message ?? "Gagal memproses.", data);
  }
  return data as T;
}
