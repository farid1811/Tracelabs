import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

export const SIGNATURE_HEADER = "X-TraceLabs-Signature";
export const newWebhookSecret = () => `whsec_${randomBytes(24).toString("hex")}`;

/** Format Stripe-like: `t=<unix>,v1=<hex HMAC-SHA256(secret, "<t>.<body>")>`; timestamp ikut ditandatangani (anti replay). */
export function signWebhook(secret: string, body: string, t = Math.floor(Date.now() / 1000)) {
  return `t=${t},v1=${createHmac("sha256", secret).update(`${t}.${body}`).digest("hex")}`;
}

/** Untuk penerima webhook (dan test): cek tanda tangan + umur maksimal (detik). */
export function verifyWebhook(secret: string, body: string, header: string, toleranceSec = 300, now = Math.floor(Date.now() / 1000)) {
  const parts = Object.fromEntries(header.split(",").map((p) => p.split("=") as [string, string]));
  const t = Number(parts.t);
  if (!t || !parts.v1 || Math.abs(now - t) > toleranceSec) return false;
  const want = Buffer.from(signWebhook(secret, body, t).split("v1=")[1], "hex");
  const got = Buffer.from(parts.v1, "hex");
  return want.length === got.length && timingSafeEqual(want, got);
}

type Opts = { attempts?: number; baseDelayMs?: number; fetchImpl?: typeof fetch; sleep?: (ms: number) => Promise<void> };

/** Kirim 1 event dengan retry backoff ringan (0,5 s → 2 s) untuk error jaringan, 429, dan 5xx. 4xx lain tidak diulang. */
export async function deliverWebhook(url: string, secret: string, event: string, data: unknown, opts: Opts = {}) {
  const { attempts = 3, baseDelayMs = 500, fetchImpl = fetch, sleep = (ms) => new Promise((r) => setTimeout(r, ms)) } = opts;
  const id = crypto.randomUUID();
  const body = JSON.stringify({ id, event, created_at: new Date().toISOString(), data });
  let last = "";
  for (let i = 0; i < attempts; i++) {
    if (i) await sleep(baseDelayMs * 4 ** (i - 1));
    try {
      // tanda tangan dibuat ulang tiap percobaan agar timestamp segar
      const res = await fetchImpl(url, {
        method: "POST",
        headers: { "content-type": "application/json", "X-TraceLabs-Event": event, "X-TraceLabs-Delivery": id, [SIGNATURE_HEADER]: signWebhook(secret, body) },
        body,
        redirect: "manual", // jangan ikuti redirect ke host lain
        signal: AbortSignal.timeout(5000),
      });
      if (res.ok) return { ok: true as const, attempts: i + 1 };
      last = `HTTP ${res.status}`;
      if (res.status < 500 && res.status !== 429) break;
    } catch (e) {
      last = (e as Error).message;
    }
  }
  return { ok: false as const, error: last };
}
