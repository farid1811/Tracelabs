import type { Session } from "./session";

/** Catat aktivitas sensitif (void, refund, ubah harga, dll). Selalu dicatat; halaman audit di-gate paket. */
export async function audit(
  s: Pick<Session, "store" | "user">,
  action: string,
  entity: string,
  entityId: string | null,
  before: unknown,
  after: unknown,
) {
  await s.store.insert("audit_logs", { actor: s.user.name, action, entity, entity_id: entityId, before, after });
}
