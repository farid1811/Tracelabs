-- Sprint 10: foto produk kecil (data URL JPEG/PNG/WebP, dikompres di browser) agar ikut katalog offline kasir.
alter table products add column image text
  check (image is null or (length(image) <= 60000 and image ~ '^data:image/(jpeg|png|webp);base64,'));
