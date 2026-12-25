/* =========================================================
   QRGen — QR Code Generator (100% di browser)
   Library: qr-code-styling v1.9.2 (CDN)
   ========================================================= */
(function () {
  'use strict';

  /* ---------- Konstanta & state ---------- */
  var LIB_URL = 'https://cdn.jsdelivr.net/npm/qr-code-styling@1.9.2/lib/qr-code-styling.js';
  var PREVIEW_SIZE = 640;      // resolusi internal pratinjau
  var EXPORT_SIZE = 2000;      // resolusi PNG HD
  var STORAGE_KEY = 'qrgen-settings-v1';
  var MAX_LOGO_BYTES = 2 * 1024 * 1024;

  var state = {
    type: 'url',
    url: 'https://qrmakerjayy.vercel.app',
    text: '',
    wifiSsid: '',
    wifiPass: '',
    wifiEnc: 'WPA',
    wifiHidden: false,
    waPhone: '',
    waMessage: '',
    dotColor: '#111111',
    bgColor: '#ffffff',
    logo: null
  };

  var qr = null;              // instance QRCodeStyling
  var renderTimer = null;
  var renderSeq = 0;
  var toastTimer = null;
  var pngBusy = false;

  /* ---------- Ikon SVG ---------- */
  var ICON = {
    eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>',
    eyeOff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><path d="M1 1l22 22"/></svg>',
    link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
    text: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7V5h16v2M9 19h6M12 5v14"/></svg>',
    wifi: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.55a11 11 0 0 1 14.08 0M1.42 9a16 16 0 0 1 21.16 0M8.53 16.11a6 6 0 0 1 6.95 0M12 20h.01"/></svg>',
    wa: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>',
    image: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg>',
    alert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/></svg>',
    upload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>'
  };

  /* ---------- Helper DOM ---------- */
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function safeColor(v, fallback) {
    return /^#[0-9a-fA-F]{6}$/.test(v || '') ? v : fallback;
  }

  /* ---------- Toast ---------- */
  function toast(msg, type) {
    var el = $('toast');
    if (!el) return;
    el.innerHTML = (type === 'error' ? ICON.alert : ICON.check) + '<span>' + esc(msg) + '</span>';
    el.dataset.type = type || 'success';
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2800);
  }

  /* ---------- Template tab ---------- */
  function passwordField(id, label, placeholder) {
    return '' +
      '<div>' +
        '<label class="lbl" for="' + id + '">' + label + '</label>' +
        '<div class="relative">' +
          '<input id="' + id + '" type="password" class="field field-icon pr-12" placeholder="' + placeholder + '" autocomplete="off" spellcheck="false">' +
          '<button type="button" class="eye-btn" data-toggle="' + id + '" aria-label="Tampilkan atau sembunyikan sandi" title="Tampilkan / sembunyikan">' + ICON.eye + '</button>' +
        '</div>' +
      '</div>';
  }

  function panelHead(icon, title, desc) {
    return '' +
      '<div class="mb-5 flex items-start gap-3">' +
        '<span class="grid h-10 w-10 flex-shrink-0 place-items-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-300">' + icon + '</span>' +
        '<div><h3 class="text-[.95rem] font-extrabold leading-tight">' + title + '</h3>' +
        '<p class="mt-0.5 text-[.78rem] leading-relaxed text-[color:var(--muted)]">' + desc + '</p></div>' +
      '</div>';
  }

  var TABS = {
    url: function () {
      return '' +
        '<div class="tab-panel" role="tabpanel" id="panel-url" aria-labelledby="tab-url">' +
          panelHead(ICON.link, 'Link / URL', 'Masukkan alamat situs web atau tautan yang ingin dibuka saat dipindai.') +
          '<label class="lbl" for="inpUrl">Alamat URL</label>' +
          '<div class="relative">' +
            '<span class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[color:var(--muted)]">' +
              '<svg viewBox="0 0 24 24" class="h-[1.1rem] w-[1.1rem]" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>' +
            '</span>' +
            '<input id="inpUrl" type="url" inputmode="url" class="field field-icon" placeholder="https://contoh.com" autocomplete="off" spellcheck="false">' +
          '</div>' +
          '<p id="urlHint" class="hint">Jika diawali <b>www.</b> atau tanpa <b>https://</b>, alamat akan dilengkapi otomatis.</p>' +
          '<p id="urlErr" class="err hidden"></p>' +
        '</div>';
    },
    text: function () {
      return '' +
        '<div class="tab-panel" role="tabpanel" id="panel-text" aria-labelledby="tab-text">' +
          panelHead(ICON.text, 'Teks Biasa', 'Tulis pesan, catatan, atau kalimat apa pun. Saat dipindai, teks akan langsung ditampilkan.') +
          '<label class="lbl" for="inpText">Isi teks</label>' +
          '<textarea id="inpText" class="field" rows="4" placeholder="Contoh: Halo! Terima kasih sudah berkunjung ke toko kami."></textarea>' +
          '<p class="hint">Tips: teks yang lebih panjang menghasilkan QR Code lebih padat. Gunakan ukuran cetak yang cukup besar.</p>' +
        '</div>';
    },
    wifi: function () {
      return '' +
        '<div class="tab-panel" role="tabpanel" id="panel-wifi" aria-labelledby="tab-wifi">' +
          panelHead(ICON.wifi, 'Wi-Fi', 'Pindai QR Code untuk tersambung ke jaringan Wi-Fi tanpa perlu mengetik sandi.') +
          '<div class="space-y-4">' +
            '<div>' +
              '<label class="lbl" for="inpSsid">Nama jaringan (SSID)</label>' +
              '<input id="inpSsid" type="text" class="field" placeholder="Contoh: RumahSaya_5G" autocomplete="off" spellcheck="false" maxlength="80">' +
            '</div>' +
            '<div class="grid gap-4 sm:grid-cols-2">' +
              '<div>' +
                '<label class="lbl" for="inpEnc">Keamanan</label>' +
                '<select id="inpEnc" class="field">' +
                  '<option value="WPA">WPA / WPA2 / WPA3</option>' +
                  '<option value="WEP">WEP</option>' +
                  '<option value="nopass">Tanpa sandi (terbuka)</option>' +
                '</select>' +
              '</div>' +
              passwordField('inpPass', 'Sandi Wi-Fi', 'Masukkan sandi jaringan') +
            '</div>' +
            '<label class="check-box"><input id="inpHidden" type="checkbox"> Jaringan tersembunyi (SSID tidak disiarkan)</label>' +
          '</div>' +
          '<p id="wifiErr" class="err hidden"></p>' +
        '</div>';
    },
    wa: function () {
      return '' +
        '<div class="tab-panel" role="tabpanel" id="panel-wa" aria-labelledby="tab-wa">' +
          panelHead(ICON.wa, 'Link Chat WhatsApp', 'Pindai untuk membuka chat WhatsApp ke nomor Anda, lengkap dengan pesan yang sudah terisi.') +
          '<div class="space-y-4">' +
            '<div>' +
              '<label class="lbl" for="inpWaPhone">Nomor HP (format internasional)</label>' +
              '<div class="relative">' +
                '<span class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[color:var(--muted)]">' +
                  '<svg viewBox="0 0 24 24" class="h-[1.1rem] w-[1.1rem]" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>' +
                '</span>' +
                '<input id="inpWaPhone" type="tel" inputmode="tel" class="field field-icon" placeholder="6281234567890" autocomplete="off" spellcheck="false">' +
              '</div>' +
              '<p class="hint">Diawali kode negara tanpa tanda <b>+</b>, spasi, atau tanda hubung. Contoh: <b>6281234567890</b> (Indonesia).</p>' +
            '</div>' +
            '<div>' +
              '<label class="lbl" for="inpWaMsg">Pesan otomatis <span class="font-medium text-[color:var(--muted)]">(opsional)</span></label>' +
              '<textarea id="inpWaMsg" class="field" rows="3" placeholder="Contoh: Halo, saya ingin bertanya tentang produk Anda."></textarea>' +
            '</div>' +
          '</div>' +
          '<p id="waErr" class="err hidden"></p>' +
        '</div>';
    }
  };
  /* ---------- Data tampilan ---------- */
  var DEFAULTS = { dotColor: '#111111', bgColor: '#ffffff' };
  var DOT_PRESETS = ['#0f172a', '#111111', '#7c3aed', '#db2777', '#dc2626', '#ea580c', '#059669', '#0891b2'];
  var BG_PRESETS = ['#ffffff', '#f8fafc', '#fef3c7', '#dcfce7', '#dbeafe', '#fce7f3', '#ede9fe', '#0f172a'];
  var TYPE_NAMES = { url: 'Link / URL', text: 'Teks Biasa', wifi: 'Wi-Fi', wa: 'Link Chat WhatsApp' };

  function styleSectionHTML() {
    var dotSw = DOT_PRESETS.map(function (c) {
      return '<button type="button" class="swatch" data-dot-color="' + c + '" style="background:' + c + '" aria-label="Warna titik ' + c + '" title="' + c + '"></button>';
    }).join('');
    var bgSw = BG_PRESETS.map(function (c) {
      return '<button type="button" class="swatch" data-bg-color="' + c + '" style="background:' + c + '" aria-label="Warna latar ' + c + '" title="' + c + '"></button>';
    }).join('');
    return '' +
      '<div class="mb-5 flex items-start gap-3">' +
        '<span class="grid h-10 w-10 flex-shrink-0 place-items-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-300">' +
          '<svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg>' +
        '</span>' +
        '<div><h3 class="text-[.95rem] font-extrabold leading-tight">Kustomisasi Tampilan</h3>' +
        '<p class="mt-0.5 text-[.78rem] leading-relaxed text-[color:var(--muted)]">Sesuaikan warna dan logo agar QR Code selaras dengan merek Anda.</p></div>' +
      '</div>' +

      /* Warna titik */
      '<div class="space-y-5">' +
        '<div>' +
          '<label class="lbl" for="inpDotColor">Warna titik QR</label>' +
          '<div class="flex flex-wrap items-center gap-2.5">' +
            '<span class="color-btn" style="background:' + state.dotColor + '" id="dotColorBtn">' +
              '<input id="inpDotColor" type="color" value="' + state.dotColor + '" aria-label="Pilih warna titik QR">' +
            '</span>' +
            '<span id="dotColorHex" class="rounded-lg bg-[color:var(--surface-2)] px-2.5 py-1.5 font-mono text-[.8rem] font-bold uppercase tracking-wide">' + state.dotColor + '</span>' +
            '<span class="mx-1 hidden h-6 w-px bg-[color:var(--border)] sm:block"></span>' +
            '<div class="flex flex-wrap items-center gap-1.5" role="group" aria-label="Pilihan cepat warna titik">' + dotSw + '</div>' +
          '</div>' +
        '</div>' +

        /* Warna latar */
        '<div>' +
          '<label class="lbl" for="inpBgColor">Warna latar QR</label>' +
          '<div class="flex flex-wrap items-center gap-2.5">' +
            '<span class="color-btn" style="background:' + state.bgColor + '" id="bgColorBtn">' +
              '<input id="inpBgColor" type="color" value="' + state.bgColor + '" aria-label="Pilih warna latar QR">' +
            '</span>' +
            '<span id="bgColorHex" class="rounded-lg bg-[color:var(--surface-2)] px-2.5 py-1.5 font-mono text-[.8rem] font-bold uppercase tracking-wide">' + state.bgColor + '</span>' +
            '<span class="mx-1 hidden h-6 w-px bg-[color:var(--border)] sm:block"></span>' +
            '<div class="flex flex-wrap items-center gap-1.5" role="group" aria-label="Pilihan cepat warna latar">' + bgSw + '</div>' +
          '</div>' +
        '</div>' +

        /* Logo */
        '<div>' +
          '<label class="lbl" for="inpLogo">Logo di tengah <span class="font-medium text-[color:var(--muted)]">(opsional)</span></label>' +
          '<input id="inpLogo" type="file" class="sr-only" accept="image/png,image/jpeg,image/webp">' +
          '<button type="button" id="logoDrop" class="dropzone">' +
            '<span class="thumb" id="logoThumb">' + ICON.image + '</span>' +
            '<span class="min-w-0 flex-1">' +
              '<span class="dz-title block" id="logoTitle">Unggah logo</span>' +
              '<span class="dz-sub block" id="logoSub">PNG, JPG, atau WebP · maks. 2 MB · latar transparan disarankan</span>' +
            '</span>' +
            '<span class="hidden flex-shrink-0 items-center gap-1 whitespace-nowrap text-[.74rem] font-bold text-indigo-600 dark:text-indigo-300 sm:inline-flex" id="logoAction">Pilih file</span>' +
          '</button>' +
          '<div id="logoInfo" class="mt-2 hidden items-center justify-between gap-2 rounded-xl bg-[color:var(--surface-2)] px-3 py-2 text-[.74rem]">' +
            '<span class="min-w-0 truncate font-semibold text-[color:var(--muted)]" id="logoName"></span>' +
            '<button type="button" id="logoRemove" class="inline-flex flex-shrink-0 items-center gap-1 rounded-lg px-2 py-1 font-bold text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10">' +
              '<svg viewBox="0 0 24 24" class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>' +
              'Hapus logo</button>' +
          '</div>' +
        '</div>' +

        /* Info koreksi galat */
        '<div class="flex items-start gap-2.5 rounded-xl bg-[color:var(--surface-2)] px-3 py-2.5 text-[.73rem] leading-relaxed text-[color:var(--muted)]">' +
          '<span class="mt-0.5 flex-shrink-0 text-indigo-500 dark:text-indigo-300"><svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg></span>' +
          '<span>Tingkat koreksi galat disetel otomatis: <b class="text-[color:var(--text)]">H (30%)</b> saat memakai logo dan <b class="text-[color:var(--text)]">Q (25%)</b> tanpa logo. Semakin tinggi koreksinya, semakin mudah QR dipindai meski sebagian tertutup logo.</span>' +
        '</div>' +

        '<div class="flex justify-end">' +
          '<button type="button" id="btnReset" class="btn btn-ghost !px-3 !py-2 !text-[.78rem]">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5"/></svg>' +
            'Atur ulang tampilan</button>' +
        '</div>' +
      '</div>';
  }
  /* ---------- Penggeser kotak tab ---------- */
  function moveTabGlider() {
    var activeBtn = document.querySelector('.tab-btn[aria-selected="true"]');
    if (!activeBtn || !activeBtn.parentElement) return;

    var tabList = activeBtn.parentElement;
    var glider = $('tabGlider');
  
    if (!glider) {
      glider = document.createElement('div');
      glider.id = 'tabGlider';
      glider.setAttribute('aria-hidden', 'true');
      tabList.insertBefore(glider, tabList.firstChild);
    }

        glider.style.width = activeBtn.offsetWidth + 'px';
    glider.style.height = activeBtn.offsetHeight + 'px';
    glider.style.transform = 'translate(' + activeBtn.offsetLeft + 'px, ' + activeBtn.offsetTop + 'px)';
  }

  /* ---------- Render tab aktif ---------- */
  function renderTab() {
    Array.prototype.forEach.call(document.querySelectorAll('.tab-btn'), function (b) {
      b.setAttribute('aria-selected', b.getAttribute('data-type') === state.type ? 'true' : 'false');
      b.tabIndex = b.getAttribute('data-type') === state.type ? 0 : -1;
    });
        moveTabGlider();
    $('tabContent').innerHTML = TABS[state.type]();
    $('previewType').textContent = 'Tipe: ' + TYPE_NAMES[state.type];

    if (state.type === 'url') {
      $('inpUrl').value = state.url;
      $('inpUrl').addEventListener('input', function () { state.url = this.value; scheduleRender(120); });
    } else if (state.type === 'text') {
      $('inpText').value = state.text;
      $('inpText').addEventListener('input', function () { state.text = this.value; scheduleRender(120); });
    } else if (state.type === 'wifi') {
      $('inpSsid').value = state.wifiSsid;
      $('inpPass').value = state.wifiPass;
      $('inpEnc').value = state.wifiEnc;
      $('inpHidden').checked = state.wifiHidden;
      $('inpSsid').addEventListener('input', function () { state.wifiSsid = this.value; scheduleRender(120); });
      $('inpPass').addEventListener('input', function () { state.wifiPass = this.value; scheduleRender(120); });
      $('inpEnc').addEventListener('change', function () {
        state.wifiEnc = this.value;
        syncWifiPassState();
        scheduleRender(0);
      });
      $('inpHidden').addEventListener('change', function () { state.wifiHidden = this.checked; scheduleRender(0); });
      syncWifiPassState();
    } else if (state.type === 'wa') {
      $('inpWaPhone').value = state.waPhone;
      $('inpWaMsg').value = state.waMessage;
      $('inpWaPhone').addEventListener('input', function () { state.waPhone = this.value; scheduleRender(120); });
      $('inpWaMsg').addEventListener('input', function () { state.waMessage = this.value; scheduleRender(120); });
    }

    Array.prototype.forEach.call(document.querySelectorAll('#tabContent [data-toggle]'), function (btn) {
      btn.addEventListener('click', function () {
        var inp = $(btn.getAttribute('data-toggle'));
        if (!inp) return;
        var show = inp.type === 'password';
        inp.type = show ? 'text' : 'password';
        btn.innerHTML = show ? ICON.eyeOff : ICON.eye;
      });
    });
  }

  function syncWifiPassState() {
    var pass = $('inpPass');
    if (!pass) return;
    var open = state.wifiEnc === 'nopass';
    pass.disabled = open;
    if (open) pass.value = '';
  }
  /* =========================================================
     MEMBANGUN DATA QR
     ========================================================= */
  function normalizeUrl(raw) {
    var s = String(raw || '').trim();
    if (!s) return '';
    if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(s)) {
      if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(s) && !/^[^:\s]+:\d+(\/|$)/.test(s)) return s; // mis. mailto:, tel:
      s = 'https://' + s.replace(/^\/+/, '');
    }
    return s;
  }

  function isValidUrl(s) {
    try {
      var u = new URL(s);
      return /^https?:$/.test(u.protocol) ? !!u.hostname && /\.[a-z]{2,}$/i.test(u.hostname) || u.hostname === 'localhost' : true;
    } catch (e) { return false; }
  }

  // Escape karakter khusus format MECARD Wi-Fi
  function wifiEsc(s) {
    return String(s).replace(/([\\;,:"])/g, '\\$1');
  }

  function buildWifi(ssid, pass, enc, hidden) {
    var out = 'WIFI:T:' + enc + ';S:' + wifiEsc(ssid) + ';';
    if (enc !== 'nopass' && pass) out += 'P:' + wifiEsc(pass) + ';';
    if (hidden) out += 'H:true;';
    return out + ';';
  }

  function normalizePhone(raw) {
    var d = String(raw || '').replace(/[^\d]/g, '');
    if (!d) return '';
    if (d.charAt(0) === '0') d = '62' + d.slice(1); // asumsi Indonesia
    return d;
  }

  function buildWa(phone, msg) {
    var url = 'https://wa.me/' + phone;
    if (msg && msg.trim()) url += '?text=' + encodeURIComponent(msg.trim());
    return url;
  }

  /**
   * Mengembalikan { data, summary, error }
   */
  function buildPayload() {
    var t = state.type;
    if (t === 'url') {
      var raw = state.url.trim();
      if (!raw) return { data: '', error: '' };
      var u = normalizeUrl(raw);
      if (!isValidUrl(u)) return { data: '', error: 'Alamat URL tidak valid. Contoh yang benar: https://contoh.com' };
      return { data: u, summary: u };
    }
    if (t === 'text') {
      var txt = state.text;
      if (!txt.trim()) return { data: '', error: '' };
      return { data: txt, summary: txt };
    }
    if (t === 'wifi') {
      var ssid = state.wifiSsid.trim();
      if (!ssid) return { data: '', error: '' };
      var enc = state.wifiEnc;
      var pass = enc === 'nopass' ? '' : state.wifiPass;
      var w = buildWifi(ssid, pass, enc, state.wifiHidden);
      var sum = 'Jaringan: ' + ssid + ' · Keamanan: ' + (enc === 'nopass' ? 'Terbuka' : enc) +
        (enc === 'nopass' ? '' : ' · Sandi: ' + (pass ? '••••••' : '(kosong)')) +
        (state.wifiHidden ? ' · Tersembunyi' : '');
      return { data: w, summary: sum };
    }
    if (t === 'wa') {
      var phone = normalizePhone(state.waPhone);
      if (!phone) return { data: '', error: '' };
      if (phone.length < 8 || phone.length > 15) return { data: '', error: 'Nomor HP tidak valid. Gunakan format internasional tanpa +, mis. 6281234567890.' };
      var wa = buildWa(phone, state.waMessage);
      return { data: wa, summary: wa };
    }
    return { data: '', error: '' };
  }

  function showErrors(payload) {
    var map = { url: 'urlErr', wifi: 'wifiErr', wa: 'waErr' };
    Object.keys(map).forEach(function (k) {
      var el = $(map[k]);
      if (el) {
        var msg = state.type === k ? (payload.error || '') : '';
        el.textContent = msg;
        el.classList.toggle('hidden', !msg);
      }
    });
    var hint = $('urlHint');
    if (hint) hint.classList.toggle('hidden', state.type === 'url' && !!payload.error);
  }

  /* =========================================================
     MEMBUAT INSTANCE QR
     ========================================================= */
  function buildOptions(data, size) {
    var hasLogo = !!state.logo;
    var dots = { type: 'rounded', color: state.dotColor, roundSize: true };
    var corners = { type: 'extra-rounded', color: state.dotColor };
    var cornerDots = { type: 'dot', color: state.dotColor };
    var opts = {
      type: 'svg',
      shape: 'square',
      width: size,
      height: size,
      data: data,
      margin: Math.round(size * 0.045),
      qrOptions: { errorCorrectionLevel: hasLogo ? 'H' : 'Q' },
      dotsOptions: dots,
      cornersSquareOptions: corners,
      cornersDotOptions: cornerDots,
      backgroundOptions: { color: state.bgColor, round: 0 },
      imageOptions: { hideBackgroundDots: true, imageSize: 0.42, margin: Math.round(size * 0.015), saveAsBlob: true },
      // String kosong (bukan undefined) agar update() menghapus logo lama
      image: hasLogo ? state.logo.dataUrl : ''
    };
    return opts;
  }

  function ensureInstance() {
    if (qr) return qr;
    if (typeof window.QRCodeStyling !== 'function') return null;
    qr = new window.QRCodeStyling(buildOptions(' ', PREVIEW_SIZE));
    qr.append($('qrCanvas'));
    return qr;
  }

  /* =========================================================
     RENDER PRATINJAU (live)
     ========================================================= */
  function scheduleRender(delay) {
    clearTimeout(renderTimer);
    renderTimer = setTimeout(renderPreview, typeof delay === 'number' ? delay : 80);
  }

  function renderPreview() {
    var payload = buildPayload();
    showErrors(payload);

    var wrap = $('qrCanvas');
    var empty = $('qrEmpty');
    var summary = $('previewSummary');
    var pngBtn = $('btnPng');
    var svgBtn = $('btnSvg');

    if (!payload.data) {
      renderSeq++;
      wrap.classList.add('is-empty');
      wrap.innerHTML = '';
      empty.classList.remove('hidden');
      summary.textContent = 'Menunggu data…';
      summary.classList.add('opacity-60');
      pngBtn.disabled = true;
      svgBtn.disabled = true;
      return;
    }

    if (typeof window.QRCodeStyling !== 'function') {
      summary.textContent = 'Pustaka QR gagal dimuat. Periksa koneksi internet lalu muat ulang halaman.';
      pngBtn.disabled = true;
      svgBtn.disabled = true;
      return;
    }

    if (!ensureInstance()) return;

    empty.classList.add('hidden');
    wrap.classList.remove('is-empty');
    summary.classList.remove('opacity-60');
    summary.textContent = payload.summary;
    pngBtn.disabled = false;
    svgBtn.disabled = false;

    var seq = ++renderSeq;
    wrap.classList.add('is-updating');
    try {
      qr.update(buildOptions(payload.data, PREVIEW_SIZE));
    } catch (e) {
      wrap.classList.remove('is-updating');
      toast('Gagal membuat QR: data mungkin terlalu panjang.', 'error');
      return;
    }
    // Indikator halus; QR tetap tampil stabil setelah selesai
    setTimeout(function () {
      if (seq === renderSeq) wrap.classList.remove('is-updating');
    }, 180);
  }
  /* =========================================================
     UNDUH PNG & SVG
     ========================================================= */
  function pad2(n) { return n < 10 ? '0' + n : '' + n; }

  function makeFilename(payload, ext) {
    var d = new Date();
    var stamp = d.getFullYear() + pad2(d.getMonth() + 1) + pad2(d.getDate()) + '-' + pad2(d.getHours()) + pad2(d.getMinutes());
    var slug = (state.type === 'text' ? 'teks' : state.type === 'wifi' ? 'wifi' : state.type === 'wa' ? 'whatsapp' : 'link');
    if (state.type === 'url') {
      try {
        var host = new URL(payload.data).hostname.replace(/^www\./, '').replace(/[^a-z0-9]+/gi, '-').replace(/^-+|-+$/g, '').slice(0, 28);
        if (host) slug += '-' + host;
      } catch (e) { /* pakai slug default */ }
    }
    return 'qrcode-' + slug + '-' + stamp + '.' + ext;
  }

  function saveBlob(blob, filename) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.rel = 'noopener';
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 1500);
  }

  function buildExportOptions(data, type) {
    var opts = buildOptions(data, EXPORT_SIZE);
    opts.type = type;
    opts.imageOptions.saveAsBlob = false; // logo sudah berupa data URL, tidak perlu diambil ulang
    return opts;
  }

  function spinner() {
    return '<svg class="animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-opacity=".25" stroke-width="3"/><path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>';
  }

  function setBtnBusy(btn, busy, busyText) {
    if (busy) {
      btn.dataset.html = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = spinner() + '<span>' + esc(busyText) + '</span>';
    } else {
      btn.disabled = false;
      if (btn.dataset.html) { btn.innerHTML = btn.dataset.html; delete btn.dataset.html; }
    }
  }

  function exportQR(ext) {
    var payload = buildPayload();
    if (!payload.data) { toast('Isi data terlebih dahulu untuk membuat QR Code.', 'error'); return; }
    if (typeof window.QRCodeStyling !== 'function') { toast('Pustaka QR belum termuat. Periksa koneksi internet Anda.', 'error'); return; }

    var btn = ext === 'png' ? $('btnPng') : $('btnSvg');
    if (btn.disabled) return;
    setBtnBusy(btn, true, ext === 'png' ? 'Menyiapkan…' : 'Menyiapkan…');

    var run = function () {
      var exp = new window.QRCodeStyling(buildExportOptions(payload.data, ext === 'png' ? 'canvas' : 'svg'));
      return exp.getRawData(ext).then(function (blob) {
        if (!blob) throw new Error('Data kosong');
        saveBlob(blob, makeFilename(payload, ext));
        toast(ext === 'png'
          ? 'Berhasil! PNG ' + EXPORT_SIZE + ' × ' + EXPORT_SIZE + ' px telah diunduh.'
          : 'Berhasil! File SVG vektor telah diunduh.');
      });
    };

    // Beri jeda singkat agar status tombol sempat tampil
    setTimeout(function () {
      run().catch(function () {
        toast('Gagal mengunduh ' + ext.toUpperCase() + '. Coba kurangi panjang data atau hapus logo.', 'error');
      }).then(function () {
        setBtnBusy(btn, false);
      });
    }, 40);
  }

  /* =========================================================
     LOGO
     ========================================================= */
  function loadLogoFile(file) {
    if (!file) return;
    if (!/^image\/(png|jpeg|webp)$/i.test(file.type)) { toast('Format logo harus PNG, JPG, atau WebP.', 'error'); return; }
    if (file.size > MAX_LOGO_BYTES) { toast('Ukuran logo terlalu besar. Maksimal 2 MB.', 'error'); return; }

    var reader = new FileReader();
    reader.onerror = function () { toast('Gagal membaca file logo.', 'error'); };
    reader.onload = function () {
      var dataUrl = reader.result;
      var img = new Image();
      img.onerror = function () { toast('File gambar tidak dapat dibaca.', 'error'); };
      img.onload = function () {
        // Perkecil logo agar file QR tetap ringan (maks. 512 px)
        var max = 512;
        var w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
        var scale = Math.min(1, max / Math.max(w, h));
        var out = dataUrl;
        try {
          if (scale < 1) {
            var c = document.createElement('canvas');
            c.width = Math.max(1, Math.round(w * scale));
            c.height = Math.max(1, Math.round(h * scale));
            c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
            out = c.toDataURL('image/png');
          }
        } catch (e) { out = dataUrl; }
        state.logo = { name: file.name || 'logo', dataUrl: out };
        syncLogoUI();
        scheduleRender(0);
        saveSettings();
        toast('Logo ditambahkan. QR memakai koreksi galat H agar tetap mudah dipindai.');
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  }

  function syncLogoUI() {
    var has = !!state.logo;
    var drop = $('logoDrop');
    if (!drop) return;
    $('logoThumb').innerHTML = has ? '<img src="' + esc(state.logo.dataUrl) + '" alt="Logo">' : ICON.image;
    $('logoTitle').textContent = has ? 'Ganti logo' : 'Unggah logo';
    $('logoSub').textContent = has ? 'Klik atau seret gambar lain untuk mengganti' : 'PNG, JPG, atau WebP · maks. 2 MB · latar transparan disarankan';
    $('logoAction').textContent = has ? 'Ganti' : 'Pilih file';
    $('logoInfo').classList.toggle('hidden', !has);
    $('logoInfo').classList.toggle('flex', has);
    $('logoName').textContent = has ? state.logo.name : '';
    $('inpLogo').value = '';
  }

  function removeLogo() {
    if (!state.logo) return;
    state.logo = null;
    syncLogoUI();
    scheduleRender(0);
    saveSettings();
    toast('Logo dihapus.');
  }

  /* =========================================================
     WARNA
     ========================================================= */
  function syncColorUI(kind) {
    var isDot = kind === 'dot';
    var color = isDot ? state.dotColor : state.bgColor;
    var input = isDot ? $('inpDotColor') : $('inpBgColor');
    var btn = isDot ? $('dotColorBtn') : $('bgColorBtn');
    var hex = isDot ? $('dotColorHex') : $('bgColorHex');
    if (input) input.value = color;
    if (btn) btn.style.background = color;
    if (hex) hex.textContent = color.toUpperCase();
    var sel = isDot ? '[data-dot-color]' : '[data-bg-color]';
    Array.prototype.forEach.call(document.querySelectorAll(sel), function (sw) {
      var v = sw.getAttribute(isDot ? 'data-dot-color' : 'data-bg-color');
      sw.classList.toggle('active', v.toLowerCase() === color.toLowerCase());
    });
  }

  function setColor(kind, color) {
    color = safeColor(color, kind === 'dot' ? DEFAULTS.dotColor : DEFAULTS.bgColor).toLowerCase();
    if (kind === 'dot') state.dotColor = color; else state.bgColor = color;
    syncColorUI(kind);
    scheduleRender(30);
    saveSettings();
  }

  /* =========================================================
     SIMPAN & MUAT PENGATURAN
     ========================================================= */
  function saveSettings() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* penyimpanan penuh / diblokir */ }
  }

  function loadSettings() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      var s = JSON.parse(raw);
      if (!s || typeof s !== 'object') return;
      if (TABS[s.type]) state.type = s.type;
      ['url', 'text', 'wifiSsid', 'wifiPass', 'waPhone', 'waMessage'].forEach(function (k) {
        if (typeof s[k] === 'string') state[k] = s[k].slice(0, k === 'text' || k === 'waMessage' ? 2000 : 500);
      });
      if (s.wifiEnc === 'WPA' || s.wifiEnc === 'WEP' || s.wifiEnc === 'nopass') state.wifiEnc = s.wifiEnc;
      state.wifiHidden = !!s.wifiHidden;
      state.dotColor = safeColor(s.dotColor, DEFAULTS.dotColor).toLowerCase();
      state.bgColor = safeColor(s.bgColor, DEFAULTS.bgColor).toLowerCase();
      if (s.logo && typeof s.logo.dataUrl === 'string' && /^data:image\//.test(s.logo.dataUrl) && s.logo.dataUrl.length < 1500000) {
        state.logo = { name: String(s.logo.name || 'logo').slice(0, 80), dataUrl: s.logo.dataUrl };
      }
    } catch (e) { /* abaikan data rusak */ }
  }

  /* =========================================================
     TEMA GELAP / TERANG
     ========================================================= */
  function applyTheme(dark) {
    var root = document.documentElement;
    root.classList.toggle('dark', dark);
    var moon = $('iconMoon'), sun = $('iconSun');
    if (moon) moon.classList.toggle('hidden', dark);
    if (sun) sun.classList.toggle('hidden', !dark);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#111113' : '#111111');
    var btn = $('themeToggle');
    if (btn) {
      btn.setAttribute('aria-label', dark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap');
      btn.title = dark ? 'Mode terang' : 'Mode gelap';
    }
  }

  function initTheme() {
    var btn = $('themeToggle');
    var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
    applyTheme(document.documentElement.classList.contains('dark'));
        if (btn) {
      btn.addEventListener('click', function () {
        var dark = !document.documentElement.classList.contains('dark');
        var update = function () {
          applyTheme(dark);
          try { localStorage.setItem('qrgen-theme', dark ? 'dark' : 'light'); } catch (e) { /* abaikan */ }
        };

        if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          update();
          return;
        }

        var rect = btn.getBoundingClientRect();
        var x = rect.left + rect.width / 2;
        var y = rect.top + rect.height / 2;
        var endRadius = Math.hypot(
          Math.max(x, window.innerWidth - x),
          Math.max(y, window.innerHeight - y)
        );

        var transition = document.startViewTransition(update);
        transition.ready.then(function () {
          document.documentElement.animate(
            {
              clipPath: [
                'circle(0px at ' + x + 'px ' + y + 'px)',
                'circle(' + endRadius + 'px at ' + x + 'px ' + y + 'px)'
              ]
            },
            {
              duration: 500,
              easing: 'ease-in-out',
              pseudoElement: '::view-transition-new(root)'
            }
          );
        });
      });
    }
    if (mq) {
      var onChange = function (ev) {
        var saved = null;
        try { saved = localStorage.getItem('qrgen-theme'); } catch (e) { /* abaikan */ }
        if (!saved) applyTheme(ev.matches);
      };
      if (mq.addEventListener) mq.addEventListener('change', onChange);
      else if (mq.addListener) mq.addListener(onChange);
    }
  }

  /* =========================================================
     TAB
     ========================================================= */
  function selectType(type, focus) {
    if (!TABS[type]) return;
    if (state.type !== type) {
      state.type = type;
      renderTab();
      scheduleRender(0);
      saveSettings();
    }
    if (focus) {
      var active = document.querySelector('.tab-btn[aria-selected="true"]');
      if (active) active.focus();
    }
  }

  function initTabs() {
    var buttons = Array.prototype.slice.call(document.querySelectorAll('.tab-btn'));
    buttons.forEach(function (btn, i) {
      btn.addEventListener('click', function () { selectType(btn.getAttribute('data-type')); });
      btn.addEventListener('keydown', function (ev) {
        var next = null;
        if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') next = buttons[(i + 1) % buttons.length];
        else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') next = buttons[(i - 1 + buttons.length) % buttons.length];
        else if (ev.key === 'Home') next = buttons[0];
        else if (ev.key === 'End') next = buttons[buttons.length - 1];
        if (next) {
          ev.preventDefault();
          selectType(next.getAttribute('data-type'), true);
        }
      });
    });
  }

  /* =========================================================
     INISIALISASI
     ========================================================= */
  function bindStyleSection() {
    var dot = $('inpDotColor'), bg = $('inpBgColor');
    if (dot) dot.addEventListener('input', function () { setColor('dot', this.value); });
    if (bg) bg.addEventListener('input', function () { setColor('bg', this.value); });

    Array.prototype.forEach.call(document.querySelectorAll('[data-dot-color]'), function (sw) {
      sw.addEventListener('click', function () { setColor('dot', sw.getAttribute('data-dot-color')); });
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-bg-color]'), function (sw) {
      sw.addEventListener('click', function () { setColor('bg', sw.getAttribute('data-bg-color')); });
    });

    // Logo: klik, input file, drag & drop
    var drop = $('logoDrop'), fileInput = $('inpLogo');
    drop.addEventListener('click', function () { fileInput.click(); });
    fileInput.addEventListener('change', function () { loadLogoFile(fileInput.files && fileInput.files[0]); });
    ['dragenter', 'dragover'].forEach(function (ev) {
      drop.addEventListener(ev, function (e) { e.preventDefault(); e.stopPropagation(); drop.classList.add('dragover'); });
    });
    ['dragleave', 'drop'].forEach(function (ev) {
      drop.addEventListener(ev, function (e) { e.preventDefault(); e.stopPropagation(); drop.classList.remove('dragover'); });
    });
    drop.addEventListener('drop', function (e) {
      var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (f) loadLogoFile(f);
    });
    $('logoRemove').addEventListener('click', removeLogo);

    // Atur ulang tampilan
    $('btnReset').addEventListener('click', function () {
      state.dotColor = DEFAULTS.dotColor;
      state.bgColor = DEFAULTS.bgColor;
      state.logo = null;
      syncColorUI('dot');
      syncColorUI('bg');
      syncLogoUI();
      scheduleRender(0);
      saveSettings();
      toast('Tampilan dikembalikan ke pengaturan awal.');
    });

    syncColorUI('dot');
    syncColorUI('bg');
    syncLogoUI();
  }

  function loadLibraryFallback() {
    // Jika CDN utama gagal, coba CDN cadangan
    if (typeof window.QRCodeStyling === 'function') return Promise.resolve();
    return new Promise(function (resolve) {
      var s = document.createElement('script');
      s.src = 'https://unpkg.com/qr-code-styling@1.9.2/lib/qr-code-styling.js';
      s.onload = function () { resolve(); };
      s.onerror = function () { resolve(); };
      document.head.appendChild(s);
    });
  }

  function init() {
    var y = $('year');
    if (y) y.textContent = String(new Date().getFullYear());

    loadSettings();
    initTheme();
    initTabs();

    $('styleSection').innerHTML = styleSectionHTML();
    bindStyleSection();
    renderTab();

    $('btnPng').addEventListener('click', function () { exportQR('png'); });
    $('btnSvg').addEventListener('click', function () { exportQR('svg'); });

    // Render pertama
    if (typeof window.QRCodeStyling === 'function') {
      renderPreview();
    } else {
      loadLibraryFallback().then(function () { renderPreview(); });
    }

    // Simpan saat halaman ditutup
    window.addEventListener('beforeunload', saveSettings);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
