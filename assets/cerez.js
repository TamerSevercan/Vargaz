/* VARGAZ – çerez onay bandı (Google Consent Mode v2 ile)
 * Varsayılan: analitik çerezler KAPALI (sayfanın <head> kısmında ayarlanır).
 * Ziyaretçi "Kabul et" derse Google Analytics çerezleri açılır.
 * Seçim tarayıcıda 'vg_cerez' anahtarıyla saklanır (kabul | ret).
 */
(function () {
  var KEY = 'vg_cerez';
  function oku() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function yaz(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function uygula(v) {
    if (typeof gtag !== 'function') return;
    gtag('consent', 'update', { analytics_storage: v === 'kabul' ? 'granted' : 'denied' });
  }

  function bant() {
    var d = document.createElement('div');
    d.id = 'cerez-bandi';
    d.setAttribute('role', 'dialog');
    d.setAttribute('aria-label', 'Çerez tercihi');
    d.style.cssText = 'position:fixed;left:12px;right:12px;bottom:12px;z-index:60;max-width:760px;margin:0 auto;' +
      'background:#0f172a;color:#e2e8f0;border-radius:14px;padding:16px 18px;box-shadow:0 10px 30px rgba(0,0,0,.35);' +
      'font:14px/1.5 Inter,system-ui,sans-serif;display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between';
    d.innerHTML =
      '<div style="flex:1 1 360px">Sitemizi geliştirmek için ziyaret istatistiği tutan (analitik) çerezler kullanmak istiyoruz. ' +
      'Zorunlu olmayan çerezler yalnızca onay verirseniz çalışır. ' +
      '<a href="/cerez-politikasi/" style="color:#93c5fd;text-decoration:underline">Çerez Politikası</a> · ' +
      '<a href="/kvkk/" style="color:#93c5fd;text-decoration:underline">KVKK Aydınlatma Metni</a></div>' +
      '<div style="display:flex;gap:8px">' +
      '<button type="button" data-v="ret" style="padding:9px 16px;border-radius:10px;border:1px solid #475569;background:transparent;color:#e2e8f0;font-weight:600;cursor:pointer">Reddet</button>' +
      '<button type="button" data-v="kabul" style="padding:9px 16px;border-radius:10px;border:0;background:#3b66c4;color:#fff;font-weight:700;cursor:pointer">Kabul et</button>' +
      '</div>';
    d.addEventListener('click', function (e) {
      var v = e.target && e.target.getAttribute && e.target.getAttribute('data-v');
      if (!v) return;
      yaz(v); uygula(v); d.remove();
    });
    document.body.appendChild(d);
  }

  var secim = oku();
  if (secim) uygula(secim); else if (document.body) bant(); else document.addEventListener('DOMContentLoaded', bant);

  // Altbilgideki "Çerez tercihleri" bağlantısı bandı yeniden açar
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-cerez-ayar]');
    if (!a) return;
    e.preventDefault();
    if (!document.getElementById('cerez-bandi')) bant();
  });
})();
