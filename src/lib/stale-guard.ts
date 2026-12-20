/**
 * Polling + update optimistis: buang hasil polling yang dimulai sebelum/selama penulisan lokal,
 * supaya status lama dari server tidak menimpa perubahan yang baru diketuk (tiket KDS "muncul lagi").
 */
export function staleGuard() {
  let seq = 0;
  let inflight = 0;
  return {
    /** panggil saat polling dimulai; simpan nilainya */
    begin: () => seq,
    /** true bila hasil polling boleh dipakai */
    fresh: (s: number) => s === seq && inflight === 0,
    async write<T>(fn: () => Promise<T>) {
      inflight++;
      seq++;
      try {
        return await fn();
      } finally {
        inflight--;
        seq++;
      }
    },
  };
}
