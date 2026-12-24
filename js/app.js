(function () {
  'use strict';

  const PAGE = document.body.dataset.page || '';
  const seed = window.KASIRKU_SEED || {};

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  function clone(value) {
    return value === undefined ? value : JSON.parse(JSON.stringify(value));
  }

  const Store = {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem('kasirku.' + key);
        if (raw !== null) return JSON.parse(raw);
      } catch (err) { /* localStorage tidak tersedia */ }
      return typeof fallback === 'function' ? fallback() : clone(fallback);
    },
    set(key, value) {
      try { localStorage.setItem('kasirku.' + key, JSON.stringify(value)); } catch (err) { /* abaikan */ }
    },
    remove(key) {
      try { localStorage.removeItem('kasirku.' + key); } catch (err) { /* abaikan */ }
    }
  };

  function escapeHTML(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function rupiah(value) {
    const num = Number(value) || 0;
    return 'Rp ' + num.toLocaleString('id-ID');
  }

  const BULAN_SINGKAT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

  function addDaysIso(days) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function formatTanggal(value) {
    const str = String(value || '').trim();
    const iso = /^(\d{4})-(\d{2})-(\d{2})/.exec(str);
    if (iso) {
      const month = Number(iso[2]) - 1;
      return String(Number(iso[3])).padStart(2, '0') + ' ' + (BULAN_SINGKAT[month] || '') + ' ' + iso[1];
    }
    return str || '-';
  }

  function parseTempo(value) {
    const str = String(value || '').trim();
    const iso = /^(\d{4})-(\d{2})-(\d{2})/.exec(str);
    if (iso) return new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]));
    const match = /^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/.exec(str);
    if (!match) return null;
    const idx = BULAN_SINGKAT.findIndex(m => m.toLowerCase() === match[2].slice(0, 3).toLowerCase());
    if (idx < 0) return null;
    return new Date(Number(match[3]), idx, Number(match[1]));
  }

  function tempoPast(value) {
    const d = parseTempo(value);
    if (!d) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    d.setHours(0, 0, 0, 0);
    return d < today;
  }

  function dueStatus(value) {
    return tempoPast(value) ? 'Jatuh Tempo' : 'Belum Lunas';
  }

  function methodBadgeClass(method) {
    if (method === 'Tunai') return 'badge-green';
    if (method === 'QRIS') return 'badge-blue';
    if (method === 'Utang') return 'badge-amber';
    return 'badge-purple';
  }

  function statusBadgeClass(status) {
    if (status === 'Lunas') return 'badge-green';
    if (status === 'Jatuh Tempo') return 'badge-red';
    return 'badge-amber';
  }

  function setText(selector, text) {
    const el = typeof selector === 'string' ? $(selector) : selector;
    if (el) el.textContent = text;
  }

  /* ------------------------------------------------------------------ *
   *  DATA AKSES
   * ------------------------------------------------------------------ */
  function getToko() { return Store.get('toko', seed.toko); }
  function getProducts() { return Store.get('produk', seed.produk); }
  function saveProducts(list) { Store.set('produk', list); }
  function getCustomers() { return Store.get('pelanggan', seed.pelanggan); }
  function saveCustomers(list) { Store.set('pelanggan', list); }
  function getTransactions() { return Store.get('transaksi', seed.transaksi); }
  function saveTransactions(list) { Store.set('transaksi', list); }
  function getUserList() { return Store.get('pengguna', seed.pengguna); }
  function saveUserList(list) { Store.set('pengguna', list); }
  function getShifts() { return Store.get('shift', seed.shift); }
  function getPrinter() { return Store.get('printer', seed.printer); }

  function stockStatus(p) {
    if (p.stok <= 0) return { key: 'habis', label: 'Habis', cls: 'is-out' };
    if (p.stok <= 6) return { key: 'menipis', label: 'Menipis', cls: 'is-low' };
    return { key: 'aman', label: 'Aman', cls: 'is-safe' };
  }

  /* ------------------------------------------------------------------ *
   *  KERANJANG
   * ------------------------------------------------------------------ */
  function getCart() { return Store.get('cart', seed.cart); }
  function saveCart(cart) { Store.set('cart', cart); updateSideBadges(); }
  function getDiscount() { return Number(Store.get('diskon', 0)) || 0; }
  function saveDiscount(percent) { Store.set('diskon', Number(percent) || 0); }
  function getCartCustomerId() { return Store.get('cartCustomerId', '') || ''; }
  function setCartCustomerId(id) { if (id) Store.set('cartCustomerId', id); else Store.remove('cartCustomerId'); }
  function getCartCustomer() {
    const id = getCartCustomerId();
    if (!id) return null;
    return getCustomers().find(c => c.id === id) || null;
  }

  function getCartLines() {
    const products = getProducts();
    return getCart().map(item => {
      const p = products.find(x => x.id === item.id);
      if (!p) return null;
      return Object.assign({}, p, { qty: item.qty, lineTotal: p.harga * item.qty });
    }).filter(Boolean);
  }

  function cartSummary() {
    const lines = getCartLines();
    const subtotal = lines.reduce((sum, l) => sum + l.lineTotal, 0);
    const qty = lines.reduce((sum, l) => sum + l.qty, 0);
    const diskonPersen = getDiscount();
    const diskon = Math.round(subtotal * diskonPersen / 100);
    return { lines, subtotal, qty, diskonPersen, diskon, total: subtotal - diskon };
  }

  function addToCart(id) {
    const p = getProducts().find(x => x.id === id);
    if (!p) return;
    if (p.stok <= 0) {
      toast('Stok ' + p.nama + ' sedang habis. Pilih produk lain atau perbarui stok.', 'error', 'Stok habis');
      return;
    }
    const cart = getCart();
    const found = cart.find(i => i.id === id);
    const currentQty = found ? found.qty : 0;
    if (currentQty + 1 > p.stok) {
      toast('Jumlah ' + p.nama + ' melebihi stok tersedia (' + p.stok + ' unit).', 'error', 'Stok tidak cukup');
      return;
    }
    if (found) found.qty += 1;
    else cart.push({ id: id, qty: 1 });
    saveCart(cart);
    toast(p.nama + ' ditambahkan ke keranjang.', 'success');
  }

  function setCartQty(id, qty) {
    const cart = getCart();
    const item = cart.find(i => i.id === id);
    if (!item) return;
    if (qty <= 0) { removeCartItem(id); return; }
    const p = getProducts().find(x => x.id === id);
    if (p && qty > p.stok) {
      toast('Stok tersedia hanya ' + p.stok + ' unit untuk ' + p.nama + '.', 'error', 'Stok tidak cukup');
      qty = p.stok;
    }
    item.qty = qty;
    saveCart(cart);
  }

  function removeCartItem(id) { saveCart(getCart().filter(i => i.id !== id)); }
  function clearCart() { saveCart([]); Store.set('diskon', 0); setCartCustomerId(''); }

  function nextTrxId() {
    let max = 1082;
    getTransactions().forEach(t => {
      const m = /TRX-(\d+)/.exec(t.id || '');
      if (m) max = Math.max(max, Number(m[1]));
    });
    return 'TRX-' + String(max + 1).padStart(4, '0');
  }

  function updateSideBadges() {
    const cart = getCart();
    const qty = cart.reduce((sum, i) => sum + (Number(i.qty) || 0), 0);
    $$('#sideCartCount').forEach(el => { el.textContent = qty; el.hidden = qty === 0; });
    const low = getProducts().filter(p => p.stok > 0 && p.stok <= 6).length;
    $$('#sideLowCount').forEach(el => { el.textContent = low; el.hidden = low === 0; });
  }

  /* ------------------------------------------------------------------ *
   *  TOAST
   * ------------------------------------------------------------------ */
  const TOAST_ICONS = { success: '✓', error: '!', info: 'i' };

  function ensureToastRoot() {
    let root = $('#toast-root');
    if (!root) {
      root = document.createElement('div');
      root.id = 'toast-root';
      root.className = 'toast-root';
      root.setAttribute('aria-live', 'polite');
      document.body.appendChild(root);
    }
    return root;
  }

  function toast(message, type, title) {
    type = type || 'info';
    const root = ensureToastRoot();
    const el = document.createElement('div');
    el.className = 'toast toast-' + type;
    el.setAttribute('role', type === 'error' ? 'alert' : 'status');
    el.innerHTML = '<span class="toast-icon" aria-hidden="true">' + (TOAST_ICONS[type] || 'i') + '</span>' +
      '<div class="toast-body">' + (title ? '<strong>' + escapeHTML(title) + '</strong>' : '') + '<span>' + escapeHTML(message) + '</span></div>' +
      '<button class="toast-close" type="button" aria-label="Tutup notifikasi">✕</button>';
    const remove = () => {
      if (!el.isConnected) return;
      el.classList.add('is-leaving');
      setTimeout(() => el.remove(), 220);
    };
    el.querySelector('.toast-close').addEventListener('click', remove);
    root.appendChild(el);
    setTimeout(remove, type === 'error' ? 5200 : 3600);
  }

  /* ------------------------------------------------------------------ *
   *  MODAL & KONFIRMASI
   * ------------------------------------------------------------------ */
  function openModal(id) {
    const modal = typeof id === 'string' ? document.getElementById(id) : id;
    if (!modal) return;
    modal.hidden = false;
    modal.classList.add('is-open');
    document.body.classList.add('modal-open');
    const focusable = modal.querySelector('input:not([type="hidden"]), select, textarea, button:not([data-modal-close])') || modal.querySelector('button');
    if (focusable) setTimeout(() => focusable.focus(), 40);
    modal.dispatchEvent(new CustomEvent('modal:open'));
  }

  function closeModal(id) {
    const modal = typeof id === 'string' ? document.getElementById(id) : id;
    if (!modal) return;
    modal.hidden = true;
    modal.classList.remove('is-open');
    if (!$('.modal.is-open')) document.body.classList.remove('modal-open');
  }

  function initModals() {
    document.addEventListener('click', (e) => {
      const opener = e.target.closest('[data-modal-open]');
      if (opener) {
        e.preventDefault();
        openModal(opener.getAttribute('data-modal-open'));
        return;
      }
      const closer = e.target.closest('[data-modal-close]');
      if (closer) {
        e.preventDefault();
        const modal = closer.closest('.modal');
        if (modal) closeModal(modal);
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      const open = $$('.modal.is-open');
      if (open.length) closeModal(open[open.length - 1]);
    });
  }

  function confirmDialog(options) {
    options = options || {};
    return new Promise(resolve => {
      const existing = $('#confirmModal');
      if (existing) existing.remove();
      const wrap = document.createElement('div');
      wrap.className = 'modal is-open confirm-modal';
      wrap.id = 'confirmModal';
      wrap.innerHTML =
        '<div class="modal-backdrop" data-confirm="cancel"></div>' +
        '<div class="modal-dialog modal-dialog-sm" role="alertdialog" aria-modal="true" aria-labelledby="confirmTitle" aria-describedby="confirmDesc">' +
        '<div class="confirm-icon" aria-hidden="true">!</div>' +
        '<h2 id="confirmTitle">' + escapeHTML(options.title || 'Konfirmasi') + '</h2>' +
        '<p id="confirmDesc" class="confirm-desc">' + escapeHTML(options.message || '') + '</p>' +
        '<div class="modal-dialog-foot confirm-actions">' +
        '<button class="btn btn-ghost" type="button" data-confirm="cancel">' + escapeHTML(options.cancelLabel || 'Batal') + '</button>' +
        '<button class="btn ' + (options.danger ? 'btn-danger' : 'btn-primary') + '" type="button" data-confirm="ok">' + escapeHTML(options.confirmLabel || 'Ya, lanjutkan') + '</button>' +
        '</div></div>';
      document.body.appendChild(wrap);
      document.body.classList.add('modal-open');

      const onKey = (e) => {
        if (e.key === 'Escape') finish(false);
      };
      const finish = (result) => {
        wrap.remove();
        if (!$('.modal.is-open')) document.body.classList.remove('modal-open');
        document.removeEventListener('keydown', onKey);
        resolve(result);
      };
      wrap.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-confirm]');
        if (!btn) return;
        finish(btn.dataset.confirm === 'ok');
      });
      document.addEventListener('keydown', onKey);
      setTimeout(() => {
        const ok = wrap.querySelector('[data-confirm="ok"]');
        if (ok) ok.focus();
      }, 40);
    });
  }

  /* ------------------------------------------------------------------ *
   *  FORM HELPERS
   * ------------------------------------------------------------------ */
  function setFieldError(input, message) {
    if (!input) return;
    const field = input.closest('.field');
    if (!field) return;
    field.classList.toggle('has-error', Boolean(message));
    input.setAttribute('aria-invalid', message ? 'true' : 'false');
    const err = field.querySelector('.field-error');
    if (err) err.textContent = message || '';
  }

  function clearErrors(form) {
    if (!form) return;
    $$('.field.has-error', form).forEach(f => f.classList.remove('has-error'));
    $$('.field-error', form).forEach(e => { e.textContent = ''; });
    $$('[aria-invalid]', form).forEach(i => i.removeAttribute('aria-invalid'));
  }

  /* ------------------------------------------------------------------ *
   *  SHELL: SIDEBAR, TOGGLES, HELP WIDGET
   * ------------------------------------------------------------------ */
  function initSidebar() {
    const sidebar = $('#sidebar');
    const toggle = $('#menuToggle');
    const scrim = $('#sidebarScrim');
    if (!sidebar || !toggle) return;
    const setOpen = (open) => {
      sidebar.classList.toggle('is-open', open);
      document.body.classList.toggle('nav-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      if (scrim) scrim.classList.toggle('is-visible', open);
    };
    toggle.addEventListener('click', () => setOpen(!sidebar.classList.contains('is-open')));
    if (scrim) scrim.addEventListener('click', () => setOpen(false));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && sidebar.classList.contains('is-open')) setOpen(false);
    });
    $$('.side-link', sidebar).forEach(a => a.addEventListener('click', () => setOpen(false)));
  }

  function initHelpWidget() {
    if (!document.body.classList.contains('app-page')) return;
    if ($('#helpFab')) return;
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const wrap = document.createElement('div');
    wrap.className = 'help-widget';
    wrap.innerHTML =
      '<div class="help-pop" id="helpPop" hidden>' +
      '<p class="help-pop-title">Butuh bantuan?</p>' +
      '<p class="help-pop-desc">Pilih kanal dukungan yang kamu butuhkan.</p>' +
      '<a class="help-link" href="dokumentasi.html"><span class="help-ico" aria-hidden="true">📘</span><span class="help-link-text"><strong>Pusat Bantuan</strong><span>Panduan fitur, utang &amp; FAQ</span></span></a>' +
      '<a class="help-link" href="' + escapeHTML(currentPage) + '?tour=1"><span class="help-ico" aria-hidden="true">🧭</span><span class="help-link-text"><strong>Putar ulang tutorial</strong><span>Tur interaktif halaman ini</span></span></a>' +
      '<a class="help-link" href="https://wa.me/6281234567890?text=Halo%20tim%20KasirKu%2C%20saya%20butuh%20bantuan." target="_blank" rel="noopener"><span class="help-ico" aria-hidden="true">💬</span><span class="help-link-text"><strong>WhatsApp Live Chat</strong><span>Senin–Sabtu, 08.00–20.00 WIB</span></span></a>' +
      '<a class="help-link" href="mailto:support@kasirku.id"><span class="help-ico" aria-hidden="true">✉️</span><span class="help-link-text"><strong>Email Support</strong><span>support@kasirku.id</span></span></a>' +
      '</div>' +
      '<button class="help-fab" id="helpFab" type="button" aria-expanded="false" aria-controls="helpPop" aria-label="Buka menu bantuan">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>' +
      '<span>Butuh bantuan?</span></button>';
    document.body.appendChild(wrap);

    const fab = $('#helpFab', wrap);
    const pop = $('#helpPop', wrap);
    const setOpen = (open) => {
      pop.hidden = !open;
      fab.setAttribute('aria-expanded', String(open));
      wrap.classList.toggle('is-open', open);
    };
    fab.addEventListener('click', (e) => {
      e.stopPropagation();
      setOpen(pop.hidden);
    });
    document.addEventListener('click', (e) => {
      if (!wrap.contains(e.target) && !pop.hidden) setOpen(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !pop.hidden) { setOpen(false); fab.focus(); }
    });
  }

  function initToggles() {
    document.addEventListener('click', (e) => {
      const pwdBtn = e.target.closest('[data-toggle-password]');
      if (pwdBtn) {
        const input = document.getElementById(pwdBtn.getAttribute('data-toggle-password'));
        if (input) {
          const show = input.type === 'password';
          input.type = show ? 'text' : 'password';
          pwdBtn.setAttribute('aria-pressed', String(show));
          pwdBtn.textContent = show ? 'Sembunyikan' : 'Tampilkan';
          input.focus();
        }
        return;
      }
      const navBtn = e.target.closest('[data-nav-toggle]');
      if (navBtn) {
        const header = navBtn.closest('.site-header');
        if (header) {
          const open = header.classList.toggle('nav-open');
          navBtn.setAttribute('aria-expanded', String(open));
        }
        return;
      }
      const navLink = e.target.closest('.site-links a');
      if (navLink) {
        const header = navLink.closest('.site-header');
        if (header) header.classList.remove('nav-open');
      }
    });
  }

  /* ------------------------------------------------------------------ *
   *  LANDING
   * ------------------------------------------------------------------ */
  function resetDemoData() {
    try {
      const keys = [];
      for (let i = 0; i < localStorage.length; i += 1) {
        const key = localStorage.key(i);
        if (key && key.indexOf('kasirku.') === 0) keys.push(key);
      }
      keys.forEach(key => localStorage.removeItem(key));
    } catch (err) { /* localStorage tidak tersedia */ }
  }

  function initLanding() {
    let sesiBaru = true;
    try { sesiBaru = sessionStorage.getItem('kasirku.sesiAktif') !== '1'; } catch (err) { sesiBaru = true; }
    if (!sesiBaru) return;
    resetDemoData();
    try { sessionStorage.setItem('kasirku.sesiAktif', '1'); } catch (err) { /* abaikan */ }
  }

  /* ------------------------------------------------------------------ *
   *  AUTH: LOGIN, REGISTER, LUPA PASSWORD
   * ------------------------------------------------------------------ */
  function initLogin() {
    const form = $('#loginForm');
    if (!form) return;
    if (new URLSearchParams(location.search).get('demo') === '1') {
      Store.set('session', { nama: 'Budi Santoso', demo: true, masukPada: new Date().toISOString() });
      location.replace('pos.html?tour=1');
      return;
    }
    if (new URLSearchParams(location.search).get('daftar') === '1') {
      setTimeout(() => toast('Akun toko berhasil dibuat. Silakan masuk dengan akun barumu.', 'success', 'Pendaftaran berhasil'), 220);
    }
    const email = $('#loginEmail');
    const pwd = $('#loginPassword');
    [email, pwd].forEach(input => {
      if (!input) return;
      input.addEventListener('input', () => setFieldError(input, ''));
    });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      clearErrors(form);
      let valid = true;
      const idVal = email.value.trim();
      if (!idVal) { setFieldError(email, 'Email atau nomor WhatsApp wajib diisi.'); valid = false; }
      else if (idVal.length < 5) { setFieldError(email, 'Masukkan email atau nomor WhatsApp yang valid.'); valid = false; }
      if (!pwd.value) { setFieldError(pwd, 'Sandi wajib diisi.'); valid = false; }
      else if (pwd.value.length < 6) { setFieldError(pwd, 'Sandi minimal 6 karakter.'); valid = false; }
      if (!valid) {
        const first = form.querySelector('[aria-invalid="true"]');
        if (first) first.focus();
        return;
      }
      Store.set('session', { nama: 'Budi Santoso', email: idVal, masukPada: new Date().toISOString() });
      const btn = form.querySelector('button[type="submit"]');
      if (btn) { btn.disabled = true; btn.textContent = 'Memeriksa akun…'; }
      setTimeout(() => { location.href = 'pos.html'; }, 420);
    });
    const demo = $('#demoBtn');
    if (demo) demo.addEventListener('click', () => {
      Store.set('session', { nama: 'Budi Santoso', demo: true, masukPada: new Date().toISOString() });
      location.href = 'pos.html?tour=1';
    });
  }

  function initRegister() {
    const form = $('#registerForm');
    if (!form) return;
    const fields = {
      nama: $('#regNama'), toko: $('#regToko'), kontak: $('#regKontak'),
      pwd: $('#regPassword'), confirm: $('#regConfirm'), terms: $('#regTerms')
    };
    const termsError = $('#termsError');
    Object.values(fields).forEach(f => {
      if (!f) return;
      if (f.type === 'checkbox') {
        f.addEventListener('change', () => { if (termsError) termsError.textContent = ''; });
      } else {
        f.addEventListener('input', () => setFieldError(f, ''));
      }
    });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      clearErrors(form);
      if (termsError) termsError.textContent = '';
      let valid = true;
      if (!fields.nama.value.trim()) { setFieldError(fields.nama, 'Nama lengkap wajib diisi.'); valid = false; }
      if (!fields.toko.value.trim()) { setFieldError(fields.toko, 'Nama toko wajib diisi.'); valid = false; }
      const kontak = fields.kontak.value.trim();
      const kontakDigits = kontak.replace(/[\s\-()]/g, '');
      const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(kontak);
      const isPhone = /^(\+62|62|0)8[1-9][0-9]{6,11}$/.test(kontakDigits);
      if (!kontak) { setFieldError(fields.kontak, 'Email atau nomor WhatsApp wajib diisi.'); valid = false; }
      else if (!isEmail && !isPhone) { setFieldError(fields.kontak, 'Format email atau nomor WhatsApp belum sesuai.'); valid = false; }
      if (fields.pwd.value.length < 8) { setFieldError(fields.pwd, 'Sandi minimal 8 karakter.'); valid = false; }
      if (!fields.confirm.value || fields.confirm.value !== fields.pwd.value) { setFieldError(fields.confirm, 'Konfirmasi sandi belum sama.'); valid = false; }
      if (!fields.terms.checked) {
        if (termsError) termsError.textContent = 'Centang persetujuan untuk melanjutkan.';
        valid = false;
      }
      if (!valid) {
        const first = form.querySelector('[aria-invalid="true"]') || form.querySelector('.field.has-error input');
        if (first) first.focus();
        return;
      }
      const btn = form.querySelector('button[type="submit"]');
      if (btn) { btn.disabled = true; btn.textContent = 'Membuat akun toko…'; }
      setTimeout(() => { location.href = 'login.html?daftar=1'; }, 520);
    });
  }

  function initForgot() {
    const form = $('#forgotForm');
    if (!form) return;
    const input = $('#forgotKontak');
    if (input) input.addEventListener('input', () => setFieldError(input, ''));
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      clearErrors(form);
      const val = input.value.trim();
      if (!val || val.length < 5) {
        setFieldError(input, 'Masukkan email atau nomor WhatsApp yang terdaftar.');
        input.focus();
        return;
      }
      const formWrap = $('#forgotFormWrap');
      const success = $('#forgotSuccess');
      if (formWrap) formWrap.hidden = true;
      if (success) success.hidden = false;
      setText('#forgotTarget', val);
      toast('Tautan reset sandi telah dikirim (simulasi).', 'success', 'Cek email / WhatsApp');
    });
    const again = $('#forgotAgainBtn');
    if (again) again.addEventListener('click', () => {
      const formWrap = $('#forgotFormWrap');
      const success = $('#forgotSuccess');
      if (success) success.hidden = true;
      if (formWrap) formWrap.hidden = false;
      if (input) { input.value = ''; input.focus(); }
    });
  }

  /* ------------------------------------------------------------------ *
   *  POS
   * ------------------------------------------------------------------ */
  const posState = { category: 'Semua', query: '' };

  function initPos() {
    renderPos();
    const search = $('#productSearch');
    if (search) {
      search.addEventListener('input', () => {
        posState.query = search.value.trim().toLowerCase();
        renderProductGrid();
      });
    }
    document.addEventListener('keydown', (e) => {
      if (e.key === 'F2') {
        e.preventDefault();
        if (search) { search.focus(); search.select(); }
      }
    });
    $$('.category-tabs .tab').forEach(tab => {
      tab.addEventListener('click', () => {
        posState.category = tab.dataset.category || 'Semua';
        $$('.category-tabs .tab').forEach(t => {
          const active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-pressed', String(active));
        });
        renderProductGrid();
      });
    });
    const grid = $('#productGrid');
    if (grid) {
      grid.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-add]');
        if (!btn || btn.disabled) return;
        addToCart(Number(btn.dataset.add));
        renderPos();
      });
    }
    const preview = $('#cartPreviewList');
    if (preview) {
      preview.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-remove]');
        if (!btn) return;
        removeCartItem(Number(btn.dataset.remove));
        renderPos();
        toast('Item dihapus dari keranjang.', 'info');
      });
    }
    const reset = $('#resetFilterBtn');
    if (reset) {
      reset.addEventListener('click', () => {
        posState.category = 'Semua';
        posState.query = '';
        if (search) search.value = '';
        $$('.category-tabs .tab').forEach(t => {
          const active = t.dataset.category === 'Semua';
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-pressed', String(active));
        });
        renderProductGrid();
      });
    }
    const payBtn = $('#payNowBtn');
    if (payBtn) {
      payBtn.addEventListener('click', (e) => {
        if (!getCartLines().length) {
          e.preventDefault();
          toast('Keranjang masih kosong. Tambahkan produk terlebih dahulu.', 'error', 'Belum ada item');
        }
      });
    }
  }

  function renderPos() {
    renderProductGrid();
    renderCartPreview();
  }

  function renderProductGrid() {
    const grid = $('#productGrid');
    if (!grid) return;
    const products = getProducts();
    const q = posState.query;
    const filtered = products.filter(p => {
      const matchCat = posState.category === 'Semua'
        ? true
        : posState.category === 'Favorit'
          ? Boolean(p.favorit)
          : p.kategori === posState.category;
      const matchQuery = !q || (p.nama + ' ' + p.sku + ' ' + p.kategori + ' ' + (p.desc || '')).toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
    const toko = getToko();
    setText('#catalogSub', products.length + ' produk tersedia • ' + toko.nama + ', ' + toko.kota);

    grid.innerHTML = filtered.map(p => {
      const status = stockStatus(p);
      const disabled = p.stok <= 0;
      const badgeCls = status.key === 'habis' ? 'is-out' : status.key === 'menipis' ? 'is-low' : '';
      const badgeText = disabled ? 'Habis' : 'Sisa ' + p.stok;
      return '<article class="product-card' + (disabled ? ' is-soldout' : '') + '">' +
        '<span class="stock-badge ' + badgeCls + '">' + badgeText + '</span>' +
        '<div class="product-icon" aria-hidden="true">' + escapeHTML(p.emoji || '🛍️') + '</div>' +
        '<div class="product-info">' +
        '<h3 class="product-title">' + escapeHTML(p.nama) + '</h3>' +
        '<p class="product-desc">' + escapeHTML(p.desc || p.kategori) + '</p>' +
        '</div>' +
        '<div class="product-footer">' +
        '<span class="product-price">' + rupiah(p.harga) + '</span>' +
        '<button class="btn-add" type="button" data-add="' + p.id + '"' + (disabled ? ' disabled' : '') + ' aria-label="' + (disabled ? 'Stok habis: ' : 'Tambah ') + escapeHTML(p.nama) + ' ke keranjang">+</button>' +
        '</div></article>';
    }).join('');

    const empty = $('#productEmpty');
    if (empty) empty.hidden = filtered.length !== 0;
    grid.hidden = filtered.length === 0;
  }

  function renderCartPreview() {
    const list = $('#cartPreviewList');
    if (!list) return;
    const summary = cartSummary();
    setText('#cartOrderMeta', '#' + nextTrxId() + ' • ' + summary.qty + ' item');
    setText('#cartItemCount', summary.qty + ' item');
    setText('#previewSubtotal', rupiah(summary.subtotal));
    setText('#previewDiskon', '- ' + rupiah(summary.diskon));
    setText('#previewTotal', rupiah(summary.total));

    if (!summary.lines.length) {
      list.innerHTML = '<div class="cart-empty-mini"><span class="cart-empty-emoji" aria-hidden="true">🧺</span><p>Keranjang masih kosong.</p><span>Klik tombol + pada produk untuk menambahkan pesanan.</span></div>';
      return;
    }
    list.innerHTML = summary.lines.map(l =>
      '<div class="preview-line">' +
      '<span class="line-emoji" aria-hidden="true">' + escapeHTML(l.emoji) + '</span>' +
      '<div class="line-main"><strong>' + escapeHTML(l.nama) + '</strong><span>' + l.qty + ' × ' + rupiah(l.harga) + '</span></div>' +
      '<div class="line-end"><span>' + rupiah(l.lineTotal) + '</span>' +
      '<button class="line-remove" type="button" data-remove="' + l.id + '" aria-label="Hapus ' + escapeHTML(l.nama) + ' dari keranjang">✕</button></div>' +
      '</div>').join('');
  }

  /* ------------------------------------------------------------------ *
   *  KERANJANG
   * ------------------------------------------------------------------ */
  function initKeranjang() {
    renderKeranjang();
    const buyerSelect = $('#cartCustomerSelect');
    if (buyerSelect) {
      buyerSelect.addEventListener('change', () => {
        setCartCustomerId(buyerSelect.value || '');
        renderKeranjang();
      });
    }
    const discount = $('#discountSelect');
    if (discount) {
      discount.addEventListener('change', () => {
        saveDiscount(Number(discount.value));
        renderKeranjang();
        toast(discount.value === '0' ? 'Diskon dihapus.' : 'Diskon ' + discount.value + '% diterapkan pada tagihan.', 'success');
      });
    }
    const rows = $('#cartRows');
    if (rows) {
      rows.addEventListener('click', (e) => {
        const inc = e.target.closest('[data-inc]');
        const dec = e.target.closest('[data-dec]');
        const rm = e.target.closest('[data-remove]');
        if (inc) {
          const id = Number(inc.dataset.inc);
          const cur = getCart().find(i => i.id === id);
          if (cur) { setCartQty(id, cur.qty + 1); renderKeranjang(); }
        } else if (dec) {
          const id = Number(dec.dataset.dec);
          const cur = getCart().find(i => i.id === id);
          if (cur) { setCartQty(id, cur.qty - 1); renderKeranjang(); }
        } else if (rm) {
          removeCartItem(Number(rm.dataset.remove));
          renderKeranjang();
          toast('Item dihapus dari keranjang.', 'info');
        }
      });
    }
    const clearBtn = $('#clearCartBtn');
    if (clearBtn) {
      clearBtn.addEventListener('click', async () => {
        const ok = await confirmDialog({
          title: 'Kosongkan keranjang?',
          message: 'Semua item pada pesanan ini akan dihapus. Tindakan ini tidak dapat dibatalkan.',
          confirmLabel: 'Ya, kosongkan',
          cancelLabel: 'Batal',
          danger: true
        });
        if (!ok) return;
        clearCart();
        renderKeranjang();
        toast('Keranjang dikosongkan.', 'success');
      });
    }
    const holdGrid = $('#holdGrid');
    if (holdGrid) {
      holdGrid.addEventListener('click', async (e) => {
        const btn = e.target.closest('[data-resume]');
        if (!btn) return;
        const order = (seed.pesananTertunda || []).find(o => o.id === btn.dataset.resume);
        if (!order) return;
        if (getCartLines().length) {
          const ok = await confirmDialog({
            title: 'Lanjutkan pesanan ' + order.id + '?',
            message: 'Keranjang saat ini berisi item lain dan akan diganti dengan pesanan tertunda ' + order.id + '.',
            confirmLabel: 'Ya, lanjutkan pesanan',
            cancelLabel: 'Batal'
          });
          if (!ok) return;
        }
        Store.set('cart', clone(order.items));
        setCartCustomerId('');
        saveDiscount(0);
        updateSideBadges();
        renderKeranjang();
        toast('Pesanan ' + order.id + ' dimuat ke keranjang.', 'success', 'Pesanan dilanjutkan');
      });
    }
  }

  function renderKeranjang() {
    const summary = cartSummary();
    const grid = $('#checkoutGrid');
    const empty = $('#cartEmpty');
    if (grid) grid.hidden = summary.lines.length === 0;
    if (empty) empty.hidden = summary.lines.length !== 0;
    const buyer = getCartCustomer();
    setText('#cartOrderId', '#' + nextTrxId());
    setText('#cartCountBadge', summary.qty + ' item');
    setText('#cartBuyerName', buyer ? buyer.nama : 'Pelanggan umum');
    const buyerSelect = $('#cartCustomerSelect');
    if (buyerSelect) populateCustomerSelect(buyerSelect, 'Pelanggan umum', buyer ? buyer.id : '');

    const rows = $('#cartRows');
    if (rows) {
      rows.innerHTML = summary.lines.map(l =>
        '<div class="cart-row">' +
        '<div class="row-emoji" aria-hidden="true">' + escapeHTML(l.emoji) + '</div>' +
        '<div class="row-main">' +
        '<strong>' + escapeHTML(l.nama) + '</strong>' +
        '<span class="row-desc">' + escapeHTML(l.desc || l.kategori) + ' • ' + escapeHTML(l.sku) + '</span>' +
        '<span class="row-price">' + rupiah(l.harga) + ' / item</span>' +
        '</div>' +
        '<div class="row-end">' +
        '<div class="qty-ctrl">' +
        '<button type="button" class="qty-btn" data-dec="' + l.id + '" aria-label="Kurangi jumlah ' + escapeHTML(l.nama) + '">−</button>' +
        '<span class="qty-val">' + l.qty + '</span>' +
        '<button type="button" class="qty-btn" data-inc="' + l.id + '" aria-label="Tambah jumlah ' + escapeHTML(l.nama) + '">+</button>' +
        '</div>' +
        '<div class="row-total">' + rupiah(l.lineTotal) + '</div>' +
        '<button type="button" class="line-remove" data-remove="' + l.id + '" aria-label="Hapus ' + escapeHTML(l.nama) + ' dari keranjang">Hapus</button>' +
        '</div></div>').join('');
    }

    setText('#summaryQty', String(summary.qty));
    setText('#summarySubtotal', rupiah(summary.subtotal));
    setText('#summaryDiskon', '- ' + rupiah(summary.diskon));
    setText('#summaryTotal', rupiah(summary.total));
    const discount = $('#discountSelect');
    if (discount) discount.value = String(summary.diskonPersen);

    const holdGrid = $('#holdGrid');
    if (!holdGrid) return;
    const orders = seed.pesananTertunda || [];
    const products = getProducts();
    let holdTotal = 0;
    holdGrid.innerHTML = orders.map(o => {
      const detail = o.items.map(it => {
        const p = products.find(x => x.id === it.id);
        return p ? { nama: p.nama, qty: it.qty, harga: p.harga } : null;
      }).filter(Boolean);
      const total = detail.reduce((sum, d) => sum + d.harga * d.qty, 0);
      holdTotal += total;
      const lines = detail.map(d => d.qty + '× ' + d.nama).join(' • ');
      return '<article class="hold-card">' +
        '<div class="hold-top">' +
        '<div><strong class="hold-id">#' + escapeHTML(o.id) + '</strong> <span class="badge badge-amber">' + escapeHTML(o.tipe) + '</span></div>' +
        '<span class="hold-time">' + escapeHTML(o.waktu) + '</span>' +
        '</div>' +
        (o.catatan ? '<p class="hold-note">' + escapeHTML(o.catatan) + '</p>' : '') +
        '<p class="hold-items">' + escapeHTML(lines) + '</p>' +
        '<div class="hold-foot"><strong>' + rupiah(total) + '</strong>' +
        '<button class="btn btn-primary btn-sm" type="button" data-resume="' + escapeHTML(o.id) + '">Lanjutkan →</button></div>' +
        '</article>';
    }).join('');
    setText('#holdMeta', orders.length + ' pesanan aktif • nilai ditahan ' + rupiah(holdTotal));
  }

  /* ------------------------------------------------------------------ *
   *  PEMBAYARAN
   * ------------------------------------------------------------------ */
  function buildQrPattern(box) {
    let html = '<div class="qr-pattern" aria-hidden="true">';
    const size = 11;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const finder = (r < 3 && c < 3) || (r < 3 && c >= size - 3) || (r >= size - 3 && c < 3);
        let on;
        if (finder) {
          const rr = r < 3 ? r : r - (size - 3);
          const cc = c < 3 ? c : c - (size - 3);
          on = rr === 0 || rr === 2 || cc === 0 || cc === 2 || (rr === 1 && cc === 1);
        } else {
          on = ((r * 7 + c * 5 + r * c) % 3) === 0;
        }
        html += '<span class="qr-cell' + (on ? ' is-on' : '') + '"></span>';
      }
    }
    html += '</div>';
    box.innerHTML = html;
  }

  function initPembayaran() {
    const card = $('.pay-card');
    if (!card) return;
    const summary = cartSummary();
    if (!summary.lines.length) {
      setText('#payMeta', 'Tidak ada item pada keranjang');
      const body = card.querySelector('.modal-body');
      if (body) {
        body.innerHTML = '<div class="empty-state pay-empty">' +
          '<span class="empty-emoji" aria-hidden="true">🧺</span>' +
          '<h2>Keranjang masih kosong</h2>' +
          '<p>Tambahkan produk dari katalog sebelum melakukan pembayaran.</p>' +
          '<div class="empty-actions"><a class="btn btn-primary" href="pos.html">Buka Katalog Produk</a><a class="btn btn-outline" href="keranjang.html">Lihat Keranjang</a></div>' +
          '</div>';
      }
      return;
    }

    let method = 'tunai';
    let received = 0;
    const total = summary.total;
    const trxId = nextTrxId();
    setText('#payMeta', '#' + trxId + ' • ' + summary.qty + ' item • Kasir Budi Santoso');
    setText('#payTotal', rupiah(total));

    const cashPanel = $('#cashPanel');
    const noncashPanel = $('#noncashPanel');
    const cashDisplay = $('#cashDisplay');
    const changeBox = $('#changeBox');
    const changeLabel = $('#changeLabel');
    const changeSub = $('#changeSub');
    const changeVal = $('#changeVal');
    const numpad = $('#numpad');
    const payRightNote = $('#payRightNote');
    const qrBox = $('#qrBox');
    const quickBtns = $$('.quick-pills .quick-pill');
    const utangPanel = $('#utangPanel');
    const utangCustomer = $('#utangCustomer');
    const utangTempo = $('#utangTempo');
    const utangInfo = $('#utangInfo');
    const cartCustomer = getCartCustomer();

    const updateUtangInfo = () => {
      if (!utangInfo) return;
      const c = utangCustomer ? getCustomers().find(x => x.id === utangCustomer.value) : null;
      utangInfo.classList.remove('is-error');
      if (!c) {
        utangInfo.textContent = 'Pilih pelanggan untuk melihat sisa batas kredit.';
        return;
      }
      const available = getAvailableLimit(c);
      utangInfo.innerHTML = '<strong>' + escapeHTML(c.nama) + '</strong> • Batas kredit ' + rupiah(c.limit) +
        ' • Sisa piutang ' + rupiah(c.piutang) + ' • <strong>Sisa limit ' + rupiah(available) + '</strong>';
      if (total > available) {
        utangInfo.classList.add('is-error');
        utangInfo.innerHTML += '<span>Total tagihan ' + rupiah(total) + ' melebihi sisa batas kredit.</span>';
      }
    };

    if (utangCustomer) {
      populateCustomerSelect(utangCustomer, '— Pilih pelanggan —', cartCustomer ? cartCustomer.id : '');
      utangCustomer.addEventListener('change', () => {
        setFieldError(utangCustomer, '');
        updateUtangInfo();
      });
    }
    if (utangTempo) {
      utangTempo.value = addDaysIso(7);
      utangTempo.addEventListener('input', () => setFieldError(utangTempo, ''));
    }
    updateUtangInfo();

    const update = () => {
      setText(cashDisplay, rupiah(received));
      quickBtns.forEach(b => {
        const val = b.dataset.quick === 'pas' ? total : Number(b.dataset.quick);
        b.classList.toggle('is-active', val === received && received > 0);
      });
      changeBox.classList.remove('is-error', 'is-empty');
      const diff = received - total;
      if (received === 0) {
        changeBox.classList.add('is-empty');
        setText(changeLabel, 'Kembalian');
        setText(changeSub, 'Masukkan nominal uang diterima');
        setText(changeVal, 'Rp 0');
      } else if (diff < 0) {
        changeBox.classList.add('is-error');
        setText(changeLabel, 'Uang kurang');
        setText(changeSub, 'Kurang ' + rupiah(Math.abs(diff)) + ' dari total tagihan');
        setText(changeVal, '- ' + rupiah(Math.abs(diff)));
      } else {
        setText(changeLabel, 'Kembalian');
        setText(changeSub, 'Uang diterima ' + rupiah(received));
        setText(changeVal, rupiah(diff));
      }
    };

    const setMethod = (next) => {
      method = next;
      card.dataset.method = method;
      $$('.btn-method', card).forEach(b => {
        const active = b.dataset.method === method;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      const isCash = method === 'tunai';
      const isNonCash = method === 'qris' || method === 'transfer';
      const isDebt = method === 'utang';
      if (cashPanel) cashPanel.hidden = !isCash;
      if (noncashPanel) noncashPanel.hidden = !isNonCash;
      if (utangPanel) utangPanel.hidden = !isDebt;
      if (numpad) numpad.hidden = !isCash;
      if (payRightNote) {
        payRightNote.hidden = !isCash && !isDebt;
        payRightNote.textContent = isDebt
          ? 'Periksa pelanggan dan tanggal jatuh tempo di sebelah kiri. Tekan Konfirmasi Bayar untuk mencatat tagihan sebagai piutang tanpa pembayaran tunai.'
          : 'Ketik nominal uang yang diterima menggunakan tombol di bawah, atau pilih salah satu nominal cepat di sebelah kiri.';
      }
      if (isNonCash) {
        const titles = {
          qris: ['Scan QRIS untuk membayar', 'Minta pelanggan memindai kode QRIS di atas dengan aplikasi bank atau e-wallet. Tekan Konfirmasi Bayar setelah notifikasi pembayaran masuk.'],
          transfer: ['Transfer ke rekening toko', 'Pelanggan mentransfer ' + rupiah(total) + ' ke BCA 1234567890 a.n. Kopi Senja. Tekan Konfirmasi Bayar setelah dana diterima.']
        };
        setText('#noncashTitle', titles[method][0]);
        setText('#noncashDesc', titles[method][1]);
        if (qrBox && !qrBox.dataset.ready) {
          qrBox.dataset.ready = '1';
          buildQrPattern(qrBox);
        }
      }
      update();
    };

    $$('.btn-method', card).forEach(b => b.addEventListener('click', () => setMethod(b.dataset.method)));
    quickBtns.forEach(b => b.addEventListener('click', () => {
      received = b.dataset.quick === 'pas' ? total : Number(b.dataset.quick);
      update();
    }));
    if (numpad) {
      numpad.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-num]');
        if (!btn) return;
        const key = btn.dataset.num;
        if (key === 'back') {
          received = Math.floor(received / 10);
        } else if (key === '000') {
          if (received > 0) received = Math.min(999999999, Number(String(received) + '000'));
        } else {
          const next = Number(String(received) + key);
          received = Number.isFinite(next) ? Math.min(999999999, next) : received;
        }
        update();
      });
    }

    const confirm = $('#confirmPayBtn');
    if (confirm) {
      confirm.addEventListener('click', () => {
        if (method === 'tunai' && received < total) {
          toast('Uang diterima kurang ' + rupiah(total - received) + ' dari total tagihan ' + rupiah(total) + '.', 'error', 'Pembayaran belum bisa diproses');
          changeBox.classList.add('is-shake');
          setTimeout(() => changeBox.classList.remove('is-shake'), 420);
          return;
        }
        const isDebt = method === 'utang';
        let buyer = cartCustomer;
        let tempoIso = '';
        if (isDebt) {
          const chosen = utangCustomer ? getCustomers().find(x => x.id === utangCustomer.value) : null;
          let valid = true;
          if (!chosen) {
            setFieldError(utangCustomer, 'Pelanggan wajib dipilih untuk pembayaran utang.');
            valid = false;
          }
          if (!utangTempo || !utangTempo.value) {
            setFieldError(utangTempo, 'Tanggal jatuh tempo wajib diisi.');
            valid = false;
          }
          if (chosen) {
            const available = getAvailableLimit(chosen);
            if (total > available) {
              setFieldError(utangCustomer, 'Total tagihan melebihi sisa batas kredit ' + rupiah(available) + '.');
              valid = false;
            }
          }
          if (!valid) {
            if (utangCustomer && utangCustomer.getAttribute('aria-invalid') === 'true') utangCustomer.focus();
            else if (utangTempo) utangTempo.focus();
            return;
          }
          buyer = chosen;
          tempoIso = utangTempo.value;
        }
        const now = new Date();
        const hh = String(now.getHours()).padStart(2, '0');
        const mm = String(now.getMinutes()).padStart(2, '0');
        const metodeLabel = method === 'tunai' ? 'Tunai' : method === 'qris' ? 'QRIS' : method === 'transfer' ? 'Transfer' : 'Utang';
        const trx = {
          id: trxId,
          tanggal: 'Hari ini',
          waktu: hh + '.' + mm,
          kasir: 'Budi Santoso',
          metode: metodeLabel,
          itemsCount: summary.qty,
          items: summary.lines.map(l => ({ id: l.id, nama: l.nama, emoji: l.emoji, harga: l.harga, qty: l.qty })),
          subtotal: summary.subtotal,
          diskonPersen: summary.diskonPersen,
          diskon: summary.diskon,
          total: total,
          diterima: isDebt ? 0 : (method === 'tunai' ? received : total),
          kembali: isDebt ? 0 : (method === 'tunai' ? received - total : 0),
          pelangganId: buyer ? buyer.id : null,
          pelangganNama: buyer ? buyer.nama : 'Pelanggan umum',
          wa: buyer && buyer.telepon ? buyer.telepon : '0812-3456-7890',
          status: isDebt ? dueStatus(tempoIso) : 'Lunas',
          sisaUtang: isDebt ? total : 0,
          dibayar: 0,
          tempo: isDebt ? formatTanggal(tempoIso) : '',
          tempoIso: isDebt ? tempoIso : ''
        };
        Store.set('lastTrx', trx);
        const list = getTransactions();
        list.unshift(trx);
        saveTransactions(list);
        saveProducts(getProducts().map(p => {
          const line = summary.lines.find(l => l.id === p.id);
          if (!line) return p;
          return Object.assign({}, p, { stok: Math.max(0, p.stok - line.qty) });
        }));
        if (isDebt && buyer) {
          const customers = getCustomers();
          const idx = customers.findIndex(c => c.id === buyer.id);
          if (idx >= 0) {
            syncCustomerDebtState(customers[idx]);
            saveCustomers(customers);
          }
        }
        clearCart();
        Store.set('flash', {
          type: 'success',
          message: isDebt
            ? 'Utang #' + trx.id + ' sebesar ' + rupiah(total) + ' untuk ' + (buyer ? buyer.nama : 'pelanggan') + ' berhasil dicatat.'
            : 'Pembayaran #' + trx.id + ' berhasil dicatat. Struk siap dikirim.'
        });
        confirm.disabled = true;
        confirm.textContent = isDebt ? 'Mencatat utang…' : 'Memproses pembayaran…';
        setTimeout(() => { location.href = 'struk.html'; }, 560);
      });
    }

    setMethod('tunai');
    update();
  }

  /* ------------------------------------------------------------------ *
   *  STRUK
   * ------------------------------------------------------------------ */
  function initStruk() {
    const defaultTrx = {
      id: 'TRX-1082', tanggal: 'Hari ini', waktu: '14.32', kasir: 'Budi Santoso', metode: 'Tunai',
      items: [
        { id: 1, nama: 'Kopi Susu Gula Aren', emoji: '☕', harga: 22000, qty: 1 },
        { id: 4, nama: 'Butter Croissant', emoji: '🥐', harga: 18000, qty: 1 }
      ],
      itemsCount: 2, subtotal: 40000, diskonPersen: 0, diskon: 0, total: 40000,
      diterima: 50000, kembali: 10000, wa: '0812-3456-7890', status: 'Lunas'
    };
    const trx = Store.get('lastTrx', defaultTrx);
    const toko = getToko();
    const isDebt = trx.metode === 'Utang';
    const buyerName = trx.pelangganNama || 'Pelanggan umum';
    const hasBuyer = Boolean(trx.pelangganId) && buyerName !== 'Pelanggan umum';
    if (isDebt) {
      const title = $('#successTitle');
      if (title) title.textContent = 'Utang Berhasil Dicatat';
    }
    const paper = $('#receiptPaper');
    if (paper) {
      const sep = '<div class="receipt-sep" aria-hidden="true"></div>';
      let html = '<div class="receipt-head"><strong>' + escapeHTML((toko.nama || '').toUpperCase()) + '</strong>' +
        '<span>' + escapeHTML(toko.alamat || '') + '</span>' +
        '<span>' + escapeHTML(toko.telepon || '') + '</span></div>' + sep;
      html += '<div class="receipt-meta">' +
        '<div><span>No.</span><span>#' + escapeHTML(trx.id) + '</span></div>' +
        '<div><span>Waktu</span><span>' + escapeHTML(trx.tanggal) + ' • ' + escapeHTML(trx.waktu) + '</span></div>' +
        '<div><span>Kasir</span><span>' + escapeHTML(trx.kasir) + '</span></div>' +
        (hasBuyer ? '<div><span>Pelanggan</span><span>' + escapeHTML(buyerName) + '</span></div>' : '') +
        '</div>' + sep;
      html += '<div class="receipt-items">' + (trx.items || []).map(it =>
        '<div class="receipt-item"><span>' + it.qty + 'x ' + escapeHTML(it.nama) + '</span><span>' + rupiah(it.harga * it.qty) + '</span></div>'
      ).join('') + '</div>' + sep;
      html += '<div class="receipt-totals">' +
        '<div><span>Subtotal</span><span>' + rupiah(trx.subtotal) + '</span></div>' +
        (trx.diskon > 0 ? '<div><span>Diskon (' + trx.diskonPersen + '%)</span><span>- ' + rupiah(trx.diskon) + '</span></div>' : '') +
        '<div class="receipt-grand"><span>TOTAL</span><span>' + rupiah(trx.total) + '</span></div>' +
        (isDebt
          ? '<div><span>Metode</span><span>Utang</span></div>' +
            (trx.tempo ? '<div><span>Jatuh tempo</span><span>' + escapeHTML(trx.tempo) + '</span></div>' : '') +
            '<div><span>Status</span><span>' + escapeHTML((trx.status || 'Belum Lunas').toUpperCase()) + '</span></div>'
          : '<div><span>' + escapeHTML(trx.metode) + '</span><span>' + rupiah(trx.diterima) + '</span></div>' +
            (trx.metode === 'Tunai' ? '<div><span>Kembalian</span><span>' + rupiah(trx.kembali) + '</span></div>' : '')) +
        '</div>' + sep;
      html += '<div class="receipt-foot"><span>' + escapeHTML(toko.catatan || 'Terima kasih sudah berbelanja!').replace(/\n/g, '<br>') + '</span><span>Dicetak oleh KasirKu SaaS</span></div>';
      paper.innerHTML = html;
    }

    if (isDebt) {
      setText('#receiptSummary', 'Utang #' + trx.id + ' sebesar ' + rupiah(trx.total) + ' untuk ' + buyerName + ' dicatat. Tagihan berstatus ' + (trx.status || 'Belum Lunas') + ' dan stok produk diperbarui otomatis.');
    } else {
      setText('#receiptSummary', 'Transaksi #' + trx.id + ' sebesar ' + rupiah(trx.total) + ' telah tercatat dan stok produk diperbarui otomatis.');
    }
    const metaList = $('#receiptMetaList');
    if (metaList) {
      let metaHtml = '<div><dt>Metode pembayaran</dt><dd>' + escapeHTML(trx.metode) + '</dd></div>';
      if (hasBuyer) metaHtml += '<div><dt>Pelanggan</dt><dd>' + escapeHTML(buyerName) + '</dd></div>';
      if (isDebt) {
        metaHtml += '<div><dt>Status</dt><dd>' + escapeHTML(trx.status || 'Belum Lunas') + '</dd></div>' +
          '<div><dt>Jatuh tempo</dt><dd>' + escapeHTML(trx.tempo || '-') + '</dd></div>' +
          '<div><dt>Sisa tagihan</dt><dd>' + rupiah(trx.sisaUtang != null ? trx.sisaUtang : trx.total) + '</dd></div>';
      } else {
        metaHtml += '<div><dt>Dibayar</dt><dd>' + rupiah(trx.diterima) + '</dd></div>' +
          '<div><dt>Kembalian</dt><dd>' + (trx.metode === 'Tunai' ? rupiah(trx.kembali) : '—') + '</dd></div>';
      }
      metaList.innerHTML = metaHtml;
    }

    const wa = $('#waNumber');
    if (wa && trx.wa) wa.value = trx.wa;
    const sendBtn = $('#sendWaBtn');
    if (sendBtn) {
      sendBtn.addEventListener('click', () => {
        const raw = (wa ? wa.value : '').trim();
        const digits = raw.replace(/\D/g, '');
        if (!/^(62|0)8[1-9][0-9]{6,11}$/.test(digits)) {
          toast('Masukkan nomor WhatsApp yang valid, contoh 081234567890.', 'error', 'Nomor belum sesuai');
          if (wa) wa.focus();
          return;
        }
        sendBtn.disabled = true;
        sendBtn.textContent = '⏳ Mengirim struk…';
        setTimeout(() => {
          sendBtn.textContent = '✓ Struk terkirim ke ' + (wa ? wa.value : '');
          toast('Struk digital #' + trx.id + ' berhasil dikirim ke WhatsApp ' + (wa ? wa.value : '') + ' (simulasi).', 'success', 'Struk terkirim');
        }, 700);
      });
    }
    const printBtn = $('#printBtn');
    if (printBtn) printBtn.addEventListener('click', () => window.print());

    const flash = Store.get('flash', null);
    if (flash && flash.message) {
      setTimeout(() => toast(flash.message, flash.type || 'success'), 260);
      Store.remove('flash');
    }
  }

  /* ------------------------------------------------------------------ *
   *  STOK
   * ------------------------------------------------------------------ */
  let stockFilters = { query: '', status: '', kategori: '' };

  function initStok() {
    renderStok();
    const search = $('#stockSearch');
    if (search) search.addEventListener('input', () => {
      stockFilters.query = search.value.trim().toLowerCase();
      renderStockTable();
    });
    const st = $('#stockStatusFilter');
    if (st) st.addEventListener('change', () => { stockFilters.status = st.value; renderStockTable(); });
    const ct = $('#stockCategoryFilter');
    if (ct) ct.addEventListener('change', () => { stockFilters.kategori = ct.value; renderStockTable(); });
    const addBtn = $('#addProductBtn');
    if (addBtn) addBtn.addEventListener('click', () => openProductModal(null));
    const body = $('#stockTableBody');
    if (body) {
      body.addEventListener('click', async (e) => {
        const editBtn = e.target.closest('[data-edit]');
        const delBtn = e.target.closest('[data-delete]');
        if (editBtn) {
          const p = getProducts().find(x => x.id === Number(editBtn.dataset.edit));
          if (p) openProductModal(p);
          return;
        }
        if (delBtn) {
          const p = getProducts().find(x => x.id === Number(delBtn.dataset.delete));
          if (!p) return;
          const ok = await confirmDialog({
            title: 'Hapus produk "' + p.nama + '"?',
            message: 'Produk akan dihapus dari katalog dan inventaris. Riwayat transaksi lama tidak berubah.',
            confirmLabel: 'Ya, hapus produk',
            cancelLabel: 'Batal',
            danger: true
          });
          if (!ok) return;
          saveProducts(getProducts().filter(x => x.id !== p.id));
          saveCart(getCart().filter(i => i.id !== p.id));
          renderStok();
          toast('Produk ' + p.nama + ' dihapus dari inventaris.', 'success', 'Produk terhapus');
        }
      });
    }
    const form = $('#productForm');
    if (form) form.addEventListener('submit', submitProductForm);
    const modal = $('#productModal');
    if (modal) modal.addEventListener('modal:open', () => { clearErrors(form); });
  }

  function renderStok() {
    updateStockStats();
    renderStockTable();
    updateSideBadges();
  }

  function updateStockStats() {
    const products = getProducts();
    const toko = getToko();
    setText('#statTotal', String(products.length));
    setText('#statLow', String(products.filter(p => p.stok > 0 && p.stok <= 6).length));
    setText('#statOut', String(products.filter(p => p.stok <= 0).length));
    setText('#statValue', rupiah(products.reduce((sum, p) => sum + p.stok * p.modal, 0)));
    setText('#stockSub', 'Pantau ketersediaan ' + products.length + ' SKU di ' + toko.nama + ' — ' + toko.kota + '.');
  }

  function renderStockTable() {
    const body = $('#stockTableBody');
    if (!body) return;
    const products = getProducts();
    const filtered = products.filter(p => {
      const st = stockStatus(p);
      const matchQuery = !stockFilters.query || (p.nama + ' ' + p.sku + ' ' + p.kategori).toLowerCase().includes(stockFilters.query);
      const matchStatus = !stockFilters.status || st.key === stockFilters.status;
      const matchCat = !stockFilters.kategori || p.kategori === stockFilters.kategori;
      return matchQuery && matchStatus && matchCat;
    });

    if (!filtered.length) {
      body.innerHTML = '<tr><td colspan="9"><div class="table-empty">' +
        '<span class="empty-emoji" aria-hidden="true">🔍</span>' +
        '<strong>Tidak ada produk yang cocok</strong>' +
        '<span>Ubah kata kunci atau reset filter untuk melihat semua produk.</span>' +
        '<button class="btn btn-outline btn-sm" type="button" id="resetStockFilter">Reset filter</button>' +
        '</div></td></tr>';
    } else {
      body.innerHTML = filtered.map(p => {
        const st = stockStatus(p);
        const badgeCls = st.key === 'aman' ? 'badge-green' : st.key === 'menipis' ? 'badge-amber' : 'badge-red';
        return '<tr>' +
          '<td><div class="cell-product"><span class="row-emoji" aria-hidden="true">' + escapeHTML(p.emoji) + '</span><div><strong>' + escapeHTML(p.nama) + '</strong><span>' + escapeHTML(p.desc || '') + '</span></div></div></td>' +
          '<td><code class="sku-code">' + escapeHTML(p.sku) + '</code></td>' +
          '<td>' + escapeHTML(p.kategori) + '</td>' +
          '<td>' + rupiah(p.harga) + '</td>' +
          '<td>' + rupiah(p.modal) + '</td>' +
          '<td class="cell-nowrap"><strong>' + p.stok + '</strong> unit</td>' +
          '<td><span class="badge ' + badgeCls + '">● ' + st.label + '</span></td>' +
          '<td>' + rupiah(p.stok * p.modal) + '</td>' +
          '<td><div class="cell-actions is-nowrap">' +
          '<button class="btn btn-ghost btn-xs" type="button" data-edit="' + p.id + '" aria-label="Edit ' + escapeHTML(p.nama) + '">Edit</button>' +
          '<button class="btn btn-ghost btn-xs btn-danger-text" type="button" data-delete="' + p.id + '" aria-label="Hapus ' + escapeHTML(p.nama) + '">Hapus</button>' +
          '</div></td></tr>';
      }).join('');
    }
    setText('#stockCount', 'Menampilkan ' + filtered.length + ' dari ' + products.length + ' produk');
    const resetBtn = $('#resetStockFilter');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        stockFilters = { query: '', status: '', kategori: '' };
        const s = $('#stockSearch'); if (s) s.value = '';
        const a = $('#stockStatusFilter'); if (a) a.value = '';
        const c = $('#stockCategoryFilter'); if (c) c.value = '';
        renderStockTable();
      });
    }
  }

  function openProductModal(product) {
    const form = $('#productForm');
    if (!form) return;
    clearErrors(form);
    setText('#productModalTitle', product ? 'Edit Produk' : 'Tambah Produk Baru');
    setText('#productSubmitBtn', product ? 'Simpan Perubahan' : 'Simpan Produk');
    $('#productId').value = product ? product.id : '';
    $('#pNama').value = product ? product.nama : '';
    $('#pSku').value = product ? product.sku : '';
    $('#pKategori').value = product ? product.kategori : 'Minuman';
    $('#pHarga').value = product ? product.harga : '';
    $('#pModal').value = product ? product.modal : '';
    $('#pStok').value = product ? product.stok : '';
    $('#pEmoji').value = product ? product.emoji : '☕';
    $('#pDesc').value = product ? (product.desc || '') : '';
    $('#pFavorit').checked = product ? Boolean(product.favorit) : false;
    openModal('productModal');
  }

  function submitProductForm(e) {
    e.preventDefault();
    const form = e.currentTarget;
    clearErrors(form);
    const id = $('#productId').value;
    const nama = $('#pNama');
    const sku = $('#pSku');
    const kategori = $('#pKategori');
    const harga = $('#pHarga');
    const modalHarga = $('#pModal');
    const stok = $('#pStok');
    const emoji = $('#pEmoji');
    const desc = $('#pDesc');
    const favorit = $('#pFavorit');
    let valid = true;

    if (!nama.value.trim()) { setFieldError(nama, 'Nama produk wajib diisi.'); valid = false; }
    if (!sku.value.trim()) { setFieldError(sku, 'SKU wajib diisi.'); valid = false; }
    if (harga.value === '' || Number(harga.value) <= 0) { setFieldError(harga, 'Harga jual harus lebih dari 0.'); valid = false; }
    if (modalHarga.value === '' || Number(modalHarga.value) < 0) { setFieldError(modalHarga, 'Harga modal tidak boleh negatif.'); valid = false; }
    if (modalHarga.value !== '' && harga.value !== '' && Number(modalHarga.value) > Number(harga.value)) {
      setFieldError(modalHarga, 'Harga modal sebaiknya tidak melebihi harga jual.');
      valid = false;
    }
    if (stok.value === '' || Number(stok.value) < 0) { setFieldError(stok, 'Stok tidak boleh negatif.'); valid = false; }

    const products = getProducts();
    const skuVal = sku.value.trim().toUpperCase();
    if (skuVal && products.some(p => p.sku.toUpperCase() === skuVal && String(p.id) !== String(id))) {
      setFieldError(sku, 'SKU sudah dipakai produk lain.');
      valid = false;
    }
    if (!valid) {
      const first = form.querySelector('[aria-invalid="true"]');
      if (first) first.focus();
      return;
    }

    if (id) {
      const idx = products.findIndex(p => p.id === Number(id));
      if (idx >= 0) {
        products[idx] = Object.assign({}, products[idx], {
          nama: nama.value.trim(), sku: skuVal, kategori: kategori.value,
          harga: Number(harga.value), modal: Number(modalHarga.value), stok: Number(stok.value),
          emoji: emoji.value.trim() || '🛍️', desc: desc.value.trim(), favorit: favorit.checked
        });
        toast('Perubahan produk ' + products[idx].nama + ' disimpan.', 'success');
      }
    } else {
      const nextId = products.reduce((max, p) => Math.max(max, Number(p.id) || 0), 0) + 1;
      products.push({
        id: nextId, nama: nama.value.trim(), sku: skuVal, kategori: kategori.value,
        harga: Number(harga.value), modal: Number(modalHarga.value), stok: Number(stok.value),
        emoji: emoji.value.trim() || '🛍️', desc: desc.value.trim(), favorit: favorit.checked
      });
      toast('Produk ' + nama.value.trim() + ' berhasil ditambahkan.', 'success');
    }
    saveProducts(products);
    closeModal('productModal');
    renderStok();
  }

  /* ------------------------------------------------------------------ *
   *  LAPORAN
   * ------------------------------------------------------------------ */
  function initLaporan() {
    const body = $('#trxTableBody');
    if (!body) return;
    const list = getTransactions();
    body.innerHTML = list.map(t => {
      const status = t.status || 'Lunas';
      return '<tr>' +
        '<td><code class="sku-code">#' + escapeHTML(t.id) + '</code></td>' +
        '<td>' + escapeHTML(t.tanggal || 'Hari ini') + ', ' + escapeHTML(t.waktu || '') + '</td>' +
        '<td>' + escapeHTML(t.kasir) + '</td>' +
        '<td>' + (t.itemsCount != null ? t.itemsCount : (t.items ? t.items.length : '-')) + ' item</td>' +
        '<td><span class="badge ' + methodBadgeClass(t.metode) + '">' + escapeHTML(t.metode) + '</span></td>' +
        '<td><strong>' + rupiah(t.total) + '</strong></td>' +
        '<td><span class="badge ' + statusBadgeClass(status) + '">● ' + escapeHTML(status) + '</span></td>' +
        '</tr>';
    }).join('');
    setText('#trxSub', list.length + ' transaksi tercatat. Transaksi terbaru muncul paling atas.');
  }

  /* ------------------------------------------------------------------ *
   *  PELANGGAN & PIUTANG
   * ------------------------------------------------------------------ */
  function getAvailableLimit(customer) {
    if (!customer) return 0;
    return Math.max(0, (Number(customer.limit) || 0) - (Number(customer.piutang) || 0));
  }

  function populateCustomerSelect(select, placeholder, selectedId) {
    if (!select) return;
    const customers = getCustomers();
    select.innerHTML = '<option value="">' + escapeHTML(placeholder) + '</option>' + customers.map(c => {
      const debt = Number(c.piutang) > 0 ? ' • Piutang ' + rupiah(c.piutang) : '';
      return '<option value="' + escapeHTML(c.id) + '">' + escapeHTML(c.nama) + escapeHTML(debt) + '</option>';
    }).join('');
    select.value = selectedId && customers.some(c => c.id === selectedId) ? selectedId : '';
  }

  function settleOldestDebts(customerId, nominal) {
    let remaining = Number(nominal) || 0;
    const list = getTransactions();
    for (let i = list.length - 1; i >= 0 && remaining > 0; i--) {
      const t = list[i];
      if (!t || t.pelangganId !== customerId || t.metode !== 'Utang') continue;
      let sisa = Number(t.sisaUtang);
      if (!Number.isFinite(sisa)) sisa = t.status === 'Lunas' ? 0 : (Number(t.total) || 0);
      if (sisa <= 0) continue;
      const pay = Math.min(sisa, remaining);
      t.sisaUtang = sisa - pay;
      t.dibayar = (Number(t.dibayar) || 0) + pay;
      remaining -= pay;
      if (t.sisaUtang <= 0) {
        t.sisaUtang = 0;
        t.status = 'Lunas';
      } else {
        t.status = dueStatus(t.tempo);
      }
    }
    saveTransactions(list);
    return (Number(nominal) || 0) - remaining;
  }

  function syncCustomerDebtState(customer) {
    if (!customer) return;
    const unpaid = getTransactions().filter(t =>
      t.pelangganId === customer.id && t.metode === 'Utang' && Number(t.sisaUtang) > 0
    );
    customer.piutang = unpaid.reduce((sum, t) => sum + Number(t.sisaUtang || 0), 0);
    if (!unpaid.length) {
      customer.status = 'Lunas';
      customer.tempo = '-';
      return;
    }
    customer.status = unpaid.some(t => tempoPast(t.tempo)) ? 'Jatuh Tempo' : 'Belum Lunas';
    const sorted = unpaid.slice().sort((a, b) => {
      const da = parseTempo(a.tempo);
      const db = parseTempo(b.tempo);
      if (da && db) return da - db;
      if (da) return -1;
      if (db) return 1;
      return 0;
    });
    customer.tempo = sorted[0].tempo || customer.tempo || '-';
  }

  const custState = { query: '', status: '', expanded: new Set() };

  function initPelanggan() {
    renderPelanggan();
    const search = $('#customerSearch');
    if (search) search.addEventListener('input', () => { custState.query = search.value.trim().toLowerCase(); renderCustomerTable(); });
    const filter = $('#customerStatusFilter');
    if (filter) filter.addEventListener('change', () => { custState.status = filter.value; renderCustomerTable(); });
    const tableBody = $('#customerTableBody');
    if (tableBody) {
      tableBody.addEventListener('click', (e) => {
        const remind = e.target.closest('[data-remind]');
        const pay = e.target.closest('[data-installment]');
        const historyBtn = e.target.closest('[data-history]');
        if (historyBtn) {
          const id = historyBtn.dataset.history;
          if (custState.expanded.has(id)) custState.expanded.delete(id);
          else custState.expanded.add(id);
          renderCustomerTable();
          return;
        }
        if (remind) {
          const c = getCustomers().find(x => x.id === remind.dataset.remind);
          if (c) toast('Pengingat tagihan dikirim ke ' + c.nama + ' melalui WhatsApp ' + c.telepon + ' (simulasi).', 'success', 'Pengingat terkirim');
        }
        if (pay) {
          const c = getCustomers().find(x => x.id === pay.dataset.installment);
          if (c) openInstallmentModal(c);
        }
      });
    }
    const addBtn = $('#addCustomerBtn');
    if (addBtn) addBtn.addEventListener('click', () => {
      const f = $('#customerForm');
      if (f) { f.reset(); clearErrors(f); }
      openModal('customerModal');
    });
    const addDebtBtn = $('#addDebtBtn');
    if (addDebtBtn) addDebtBtn.addEventListener('click', openDebtModal);
    const custForm = $('#customerForm');
    if (custForm) custForm.addEventListener('submit', submitCustomerForm);
    const instForm = $('#installmentForm');
    if (instForm) instForm.addEventListener('submit', submitInstallmentForm);
    const debtForm = $('#debtForm');
    if (debtForm) debtForm.addEventListener('submit', submitDebtForm);
    const debtCustomer = $('#debtCustomer');
    if (debtCustomer) {
      debtCustomer.addEventListener('change', () => {
        setFieldError(debtCustomer, '');
        updateDebtFormInfo();
      });
    }
    const debtNominal = $('#debtNominal');
    if (debtNominal) {
      debtNominal.addEventListener('input', () => {
        setFieldError(debtNominal, '');
        updateDebtFormInfo();
      });
    }
    const debtTempo = $('#debtTempo');
    if (debtTempo) debtTempo.addEventListener('input', () => setFieldError(debtTempo, ''));
  }

  function renderPelanggan() {
    updateCustomerStats();
    renderCustomerTable();
  }

  function updateCustomerStats() {
    const customers = getCustomers();
    setText('#custTotal', String(customers.length));
    setText('#custPiutang', rupiah(customers.reduce((sum, c) => sum + (Number(c.piutang) || 0), 0)));
    setText('#custDue', String(customers.filter(c => c.status === 'Jatuh Tempo').length));
  }

  function customerHistoryRow(customer) {
    const history = getTransactions().filter(t => t.pelangganId === customer.id);
    const totalBelanja = history.reduce((sum, t) => sum + (Number(t.total) || 0), 0);
    const totalUtang = history.reduce((sum, t) => sum + (Number(t.sisaUtang) || 0), 0);
    let content = '';
    if (!history.length) {
      content = '<div class="history-empty"><span class="empty-emoji" aria-hidden="true">🧾</span><strong>Belum ada transaksi</strong>' +
        '<span>Riwayat muncul setelah pelanggan dipilih sebagai pembeli di Keranjang atau dicatat lewat + Catat Utang.</span></div>';
    } else {
      content = '<div class="history-list">' + history.map(t => {
        const status = t.status || 'Lunas';
        const items = Array.isArray(t.items) ? t.items : [];
        const itemsHtml = items.length
          ? '<ul class="history-items">' + items.map(it =>
              '<li><span>' + escapeHTML(String(it.qty)) + '× ' + escapeHTML(it.nama) + '</span><strong>' + rupiah(Number(it.harga) * Number(it.qty)) + '</strong></li>'
            ).join('') + '</ul>'
          : '<p class="history-no-items">' + escapeHTML(t.catatan || 'Tanpa rincian item (dicatat manual).') + '</p>';
        const sisa = Number(t.sisaUtang) || 0;
        const debtInfo = t.metode === 'Utang'
          ? '<div class="history-debt">' +
              '<span>Dibayar ' + rupiah(Number(t.dibayar) || 0) + '</span>' +
              '<span>Sisa utang <strong>' + rupiah(sisa) + '</strong></span>' +
              (t.tempo ? '<span>Tempo ' + escapeHTML(t.tempo) + '</span>' : '') +
            '</div>'
          : '';
        return '<article class="history-item">' +
          '<div class="history-head">' +
            '<div><strong>#' + escapeHTML(t.id) + '</strong><span>' + escapeHTML(t.tanggal || 'Hari ini') + ' • ' + escapeHTML(t.waktu || '') + ' • ' + escapeHTML(t.kasir || '-') + '</span></div>' +
            '<div class="history-badges"><span class="badge ' + methodBadgeClass(t.metode) + '">' + escapeHTML(t.metode) + '</span><span class="badge ' + statusBadgeClass(status) + '">● ' + escapeHTML(status) + '</span></div>' +
          '</div>' +
          itemsHtml + debtInfo +
          '<div class="history-total"><span>Total transaksi</span><strong>' + rupiah(t.total) + '</strong></div>' +
          '</article>';
      }).join('') + '</div>';
    }
    return '<tr class="history-row" id="history-' + escapeHTML(customer.id) + '">' +
      '<td colspan="7"><div class="customer-history">' +
        '<div class="history-summary">' +
          '<span><strong>' + history.length + '</strong> transaksi</span>' +
          '<span>Total belanja <strong>' + rupiah(totalBelanja) + '</strong></span>' +
          (totalUtang > 0 ? '<span>Total sisa utang <strong>' + rupiah(totalUtang) + '</strong></span>' : '') +
        '</div>' + content +
      '</div></td></tr>';
  }

  function renderCustomerTable() {
    const body = $('#customerTableBody');
    if (!body) return;
    const customers = getCustomers().filter(c => {
      const matchQuery = !custState.query || (c.nama + ' ' + c.telepon + ' ' + (c.catatan || '')).toLowerCase().includes(custState.query);
      const matchStatus = !custState.status || c.status === custState.status;
      return matchQuery && matchStatus;
    });
    if (!customers.length) {
      body.innerHTML = '<tr><td colspan="7"><div class="table-empty"><span class="empty-emoji" aria-hidden="true">👥</span><strong>Pelanggan tidak ditemukan</strong><span>Ubah kata kunci atau filter status untuk melihat pelanggan lain.</span></div></td></tr>';
      return;
    }
    body.innerHTML = customers.map(c => {
      const pct = c.limit > 0 ? Math.min(100, Math.round((c.piutang / c.limit) * 100)) : 0;
      const badgeCls = c.status === 'Lunas' ? 'badge-green' : c.status === 'Jatuh Tempo' ? 'badge-red' : 'badge-amber';
      const expanded = custState.expanded.has(c.id);
      const historyBtn = '<button class="btn btn-outline btn-xs history-toggle" type="button" data-history="' + escapeHTML(c.id) + '" aria-expanded="' + expanded + '" aria-controls="history-' + escapeHTML(c.id) + '">' + (expanded ? 'Rincian ▴' : 'Rincian ▾') + '</button>';
      const actions = historyBtn + (c.piutang > 0
        ? '<button class="btn btn-ghost btn-xs" type="button" data-remind="' + escapeHTML(c.id) + '">Ingatkan WA</button>' +
          '<button class="btn btn-primary btn-xs" type="button" data-installment="' + escapeHTML(c.id) + '">Catat Cicilan</button>'
        : '');
      const row = '<tr>' +
        '<td><div class="cell-product"><span class="avatar avatar-soft" aria-hidden="true">' + escapeHTML(c.inisial || '?') + '</span><div><strong>' + escapeHTML(c.nama) + '</strong><span>' + escapeHTML(c.catatan || 'Pelanggan') + '</span></div></div></td>' +
        '<td><a class="phone-link" href="tel:' + escapeHTML(String(c.telepon).replace(/[^\d+]/g, '')) + '">' + escapeHTML(c.telepon) + '</a></td>' +
        '<td class="cell-nowrap">' + rupiah(c.limit) + '</td>' +
        '<td><div class="piutang-cell"><strong>' + rupiah(c.piutang) + '</strong><div class="mini-progress"><span style="width:' + pct + '%"></span></div><span>' + pct + '% dari batas kredit</span></div></td>' +
        '<td class="cell-nowrap">' + escapeHTML(c.tempo || '-') + '</td>' +
        '<td><span class="badge ' + badgeCls + '">● ' + escapeHTML(c.status) + '</span></td>' +
        '<td><div class="cell-actions">' + actions + '</div></td>' +
        '</tr>';
      return row + (expanded ? customerHistoryRow(c) : '');
    }).join('');
  }

  function openInstallmentModal(customer) {
    const form = $('#installmentForm');
    if (!form) return;
    form.reset();
    clearErrors(form);
    $('#instCustomerId').value = customer.id;
    setText('#instCustomerName', customer.nama);
    setText('#instRemaining', rupiah(customer.piutang));
    const input = $('#cicilanNominal');
    if (input) { input.max = customer.piutang; input.value = ''; }
    openModal('installmentModal');
  }

  function submitInstallmentForm(e) {
    e.preventDefault();
    const form = e.currentTarget;
    clearErrors(form);
    const id = $('#instCustomerId').value;
    const input = $('#cicilanNominal');
    const customers = getCustomers();
    const idx = customers.findIndex(c => c.id === id);
    if (idx < 0) return;
    const c = customers[idx];
    const nominal = Number(input.value);
    if (!input.value || !Number.isFinite(nominal) || nominal <= 0) {
      setFieldError(input, 'Masukkan nominal cicilan lebih dari 0.');
      input.focus();
      return;
    }
    if (nominal > c.piutang) {
      setFieldError(input, 'Nominal melebihi sisa piutang ' + rupiah(c.piutang) + '.');
      input.focus();
      return;
    }
    const hadLinkedDebt = getTransactions().some(t => t.pelangganId === c.id && t.metode === 'Utang');
    settleOldestDebts(c.id, nominal);
    const fresh = getCustomers();
    const freshIdx = fresh.findIndex(x => x.id === c.id);
    if (freshIdx < 0) return;
    const updated = fresh[freshIdx];
    if (hadLinkedDebt) {
      syncCustomerDebtState(updated);
    } else {
      updated.piutang = Math.max(0, (Number(c.piutang) || 0) - nominal);
      if (updated.piutang === 0) { updated.status = 'Lunas'; updated.tempo = '-'; }
    }
    saveCustomers(fresh);
    closeModal('installmentModal');
    renderPelanggan();
    toast('Cicilan ' + rupiah(nominal) + ' untuk ' + c.nama + ' dicatat. Sisa piutang ' + rupiah(updated.piutang) + '.', 'success', 'Cicilan tersimpan');
  }

  function updateDebtFormInfo() {
    const info = $('#debtInfo');
    const select = $('#debtCustomer');
    const nominalInput = $('#debtNominal');
    if (!info || !select) return;
    const c = getCustomers().find(x => x.id === select.value);
    info.classList.remove('is-error');
    if (!c) {
      info.textContent = 'Pilih pelanggan untuk melihat sisa batas kredit.';
      return;
    }
    const available = getAvailableLimit(c);
    const nominal = Number(nominalInput ? nominalInput.value : 0) || 0;
    info.innerHTML = '<strong>' + escapeHTML(c.nama) + '</strong> • Batas kredit ' + rupiah(c.limit) +
      ' • Sisa piutang ' + rupiah(c.piutang) + ' • <strong>Sisa limit ' + rupiah(available) + '</strong>';
    if (nominal > available) {
      info.classList.add('is-error');
      info.innerHTML += '<span>Nominal ' + rupiah(nominal) + ' melebihi sisa batas kredit.</span>';
    }
  }

  function openDebtModal() {
    const form = $('#debtForm');
    if (!form) return;
    form.reset();
    clearErrors(form);
    populateCustomerSelect($('#debtCustomer'), '— Pilih pelanggan —', '');
    const tempo = $('#debtTempo');
    if (tempo) tempo.value = addDaysIso(7);
    updateDebtFormInfo();
    openModal('debtModal');
  }

  function submitDebtForm(e) {
    e.preventDefault();
    const form = e.currentTarget;
    clearErrors(form);
    const select = $('#debtCustomer');
    const nominalInput = $('#debtNominal');
    const tempoInput = $('#debtTempo');
    const noteInput = $('#debtNote');
    const customer = getCustomers().find(c => c.id === select.value);
    const nominal = Number(nominalInput.value);
    let valid = true;
    if (!customer) {
      setFieldError(select, 'Pilih pelanggan terlebih dahulu.');
      valid = false;
    }
    if (!nominalInput.value || !Number.isFinite(nominal) || nominal <= 0) {
      setFieldError(nominalInput, 'Nominal utang harus lebih dari 0.');
      valid = false;
    } else if (customer && nominal > getAvailableLimit(customer)) {
      setFieldError(nominalInput, 'Nominal melebihi sisa batas kredit ' + rupiah(getAvailableLimit(customer)) + '.');
      valid = false;
    }
    if (!tempoInput.value) {
      setFieldError(tempoInput, 'Tanggal jatuh tempo wajib diisi.');
      valid = false;
    }
    if (!valid) {
      const first = form.querySelector('[aria-invalid="true"]');
      if (first) first.focus();
      return;
    }
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const trx = {
      id: nextTrxId(),
      tanggal: 'Hari ini',
      waktu: hh + '.' + mm,
      kasir: 'Budi Santoso',
      metode: 'Utang',
      itemsCount: 0,
      items: [],
      subtotal: nominal,
      diskonPersen: 0,
      diskon: 0,
      total: nominal,
      diterima: 0,
      kembali: 0,
      pelangganId: customer.id,
      pelangganNama: customer.nama,
      wa: customer.telepon || '081234567890',
      status: dueStatus(tempoInput.value),
      sisaUtang: nominal,
      dibayar: 0,
      tempo: formatTanggal(tempoInput.value),
      tempoIso: tempoInput.value,
      catatan: noteInput.value.trim() || 'Utang dicatat manual tanpa rincian item.'
    };
    const list = getTransactions();
    list.unshift(trx);
    saveTransactions(list);
    const customers = getCustomers();
    const idx = customers.findIndex(c => c.id === customer.id);
    if (idx >= 0) {
      syncCustomerDebtState(customers[idx]);
      saveCustomers(customers);
    }
    closeModal('debtModal');
    renderPelanggan();
    toast('Utang ' + rupiah(nominal) + ' untuk ' + customer.nama + ' dicatat. Sisa piutang ' + rupiah(customers[idx] ? customers[idx].piutang : nominal) + '.', 'success', 'Utang tersimpan');
  }

  function submitCustomerForm(e) {
    e.preventDefault();
    const form = e.currentTarget;
    clearErrors(form);
    const nama = $('#custNama');
    const telepon = $('#custTelepon');
    const catatan = $('#custCatatan');
    const limit = $('#custLimit');
    let valid = true;
    if (!nama.value.trim()) { setFieldError(nama, 'Nama pelanggan wajib diisi.'); valid = false; }
    const digits = telepon.value.replace(/\D/g, '');
    if (!telepon.value.trim()) { setFieldError(telepon, 'Nomor WhatsApp wajib diisi.'); valid = false; }
    else if (!/^(62|0)8[1-9][0-9]{6,11}$/.test(digits)) { setFieldError(telepon, 'Nomor WhatsApp belum sesuai, contoh 081234567890.'); valid = false; }
    if (limit.value !== '' && Number(limit.value) < 0) { setFieldError(limit, 'Batas kredit tidak boleh negatif.'); valid = false; }
    if (!valid) {
      const first = form.querySelector('[aria-invalid="true"]');
      if (first) first.focus();
      return;
    }
    const customers = getCustomers();
    let nextNum = 1;
    customers.forEach(c => { const m = /PLG-(\d+)/.exec(c.id); if (m) nextNum = Math.max(nextNum, Number(m[1]) + 1); });
    const nameVal = nama.value.trim();
    let inisial = nameVal.split(/\s+/).slice(0, 2).map(w => w.charAt(0).toUpperCase()).join('') || 'PL';
    customers.push({
      id: 'PLG-' + String(nextNum).padStart(3, '0'),
      nama: nameVal,
      telepon: telepon.value.trim(),
      catatan: catatan.value.trim() || 'Pelanggan baru',
      limit: Number(limit.value) || 500000,
      piutang: 0,
      tempo: '-',
      status: 'Lunas',
      inisial: inisial
    });
    saveCustomers(customers);
    closeModal('customerModal');
    renderPelanggan();
    toast('Pelanggan ' + nameVal + ' berhasil ditambahkan.', 'success');
  }

  /* ------------------------------------------------------------------ *
   *  PENGATURAN TOKO & SHIFT
   * ------------------------------------------------------------------ */
  function fillStoreForm() {
    const toko = getToko();
    const map = {
      storeNama: 'nama', storeTelepon: 'telepon', storeAlamat: 'alamat', storeEmail: 'email',
      storeBuka: 'jamBuka', storeTutup: 'jamTutup', storeCatatan: 'catatan'
    };
    Object.keys(map).forEach(id => {
      const el = document.getElementById(id);
      if (el) el.value = toko[map[id]] || '';
    });
  }

  function initPengaturan() {
    fillStoreForm();
    const form = $('#storeForm');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        clearErrors(form);
        const nama = $('#storeNama');
        const telp = $('#storeTelepon');
        const alamat = $('#storeAlamat');
        const email = $('#storeEmail');
        let valid = true;
        if (!nama.value.trim()) { setFieldError(nama, 'Nama toko wajib diisi.'); valid = false; }
        if (!telp.value.trim()) { setFieldError(telp, 'Nomor telepon wajib diisi.'); valid = false; }
        if (!alamat.value.trim()) { setFieldError(alamat, 'Alamat toko wajib diisi.'); valid = false; }
        if (email.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) { setFieldError(email, 'Format email belum sesuai.'); valid = false; }
        if (!valid) {
          const first = form.querySelector('[aria-invalid="true"]');
          if (first) first.focus();
          return;
        }
        const toko = getToko();
        const next = Object.assign({}, toko, {
          nama: nama.value.trim(), telepon: telp.value.trim(), alamat: alamat.value.trim(),
          email: email.value.trim(), jamBuka: $('#storeBuka').value, jamTutup: $('#storeTutup').value,
          catatan: $('#storeCatatan').value.trim()
        });
        Store.set('toko', next);
        $$('.side-brand-text span').forEach(el => { el.textContent = next.nama + ' • ' + (next.kota || 'Klaten'); });
        toast('Profil toko berhasil diperbarui.', 'success', 'Pengaturan tersimpan');
      });
    }
    const resetBtn = $('#resetStoreBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', async () => {
        const ok = await confirmDialog({
          title: 'Kembalikan profil toko?',
          message: 'Perubahan nama, alamat, dan kontak toko akan dikembalikan ke pengaturan bawaan.',
          confirmLabel: 'Ya, kembalikan',
          cancelLabel: 'Batal',
          danger: true
        });
        if (!ok) return;
        Store.set('toko', clone(seed.toko));
        fillStoreForm();
        toast('Profil toko dikembalikan ke pengaturan bawaan.', 'success');
      });
    }
    renderUsers();
    const userList = $('#userList');
    if (userList) {
      userList.addEventListener('change', (e) => {
        const sel = e.target.closest('[data-user-index]');
        if (!sel) return;
        const users = getUserList();
        const idx = Number(sel.dataset.userIndex);
        if (!users[idx]) return;
        users[idx].role = sel.value;
        saveUserList(users);
        toast('Peran ' + users[idx].nama + ' diubah menjadi ' + sel.value + '.', 'success', 'Hak akses diperbarui');
      });
    }
    renderShifts();
  }

  function renderUsers() {
    const list = $('#userList');
    if (!list) return;
    const users = getUserList();
    list.innerHTML = users.map((u, idx) =>
      '<div class="user-row">' +
      '<span class="avatar avatar-soft" aria-hidden="true">' + escapeHTML(u.inisial) + '</span>' +
      '<div class="user-row-main"><strong>' + escapeHTML(u.nama) + '</strong><span>' + escapeHTML(u.email) + ' • Shift ' + escapeHTML(u.shift) + '</span></div>' +
      '<label class="sr-only" for="role-' + idx + '">Peran ' + escapeHTML(u.nama) + '</label>' +
      '<select class="select select-sm user-role" id="role-' + idx + '" data-user-index="' + idx + '">' +
      '<option' + (u.role === 'Owner' ? ' selected' : '') + '>Owner</option>' +
      '<option' + (u.role === 'Kasir' ? ' selected' : '') + '>Kasir</option>' +
      '</select></div>').join('');
  }

  function renderShifts() {
    const grid = $('#shiftGrid');
    if (!grid) return;
    const shifts = getShifts();
    grid.innerHTML = shifts.map(s => {
      const statusCls = s.status === 'Berlangsung' ? 'badge-green' : s.status === 'Terjadwal' ? 'badge-amber' : 'badge-slate';
      const kasSistem = (s.kasAwal || 0) + (s.penjualan || 0) - (s.pengeluaran || 0);
      return '<article class="shift-card-lg">' +
        '<div class="shift-card-head"><div><h3>' + escapeHTML(s.nama) + '</h3><span>' + escapeHTML(s.jam) + ' • ' + escapeHTML(s.kasir) + '</span></div>' +
        '<span class="badge ' + statusCls + '">● ' + escapeHTML(s.status) + '</span></div>' +
        '<dl class="shift-metrics">' +
        '<div><dt>Kas awal</dt><dd>' + rupiah(s.kasAwal) + '</dd></div>' +
        '<div><dt>Penjualan</dt><dd class="text-green">' + rupiah(s.penjualan) + '</dd></div>' +
        '<div><dt>Pengeluaran</dt><dd>' + rupiah(s.pengeluaran) + '</dd></div>' +
        '<div><dt>Kas sistem</dt><dd><strong>' + rupiah(kasSistem) + '</strong></dd></div>' +
        '</dl>' +
        '<div class="shift-card-foot"><span>' + (s.trx || 0) + ' transaksi • selisih ' + rupiah(s.selisih || 0) + '</span>' +
        (s.status === 'Berlangsung' ? '<span class="badge badge-blue">Shift aktif</span>' : '<span class="badge badge-slate">Terarsip</span>') +
        '</div></article>';
    }).join('');
  }

  /* ------------------------------------------------------------------ *
   *  PRINTER THERMAL
   * ------------------------------------------------------------------ */
  function initPrinter() {
    if (PAGE !== 'printer') return;
    fillPrinterForm();
    renderPrinterStatus();
    renderPrinterPreview();

    const form = $('#printerForm');
    if (form) {
      form.addEventListener('input', () => renderPrinterPreview());
      form.addEventListener('change', () => renderPrinterPreview());
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        clearErrors(form);
        const name = $('#printerName');
        const header = $('#printerHeader');
        const footer = $('#printerFooter');
        let valid = true;
        if (!name.value.trim()) { setFieldError(name, 'Nama printer wajib diisi.'); valid = false; }
        if (!header.value.trim()) { setFieldError(header, 'Header struk wajib diisi.'); valid = false; }
        if (!valid) {
          const first = form.querySelector('[aria-invalid="true"]');
          if (first) first.focus();
          return;
        }
        const cfg = getPrinter();
        const paper = form.querySelector('input[name="paper"]:checked');
        cfg.nama = name.value.trim();
        cfg.ukuran = paper ? paper.value : '58';
        cfg.header = header.value.trim();
        cfg.footer = footer.value.trim();
        const auto = $('#autoPrint');
        cfg.autoPrint = auto ? auto.checked : false;
        Store.set('printer', cfg);
        renderPrinterStatus();
        renderPrinterPreview();
        toast('Konfigurasi printer disimpan.', 'success', 'Pengaturan tersimpan');
      });
    }
    const connectBtn = $('#connectBtn');
    if (connectBtn) {
      connectBtn.addEventListener('click', () => {
        const cfg = getPrinter();
        cfg.terhubung = !cfg.terhubung;
        Store.set('printer', cfg);
        renderPrinterStatus();
        toast(cfg.terhubung ? 'Printer ' + cfg.nama + ' berhasil terhubung (simulasi).' : 'Koneksi printer diputus.', cfg.terhubung ? 'success' : 'info', cfg.terhubung ? 'Terhubung' : 'Terputus');
      });
    }
    const testBtn = $('#testPrintBtn');
    if (testBtn) {
      testBtn.addEventListener('click', () => {
        const cfg = getPrinter();
        if (!cfg.terhubung) {
          toast('Hubungkan printer terlebih dahulu sebelum mencetak nota uji.', 'error', 'Printer belum terhubung');
          return;
        }
        testBtn.disabled = true;
        testBtn.textContent = 'Mengirim ke printer…';
        setTimeout(() => {
          testBtn.disabled = false;
          testBtn.textContent = '🖨 Tes Cetak Nota';
          toast('Nota uji berhasil dikirim ke ' + cfg.nama + ' (simulasi).', 'success', 'Tes cetak berhasil');
        }, 800);
      });
    }
    const [nName, nHeader, nFooter] = ['#printerName', '#printerHeader', '#printerFooter'].map(s => $(s));
    [nName, nHeader, nFooter].forEach(input => { if (input) input.addEventListener('input', () => setFieldError(input, '')); });
  }

  function fillPrinterForm() {
    const cfg = getPrinter();
    const name = $('#printerName');
    if (name) name.value = cfg.nama || '';
    const header = $('#printerHeader');
    if (header) header.value = cfg.header || '';
    const footer = $('#printerFooter');
    if (footer) footer.value = cfg.footer || '';
    $$('input[name="paper"]').forEach(r => { r.checked = r.value === String(cfg.ukuran || '58'); });
    const auto = $('#autoPrint');
    if (auto) auto.checked = Boolean(cfg.autoPrint);
  }

  function renderPrinterStatus() {
    const cfg = getPrinter();
    const online = Boolean(cfg.terhubung);
    const label = $('#printerStatusLabel');
    if (label) {
      label.textContent = online ? 'Terhubung' : 'Terputus';
      label.className = 'status-pill ' + (online ? 'is-online' : 'is-offline');
    }
    const nameEl = $('#printerNameLabel');
    if (nameEl) nameEl.textContent = cfg.nama + (cfg.ukuran === '80' ? ' • 80mm' : ' • 58mm');
    const desc = $('#printerStatusDesc');
    if (desc) desc.textContent = online
      ? 'Printer siap menerima perintah cetak struk dari KasirKu (simulasi koneksi Bluetooth).'
      : 'Printer belum terhubung. Klik tombol di samping untuk menyambungkan kembali.';
    const card = $('#printerStatusCard');
    if (card) card.classList.toggle('is-offline', !online);
    const btn = $('#connectBtn');
    if (btn) btn.textContent = online ? 'Putuskan Koneksi' : 'Hubungkan Printer';
    const stateIcon = $('#printerStateIcon');
    if (stateIcon) stateIcon.textContent = online ? '🟢' : '⚪';
  }

  function renderPrinterPreview() {
    const paper = $('#printerPreviewPaper');
    if (!paper) return;
    const cfg = getPrinter();
    const name = $('#printerName');
    const header = $('#printerHeader');
    const footer = $('#printerFooter');
    const checkedPaper = $('input[name="paper"]:checked');
    const size = checkedPaper ? checkedPaper.value : (cfg.ukuran || '58');
    const headerVal = (header ? header.value : cfg.header) || 'NAMA TOKO';
    const footerVal = (footer ? footer.value : cfg.footer) || '';
    const footerHtml = escapeHTML(footerVal).replace(/\n/g, '<br>');
    paper.classList.toggle('is-80mm', size === '80');
    paper.innerHTML =
      '<div class="receipt-head"><strong>' + escapeHTML(headerVal.toUpperCase()) + '</strong><span>Jl. Pemuda No. 12, Klaten</span><span>0812-3456-7890</span></div>' +
      '<div class="receipt-sep" aria-hidden="true"></div>' +
      '<div class="receipt-meta"><div><span>No.</span><span>#TRX-1083</span></div><div><span>Waktu</span><span>Hari ini • 14.32</span></div><div><span>Kasir</span><span>Budi Santoso</span></div></div>' +
      '<div class="receipt-sep" aria-hidden="true"></div>' +
      '<div class="receipt-items"><div class="receipt-item"><span>1x Kopi Susu Gula Aren</span><span>Rp 22.000</span></div><div class="receipt-item"><span>1x Butter Croissant</span><span>Rp 18.000</span></div></div>' +
      '<div class="receipt-sep" aria-hidden="true"></div>' +
      '<div class="receipt-totals"><div class="receipt-grand"><span>TOTAL</span><span>Rp 40.000</span></div><div><span>Tunai</span><span>Rp 50.000</span></div><div><span>Kembalian</span><span>Rp 10.000</span></div></div>' +
      '<div class="receipt-sep" aria-hidden="true"></div>' +
      '<div class="receipt-foot"><span>' + footerHtml + '</span><span>Dicetak oleh KasirKu SaaS</span></div>';
  }

  /* ------------------------------------------------------------------ *
   *  DOKUMENTASI
   * ------------------------------------------------------------------ */
  function initDokumentasi() {
    const search = $('#docSearch');
    if (!search) return;
    search.addEventListener('input', () => {
      const q = search.value.trim().toLowerCase();
      let visible = 0;
      $$('.guide-card').forEach(card => {
        const show = !q || card.textContent.toLowerCase().includes(q);
        card.hidden = !show;
        if (show) visible += 1;
      });
      const empty = $('#docEmpty');
      if (empty) empty.hidden = visible !== 0;
    });
  }

  /* ------------------------------------------------------------------ *
   *  BOOT
   * ------------------------------------------------------------------ */
  initToggles();

  function boot() {
    initModals();
    initSidebar();
    initHelpWidget();
    updateSideBadges();
    const initializers = {
      landing: initLanding,
      login: initLogin,
      register: initRegister,
      forgot: initForgot,
      pos: initPos,
      keranjang: initKeranjang,
      pembayaran: initPembayaran,
      struk: initStruk,
      stok: initStok,
      laporan: initLaporan,
      pelanggan: initPelanggan,
      pengaturan: initPengaturan,
      printer: initPrinter,
      dokumentasi: initDokumentasi
    };
    if (initializers[PAGE]) initializers[PAGE]();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
