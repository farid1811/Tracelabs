/** Email super admin dari env SUPER_ADMIN_EMAILS (pisah koma, tanpa beda huruf besar/kecil). */
export function isSuperAdminEmail(email: string | null | undefined) {
  const list = (process.env.SUPER_ADMIN_EMAILS ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
  return !!email && list.includes(email.toLowerCase());
}
