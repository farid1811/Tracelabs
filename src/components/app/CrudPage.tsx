"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { api, formError } from "@/lib/client-api";
import { shrinkImage } from "@/lib/image";
import type { Feature } from "@/lib/entitlements/plans";
import { formatBps, formatRupiah } from "@/lib/money";
import { hasFeature } from "@/lib/entitlements/plans";
import { FeatureGate, usePlan } from "./plan";

export type Row = Record<string, unknown> & { id: string };
type Opt = { value: string; label: string };

export type Field = {
  key: string;
  label: string;
  type?: "text" | "number" | "money" | "bps" | "bool" | "select" | "tiers" | "date" | "image";
  options?: Opt[];
  /** opsi diambil dari tabel lain: value = id, label = kolom */
  ref?: { table: string; label: string };
  required?: boolean;
  placeholder?: string;
  table?: boolean; // tampil di tabel (default true)
  form?: boolean; // tampil di form (default true)
  createOnly?: boolean;
  help?: string;
  feature?: Feature; // field hanya tampil bila paket punya fitur
  hidden?: (draft: Record<string, unknown>) => boolean;
  render?: (row: Row, refs: Record<string, Row[]>) => ReactNode;
};

// datetime-local butuh waktu lokal, bukan UTC
const localInput = (iso: string) => { const d = new Date(iso); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16); };

export function Money({ value }: { value: number }) {
  return <span className={`tabular-nums ${value < 0 ? "text-pos-bad" : ""}`}>{formatRupiah(value)}</span>;
}

export const parseTiers = (s: string) =>
  s.split(",").map((p) => p.trim()).filter(Boolean).map((p) => {
    const [q, price] = p.split(":").map((x) => Number(x.replace(/\D/g, "")));
    return { min_qty: q, price };
  });
const tiersText = (v: unknown) => ((v as { min_qty: number; price: number }[]) ?? []).map((t) => `${t.min_qty}:${t.price}`).join(", ");

export function useRows(table: string | null) {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const reload = useCallback(async () => {
    if (!table) return;
    try {
      setRows(await api<Row[]>(`/api/data/${table}`));
      setError("");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [table]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sinkron data dari server saat mount
    reload();
  }, [reload]);
  return { rows, loading, error, reload };
}

function display(f: Field, row: Row, refs: Record<string, Row[]>): ReactNode {
  if (f.render) return f.render(row, refs);
  const v = row[f.key];
  if (v === null || v === undefined || v === "") return <span className="text-pos-muted">—</span>;
  switch (f.type) {
    case "money":
      return <Money value={v as number} />;
    case "bps":
      return formatBps(v as number);
    case "bool":
      return v ? "Ya" : "Tidak";
    case "tiers":
      return tiersText(v) || "—";
    case "image":
      // eslint-disable-next-line @next/next/no-img-element -- data URL kecil
      return <img src={String(v)} alt="" className="h-10 w-10 rounded-md object-cover" />;
    case "date":
      return new Date(v as string).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });
    case "select": {
      const opts = f.ref ? (refs[f.ref.table] ?? []).map((r) => ({ value: r.id, label: String(r[f.ref!.label]) })) : f.options ?? [];
      return opts.find((o) => o.value === String(v))?.label ?? String(v);
    }
    default:
      return String(v);
  }
}

export function CrudPage({
  title,
  table,
  fields,
  feature,
  description,
  defaults = {},
  canCreate = true,
  canEdit = true,
  actions,
  toolbar,
  transform,
  toForm,
  onCreated,
}: {
  title: string;
  table: string;
  fields: Field[];
  feature?: Feature;
  description?: string;
  defaults?: Record<string, unknown>;
  canCreate?: boolean;
  canEdit?: boolean;
  actions?: (row: Row, reload: () => void) => ReactNode;
  toolbar?: ReactNode;
  /** ubah payload sebelum dikirim */
  transform?: (data: Record<string, unknown>, editing: Row | null) => Record<string, unknown>;
  /** ubah baris sebelum dimuat ke form edit (mis. JSON bersarang → field datar) */
  toForm?: (row: Row) => Record<string, unknown>;
  onCreated?: (row: Row) => void;
}) {
  const body = (
    <CrudInner {...{ title, table, fields, description, defaults, canCreate, canEdit, actions, toolbar, transform, toForm, onCreated }} />
  );
  return feature ? (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{title}</h1>
      <FeatureGate feature={feature}>{body}</FeatureGate>
    </div>
  ) : (
    body
  );
}

function CrudInner({
  title, table, fields: allFields, description, defaults, canCreate, canEdit, actions, toolbar, transform, toForm, onCreated,
}: Omit<Parameters<typeof CrudPage>[0], "feature"> & { defaults: Record<string, unknown> }) {
  const { plan } = usePlan();
  const fields = useMemo(() => allFields.filter((f) => !f.feature || hasFeature(plan, f.feature)), [allFields, plan]);
  const { rows, loading, error, reload } = useRows(table);
  const [refs, setRefs] = useState<Record<string, Row[]>>({});
  const [editing, setEditing] = useState<Row | null | undefined>(undefined); // undefined = form tertutup, null = baru
  const [q, setQ] = useState("");
  const refTables = useMemo(() => [...new Set(fields.filter((f) => f.ref).map((f) => f.ref!.table))], [fields]);

  useEffect(() => {
    Promise.all(refTables.map(async (t) => [t, await api<Row[]>(`/api/data/${t}`).catch(() => [])] as const)).then((e) =>
      setRefs(Object.fromEntries(e)),
    );
  }, [refTables]);

  const cols = fields.filter((f) => f.table !== false);
  const filtered = q
    ? rows.filter((r) => cols.some((f) => String(display(f, r, refs) ?? "").toLowerCase().includes(q.toLowerCase()) || String(r[f.key] ?? "").toLowerCase().includes(q.toLowerCase())))
    : rows;

  async function remove(row: Row) {
    if (!confirm(`Hapus data ini?`)) return;
    try {
      await api(`/api/data/${table}/${row.id}`, { method: "DELETE" });
      reload();
    } catch (e) {
      alert((e as Error).message);
    }
  }

  return (
    <section className="space-y-4">
      {title && (
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex-1">
            <h2 className="text-xl font-bold">{title}</h2>
            {description && <p className="text-sm text-pos-muted">{description}</p>}
          </div>
          {toolbar}
          {canCreate && (
            <button type="button" onClick={() => setEditing(null)} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-pos-accent px-4 text-sm font-semibold text-white transition-[transform,background-color] duration-150 ease-out hover:bg-pos-accent-hover active:scale-[0.98]">
              <Plus className="h-4 w-4" aria-hidden /> Tambah
            </button>
          )}
        </div>
      )}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-pos-muted" aria-hidden />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari…" aria-label={`Cari ${title}`} className="min-h-10 w-full rounded-lg border border-pos-line bg-white pl-9 pr-3 text-sm" />
      </div>
      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-pos-bad">{error}</p>}
      <div className="relative overflow-x-auto rounded-xl border border-pos-line bg-white">
        <table className="w-full text-sm" aria-busy={loading}>
          <thead className="bg-pos-bg text-left text-xs uppercase text-pos-muted">
            <tr>
              {cols.map((f) => (
                <th key={f.key} className={`px-3 py-2 font-semibold ${f.type === "money" || f.type === "number" ? "text-right" : ""}`}>{f.label}</th>
              ))}
              <th className="px-3 py-2"><span className="sr-only">Aksi</span></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              [0, 1, 2].map((i) => (
                <tr key={i} className="border-t border-pos-line" aria-hidden>
                  {cols.map((f) => <td key={f.key} className="px-3 py-3"><div className="skeleton h-4" /></td>)}
                  <td className="px-3 py-3"><div className="skeleton ml-auto h-4 w-12" /></td>
                </tr>
              ))
            ) : filtered.length === 0 ? (
              <tr><td colSpan={cols.length + 1} className="px-3 py-6 text-center text-pos-muted">Belum ada data.</td></tr>
            ) : (
              filtered.map((r) => (
                <tr key={r.id} className="border-t border-pos-line transition-colors duration-150 hover:bg-pos-bg/70">
                  {cols.map((f) => (
                    <td key={f.key} className={`px-3 py-2 ${f.type === "money" || f.type === "number" ? "text-right tabular-nums" : ""}`}>{display(f, r, refs)}</td>
                  ))}
                  <td className="whitespace-nowrap px-3 py-2 text-right">
                    {actions?.(r, reload)}
                    {canEdit && (
                      <>
                        <button type="button" onClick={() => setEditing(r)} className="rounded p-2 text-pos-muted hover:bg-white hover:text-pos-accent" aria-label="Ubah"><Pencil className="h-4 w-4" /></button>
                        <button type="button" onClick={() => remove(r)} className="rounded p-2 text-pos-muted hover:bg-white hover:text-pos-bad" aria-label="Hapus"><Trash2 className="h-4 w-4" /></button>
                      </>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {editing !== undefined && (
        <FormDrawer
          title={editing ? `Ubah ${title}` : `Tambah ${title}`}
          fields={fields}
          refs={refs}
          initial={editing ? toForm?.(editing) ?? editing : defaults}
          editing={!!editing}
          onClose={() => setEditing(undefined)}
          onSubmit={async (data) => {
            const payload = transform ? transform(data, editing ?? null) : data;
            if (editing) await api(`/api/data/${table}/${editing.id}`, { method: "PATCH", body: payload });
            else {
              const created = await api<Row>(`/api/data/${table}`, { body: payload });
              onCreated?.(created);
            }
            setEditing(undefined);
            reload();
          }}
        />
      )}
    </section>
  );
}

export function FormDrawer({
  title, fields, refs, initial, editing, onClose, onSubmit,
}: {
  title: string;
  fields: Field[];
  refs: Record<string, Row[]>;
  initial: Record<string, unknown>;
  editing: boolean;
  onClose: () => void;
  onSubmit: (data: Record<string, unknown>) => Promise<void>;
}) {
  const [draft, setDraft] = useState<Record<string, unknown>>(initial);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k: string, v: unknown) => setDraft((d) => ({ ...d, [k]: v }));
  const visible = fields.filter((f) => f.form !== false && !(f.createOnly && editing) && !f.hidden?.(draft));

  return (
    <div className="anim-fade fixed inset-0 z-40 flex justify-end bg-pos-ink/40" role="dialog" aria-modal="true" aria-label={title}>
      <form
        className="anim-slide-in flex h-full w-full max-w-md flex-col bg-white shadow-xl"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setErr("");
          try {
            const data: Record<string, unknown> = {};
            for (const f of visible) {
              const v = draft[f.key];
              if (f.type === "tiers") data[f.key] = typeof v === "string" ? parseTiers(v) : v ?? [];
              else if (f.type === "select") data[f.key] = v === "" || v === undefined ? null : v;
              else if (v !== undefined) data[f.key] = v;
            }
            await onSubmit(data);
          } catch (e) {
            setErr(formError(e, Object.fromEntries(visible.map((f) => [f.key, f.label]))));
          } finally {
            setBusy(false);
          }
        }}
      >
        <div className="flex items-center justify-between border-b border-pos-line p-4">
          <h2 className="font-bold">{title}</h2>
          <button type="button" onClick={onClose} className="rounded p-2 hover:bg-pos-bg" aria-label="Tutup"><X className="h-5 w-5" /></button>
        </div>
        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {visible.map((f) => (
            <FieldInput key={f.key} f={f} value={draft[f.key]} refs={refs} onChange={(v) => set(f.key, v)} />
          ))}
          {err && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-pos-bad">{err}</p>}
        </div>
        <div className="flex gap-2 border-t border-pos-line p-4">
          <button type="button" onClick={onClose} className="min-h-12 flex-1 rounded-lg border border-pos-line font-semibold">Batal</button>
          <button disabled={busy} className="min-h-12 flex-1 rounded-lg bg-pos-accent font-semibold text-white disabled:opacity-50">{busy ? "Menyimpan…" : "Simpan"}</button>
        </div>
      </form>
    </div>
  );
}

function FieldInput({ f, value, refs, onChange }: { f: Field; value: unknown; refs: Record<string, Row[]>; onChange: (v: unknown) => void }) {
  const cls = "mt-1 w-full rounded-lg border border-pos-line px-3 py-2.5 text-sm";
  const id = `f-${f.key}`;
  let input: ReactNode;
  switch (f.type) {
    case "bool":
      return (
        <label className="flex min-h-11 items-center gap-3 text-sm font-medium">
          <input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} className="h-5 w-5" />
          {f.label}
        </label>
      );
    case "money":
    case "number":
      input = (
        <input id={id} type="number" inputMode="numeric" step={1} min={0} required={f.required} value={value === undefined || value === null ? "" : String(value)}
          onChange={(e) => onChange(e.target.value === "" ? undefined : Math.round(Number(e.target.value)))} className={`${cls} tabular-nums`} placeholder={f.placeholder} />
      );
      break;
    case "bps":
      input = (
        <input id={id} type="number" step={0.01} min={0} max={100} value={value === undefined || value === null ? "" : String((value as number) / 100)}
          onChange={(e) => onChange(Math.round(Number(e.target.value || 0) * 100))} className={`${cls} tabular-nums`} />
      );
      break;
    case "select": {
      const opts = f.ref ? (refs[f.ref.table] ?? []).map((r) => ({ value: r.id, label: String(r[f.ref!.label]) })) : f.options ?? [];
      input = (
        <select id={id} required={f.required} value={value === null || value === undefined ? "" : String(value)} onChange={(e) => {
          const raw = e.target.value;
          const num = f.options?.length && f.options.every((o) => /^\d+$/.test(o.value));
          onChange(num && raw !== "" ? Number(raw) : raw);
        }} className={cls}>
          {!f.required && <option value="">—</option>}
          {f.required && (value === undefined || value === null || value === "") && <option value="">Pilih…</option>}
          {opts.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      );
      break;
    }
    case "tiers":
      return <TiersInput label={f.label} help={f.help} value={typeof value === "string" ? parseTiers(value) : ((value as Tier[] | undefined) ?? [])} onChange={onChange} />;
    case "image":
      return <ImageInput label={f.label} help={f.help} value={(value as string | null) ?? null} onChange={onChange} />;
    case "date":
      input = <input id={id} type="datetime-local" value={value ? localInput(String(value)) : ""} onChange={(e) => onChange(e.target.value ? new Date(e.target.value).toISOString() : null)} className={cls} />;
      break;
    default:
      input = <input id={id} required={f.required} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} placeholder={f.placeholder} className={cls} />;
  }
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium">{f.label}{f.required && <span className="text-pos-bad"> *</span>}</label>
      {input}
      {f.help && <p className="mt-1 text-xs text-pos-muted">{f.help}</p>}
    </div>
  );
}

type Tier = { min_qty: number; price: number };

/** Harga grosir sebagai baris "Beli minimal … → harga …" (bukan format teks). */
function TiersInput({ label, help, value, onChange }: { label: string; help?: string; value: Tier[]; onChange: (v: Tier[]) => void }) {
  const set = (i: number, k: keyof Tier, n: string) => onChange(value.map((t, j) => (j === i ? { ...t, [k]: Math.max(0, Math.round(Number(n) || 0)) } : t)));
  const num = "w-full min-w-0 rounded-lg border border-pos-line px-3 py-2.5 text-sm tabular-nums";
  return (
    <fieldset>
      <legend className="block text-sm font-medium">{label}</legend>
      {help && <p className="text-xs text-pos-muted">{help}</p>}
      <ul className="mt-1 space-y-2">
        {value.map((t, i) => (
          <li key={i} className="flex items-center gap-2 text-sm">
            <span className="shrink-0 text-pos-muted">Beli min.</span>
            <input type="number" inputMode="numeric" min={2} value={t.min_qty || ""} onChange={(e) => set(i, "min_qty", e.target.value)} aria-label={`Jumlah minimal ${i + 1}`} className={num} />
            <span className="shrink-0 text-pos-muted">harga</span>
            <input type="number" inputMode="numeric" min={0} value={t.price || ""} onChange={(e) => set(i, "price", e.target.value)} aria-label={`Harga grosir ${i + 1}`} className={num} />
            <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} className="shrink-0 rounded p-2 text-pos-muted hover:text-pos-bad" aria-label={`Hapus harga grosir ${i + 1}`}><Trash2 className="h-4 w-4" /></button>
          </li>
        ))}
      </ul>
      {value.length < 10 && (
        <button type="button" onClick={() => onChange([...value, { min_qty: (value.at(-1)?.min_qty ?? 1) * 2 || 2, price: 0 }])} className="mt-2 text-sm font-semibold text-pos-accent">+ Tambah harga grosir</button>
      )}
    </fieldset>
  );
}

function ImageInput({ label, help, value, onChange }: { label: string; help?: string; value: string | null; onChange: (v: string | null) => void }) {
  const [err, setErr] = useState("");
  return (
    <div>
      <p className="block text-sm font-medium">{label}</p>
      <div className="mt-1 flex items-center gap-3">
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element -- data URL kecil
          <img src={value} alt="Foto produk" className="h-16 w-16 rounded-lg border border-pos-line object-cover" />
        ) : (
          <span className="grid h-16 w-16 place-items-center rounded-lg border border-dashed border-pos-line text-xs text-pos-muted">Belum ada</span>
        )}
        <label className="inline-flex min-h-11 cursor-pointer items-center rounded-lg border border-pos-line px-3 text-sm font-medium hover:border-pos-accent has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-pos-accent">
          {value ? "Ganti foto" : "Pilih / ambil foto"}
          <input type="file" accept="image/*" className="sr-only" onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            setErr("");
            await shrinkImage(file, 240, 60_000).then(onChange, (x) => setErr((x as Error).message));
          }} />
        </label>
        {value && <button type="button" onClick={() => onChange(null)} className="text-sm text-pos-bad">Hapus</button>}
      </div>
      {help && <p className="mt-1 text-xs text-pos-muted">{help}</p>}
      {err && <p role="alert" className="mt-1 text-xs text-pos-bad">{err}</p>}
    </div>
  );
}

export function Tabs<T extends string>({ tabs, value, onChange }: { tabs: { id: T; label: string; badge?: ReactNode }[]; value: T; onChange: (t: T) => void }) {
  return (
    <div className="flex gap-1 overflow-x-auto border-b border-pos-line" role="tablist">
      {tabs.map((t) => (
        <button key={t.id} type="button" role="tab" aria-selected={value === t.id} onClick={() => onChange(t.id)}
          className={`inline-flex min-h-11 items-center gap-2 whitespace-nowrap border-b-2 px-4 text-sm font-medium transition-colors duration-150 ${value === t.id ? "border-pos-accent text-pos-accent" : "border-transparent text-pos-muted hover:text-pos-ink"}`}>
          {t.label} {t.badge}
        </button>
      ))}
    </div>
  );
}
