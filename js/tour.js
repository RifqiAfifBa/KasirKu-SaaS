(function () {
  'use strict';

  const STEP_NAV = {
    targets: ['.sidebar', '.menu-toggle'],
    title: 'Navigasi utama',
    text: 'Semua halaman KasirKu dikelompokkan di sidebar ini: Operasional (Kasir, Keranjang), Inventaris & Analitik (Stok, Laporan, Pelanggan), dan Sistem (Pengaturan, Printer, Pusat Bantuan).',
    place: 'right'
  };

  const STEP_HELP = {
    targets: ['.help-fab'],
    title: 'Bantuan selalu siap',
    text: 'Butuh panduan? Buka tombol Bantuan untuk membaca Pusat Bantuan, memutar ulang tutorial halaman ini, atau chat WhatsApp support.',
    place: 'top'
  };

  const TOURS = {
    pos: [
      STEP_NAV,
      {
        targets: ['[data-tour="search"]'],
        title: 'Cari produk atau scan barcode',
        text: 'Ketik nama produk, SKU, atau scan barcode. Tekan F2 kapan saja untuk langsung fokus ke kolom pencarian.',
        place: 'bottom'
      },
      {
        targets: ['[data-tour="tabs"]'],
        title: 'Filter kategori',
        text: 'Saring katalog berdasarkan kategori atau tampilkan produk favorit agar transaksi makin cepat.',
        place: 'bottom'
      },
      {
        targets: ['.product-card'],
        title: 'Tambahkan produk',
        text: 'Klik tombol + pada kartu produk untuk memasukkannya ke keranjang. Produk dengan stok 0 otomatis dinonaktifkan.',
        place: 'bottom'
      },
      {
        targets: ['[data-tour="cart-preview"]'],
        title: 'Keranjang belanja',
        text: 'Periksa item, jumlah, dan total tagihan di panel ini. Subtotal, diskon, dan total dihitung otomatis dari data produk.',
        place: 'left'
      },
      {
        targets: ['[data-tour="pay-btn"]'],
        title: 'Bayar sekarang',
        text: 'Klik Bayar Sekarang untuk membuka halaman pembayaran. Pilih Tunai, QRIS, Transfer, atau Utang — kembalian dihitung otomatis.',
        place: 'left'
      },
      STEP_HELP
    ],
    keranjang: [
      STEP_NAV,
      {
        targets: ['.cart-card'],
        title: 'Periksa item pesanan',
        text: 'Gunakan tombol − dan + untuk menyesuaikan jumlah tiap item, atau Hapus untuk mengeluarkan item. Tombol Kosongkan Keranjang membatalkan seluruh pesanan.',
        place: 'bottom'
      },
      {
        targets: ['.buyer-field'],
        title: 'Pilih pembeli pesanan',
        text: 'Pilih pelanggan tetap sebagai pembeli agar transaksi masuk ke riwayat belanjanya dan terbawa ke halaman pembayaran serta struk. Biarkan Pelanggan umum untuk pembeli tanpa akun.',
        place: 'left'
      },
      {
        targets: ['.summary-card'],
        title: 'Diskon dan total bayar',
        text: 'Pilih diskon 0%, 5%, atau 10% di sini. Potongan dan Total Bayar dihitung otomatis, lalu klik Lanjut ke Pembayaran untuk memproses transaksi.',
        place: 'left'
      },
      {
        targets: ['.hold-section'],
        title: 'Pesanan tertunda',
        text: 'Pesanan yang ditahan muncul di bagian ini. Klik Lanjutkan untuk memuatnya kembali ke keranjang dan meneruskan transaksi.',
        place: 'top'
      },
      STEP_HELP
    ],
    stok: [
      STEP_NAV,
      {
        targets: ['#addProductBtn'],
        title: 'Tambah produk baru',
        text: 'Klik + Tambah Produk untuk membuka formulir nama, SKU, kategori, harga jual, harga modal, dan stok awal.',
        place: 'bottom'
      },
      {
        targets: ['.stats-grid'],
        title: 'Ringkasan stok',
        text: 'Pantau total SKU, stok menipis (≤ 6 unit), stok habis, dan nilai inventaris yang dihitung dari harga modal × stok.',
        place: 'bottom'
      },
      {
        targets: ['.toolbar'],
        title: 'Cari dan filter produk',
        text: 'Cari berdasarkan nama, SKU, atau kategori, lalu saring status stok (Aman, Menipis, Habis) dan kategori produk.',
        place: 'bottom'
      },
      {
        targets: ['#stockTableBody tr'],
        title: 'Kelola produk',
        text: 'Tabel menampilkan harga, stok, status, dan nilai inventaris. Gunakan tombol Edit untuk mengubah data atau Hapus untuk mengeluarkan produk dari katalog.',
        place: 'bottom'
      },
      STEP_HELP
    ],
    laporan: [
      STEP_NAV,
      {
        targets: ['.report-cards'],
        title: 'Ringkasan performa hari ini',
        text: 'Tiga kartu ini merangkum omset hari ini, jumlah transaksi, dan keuntungan kotor beserta margin rata-ratanya.',
        place: 'bottom'
      },
      {
        targets: ['[aria-labelledby="chartTitle"]'],
        title: 'Tren penjualan 7 hari',
        text: 'Grafik batang menunjukkan omset harian selama tujuh hari terakhir. Batang hijau menandai hari ini.',
        place: 'bottom'
      },
      {
        targets: ['[aria-labelledby="topTitle"]'],
        title: 'Produk terlaris',
        text: 'Urutan lima produk dengan penjualan tertinggi selama tujuh hari, lengkap dengan jumlah unit terjual.',
        place: 'bottom'
      },
      {
        targets: ['[aria-labelledby="trxTitle"]'],
        title: 'Riwayat transaksi terbaru',
        text: 'Daftar transaksi terbaru menampilkan waktu, kasir, jumlah item, metode bayar, total, dan status. Klik Coba proses pembayaran untuk menambah data baru.',
        place: 'top'
      },
      STEP_HELP
    ],
    pelanggan: [
      STEP_NAV,
      {
        targets: ['#addCustomerBtn'],
        title: 'Tambah pelanggan',
        text: 'Klik + Tambah Pelanggan untuk mencatat nama, nomor WhatsApp, batas kredit, dan catatan pelanggan tetap.',
        place: 'bottom'
      },
      {
        targets: ['#addDebtBtn'],
        title: 'Catat utang manual',
        text: 'Klik + Catat Utang untuk menambah tagihan pelanggan tanpa transaksi keranjang. Isi nominal, jatuh tempo, dan catatan; nominal dibatasi sisa batas kredit.',
        place: 'bottom'
      },
      {
        targets: ['.stats-grid'],
        title: 'Ringkasan piutang',
        text: 'Pantau total pelanggan, total piutang yang belum dibayar, dan jumlah pelanggan yang sudah jatuh tempo.',
        place: 'bottom'
      },
      {
        targets: ['.toolbar'],
        title: 'Cari dan filter pelanggan',
        text: 'Cari berdasarkan nama, nomor WhatsApp, atau catatan; saring berdasarkan status Belum Lunas, Lunas, atau Jatuh Tempo.',
        place: 'bottom'
      },
      {
        targets: ['#customerTableBody tr'],
        title: 'Tindak lanjuti tagihan',
        text: 'Lihat batas kredit, sisa piutang, dan jatuh tempo. Buka Rincian untuk melihat riwayat transaksi dan item, klik Ingatkan WA untuk pengingat, atau Catat Cicilan untuk pembayaran sebagian dengan alokasi FIFO.',
        place: 'bottom'
      },
      STEP_HELP
    ],
    pengaturan: [
      STEP_NAV,
      {
        targets: ['[aria-labelledby="storeTitle"]'],
        title: 'Profil toko',
        text: 'Ubah nama, telepon, alamat, email, jam buka–tutup, dan catatan kaki struk. Klik Simpan Perubahan agar tampil di seluruh aplikasi dan struk.',
        place: 'right'
      },
      {
        targets: ['[aria-labelledby="userTitle"]'],
        title: 'Pengguna & hak akses',
        text: 'Ubah peran anggota tim lewat menu Owner/Kasir. Owner dapat mengakses semua fitur, sedangkan Kasir fokus melayani transaksi dan pelanggan.',
        place: 'left'
      },
      {
        targets: ['.shift-section'],
        title: 'Jadwal & rekap shift',
        text: 'Ringkasan kas awal, penjualan, pengeluaran, kas sistem, dan selisih kas untuk setiap shift kerja.',
        place: 'top'
      },
      STEP_HELP
    ],
    printer: [
      STEP_NAV,
      {
        targets: ['#printerStatusCard'],
        title: 'Status koneksi printer',
        text: 'Periksa status printer di sini. Klik Putuskan Koneksi atau Hubungkan Printer untuk simulasi koneksi Bluetooth sebelum mencetak.',
        place: 'bottom'
      },
      {
        targets: ['#printerName'],
        title: 'Konfigurasi printer & struk',
        text: 'Atur nama printer, ukuran kertas 58/80 mm, header, footer, dan opsi Cetak struk otomatis. Jangan lupa klik Simpan Pengaturan.',
        place: 'bottom'
      },
      {
        targets: ['#testPrintBtn'],
        title: 'Tes cetak nota',
        text: 'Klik Tes Cetak Nota untuk simulasi mencetak struk. Jika printer belum terhubung, akan muncul peringatan untuk menghubungkannya terlebih dahulu.',
        place: 'top'
      },
      {
        targets: ['.printer-preview-panel'],
        title: 'Pratinjau struk',
        text: 'Pratinjau di panel ini diperbarui langsung mengikuti header, footer, dan ukuran kertas yang Anda pilih.',
        place: 'left'
      },
      STEP_HELP
    ],
    dokumentasi: [
      STEP_NAV,
      {
        targets: ['.doc-hero'],
        title: 'Pusat Bantuan KasirKu',
        text: 'Halaman ini berisi panduan penggunaan fitur, arsitektur informasi, skor SUS, FAQ, dan kontak dukungan.',
        place: 'bottom'
      },
      {
        targets: ['.doc-toc'],
        title: 'Daftar isi cepat',
        text: 'Klik salah satu tautan untuk langsung menuju bagian panduan, arsitektur informasi, SUS, FAQ, atau kontak dukungan.',
        place: 'bottom'
      },
      {
        targets: ['.doc-search-row'],
        title: 'Cari panduan fitur',
        text: 'Ketik kata kunci seperti “diskon”, “struk”, atau “stok” untuk menyaring kartu panduan secara instan.',
        place: 'bottom'
      },
      {
        targets: ['.guide-card'],
        title: 'Panduan langkah demi langkah',
        text: 'Setiap kartu menjelaskan fitur dengan langkah bernomor dan tautan langsung ke halamannya. Anda juga dapat memutar ulang tutorial di halaman mana pun lewat tombol Bantuan.',
        place: 'bottom'
      },
      STEP_HELP
    ]
  };

  const DONE_PREFIX = 'kasirku.tourDone.';
  let pageKey = '';
  let steps = [];
  let idx = 0;
  let layer = null;
  let spot = null;
  let tip = null;
  let targetEl = null;

  function isUsable(el) {
    if (!el) return false;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return false;
    const style = window.getComputedStyle(el);
    if (style.visibility === 'hidden' || style.display === 'none') return false;
    return rect.right > 0 && rect.left < window.innerWidth;
  }

  function pickTarget(step) {
    for (const sel of step.targets) {
      const found = Array.from(document.querySelectorAll(sel)).find(isUsable);
      if (found) return found;
    }
    return null;
  }

  function onKey(e) {
    if (e.key === 'Escape') finish();
  }

  function build() {
    layer = document.createElement('div');
    layer.className = 'tour-layer is-open';
    layer.innerHTML =
      '<div class="tour-spot" aria-hidden="true"></div>' +
      '<section class="tour-tip" role="dialog" aria-modal="true" aria-labelledby="tourTitle" aria-describedby="tourText" tabindex="-1">' +
      '<div class="tour-top">' +
      '<span class="tour-count" id="tourCount"></span>' +
      '<button class="tour-skip" type="button" id="tourSkip">Lewati tutorial</button>' +
      '</div>' +
      '<h2 class="tour-title" id="tourTitle"></h2>' +
      '<p class="tour-text" id="tourText"></p>' +
      '<div class="tour-foot">' +
      '<div class="tour-dots" id="tourDots" aria-hidden="true"></div>' +
      '<div class="tour-actions">' +
      '<button class="btn btn-ghost btn-sm" type="button" id="tourBack">Kembali</button>' +
      '<button class="btn btn-primary btn-sm" type="button" id="tourNext">Lanjut →</button>' +
      '</div></div></section>';
    document.body.appendChild(layer);
    spot = layer.querySelector('.tour-spot');
    tip = layer.querySelector('.tour-tip');

    layer.querySelector('#tourSkip').addEventListener('click', finish);
    layer.querySelector('#tourNext').addEventListener('click', () => {
      if (idx >= steps.length - 1) finish();
      else { idx += 1; render(); }
    });
    layer.querySelector('#tourBack').addEventListener('click', () => {
      if (idx > 0) { idx -= 1; render(); }
    });
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', reposition);
    window.addEventListener('scroll', reposition, true);
  }

  function render() {
    const step = steps[idx];
    targetEl = pickTarget(step);
    if (layer) {
      layer.querySelector('#tourCount').textContent = 'Langkah ' + (idx + 1) + ' dari ' + steps.length;
      layer.querySelector('#tourTitle').textContent = step.title;
      layer.querySelector('#tourText').textContent = step.text;
      layer.querySelector('#tourNext').textContent = idx === steps.length - 1 ? 'Selesai ✓' : 'Lanjut →';
      layer.querySelector('#tourBack').disabled = idx === 0;
      layer.querySelector('#tourDots').innerHTML = steps.map((_, i) =>
        '<span class="tour-dot' + (i === idx ? ' is-active' : i < idx ? ' is-done' : '') + '"></span>'
      ).join('');
    }
    if (targetEl) targetEl.scrollIntoView({ block: 'center', inline: 'nearest' });
    reposition();
    requestAnimationFrame(reposition);
    setTimeout(reposition, 120);
    if (tip) tip.focus({ preventScroll: true });
  }

  function reposition() {
    if (!layer || !tip) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const pad = 12;
    const rect = targetEl
      ? targetEl.getBoundingClientRect()
      : { left: vw / 2 - 120, top: vh / 2 - 60, right: vw / 2 + 120, bottom: vh / 2 + 60, width: 240, height: 120 };

    const sx = Math.max(rect.left - 6, 6);
    const sy = Math.max(rect.top - 6, 6);
    const sw = Math.max(0, Math.min(rect.width + 12, vw - 12 - sx));
    const sh = Math.max(0, Math.min(rect.height + 12, vh - 12 - sy));
    spot.style.left = sx + 'px';
    spot.style.top = sy + 'px';
    spot.style.width = sw + 'px';
    spot.style.height = sh + 'px';

    const tw = tip.offsetWidth;
    const th = tip.offsetHeight;
    const candidates = {
      bottom: { left: rect.left + rect.width / 2 - tw / 2, top: rect.bottom + 18 },
      top: { left: rect.left + rect.width / 2 - tw / 2, top: rect.top - th - 18 },
      right: { left: rect.right + 20, top: rect.top + rect.height / 2 - th / 2 },
      left: { left: rect.left - tw - 20, top: rect.top + rect.height / 2 - th / 2 }
    };
    const preferred = steps[idx].place || 'bottom';
    const isMobile = vw < 640;
    const order = (isMobile ? ['bottom', 'top', preferred] : [preferred, 'bottom', 'top', 'right', 'left'])
      .filter((p, i, arr) => candidates[p] && arr.indexOf(p) === i);
    const fits = (pos) => pos.left >= pad && pos.top >= pad && pos.left + tw <= vw - pad && pos.top + th <= vh - pad;
    const chosen = order.map(p => candidates[p]).find(fits) || Object.assign({}, candidates.bottom);
    chosen.left = Math.min(Math.max(chosen.left, pad), Math.max(pad, vw - tw - pad));
    chosen.top = Math.min(Math.max(chosen.top, pad), Math.max(pad, vh - th - pad));
    tip.style.left = Math.round(chosen.left) + 'px';
    tip.style.top = Math.round(chosen.top) + 'px';
    tip.dataset.place = Object.keys(candidates).find(k => candidates[k] === chosen) || 'bottom';
  }

  function finish() {
    try { localStorage.setItem(DONE_PREFIX + pageKey, 'true'); } catch (err) { /* abaikan */ }
    document.removeEventListener('keydown', onKey);
    window.removeEventListener('resize', reposition);
    window.removeEventListener('scroll', reposition, true);
    if (layer) layer.remove();
    layer = spot = tip = null;
    targetEl = null;
    document.body.classList.remove('tour-active');
    const focusTarget = document.querySelector('.help-fab') || document.querySelector('#menuToggle') || document.querySelector('.product-card');
    if (focusTarget) focusTarget.focus({ preventScroll: true });
  }

  function start() {
    if (layer) return;
    idx = 0;
    document.body.classList.add('tour-active');
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.has('tour')) {
        url.searchParams.delete('tour');
        window.history.replaceState(null, '', url.pathname + (url.search ? url.search : '') + url.hash);
      }
    } catch (err) { /* abaikan */ }
    build();
    render();
  }

  function boot() {
    pageKey = document.body.dataset.page || '';
    steps = TOURS[pageKey] || [];
    if (!steps.length) return;
    const force = new URLSearchParams(window.location.search).get('tour') === '1';
    let done = false;
    try { done = localStorage.getItem(DONE_PREFIX + pageKey) === 'true'; } catch (err) { /* abaikan */ }
    if (force || !done) setTimeout(start, 450);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
