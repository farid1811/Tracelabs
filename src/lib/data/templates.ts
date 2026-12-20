import type { Mode } from "./types";

type Item = [name: string, price: number, cost: number];
export type Template = { id: string; mode: Mode; label: string; desc: string; categories: Record<string, Item[]> };

/** Katalog awal per jenis usaha: harga contoh pasar umum, bisa diubah/hapus setelah daftar. */
export const TEMPLATES: Template[] = [
  {
    id: "kopi", mode: "fnb", label: "Kedai Kopi", desc: "Kopi susu, americano, non-kopi, camilan",
    categories: {
      Kopi: [["Es Kopi Susu", 18000, 7000], ["Americano", 15000, 5000], ["Cappuccino", 22000, 8000], ["Kopi Tubruk", 10000, 3000]],
      "Non-Kopi": [["Es Teh Manis", 6000, 1500], ["Matcha Latte", 22000, 9000], ["Coklat Dingin", 20000, 8000]],
      Camilan: [["Roti Bakar", 15000, 6000], ["Kentang Goreng", 15000, 6000], ["Pisang Goreng", 12000, 4000]],
    },
  },
  {
    id: "makan", mode: "fnb", label: "Warung Makan", desc: "Nasi, mie, lauk, minuman",
    categories: {
      Makanan: [["Nasi Goreng", 18000, 8000], ["Mie Goreng", 16000, 7000], ["Ayam Geprek", 20000, 10000], ["Nasi Rames", 15000, 8000], ["Soto Ayam", 17000, 8000]],
      Minuman: [["Es Teh Manis", 5000, 1500], ["Es Jeruk", 7000, 2500], ["Air Mineral", 4000, 2000]],
      Tambahan: [["Nasi Putih", 5000, 2000], ["Telur Ceplok", 5000, 2500], ["Kerupuk", 2000, 800]],
    },
  },
  {
    id: "kelontong", mode: "retail", label: "Toko Kelontong", desc: "Sembako, minuman, kebutuhan harian",
    categories: {
      Sembako: [["Beras 5 kg", 75000, 68000], ["Minyak Goreng 1 L", 18000, 16000], ["Gula Pasir 1 kg", 17500, 15500], ["Telur 1 kg", 29000, 26500], ["Mie Instan", 3500, 2900]],
      Minuman: [["Air Mineral 600 ml", 4000, 2800], ["Teh Botol", 5000, 3800], ["Kopi Sachet", 2000, 1400]],
      Kebutuhan: [["Sabun Mandi", 5000, 3900], ["Pasta Gigi", 12000, 9800], ["Deterjen 800 g", 22000, 19000]],
    },
  },
  {
    id: "fashion", mode: "retail", label: "Toko Pakaian", desc: "Kaos, kemeja, celana, aksesoris",
    categories: {
      Atasan: [["Kaos Polos", 65000, 35000], ["Kemeja Flanel", 150000, 85000], ["Hoodie", 175000, 100000]],
      Bawahan: [["Celana Chino", 160000, 90000], ["Celana Jeans", 200000, 120000]],
      Aksesoris: [["Topi", 50000, 25000], ["Kaus Kaki", 20000, 9000]],
    },
  },
];
