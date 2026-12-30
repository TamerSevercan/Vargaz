/* VARGAZ – ürün sayfaları için ortak betik
 * - Mobil menü
 * - Telefonda altta sabit "Ara / Fiyat iste" çubuğu
 * - GA4 olayları: telefon_tikla, eposta_tikla, fiyat_iste_tikla, form_basla, generate_lead (talep gönderildi)
 * - Teklif formunu VARGAZ ERP'ye (Apps Script) gönderme; hata olursa Formspree'ye düşer
 * - Formda data-not="Etiket" taşıyan alanlar talebin Mesaj alanına "Etiket: değer" satırı olarak eklenir
 */
(function () {
  var ERP_URL = 'https://script.google.com/macros/s/AKfycbxOGGNuVOEOHBZZl6B9TNeqKVUhz0oEFE03zsk8HRd0IwngLHS2SqniTcOAgoLQWLDzXA/exec';

  // Mobil menü
  var btn = document.getElementById('mobile-menu-btn'), menu = document.getElementById('mobile-menu');
  if (btn && menu) {
    btn.addEventListener('click', function () { menu.classList.toggle('hidden'); });
    menu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { menu.classList.add('hidden'); }); });
  }

  // GA4 olayları
  function ev(name, params) {
    if (typeof gtag === 'function') gtag('event', name, Object.assign({ transport_type: 'beacon' }, params || {}));
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (/#teklif$/.test(href)) ev('fiyat_iste_tikla');
    else if (href.indexOf('tel:') === 0) ev('telefon_tikla');
    else if (href.indexOf('mailto:') === 0) ev('eposta_tikla');
  });

  // Ziyaretin ilk kaynağı (oturum boyunca)
  var ilk = {};
  try {
    ilk = JSON.parse(sessionStorage.getItem('vg_kaynak') || 'null');
    if (!ilk) {
      var q = new URLSearchParams(location.search);
      ilk = {
        referrer: document.referrer || '', gclid: q.get('gclid') || '', utm_source: q.get('utm_source') || '',
        kampanya: [q.get('utm_medium'), q.get('utm_campaign'), q.get('utm_term')].filter(Boolean).join(' / ')
      };
      sessionStorage.setItem('vg_kaynak', JSON.stringify(ilk));
    }
  } catch (err) { ilk = { referrer: document.referrer || '' }; }

  // Telefonda altta sabit çubuk; teklif formu görünürken gizlenir
  var bolum = document.getElementById('teklif');
  if (bolum || /^\/(urunler|hizmetler|rehber|kurumsal)\//.test(location.pathname)) {
    var c = document.createElement('div');
    c.id = 'teklif-cubugu';
    c.className = 'lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-slate-200 shadow-xl p-3 flex gap-2';
    c.innerHTML = '<a href="tel:+905309784197" class="inline-flex justify-center items-center px-5 py-3 rounded-xl font-semibold text-sm text-[#3b66c4] border border-slate-300 bg-white"><i class="fa-solid fa-phone mr-2"></i>Ara</a>' +
      '<a href="' + (bolum ? '#teklif' : '/#teklif') + '" class="flex-1 inline-flex justify-center items-center px-5 py-3 rounded-xl font-bold text-sm text-white bg-[#3b66c4]"><i class="fa-solid fa-file-signature mr-2"></i>Fiyat iste</a>';
    document.body.appendChild(c);
    document.body.classList.add('pb-20', 'lg:pb-0');
    if (bolum && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (g) { c.classList.toggle('hidden', g[0].isIntersecting); c.classList.toggle('flex', !g[0].isIntersecting); }).observe(bolum);
    }
  }

  // Teklif formu → ERP
  var f = document.querySelector('form[data-erp-form]');
  if (!f || !window.fetch) return;
  var formAdi = f.getAttribute('data-form-adi') || 'urun_sayfasi_formu', basladi = false;
  f.addEventListener('input', function () { if (!basladi) { basladi = true; ev('form_basla', { form_name: formAdi }); } });
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var b = f.querySelector('button[type="submit"]');
    if (b) { b.disabled = true; b.style.opacity = '0.6'; }
    var u = f.querySelector('[name="Urun"]');
    var talep = { form_name: formAdi, urun: u ? u.value : '' };
    var data = new URLSearchParams(new FormData(f));
    var ek = [];
    f.querySelectorAll('[data-not]').forEach(function (el) {
      if (el.value.trim()) ek.push(el.getAttribute('data-not') + ': ' + el.value.trim());
      data.delete(el.name);
    });
    if (ek.length) { var not = (data.get('Mesaj') || '').trim(); data.set('Mesaj', ek.join('\n') + (not ? '\n\nNot: ' + not : '')); }
    Object.keys(ilk || {}).forEach(function (k) { data.set(k, ilk[k] || ''); });
    data.set('sayfa', location.href.split('#')[0]);
    fetch(ERP_URL, { method: 'POST', mode: 'no-cors', body: data })
      .then(function () {
        ev('generate_lead', talep);
        f.classList.add('hidden');
        var t = document.getElementById('talep-tesekkur');
        if (t) { t.classList.remove('hidden'); t.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
      })
      .catch(function () { ev('generate_lead', talep); f.submit(); });
  });
})();
