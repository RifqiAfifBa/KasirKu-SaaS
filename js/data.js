window.KASIRKU_SEED = {
  toko: {
    nama: "Kopi Senja",
    kota: "Klaten",
    alamat: "Jl. Pemuda No. 12, Klaten, Jawa Tengah",
    telepon: "0812-3456-7890",
    email: "halo@kopisenja.id",
    jamBuka: "08:00",
    jamTutup: "22:00",
    catatan: "Terima kasih sudah ngopi di Kopi Senja!\nSimpan struk ini sebagai bukti pembayaran."
  },
  user: {
    nama: "Budi Santoso",
    inisial: "BS",
    role: "Kasir",
    shift: "Pagi"
  },
  cart: [
    { id: 1, qty: 1 },
    { id: 4, qty: 1 }
  ],
  produk: [
    { id: 1, nama: "Kopi Susu Gula Aren", sku: "KOP-001", kategori: "Minuman", harga: 22000, modal: 9500, stok: 12, emoji: "☕", desc: "Large • Less Sugar", favorit: true },
    { id: 2, nama: "Americano Ice", sku: "KOP-002", kategori: "Minuman", harga: 18000, modal: 7000, stok: 24, emoji: "🧊", desc: "Regular • Ice", favorit: true },
    { id: 3, nama: "Butterscotch Latte", sku: "KOP-003", kategori: "Minuman", harga: 25000, modal: 11000, stok: 8, emoji: "🥛", desc: "Hot • Signature", favorit: false },
    { id: 4, nama: "Butter Croissant", sku: "BAK-001", kategori: "Makanan", harga: 18000, modal: 8000, stok: 6, emoji: "🥐", desc: "Plain • Hangat", favorit: true },
    { id: 5, nama: "Chocolate Donut", sku: "BAK-002", kategori: "Makanan", harga: 12000, modal: 5000, stok: 0, emoji: "🍩", desc: "Glasir Cokelat", favorit: false },
    { id: 6, nama: "Chicken Pastry", sku: "BAK-003", kategori: "Makanan", harga: 20000, modal: 9000, stok: 14, emoji: "🥟", desc: "Renyah • Gurih", favorit: false },
    { id: 7, nama: "Air Mineral", sku: "MIN-001", kategori: "Minuman", harga: 5000, modal: 2200, stok: 48, emoji: "💧", desc: "Dingin • 600 ml", favorit: false },
    { id: 8, nama: "Es Teh Manis", sku: "MIN-002", kategori: "Minuman", harga: 8000, modal: 2500, stok: 30, emoji: "🧋", desc: "Segar • 500 ml", favorit: false },
    { id: 9, nama: "Matcha Latte", sku: "KOP-004", kategori: "Minuman", harga: 24000, modal: 10500, stok: 9, emoji: "🍵", desc: "Oat Milk", favorit: false },
    { id: 10, nama: "Paket Hemat Kopi + Roti", sku: "PKT-001", kategori: "Paket", harga: 35000, modal: 16000, stok: 10, emoji: "🍱", desc: "Hemat Rp 5.000", favorit: true },
    { id: 11, nama: "Paket Nongkrong", sku: "PKT-002", kategori: "Paket", harga: 65000, modal: 29000, stok: 5, emoji: "🧺", desc: "2 Kopi + 2 Pastry", favorit: false },
    { id: 12, nama: "Kentang Goreng", sku: "SNK-001", kategori: "Makanan", harga: 15000, modal: 6000, stok: 3, emoji: "🍟", desc: "Gurih • Saus Sambal", favorit: false },
    { id: 13, nama: "Berry Smoothie", sku: "MIN-003", kategori: "Minuman", harga: 23000, modal: 9500, stok: 0, emoji: "🥤", desc: "Mix Berry Segar", favorit: false },
    { id: 14, nama: "Es Jeruk Peras", sku: "MIN-004", kategori: "Minuman", harga: 12000, modal: 4500, stok: 20, emoji: "🍊", desc: "Segar • 400 ml", favorit: false }
  ],
  pelanggan: [
    { id: "PLG-001", nama: "Bu Sari", telepon: "0812-3456-7890", catatan: "Warung Sari", limit: 500000, piutang: 150000, tempo: "28 Des 2026", status: "Belum Lunas", inisial: "BS" },
    { id: "PLG-002", nama: "Mas Dedi", telepon: "0857-1122-3344", catatan: "Pelanggan tetap", limit: 300000, piutang: 0, tempo: "-", status: "Lunas", inisial: "MD" },
    { id: "PLG-003", nama: "Mbak Rina", telepon: "0821-9988-7766", catatan: "Katering Rina", limit: 750000, piutang: 420000, tempo: "20 Des 2026", status: "Jatuh Tempo", inisial: "MR" },
    { id: "PLG-004", nama: "Pak Joko", telepon: "0813-5566-7788", catatan: "Warung Kopi Joko", limit: 1000000, piutang: 300000, tempo: "05 Jan 2027", status: "Belum Lunas", inisial: "PJ" },
    { id: "PLG-005", nama: "Kopi & Co.", telepon: "0878-2211-4455", catatan: "Reseller", limit: 2000000, piutang: 850000, tempo: "30 Des 2026", status: "Belum Lunas", inisial: "KC" }
  ],
  transaksi: [
    {
      id: "TRX-1082", tanggal: "Hari ini", waktu: "14.32", kasir: "Budi Santoso", metode: "Tunai", itemsCount: 2,
      items: [
        { id: 1, nama: "Kopi Susu Gula Aren", emoji: "☕", harga: 22000, qty: 1 },
        { id: 4, nama: "Butter Croissant", emoji: "🥐", harga: 18000, qty: 1 }
      ],
      subtotal: 40000, diskonPersen: 0, diskon: 0, total: 40000, diterima: 50000, kembali: 10000,
      pelangganId: null, pelangganNama: "Pelanggan umum", status: "Lunas", sisaUtang: 0, tempo: "", wa: "081234567890"
    },
    {
      id: "TRX-1081", tanggal: "Hari ini", waktu: "14.21", kasir: "Budi Santoso", metode: "QRIS", itemsCount: 3,
      items: [
        { id: 1, nama: "Kopi Susu Gula Aren", emoji: "☕", harga: 22000, qty: 2 },
        { id: 6, nama: "Chicken Pastry", emoji: "🥟", harga: 20000, qty: 1 }
      ],
      subtotal: 64000, diskonPersen: 0, diskon: 0, total: 64000, diterima: 64000, kembali: 0,
      pelangganId: "PLG-002", pelangganNama: "Mas Dedi", status: "Lunas", sisaUtang: 0, tempo: "", wa: "0857-1122-3344"
    },
    {
      id: "TRX-1080", tanggal: "Hari ini", waktu: "13.58", kasir: "Rifqi Pratama", metode: "Utang", itemsCount: 5,
      items: [
        { id: 11, nama: "Paket Nongkrong", emoji: "🧺", harga: 65000, qty: 2 },
        { id: 9, nama: "Matcha Latte", emoji: "🍵", harga: 24000, qty: 2 },
        { id: 1, nama: "Kopi Susu Gula Aren", emoji: "☕", harga: 22000, qty: 1 }
      ],
      subtotal: 200000, diskonPersen: 0, diskon: 0, total: 200000, diterima: 0, kembali: 0, dibayar: 50000,
      pelangganId: "PLG-001", pelangganNama: "Bu Sari", status: "Belum Lunas", sisaUtang: 150000, tempo: "28 Des 2026", wa: "0812-3456-7890"
    },
    {
      id: "TRX-1079", tanggal: "Hari ini", waktu: "13.40", kasir: "Budi Santoso", metode: "Utang", itemsCount: 9,
      items: [
        { id: 11, nama: "Paket Nongkrong", emoji: "🧺", harga: 65000, qty: 4 },
        { id: 10, nama: "Paket Hemat Kopi + Roti", emoji: "🍱", harga: 35000, qty: 4 },
        { id: 6, nama: "Chicken Pastry", emoji: "🥟", harga: 20000, qty: 1 }
      ],
      subtotal: 420000, diskonPersen: 0, diskon: 0, total: 420000, diterima: 0, kembali: 0, dibayar: 0,
      pelangganId: "PLG-003", pelangganNama: "Mbak Rina", status: "Jatuh Tempo", sisaUtang: 420000, tempo: "20 Des 2026", wa: "0821-9988-7766"
    },
    {
      id: "TRX-1078", tanggal: "Hari ini", waktu: "12.55", kasir: "Rifqi Pratama", metode: "Utang", itemsCount: 8,
      items: [
        { id: 3, nama: "Butterscotch Latte", emoji: "🥛", harga: 25000, qty: 4 },
        { id: 11, nama: "Paket Nongkrong", emoji: "🧺", harga: 65000, qty: 2 },
        { id: 10, nama: "Paket Hemat Kopi + Roti", emoji: "🍱", harga: 35000, qty: 2 }
      ],
      subtotal: 300000, diskonPersen: 0, diskon: 0, total: 300000, diterima: 0, kembali: 0, dibayar: 0,
      pelangganId: "PLG-004", pelangganNama: "Pak Joko", status: "Belum Lunas", sisaUtang: 300000, tempo: "05 Jan 2027", wa: "0813-5566-7788"
    },
    {
      id: "TRX-1077", tanggal: "Hari ini", waktu: "11.30", kasir: "Budi Santoso", metode: "Utang", itemsCount: 14,
      items: [
        { id: 11, nama: "Paket Nongkrong", emoji: "🧺", harga: 65000, qty: 12 },
        { id: 10, nama: "Paket Hemat Kopi + Roti", emoji: "🍱", harga: 35000, qty: 2 }
      ],
      subtotal: 850000, diskonPersen: 0, diskon: 0, total: 850000, diterima: 0, kembali: 0, dibayar: 0,
      pelangganId: "PLG-005", pelangganNama: "Kopi & Co.", status: "Belum Lunas", sisaUtang: 850000, tempo: "30 Des 2026", wa: "0878-2211-4455"
    },
    {
      id: "TRX-1076", tanggal: "Hari ini", waktu: "10.12", kasir: "Rifqi Pratama", metode: "Tunai", itemsCount: 2,
      items: [
        { id: 1, nama: "Kopi Susu Gula Aren", emoji: "☕", harga: 22000, qty: 1 },
        { id: 4, nama: "Butter Croissant", emoji: "🥐", harga: 18000, qty: 1 }
      ],
      subtotal: 40000, diskonPersen: 0, diskon: 0, total: 40000, diterima: 50000, kembali: 10000,
      pelangganId: "PLG-002", pelangganNama: "Mas Dedi", status: "Lunas", sisaUtang: 0, tempo: "", wa: "0857-1122-3344"
    },
    {
      id: "TRX-1075", tanggal: "Hari ini", waktu: "09.05", kasir: "Budi Santoso", metode: "QRIS", itemsCount: 4,
      items: [
        { id: 3, nama: "Butterscotch Latte", emoji: "🥛", harga: 25000, qty: 1 },
        { id: 6, nama: "Chicken Pastry", emoji: "🥟", harga: 20000, qty: 1 },
        { id: 7, nama: "Air Mineral", emoji: "💧", harga: 5000, qty: 1 },
        { id: 8, nama: "Es Teh Manis", emoji: "🧋", harga: 8000, qty: 1 }
      ],
      subtotal: 58000, diskonPersen: 0, diskon: 0, total: 58000, diterima: 58000, kembali: 0,
      pelangganId: "PLG-001", pelangganNama: "Bu Sari", status: "Lunas", sisaUtang: 0, tempo: "", wa: "0812-3456-7890"
    },
    {
      id: "TRX-1074", tanggal: "Kemarin", waktu: "16.20", kasir: "Budi Santoso", metode: "Transfer", itemsCount: 9,
      items: [
        { id: 11, nama: "Paket Nongkrong", emoji: "🧺", harga: 65000, qty: 2 },
        { id: 10, nama: "Paket Hemat Kopi + Roti", emoji: "🍱", harga: 35000, qty: 2 },
        { id: 8, nama: "Es Teh Manis", emoji: "🧋", harga: 8000, qty: 5 }
      ],
      subtotal: 240000, diskonPersen: 0, diskon: 0, total: 240000, diterima: 240000, kembali: 0,
      pelangganId: "PLG-005", pelangganNama: "Kopi & Co.", status: "Lunas", sisaUtang: 0, tempo: "", wa: "0878-2211-4455"
    },
    {
      id: "TRX-1073", tanggal: "Kemarin", waktu: "15.10", kasir: "Rifqi Pratama", metode: "Tunai", itemsCount: 4,
      items: [
        { id: 2, nama: "Americano Ice", emoji: "🧊", harga: 18000, qty: 4 }
      ],
      subtotal: 72000, diskonPersen: 0, diskon: 0, total: 72000, diterima: 100000, kembali: 28000,
      pelangganId: "PLG-004", pelangganNama: "Pak Joko", status: "Lunas", sisaUtang: 0, tempo: "", wa: "0813-5566-7788"
    },
    {
      id: "TRX-1072", tanggal: "Kemarin", waktu: "14.05", kasir: "Budi Santoso", metode: "QRIS", itemsCount: 2,
      items: [
        { id: 1, nama: "Kopi Susu Gula Aren", emoji: "☕", harga: 22000, qty: 1 },
        { id: 3, nama: "Butterscotch Latte", emoji: "🥛", harga: 25000, qty: 1 }
      ],
      subtotal: 47000, diskonPersen: 0, diskon: 0, total: 47000, diterima: 47000, kembali: 0,
      pelangganId: null, pelangganNama: "Pelanggan umum", status: "Lunas", sisaUtang: 0, tempo: "", wa: "081234567890"
    }
  ],
  pengguna: [
    { nama: "Budi Santoso", inisial: "BS", email: "budi@kopisenja.id", role: "Kasir", shift: "Pagi" },
    { nama: "Rifqi Pratama", inisial: "RP", email: "rifqi@kopisenja.id", role: "Kasir", shift: "Siang" },
    { nama: "Sari Wulandari", inisial: "SW", email: "sari@kopisenja.id", role: "Owner", shift: "Semua" }
  ],
  shift: [
    { nama: "Shift Pagi", jam: "08.00 – 16.00", kasir: "Budi Santoso", kasAwal: 300000, penjualan: 2450000, pengeluaran: 45000, selisih: 0, trx: 64, status: "Berlangsung" },
    { nama: "Shift Siang", jam: "16.00 – 24.00", kasir: "Rifqi Pratama", kasAwal: 300000, penjualan: 1800000, pengeluaran: 20000, selisih: 0, trx: 48, status: "Terjadwal" },
    { nama: "Shift Malam", jam: "00.00 – 08.00", kasir: "Rifqi Pratama", kasAwal: 250000, penjualan: 1150000, pengeluaran: 15000, selisih: 0, trx: 36, status: "Selesai" }
  ],
  printer: {
    nama: "Thermal Bluetooth 58mm",
    ukuran: "58",
    terhubung: true,
    autoPrint: true,
    header: "KOPI SENJA",
    footer: "Terima kasih sudah ngopi!\nStruk ini bukti pembayaran sah."
  },
  pesananTertunda: [
    { id: "TRX-1079", tipe: "Dine-in", catatan: "Meja 04", waktu: "14.05", items: [{ id: 1, qty: 2 }, { id: 4, qty: 1 }] },
    { id: "TRX-1080", tipe: "Take away", catatan: "Nama: Mas Dedi", waktu: "14.18", items: [{ id: 2, qty: 1 }, { id: 5, qty: 2 }] },
    { id: "TRX-1081", tipe: "Delivery", catatan: "Kurir internal", waktu: "14.25", items: [{ id: 10, qty: 1 }, { id: 8, qty: 2 }] }
  ]
};
