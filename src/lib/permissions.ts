// Dipakai server (guard) dan klien (tampilan izin) — tanpa dependensi server.
/** Izin aksi. Owner = semua; role bawaan punya set tetap; custom role memakai daftar permissions. */
export const ROLE_PERMISSIONS: Record<string, string[]> = {
  manager: ["manage", "void", "refund", "price_change", "inventory", "reports", "pos", "kds"],
  cashier: ["pos"],
  staff: ["inventory", "kds"],
};
export const ALL_PERMISSIONS = ["manage", "void", "refund", "price_change", "inventory", "reports", "pos", "kds"] as const;

export function can(user: { role: string; permissions: string[] }, perm: string) {
  if (user.role === "owner") return true;
  if (user.role === "custom") return user.permissions.includes(perm);
  return (ROLE_PERMISSIONS[user.role] ?? []).includes(perm);
}
