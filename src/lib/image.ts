/** Kecilkan gambar di browser (sisi terpanjang ≤ maxPx). PNG bila muat, selain itu JPEG makin kecil sampai ≤ maxLen. */
export async function shrinkImage(file: File, maxPx: number, maxLen: number): Promise<string> {
  const img = await createImageBitmap(file);
  const scale = Math.min(1, maxPx / Math.max(img.width, img.height));
  const c = document.createElement("canvas");
  c.width = Math.round(img.width * scale);
  c.height = Math.round(img.height * scale);
  c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
  const png = c.toDataURL("image/png");
  if (png.length <= maxLen) return png;
  for (const q of [0.85, 0.7, 0.55, 0.4]) {
    const jpg = c.toDataURL("image/jpeg", q);
    if (jpg.length <= maxLen) return jpg;
  }
  throw new Error("Gambar terlalu besar. Coba foto lain atau potong dulu.");
}
