"use client";

import { useState } from "react";
import { CrudPage } from "@/components/app/CrudPage";
import { Modal } from "@/components/pos/PosApp";

export default function ApiKeysPage() {
  const [secret, setSecret] = useState<string | null>(null);
  return (
    <>
      <CrudPage title="API & Webhook" table="api_keys" feature="api_webhook"
        description="API key untuk integrasi (akuntansi, marketplace). Webhook menerima event order.paid via HTTPS POST."
        fields={[
          { key: "name", label: "Nama integrasi", required: true },
          { key: "key_prefix", label: "Key", form: false, render: (r) => <code className="rounded bg-pos-bg px-1.5 py-0.5">{String(r.key_prefix)}…</code> },
          { key: "webhook_url", label: "Webhook URL", placeholder: "https://contoh.com/webhook", help: "Harus HTTPS. Kosongkan bila tidak perlu." },
          { key: "created_at", label: "Dibuat", type: "date", form: false },
        ]}
        transform={(d) => ({ name: d.name, webhook_url: d.webhook_url || null })}
        onCreated={(r) => setSecret(String(r.secret ?? ""))}
      />
      {secret && (
        <Modal title="Simpan API key ini" onClose={() => setSecret(null)}>
          <p className="text-sm text-pos-muted">Key hanya ditampilkan sekali. Simpan di tempat aman; bila hilang, buat key baru.</p>
          <code className="mt-3 block break-all rounded-lg bg-pos-bg p-3 text-sm">{secret}</code>
          <button type="button" onClick={() => navigator.clipboard?.writeText(secret)} className="mt-3 min-h-11 w-full rounded-lg bg-pos-accent font-semibold text-white hover:bg-pos-accent-hover">Salin</button>
        </Modal>
      )}
    </>
  );
}
