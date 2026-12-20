const nf = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });

/** Format integer Rupiah: 25000 → "Rp 25.000", -5000 → "-Rp 5.000". */
export function formatRupiah(amount: number): string {
  const n = Math.round(amount);
  return `${n < 0 ? "-" : ""}Rp ${nf.format(Math.abs(n))}`;
}

/** Basis poin → label persen: 1000 → "10%", 1150 → "11,5%". */
export function formatBps(bps: number): string {
  return `${nf.format(bps / 100).replace(/\./g, "")}%`.replace(".", ",");
}
