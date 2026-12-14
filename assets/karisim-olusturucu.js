/* VARGAZ karışım oluşturucu
 * Sayfada <div data-karisim='{"urun":"…","bilesen":[["co","CO","Karbonmonoksit","ppm"],…],"ornek":[["etiket","co=50ppm;o2=18%"],…]}'></div>
 * Bileşen: [anahtar, ERP formülü, Türkçe ad, varsayılan birim (% / ppm), görünen formül (isteğe bağlı)]
 * Seçilen karışım sayfanın teklif formuna (data-erp-form) Urun / Miktar / Mesaj olarak yazılır.
 */
(function () {
  var kok = document.querySelector('[data-karisim]');
  if (!kok) return;
  var A;
  try { A = JSON.parse(kok.getAttribute('data-karisim')); } catch (e) { return; }
  var B = A.bilesen || [], WA = '905309784197';
  var DENGE = [['N2', 'Azot (N₂)'], ['Kuru Hava', 'Kuru hava']];
  var ALT = function (s) { return s.replace(/(\d)/g, function (d) { return '₀₁₂₃₄₅₆₇₈₉'[d]; }); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var inp = 'w-full px-3 py-2.5 rounded-lg border border-slate-300 focus:border-[#3b66c4] outline-none text-sm';
  var sec = function (id, ops) { return '<select id="' + id + '" class="' + inp + '" style="background:#fff">' + ops.map(function (o) { return typeof o === 'string' ? '<option>' + o + '</option>' : '<option value="' + o[0] + '"' + (o[2] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>'; };

  var h = '';
  if (A.ornek && A.ornek.length) {
    h += '<div class="mb-5"><div class="text-xs font-bold uppercase text-slate-500 mb-2">Örnek karışımlarla başlayın</div><div class="flex flex-wrap gap-2">';
    A.ornek.forEach(function (o) { h += '<button type="button" data-orn="' + esc(o[1]) + '" class="ko-orn px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs md:text-sm font-semibold text-slate-700 hover:border-[#3b66c4] hover:text-[#3b66c4]">' + esc(o[0]) + '</button>'; });
    h += '<button type="button" data-orn="bos" class="ko-orn px-3 py-2 rounded-lg border border-dashed border-slate-300 bg-white text-xs md:text-sm font-semibold text-slate-500 hover:border-[#3b66c4]">Boş başla</button></div></div>';
  }
  h += '<div class="grid md:grid-cols-5 gap-6"><div class="md:col-span-3 bg-white rounded-2xl border border-slate-200 p-5">';
  h += '<div class="text-xs font-bold uppercase text-slate-500 mb-1">1 · Bileşenler ve oranlar</div>';
  B.forEach(function (b) {
    h += '<div class="grid grid-cols-12 gap-2 items-center py-2 border-b border-slate-100">' +
      '<label class="col-span-6 md:col-span-5 flex items-center gap-2 text-sm font-semibold text-slate-800"><input type="checkbox" data-k="' + b[0] + '" class="h-4 w-4 accent-[#3b66c4]"> ' + esc(b[2]) + ' <span class="text-slate-500 font-normal">(' + esc(b[4] || ALT(b[1])) + ')</span></label>' +
      '<input type="text" inputmode="decimal" data-v="' + b[0] + '" placeholder="değer" aria-label="' + esc(b[2]) + ' değeri" class="col-span-3 md:col-span-4 ' + inp + '">' +
      '<select data-b="' + b[0] + '" aria-label="' + esc(b[2]) + ' birimi" class="col-span-3 ' + inp + '" style="background:#fff"><option' + (b[3] === '%' ? ' selected' : '') + '>%</option><option' + (b[3] === 'ppm' ? ' selected' : '') + '>ppm</option></select></div>';
  });
  h += '<div class="grid grid-cols-12 gap-2 items-center py-2"><label for="koDenge" class="col-span-6 md:col-span-5 text-sm font-semibold text-slate-800">Denge (balans) gazı</label>' +
    '<div class="col-span-6 md:col-span-7 flex items-center gap-2">' + sec('koDenge', DENGE.map(function (d, i) { return [d[0], d[1], (A.denge || 'N2') === d[0]]; })) + '<span id="koDengeOran" class="text-sm text-slate-700 whitespace-nowrap">—</span></div></div>';
  h += '<div class="mt-2"><label for="koDiger" class="block text-xs font-bold uppercase text-slate-500 mb-1">Listede olmayan bileşen (isteğe bağlı)</label><input id="koDiger" type="text" placeholder="ör. %0,5 H₂ veya 50 ppm NO₂" class="' + inp + '"></div>';
  h += '<div class="text-xs font-bold uppercase text-slate-500 mt-6 mb-2">2 · Tüp ve adet</div><div class="grid grid-cols-2 gap-3">' +
    '<div><label for="koTup" class="block text-xs text-slate-600 mb-1">Tüp hacmi</label>' + sec('koTup', (A.tup || ['1 L (disposable)', '5 L', '10 L', '20 L', '40 L', '50 L']).map(function (t) { return [t, t, t === (A.tupVars || '10 L')]; }).concat([['', 'Bilmiyorum']])) + '</div>' +
    '<div><label for="koAdet" class="block text-xs text-slate-600 mb-1">Adet</label><input id="koAdet" type="number" min="1" value="1" class="' + inp + '"></div></div>';
  h += '<div class="text-xs font-bold uppercase text-slate-500 mt-6 mb-2">3 · Ek bilgiler</div><div class="grid grid-cols-1 md:grid-cols-2 gap-3">' +
    '<div><label for="koCihaz" class="block text-xs text-slate-600 mb-1">Cihaz / analizör marka-model</label><input id="koCihaz" type="text" placeholder="ör. marka, model" class="' + inp + '"></div>' +
    '<div><label for="koSert" class="block text-xs text-slate-600 mb-1">Sertifika</label>' + sec('koSert', ['Analiz belgesi yeterli', 'TS EN ISO/IEC 17025 akredite isteniyor']) + '</div>' +
    '<div><label for="koReg" class="block text-xs text-slate-600 mb-1">Regülatör</label>' + sec('koReg', ['İstemiyorum', 'Regülatör de istiyorum']) + '</div>' +
    '<div><label for="koTes" class="block text-xs text-slate-600 mb-1">Teslim</label>' + sec('koTes', ['Ankara depodan teslim alacağım', 'Adresime gönderilsin']) + '</div></div>';
  h += '</div><div class="md:col-span-2"><div class="md:sticky md:top-32 bg-slate-900 text-white rounded-2xl p-5 shadow-xl">' +
    '<div class="text-xs font-bold uppercase tracking-widest text-amber-400 mb-2">Karışımınız</div><div id="koOzet" class="text-lg font-bold leading-snug break-words">—</div>' +
    '<div id="koOzetAlt" class="text-sm text-slate-300 mt-2"></div><div id="koUyari" class="hidden text-sm mt-3 p-3 rounded-lg bg-red-500/20 text-red-100"></div>' +
    '<div class="mt-5 flex flex-col gap-2"><a href="#teklif" class="inline-flex justify-center items-center px-5 py-3 rounded-xl font-bold bg-[#3b66c4] hover:bg-blue-600">Bu karışım için fiyat iste <i class="fa-solid fa-arrow-down ml-2 text-sm"></i></a>' +
    '<a id="koWa" href="https://wa.me/' + WA + '" target="_blank" rel="noopener" class="inline-flex justify-center items-center px-5 py-3 rounded-xl font-bold bg-emerald-600 hover:bg-emerald-500"><i class="fa-brands fa-whatsapp mr-2"></i> WhatsApp ile gönder</a></div>' +
    '<p class="text-xs text-slate-400 mt-4">%1 = 10.000 ppm. Denge gazı oranı girdiğiniz değerlere göre hesaplanır.</p></div></div></div>';
  kok.innerHTML = h;

  var $ = function (s) { return kok.querySelector(s); };
  var kb = function (k) { return $('[data-k="' + k + '"]'); }, dv = function (k) { return $('[data-v="' + k + '"]'); }, db = function (k) { return $('[data-b="' + k + '"]'); };
  var sayi = function (s) { s = String(s || '').trim().replace(/\s/g, ''); if (!s) return NaN; if (s.indexOf(',') >= 0) s = s.replace(/\./g, '').replace(',', '.'); return parseFloat(s); };
  var tr = function (n) { return String(Math.round(n * 10000) / 10000).replace('.', ','); };
  var binlik = function (n) { var p = tr(n).split(','); p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.'); return p.join(','); };
  var form = document.querySelector('form[data-erp-form]');
  var fUrun = form && form.querySelector('[name="Urun"]'), fMiktar = form && form.querySelector('[name="Miktar"]'), fMesaj = form && form.querySelector('[name="Mesaj"]');
  var urunVars = fUrun ? fUrun.value : (A.urun || ''), son = { ad: '', detay: [] }, dokunuldu = false;

  function hesapla() {
    var parca = [], top = 0, eksik = false, denge = $('#koDenge').value;
    B.forEach(function (b) {
      var k = b[0];
      if (!kb(k).checked) return;
      var v = sayi(dv(k).value), u = db(k).value;
      if (isNaN(v) || v <= 0) { eksik = true; parca.push('? ' + u + ' ' + b[1]); return; }
      top += u === '%' ? v : v / 10000;
      parca.push(u === '%' ? '%' + tr(v) + ' ' + b[1] : binlik(v) + ' ppm ' + b[1]);
    });
    var diger = $('#koDiger').value.trim(); if (diger) parca.push(diger);
    dokunuldu = parca.length > 0;
    var ad = dokunuldu ? 'Ö.K. (' + parca.join(' + ') + ' + Bal. ' + denge + ')' : '—';
    var kalan = 100 - top, w = $('#koUyari'), uy = [];
    $('#koDengeOran').textContent = dokunuldu ? '%' + tr(kalan) : '—';
    if (kalan <= 0) uy.push('Bileşenlerin toplamı %100\'ü geçiyor; değerleri kontrol edin (%1 = 10.000 ppm).');
    if (eksik) uy.push('İşaretli bir bileşenin değeri boş: değeri yazın veya işareti kaldırın.');
    if (denge === 'Kuru Hava' && kb('o2') && kb('o2').checked) uy.push('Kuru hava yaklaşık %20,9 O₂ içerir; O₂ değerini buna göre kontrol edin.');
    w.innerHTML = uy.map(esc).join('<br>'); w.classList.toggle('hidden', !uy.length);
    var tup = $('#koTup').value, adet = Math.max(1, parseInt($('#koAdet').value, 10) || 1);
    var miktar = adet + ' adet' + (tup ? ' × ' + tup + ' tüp' : ' (tüp hacmi belirtilmedi)');
    $('#koOzet').textContent = ad;
    $('#koOzetAlt').textContent = miktar + ' · ' + $('#koSert').value + ' · ' + $('#koReg').value;
    son.ad = ad;
    son.detay = [(A.urun || urunVars) + ' (web karışım oluşturucu)', 'Karışım: ' + ad, 'Denge gazı: ' + denge, 'Tüp: ' + (tup || 'bilmiyorum') + ' · Adet: ' + adet,
      'Cihaz: ' + ($('#koCihaz').value.trim() || '-'), 'Sertifika: ' + $('#koSert').value, 'Regülatör: ' + $('#koReg').value, 'Teslim: ' + $('#koTes').value];
    if (dokunuldu) {
      if (fUrun) fUrun.value = ad + (tup ? ' ' + tup : '');
      if (fMiktar) fMiktar.value = miktar;
    } else if (fUrun) fUrun.value = urunVars;
    $('#koWa').href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent('Merhaba, ' + (A.urun || urunVars) + ' için fiyat almak istiyorum.' + (dokunuldu ? '\n' + son.detay.slice(1).join('\n') : ''));
  }

  kok.querySelectorAll('input, select').forEach(function (el) { el.addEventListener('input', hesapla); el.addEventListener('change', hesapla); });
  kok.querySelectorAll('[data-v]').forEach(function (el) { el.addEventListener('input', function () { if (el.value.trim()) kb(el.getAttribute('data-v')).checked = true; hesapla(); }); });
  kok.querySelectorAll('.ko-orn').forEach(function (b) {
    b.addEventListener('click', function () {
      B.forEach(function (x) { kb(x[0]).checked = false; dv(x[0]).value = ''; });
      $('#koDiger').value = '';
      var d = b.getAttribute('data-orn');
      if (d !== 'bos') d.split(';').forEach(function (p) {
        var m = p.match(/^(\w+)=([\d.,]+)(%|ppm)$/);
        if (m && kb(m[1])) { kb(m[1]).checked = true; dv(m[1]).value = m[2]; db(m[1]).value = m[3]; }
        var dn = p.match(/^denge=(.+)$/); if (dn) $('#koDenge').value = dn[1];
      });
      kok.querySelectorAll('.ko-orn').forEach(function (x) { x.classList.remove('border-[#3b66c4]', 'text-[#3b66c4]'); });
      b.classList.add('border-[#3b66c4]', 'text-[#3b66c4]');
      hesapla();
    });
  });

  // Gönderimden hemen önce karışım bilgisini Detaylar alanının başına ekle (form betiğinden önce çalışır).
  if (form && fMesaj) document.addEventListener('submit', function (e) {
    if (e.target !== form || !dokunuldu) return;
    var not = fMesaj.getAttribute('data-ko-not');
    if (not === null) { not = fMesaj.value.trim(); fMesaj.setAttribute('data-ko-not', not); }
    fMesaj.value = son.detay.join('\n') + (not ? '\n\nNot: ' + not : '');
  }, true);

  var ilk = kok.querySelector('.ko-orn');
  if (ilk && A.ilkOrnek === true) ilk.click(); else hesapla();
})();
