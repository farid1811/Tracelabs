"use client";

export class ApiError extends Error {
  constructor(public status: number, message: string, public body: Record<string, unknown>) {
    super(message);
  }
}

export const PLAN_EVENT = "trace:plan-upgrade";
export const OFFLINE_MESSAGE = "Tidak ada koneksi internet. Periksa jaringan lalu coba lagi.";

/** Pesan error untuk form: nama kolom teknis diganti label yang dilihat pengguna. */
export function formError(e: unknown, labels: Record<string, string>) {
  const issue = e instanceof ApiError ? (e.body.issues as { path?: (string | number)[] }[] | undefined)?.[0] : undefined;
  const label = issue?.path?.[0] !== undefined ? labels[String(issue.path[0])] : undefined;
  return label ? `${label}: ${(e as Error).message}` : (e as Error).message;
}

/** fetch JSON ke API internal. 403 PLAN_UPGRADE_REQUIRED otomatis membuka modal upgrade. */
export async function api<T = unknown>(path: string, init?: { method?: string; body?: unknown }): Promise<T> {
  const res = await fetch(path, {
    method: init?.method ?? (init?.body ? "POST" : "GET"),
    headers: init?.body ? { "Content-Type": "application/json" } : undefined,
    body: init?.body ? JSON.stringify(init.body) : undefined,
  }).catch(() => {
    throw new ApiError(0, OFFLINE_MESSAGE, {});
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (data?.code === "PLAN_UPGRADE_REQUIRED") window.dispatchEvent(new CustomEvent(PLAN_EVENT, { detail: data }));
    const issue = data?.issues?.[0];
    throw new ApiError(res.status, issue?.message ?? data?.message ?? "Gagal memproses. Coba lagi.", data);
  }
  return data as T;
}
