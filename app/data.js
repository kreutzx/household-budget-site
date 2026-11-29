// RumahBudget — seed data: one job, the household's real figures.
// Keluarga Renaldy, 4 anggota (Rendy, istri, 2 anak). Semua angka dalam rupiah.
// Bulan berjalan: November 2026. Data Oktober + Juni–September dipakai untuk laporan.

export const HOUSEHOLD = {
  name: 'Keluarga Renaldy',
  members: 4,
  month: '2026-11',
  currency: 'IDR',
};

export const CATEGORIES = [
  { id: 'belanja',   name: 'Belanja Harian',  color: '#1e7a46', budget: 3200000 },
  { id: 'rumah',     name: 'Sewa & Rumah',    color: '#2563eb', budget: 2800000 },
  { id: 'listrik',   name: 'Listrik & Air',   color: '#c98a12', budget: 950000 },
  { id: 'transport', name: 'Transportasi',    color: '#7c3aed', budget: 1400000 },
  { id: 'makan',     name: 'Makan di Luar',   color: '#db2777', budget: 1200000 },
  { id: 'hiburan',   name: 'Hiburan',         color: '#0891b2', budget: 600000 },
  { id: 'kesehatan', name: 'Kesehatan',       color: '#b3261e', budget: 700000 },
  { id: 'pendidikan',name: 'Pendidikan',      color: '#4d7c0f', budget: 1500000 },
];

// Pendapatan bulanan tetap (gaji + usaha sampingan).
export const INCOME_SOURCES = [
  { id: 'gaji-rendy',   name: 'Gaji Rendy (toko online)',  amount: 12500000 },
  { id: 'gaji-istri',   name: 'Gaji istri (guru)',         amount: 6000000 },
  { id: 'sampingan',    name: 'Usaha sampingan',           amount: 1200000 },
];

// Transaksi: id, tanggal (ISO), keterangan, kategori, jumlah (>0 = keluar, <0 = masuk).
// November 2026: 30 transaksi. Oktober 2026: 18 transaksi (untuk perbandingan & laporan).
export const SEED_TRANSACTIONS = [
  // ---- November 2026 ----
  { id: 't01', date: '2026-11-01', note: 'Gaji Rendy (toko online)', category: 'pendapatan', amount: -12500000 },
  { id: 't02', date: '2026-11-01', note: 'Gaji istri (guru)', category: 'pendapatan', amount: -6000000 },
  { id: 't03', date: '2026-11-01', note: 'Sewa rumah November', category: 'rumah', amount: 2500000 },
  { id: 't04', date: '2026-11-02', note: 'Belanja mingguan — Pasar Tradisional', category: 'belanja', amount: 486000 },
  { id: 't05', date: '2026-11-02', note: 'Bensin motor (Pertalite 10L)', category: 'transport', amount: 100000 },
  { id: 't06', date: '2026-11-03', note: 'Token listrik PLN 200k', category: 'listrik', amount: 200000 },
  { id: 't07', date: '2026-11-04', note: 'Makan malam keluarga — Warteg Bahari', category: 'makan', amount: 142000 },
  { id: 't08', date: '2026-11-05', note: 'SPP anak pertama', category: 'pendidikan', amount: 650000 },
  { id: 't09', date: '2026-11-06', note: 'Belanja bulanan — Indomaret', category: 'belanja', amount: 812500 },
  { id: 't10', date: '2026-11-07', note: 'Langganan internet 100 Mbps', category: 'rumah', amount: 350000 },
  { id: 't11', date: '2026-11-08', note: 'Bioskop keluarga (4 tiket)', category: 'hiburan', amount: 220000 },
  { id: 't12', date: '2026-11-09', note: 'Ongkos ojek online (5x seminggu)', category: 'transport', amount: 185000 },
  { id: 't13', date: '2026-11-10', note: 'Usaha sampingan — penjualan aksesoris', category: 'pendapatan', amount: -1200000 },
  { id: 't14', date: '2026-11-10', note: 'Belanja mingguan — sayur & buah', category: 'belanja', amount: 398000 },
  { id: 't15', date: '2026-11-11', note: 'Tagihan air PDAM', category: 'listrik', amount: 178000 },
  { id: 't16', date: '2026-11-12', note: 'Kontrol gigi anak kedua', category: 'kesehatan', amount: 275000 },
  { id: 't17', date: '2026-11-13', note: 'Les privat matematika', category: 'pendidikan', amount: 400000 },
  { id: 't18', date: '2026-11-14', note: 'Makan siang — Ayam Geprek Sambal', category: 'makan', amount: 96000 },
  { id: 't19', date: '2026-11-15', note: 'Beli buku & alat tulis anak', category: 'pendidikan', amount: 214000 },
  { id: 't20', date: '2026-11-16', note: 'Belanja mingguan — daging & ikan', category: 'belanja', amount: 542000 },
  { id: 't21', date: '2026-11-17', note: 'Servis motor (ganti oli + rem)', category: 'transport', amount: 325000 },
  { id: 't22', date: '2026-11-18', note: 'Langganan streaming (Netflix + Spotify)', category: 'hiburan', amount: 158000 },
  { id: 't23', date: '2026-11-19', note: 'Obat flu & vitamin keluarga', category: 'kesehatan', amount: 132000 },
  { id: 't24', date: '2026-11-20', note: 'Belanja mingguan — beras 10 kg & minyak', category: 'belanja', amount: 468000 },
  { id: 't25', date: '2026-11-21', note: 'Makan malam — Soto Betawi H. Ma’ruf', category: 'makan', amount: 178000 },
  { id: 't26', date: '2026-11-22', note: 'Iuran RT + keamanan', category: 'rumah', amount: 75000 },
  { id: 't27', date: '2026-11-23', note: 'Bensin motor (Pertalite 10L)', category: 'transport', amount: 100000 },
  { id: 't28', date: '2026-11-24', note: 'Belanja mingguan — buah & susu', category: 'belanja', amount: 356000 },
  { id: 't29', date: '2026-11-25', note: 'Beli sepatu sekolah anak pertama', category: 'pendidikan', amount: 289000 },
  { id: 't30', date: '2026-11-26', note: 'Token listrik PLN 200k', category: 'listrik', amount: 200000 },
  // ---- Oktober 2026 ----
  { id: 'o01', date: '2026-10-01', note: 'Gaji Rendy (toko online)', category: 'pendapatan', amount: -12500000 },
  { id: 'o02', date: '2026-10-01', note: 'Gaji istri (guru)', category: 'pendapatan', amount: -6000000 },
  { id: 'o03', date: '2026-10-01', note: 'Sewa rumah Oktober', category: 'rumah', amount: 2500000 },
  { id: 'o04', date: '2026-10-05', note: 'Belanja bulanan — supermarket', category: 'belanja', amount: 2340000 },
  { id: 'o05', date: '2026-10-07', note: 'SPP anak pertama + kedua', category: 'pendidikan', amount: 1150000 },
  { id: 'o06', date: '2026-10-09', note: 'Token listrik + air PDAM', category: 'listrik', amount: 412000 },
  { id: 'o07', date: '2026-10-11', note: 'Servis mobil (ganti ban)', category: 'transport', amount: 1450000 },
  { id: 'o08', date: '2026-10-13', note: 'Makan di luar (3x)', category: 'makan', amount: 486000 },
  { id: 'o09', date: '2026-10-15', note: 'Usaha sampingan', category: 'pendapatan', amount: -950000 },
  { id: 'o10', date: '2026-10-16', note: 'Periksa dokter anak', category: 'kesehatan', amount: 385000 },
  { id: 'o11', date: '2026-10-18', note: 'Bensin + ojek online', category: 'transport', amount: 312000 },
  { id: 'o12', date: '2026-10-20', note: 'Langganan internet + streaming', category: 'hiburan', amount: 508000 },
  { id: 'o13', date: '2026-10-22', note: 'Belanja mingguan (2x)', category: 'belanja', amount: 964000 },
  { id: 'o14', date: '2026-10-24', note: 'Les privat + buku', category: 'pendidikan', amount: 520000 },
  { id: 'o15', date: '2026-10-26', note: 'Makan malam keluarga (2x)', category: 'makan', amount: 294000 },
  { id: 'o16', date: '2026-10-27', note: 'Iuran RT + keamanan', category: 'rumah', amount: 75000 },
  { id: 'o17', date: '2026-10-28', note: 'Obat & vitamin', category: 'kesehatan', amount: 164000 },
  { id: 'o18', date: '2026-10-30', note: 'Belanja akhir bulan', category: 'belanja', amount: 428000 },
  // ---- September 2026 ----
  { id: 's01', date: '2026-09-01', note: 'Gaji Rendy (toko online)', category: 'pendapatan', amount: -12500000 },
  { id: 's02', date: '2026-09-01', note: 'Gaji istri (guru)', category: 'pendapatan', amount: -6000000 },
  { id: 's03', date: '2026-09-01', note: 'Sewa rumah September', category: 'rumah', amount: 2500000 },
  { id: 's04', date: '2026-09-03', note: 'Belanja bulanan — supermarket', category: 'belanja', amount: 2100000 },
  { id: 's05', date: '2026-09-05', note: 'SPP anak pertama + kedua', category: 'pendidikan', amount: 1150000 },
  { id: 's06', date: '2026-09-06', note: 'Token listrik + air PDAM', category: 'listrik', amount: 578000 },
  { id: 's07', date: '2026-09-08', note: 'Belanja mingguan — pasar', category: 'belanja', amount: 720000 },
  { id: 's08', date: '2026-09-10', note: 'Usaha sampingan — penjualan aksesoris', category: 'pendapatan', amount: -1200000 },
  { id: 's09', date: '2026-09-11', note: 'Servis AC kamar', category: 'rumah', amount: 450000 },
  { id: 's10', date: '2026-09-12', note: 'Makan keluarga besar — rumah makan Padang', category: 'makan', amount: 640000 },
  { id: 's11', date: '2026-09-14', note: 'Bensin + ojek online', category: 'transport', amount: 410000 },
  { id: 's12', date: '2026-09-15', note: 'Belanja mingguan — sayur & daging', category: 'belanja', amount: 630000 },
  { id: 's13', date: '2026-09-17', note: 'Les privat matematika', category: 'pendidikan', amount: 400000 },
  { id: 's14', date: '2026-09-19', note: 'Bioskop + streaming', category: 'hiburan', amount: 378000 },
  { id: 's15', date: '2026-09-20', note: 'Servis mobil ringan (aki baru)', category: 'transport', amount: 850000 },
  { id: 's16', date: '2026-09-21', note: 'Belanja dapur & gas', category: 'belanja', amount: 779000 },
  { id: 's17', date: '2026-09-22', note: 'Iuran RT + keamanan', category: 'rumah', amount: 75000 },
  { id: 's18', date: '2026-09-23', note: 'Kontrol gigi anak pertama', category: 'kesehatan', amount: 350000 },
  { id: 's19', date: '2026-09-24', note: 'Pulsa & paket data keluarga', category: 'listrik', amount: 200000 },
  { id: 's20', date: '2026-09-25', note: 'Kado ulang tahun ibu', category: 'hiburan', amount: 300000 },
  { id: 's21', date: '2026-09-26', note: 'Beli buku & alat tulis', category: 'pendidikan', amount: 186000 },
  { id: 's22', date: '2026-09-27', note: 'Obat & vitamin', category: 'kesehatan', amount: 145000 },
  { id: 's23', date: '2026-09-28', note: 'Beli sepatu lari istri', category: 'belanja', amount: 259000 },
];

// Tujuan tabungan: target dan saldo yang sudah terkumpul.
export const SEED_GOALS = [
  { id: 'g1', name: 'Dana Darurat', target: 50000000, saved: 32500000, note: '6 bulan biaya hidup — prioritas utama' },
  { id: 'g2', name: 'Liburan Keluarga', target: 12000000, saved: 7800000, note: 'Liburan ke Yogyakarta, Juni 2027' },
  { id: 'g3', name: 'DP Motor Baru', target: 15000000, saved: 9200000, note: 'Ganti motor lama yang sering mogok' },
  { id: 'g4', name: 'Renovasi Dapur', target: 8000000, saved: 2100000, note: 'Ganti kompor + rak piring baru' },
  { id: 'g5', name: 'Tabungan Pendidikan Anak', target: 25000000, saved: 6400000, note: 'Untuk masuk SMP anak pertama, 2028' },
  { id: 'g6', name: 'Dana Lebaran & THR', target: 6000000, saved: 1750000, note: 'Mudik + THR asisten rumah tangga, 2027' },
];

// Tagihan berulang: jatuh tempo tiap bulan, status bayar untuk November 2026.
export const SEED_BILLS = [
  { id: 'b1', name: 'Listrik PLN (token)', amount: 200000, dueDay: 5, paid: true, paidDate: '2026-11-03', note: 'Isi token 200rb, 2x sebulan' },
  { id: 'b2', name: 'Air PDAM', amount: 178000, dueDay: 10, paid: true, paidDate: '2026-11-11', note: 'Tagihan pemakaian Oktober' },
  { id: 'b3', name: 'Internet 100 Mbps', amount: 350000, dueDay: 7, paid: true, paidDate: '2026-11-07', note: 'Auto-debit tiap tanggal 7' },
  { id: 'b4', name: 'BPJS Kesehatan (4 jiwa)', amount: 140000, dueDay: 10, paid: false, paidDate: null, note: 'Jatuh tempo 10 Nov — belum dibayar' },
  { id: 'b5', name: 'Cicilan motor (ke-14 dari 24)', amount: 685000, dueDay: 15, paid: false, paidDate: null, note: 'Sisa 10x cicilan lagi' },
  { id: 'b6', name: 'Langganan streaming', amount: 158000, dueDay: 18, paid: true, paidDate: '2026-11-18', note: 'Netflix + Spotify keluarga' },
  { id: 'b7', name: 'Iuran RT + keamanan', amount: 75000, dueDay: 22, paid: true, paidDate: '2026-11-22', note: 'Dibayar ke bendahara RT' },
  { id: 'b8', name: 'Asuransi pendidikan anak', amount: 425000, dueDay: 28, paid: false, paidDate: null, note: 'Premi bulanan, jatuh tempo 28 Nov' },
  { id: 'b9', name: 'Pulsa & paket data (4 nomor)', amount: 200000, dueDay: 3, paid: true, paidDate: '2026-11-03', note: 'Paket data keluarga sebulan' },
  { id: 'b10', name: 'Arisan RT', amount: 100000, dueDay: 20, paid: true, paidDate: '2026-11-20', note: 'Arisan ibu-ibu RT 05, putaran ke-8' },
];

// Ringkasan Juni–Oktober 2026 untuk grafik tren (dihitung dari data bulanan keluarga).
export const MONTHLY_HISTORY = [
  { month: '2026-06', label: 'Jun 26', income: 18200000, spent: 13980000 },
  { month: '2026-07', label: 'Jul 26', income: 19700000, spent: 15240000 },
  { month: '2026-08', label: 'Agu 26', income: 19100000, spent: 14750000 },
  { month: '2026-09', label: 'Sep 26', income: 19700000, spent: 13100000 },
  { month: '2026-10', label: 'Okt 26', income: 19450000, spent: 11988000 },
];
