/* VARGAZ – ürün sayfaları için ortak betik
 * - Mobil menü
 * - GA4 olayları (WhatsApp / telefon / e-posta tıklaması, form gönderimi)
 * - Teklif formunu VARGAZ ERP'ye (Apps Script) gönderme; hata olursa Formspree'ye düşer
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
    if (href.indexOf('wa.me') !== -1) ev('whatsapp_tikla', { link_url: href.split('?')[0] });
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

  // Teklif formu → ERP
  var f = document.querySelector('form[data-erp-form]');
  if (!f || !window.fetch) return;
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var b = f.querySelector('button[type="submit"]');
    if (b) { b.disabled = true; b.style.opacity = '0.6'; }
    var u = f.querySelector('[name="Urun"]');
    ev('generate_lead', { form_name: 'urun_sayfasi_formu', urun: u ? u.value : '' });
    var data = new URLSearchParams(new FormData(f));
    Object.keys(ilk || {}).forEach(function (k) { data.set(k, ilk[k] || ''); });
    data.set('sayfa', location.href.split('#')[0]);
    fetch(ERP_URL, { method: 'POST', mode: 'no-cors', body: data })
      .then(function () {
        f.classList.add('hidden');
        var t = document.getElementById('talep-tesekkur');
        if (t) { t.classList.remove('hidden'); t.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
      })
      .catch(function () { f.submit(); });
  });
})();
