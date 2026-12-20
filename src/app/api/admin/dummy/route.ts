import { HttpError, errorResponse, json } from "@/lib/api";
import { buildDummyPayload, requireAdmin } from "@/lib/admin";

/** Isi data dummy (selalu mengganti dummy lama). Sandi akun hanya dikembalikan sekali di sini. */
export async function POST() {
  try {
    const { sb } = await requireAdmin();
    const p = await buildDummyPayload();
    const { data, error } = await sb.rpc("admin_import_dummy", { p });
    if (error) throw new HttpError(400, error.message, "ADMIN_ERROR");
    return json({ ...data, accounts: p.accounts.map(({ email, password, name }) => ({ email, password, name })) }, 201);
  } catch (e) {
    return errorResponse(e);
  }
}

export async function DELETE() {
  try {
    const { sb } = await requireAdmin();
    const { data, error } = await sb.rpc("admin_clear_dummy");
    if (error) throw new HttpError(400, error.message, "ADMIN_ERROR");
    return json(data);
  } catch (e) {
    return errorResponse(e);
  }
}
