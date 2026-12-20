/** Kerangka setinggi laporan asli: tidak ada loncatan layout saat data masuk. */
export function ReportSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Memuat laporan">
      <div className="skeleton h-10 w-72 max-w-full" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-24" />)}
      </div>
      <div className="skeleton h-64" />
    </div>
  );
}
