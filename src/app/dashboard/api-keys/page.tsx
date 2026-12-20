"use client";

import { useState } from "react";
import { CrudPage } from "@/components/app/CrudPage";
import { Modal } from "@/components/pos/PosApp";

export default function ApiKeysPage() {
  const [secret, setSecret] = useState<{ key: string; webhook: string } | null>(null);
  return (
    <>
      <CrudPage title="Integrasi (API & Webhook)" table="api_keys" feature="api_webhook"
        description="API key untuk integrasi (akuntansi, marketplace). Webhook menerima event order.paid via HTTPS POST."
        fields={[
          { key: "name", label: "Nama integrasi", required: true },
          { key: "key_prefix", label: "Key", form: false, render: (r) => <code className="rounded bg-pos-bg px-1.5 py-0.5">{String(r.key_prefix)}…</code> },
          { key: "webhook_url", label: "Webhook URL", placeholder: "https://contoh.com/webhook", help: "Harus HTTPS. Kosongkan bila tidak perlu." },
          { key: "created_at", label: "Dibuat", type: "date", form: false },
        ]}
        transform={(d) => ({ name: d.name, webhook_url: d.webhook_url || null })}
        onCreated={(r) => setSecret({ key: String(r.secret ?? ""), webhook: String(r.webhook_secret ?? "") })}
      />
      {secret && (
        <Modal title="Simpan API key ini" onClose={() => setSecret(null)}>
          <p className="text-sm text-pos-muted">Key hanya ditampilkan sekali. Simpan di tempat aman; bila hilang, buat key baru.</p>
          {([["API key", secret.key], ["Webhook signing secret", secret.webhook]] as const).map(([label, value]) => (
            <div key={label} className="mt-3">
              <p className="text-xs font-semibold text-pos-muted">{label}</p>
              <code className="mt-1 block break-all rounded-lg bg-pos-bg p-3 text-sm">{value}</code>
              <button type="button" onClick={() => navigator.clipboard?.writeText(value)} className="mt-2 min-h-11 w-full rounded-lg border border-pos-line font-semibold hover:bg-pos-bg">Salin {label}</button>
            </div>
          ))}
          <p className="mt-3 text-xs text-pos-muted">Verifikasi webhook: header <code>X-TraceLabs-Signature: t=…,v1=…</code> = HMAC-SHA256(secret, <code>&lt;t&gt;.&lt;body&gt;</code>).</p>
        </Modal>
      )}
    </>
  );
}
