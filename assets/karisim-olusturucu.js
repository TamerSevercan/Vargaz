/* VARGAZ karışım oluşturucu
 * Sayfada: <div data-karisim='{"urun":"…","sik":["co","so2",…],"ornek":[["etiket","co=50ppm;o2=18%;denge=Kuru Hava"],…]}'></div>
 * Başta satır yoktur; müşteri "Bileşen ekle" ile geniş gaz listesinden istediği kadar satır açar (2 de olabilir 15 de).
 * Seçilen karışım sayfanın teklif formuna (data-erp-form) Urun / Miktar / Mesaj olarak yazılır.
 */
(function () {
  var kok = document.querySelector('[data-karisim]');
  if (!kok) return;
  var A;
  try { A = JSON.parse(kok.getAttribute('data-karisim')); } catch (e) { return; }

  // [anahtar, ERP formülü, Türkçe ad, varsayılan birim, grup]
  var GAZ = [
    ['co', 'CO', 'Karbonmonoksit', 'ppm', 'Yanma ve emisyon'], ['co2', 'CO2', 'Karbondioksit', '%', 'Yanma ve emisyon'], ['o2', 'O2', 'Oksijen', '%', 'Yanma ve emisyon'],
    ['no', 'NO', 'Azotmonoksit', 'ppm', 'Yanma ve emisyon'], ['no2', 'NO2', 'Azotdioksit', 'ppm', 'Yanma ve emisyon'], ['n2o', 'N2O', 'Diazotmonoksit', 'ppm', 'Yanma ve emisyon'],
    ['so2', 'SO2', 'Kükürtdioksit', 'ppm', 'Yanma ve emisyon'],
    ['ch4', 'CH4', 'Metan', '%', 'Hidrokarbonlar'], ['c2h6', 'C2H6', 'Etan', '%', 'Hidrokarbonlar'], ['c3h8', 'C3H8', 'Propan', 'ppm', 'Hidrokarbonlar'],
    ['ic4', 'i-C4H10', 'İzobütan', '%', 'Hidrokarbonlar'], ['nc4', 'n-C4H10', 'n-Bütan', '%', 'Hidrokarbonlar'], ['ic5', 'i-C5H12', 'İzopentan', '%', 'Hidrokarbonlar'],
    ['nc5', 'n-C5H12', 'n-Pentan', '%', 'Hidrokarbonlar'], ['nc6', 'n-C6H14', 'n-Hekzan', 'ppm', 'Hidrokarbonlar'], ['c2h4', 'C2H4', 'Etilen', 'ppm', 'Hidrokarbonlar'],
    ['c3h6', 'C3H6', 'Propilen', 'ppm', 'Hidrokarbonlar'], ['c2h2', 'C2H2', 'Asetilen', 'ppm', 'Hidrokarbonlar'], ['c6h6', 'C6H6', 'Benzen', 'ppm', 'Hidrokarbonlar'],
    ['h2s', 'H2S', 'Hidrojen sülfür', 'ppm', 'Toksik ve korozif'], ['nh3', 'NH3', 'Amonyak', 'ppm', 'Toksik ve korozif'], ['cl2', 'Cl2', 'Klor', 'ppm', 'Toksik ve korozif'],
    ['hcl', 'HCl', 'Hidrojen klorür', 'ppm', 'Toksik ve korozif'], ['ch3sh', 'CH3SH', 'Metil merkaptan', 'ppm', 'Toksik ve korozif'], ['cos', 'COS', 'Karbonil sülfür', 'ppm', 'Toksik ve korozif'],
    ['h2', 'H2', 'Hidrojen', '%', 'Diğer gazlar'], ['he', 'He', 'Helyum', '%', 'Diğer gazlar'], ['ar', 'Ar', 'Argon', '%', 'Diğer gazlar'],
    ['n2', 'N2', 'Azot', '%', 'Diğer gazlar'], ['ne', 'Ne', 'Neon', '%', 'Diğer gazlar'], ['kr', 'Kr', 'Kripton', 'ppm', 'Diğer gazlar'],
    ['xe', 'Xe', 'Ksenon', 'ppm', 'Diğer gazlar'], ['sf6', 'SF6', 'Sülfür hekzaflorür', 'ppm', 'Diğer gazlar']
  ];
  var G = {}; GAZ.forEach(function (g) { G[g[0]] = g; });
  var DENGE = [['N2', 'Azot (N₂)'], ['Kuru Hava', 'Kuru hava']];
  var ALT = function (s) { return s.replace(/(\d)/g, function (d) { return '₀₁₂₃₄₅₆₇₈₉'[d]; }); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var inp = 'w-full px-3 py-2.5 rounded-lg border border-slate-300 focus:border-[#3b66c4] outline-none text-sm';
  var sec = function (id, ops) { return '<select id="' + id + '" class="' + inp + '" style="background:#fff">' + ops.map(function (o) { return typeof o === 'string' ? '<option>' + o + '</option>' : '<option value="' + o[0] + '"' + (o[2] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>'; };
  var sik = (A.sik || []).filter(function (k) { return G[k]; });

  // Gaz seçim listesi: önce bu sayfada sık kullanılanlar, sonra gruplar
  var gazOps = '<option value="">Bileşen seçin…</option>';
  if (sik.length) gazOps += '<optgroup label="Bu uygulamada sık kullanılanlar">' + sik.map(function (k) { return '<option value="' + k + '">' + esc(G[k][2]) + ' (' + ALT(G[k][1]) + ')</option>'; }).join('') + '</optgroup>';
  var gruplar = []; GAZ.forEach(function (g) { if (gruplar.indexOf(g[4]) < 0) gruplar.push(g[4]); });
  gruplar.forEach(function (gr) {
    gazOps += '<optgroup label="' + gr + '">' + GAZ.filter(function (g) { return g[4] === gr && sik.indexOf(g[0]) < 0; }).map(function (g) { return '<option value="' + g[0] + '">' + esc(g[2]) + ' (' + ALT(g[1]) + ')</option>'; }).join('') + '</optgroup>';
  });

  var h = '';
  if (A.ornek && A.ornek.length) {
    h += '<div class="mb-5"><div class="text-xs font-bold uppercase text-slate-500 mb-2">Örnek karışımlarla başlayın</div><div class="flex flex-wrap gap-2">';
    A.ornek.forEach(function (o) { h += '<button type="button" data-orn="' + esc(o[1]) + '" class="ko-orn px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs md:text-sm font-semibold text-slate-700 hover:border-[#3b66c4] hover:text-[#3b66c4]">' + esc(o[0]) + '</button>'; });
    h += '<button type="button" data-orn="bos" class="ko-orn px-3 py-2 rounded-lg border border-dashed border-slate-300 bg-white text-xs md:text-sm font-semibold text-slate-500 hover:border-[#3b66c4]">Temizle</button></div></div>';
  }
  h += '<div class="grid md:grid-cols-5 gap-6"><div class="md:col-span-3 bg-white rounded-2xl border border-slate-200 p-5">';
  h += '<div class="text-xs font-bold uppercase text-slate-500 mb-2">1 · Bileşenler ve oranlar</div>';
  h += '<p id="koBos" class="text-sm text-slate-500">Henüz bileşen eklenmedi. "Bileşen ekle" ile listeden seçin; istediğiniz kadar ekleyebilirsiniz.</p>';
  h += '<div id="koSatirlar"></div>';
  h += '<button type="button" id="koEkle" class="mt-3 inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-dashed border-[#3b66c4] text-sm font-semibold text-[#3b66c4] hover:bg-blue-50"><i class="fa-solid fa-plus"></i> Bileşen ekle</button>';
  if (sik.length) h += '<div class="mt-3 flex flex-wrap items-center gap-1.5 text-xs"><span class="text-slate-500 mr-1">Hızlı ekle:</span>' + sik.map(function (k) { return '<button type="button" data-hizli="' + k + '" class="px-2 py-1 rounded-md bg-slate-100 hover:bg-blue-50 hover:text-[#3b66c4] font-semibold text-slate-700">+ ' + ALT(G[k][1]) + '</button>'; }).join('') + '</div>';
  h += '<div class="grid grid-cols-12 gap-2 items-center py-2 mt-4 border-t border-slate-100"><label for="koDenge" class="col-span-6 md:col-span-5 text-sm font-semibold text-slate-800">Denge (balans) gazı</label>' +
    '<div class="col-span-6 md:col-span-7 flex items-center gap-2">' + sec('koDenge', DENGE.map(function (d) { return [d[0], d[1], (A.denge || 'N2') === d[0]]; })) + '<span id="koDengeOran" class="text-sm text-slate-700 whitespace-nowrap">—</span></div></div>';
  h += '<div class="mt-2"><label for="koDiger" class="block text-xs font-bold uppercase text-slate-500 mb-1">Listede olmayan bileşen (isteğe bağlı)</label><input id="koDiger" type="text" placeholder="ör. 100 ppm metanol" class="' + inp + '"></div>';
  h += '<div class="text-xs font-bold uppercase text-slate-500 mt-6 mb-2">2 · Tüp ve adet</div><div class="grid grid-cols-2 gap-3">' +
    '<div><label for="koTup" class="block text-xs text-slate-600 mb-1">Tüp hacmi</label>' + '<select id="koTup" class="' + inp + '" style="background:#fff">' + [['Tek kullanımlık (disposable)', ['0,85 L (disposable)', '1,6 L (disposable)']], ['Çelik tüp', ['10 L', '20 L', '40 L', '50 L']]].map(function (g) { return '<optgroup label="' + g[0] + '">' + g[1].map(function (t) { return '<option value="' + t + '"' + (t === (A.tupVars || '10 L') ? ' selected' : '') + '>' + t + '</option>'; }).join('') + '</optgroup>'; }).join('') + '<option value="">Bilmiyorum</option></select>' + '</div>' +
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
    '</div>' +
    '<p class="text-xs text-slate-400 mt-4">%1 = 10.000 ppm. Denge gazı oranı girdiğiniz değerlere göre hesaplanır.</p></div></div></div>';
  kok.innerHTML = h;

  var $ = function (s) { return kok.querySelector(s); };
  var satirlar = $('#koSatirlar');
  var sayi = function (s) { s = String(s || '').trim().replace(/\s/g, ''); if (!s) return NaN; if (s.indexOf(',') >= 0) s = s.replace(/\./g, '').replace(',', '.'); return parseFloat(s); };
  var tr = function (n) { return String(Math.round(n * 10000) / 10000).replace('.', ','); };
  var binlik = function (n) { var p = tr(n).split(','); p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.'); return p.join(','); };
  var form = document.querySelector('form[data-erp-form]');
  var fUrun = form && form.querySelector('[name="Urun"]'), fMiktar = form && form.querySelector('[name="Miktar"]'), fMesaj = form && form.querySelector('[name="Mesaj"]');
  var fNot = fMesaj && fMesaj.tagName === 'TEXTAREA' ? fMesaj : document.getElementById('u5');
  var fOzet = document.getElementById('formOzet');
  if (form && !fOzet) {   // Sayfada özet kutusu yoksa formun başına ekle: seçilen karışım "fiyat iste" bölümünde görünsün
    var kutu = document.createElement('div');
    kutu.className = 'p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm';
    kutu.innerHTML = '<div class="text-xs font-bold uppercase text-slate-500 mb-1">Talep edilen karışım</div><div id="formOzet" class="font-semibold text-slate-900">—</div><a href="#olusturucu" class="text-xs text-[#3b66c4] underline">Değiştir</a>';
    form.insertBefore(kutu, form.firstChild);
    fOzet = kutu.querySelector('#formOzet');
  }
  var urunVars = fUrun ? fUrun.value : (A.urun || ''), son = { detay: [] }, dokunuldu = false;

  function satirEkle(k, v, u) {
    var d = document.createElement('div');
    d.className = 'ko-satir grid grid-cols-12 gap-2 items-center py-1.5';
    d.innerHTML = '<select aria-label="Bileşen" class="ko-gaz col-span-6 md:col-span-5 ' + inp + '" style="background:#fff">' + gazOps + '</select>' +
      '<input type="text" inputmode="decimal" placeholder="değer" aria-label="Değer" class="ko-deg col-span-3 ' + inp + '">' +
      '<select aria-label="Birim" class="ko-bir col-span-2 md:col-span-3 ' + inp + '" style="background:#fff"><option>%</option><option>ppm</option></select>' +
      '<button type="button" class="ko-sil col-span-1 text-slate-400 hover:text-red-600 text-lg" aria-label="Bileşeni kaldır" title="Kaldır">×</button>';
    satirlar.appendChild(d);
    var gz = d.querySelector('.ko-gaz'), bir = d.querySelector('.ko-bir');
    gz.addEventListener('change', function () { if (G[gz.value]) bir.value = G[gz.value][3]; hesapla(); });
    d.querySelector('.ko-deg').addEventListener('input', hesapla);
    bir.addEventListener('change', hesapla);
    d.querySelector('.ko-sil').addEventListener('click', function () { d.remove(); hesapla(); });
    if (k) { gz.value = k; bir.value = u || (G[k] ? G[k][3] : '%'); }
    if (v) d.querySelector('.ko-deg').value = v;
    return d;
  }

  function hesapla() {
    var parca = [], top = 0, eksik = false, cift = false, gor = {}, denge = $('#koDenge').value, o2 = false;
    $('#koBos').classList.toggle('hidden', satirlar.children.length > 0);
    satirlar.querySelectorAll('.ko-satir').forEach(function (d) {
      var k = d.querySelector('.ko-gaz').value, vs = d.querySelector('.ko-deg').value, u = d.querySelector('.ko-bir').value;
      if (!k) { if (vs.trim()) eksik = true; return; }
      if (gor[k]) cift = true; gor[k] = 1;
      if (k === 'o2') o2 = true;
      var v = sayi(vs), ad = G[k][1];
      if (isNaN(v) || v <= 0) { eksik = true; parca.push('? ' + u + ' ' + ad); return; }
      top += u === '%' ? v : v / 10000;
      parca.push(u === '%' ? '%' + tr(v) + ' ' + ad : binlik(v) + ' ppm ' + ad);
    });
    var diger = $('#koDiger').value.trim(); if (diger) parca.push(diger);
    dokunuldu = parca.length > 0;
    var ad = dokunuldu ? parca.join(' + ') + ' + Bal. ' + denge : '—';
    var kalan = 100 - top, w = $('#koUyari'), uy = [];
    $('#koDengeOran').textContent = dokunuldu ? '%' + tr(kalan) : '—';
    if (kalan <= 0) uy.push('Bileşenlerin toplamı %100\'ü geçiyor; değerleri kontrol edin (%1 = 10.000 ppm).');
    if (eksik) uy.push('Bir satırda bileşen veya değer eksik: tamamlayın ya da satırı kaldırın.');
    if (cift) uy.push('Aynı bileşen birden fazla satırda seçilmiş.');
    if (denge === 'Kuru Hava' && o2) uy.push('Kuru hava yaklaşık %20,9 O₂ içerir; O₂ değerini buna göre kontrol edin.');
    w.innerHTML = uy.map(esc).join('<br>'); w.classList.toggle('hidden', !uy.length);
    var tup = $('#koTup').value, adet = Math.max(1, parseInt($('#koAdet').value, 10) || 1);
    var miktar = adet + ' adet' + (tup ? ' × ' + tup + ' tüp' : ' (tüp hacmi belirtilmedi)');
    $('#koOzet').textContent = ad;
    $('#koOzetAlt').textContent = miktar + ' · ' + $('#koSert').value + ' · ' + $('#koReg').value;
    if (fOzet) fOzet.textContent = dokunuldu ? ad + ' — ' + miktar : '—';
    son.detay = [(A.urun || urunVars) + ' (web karışım oluşturucu)', 'Karışım: ' + ad, 'Denge gazı: ' + denge, 'Tüp: ' + (tup || 'bilmiyorum') + ' · Adet: ' + adet,
      'Cihaz: ' + ($('#koCihaz').value.trim() || '-'), 'Sertifika: ' + $('#koSert').value, 'Regülatör: ' + $('#koReg').value, 'Teslim: ' + $('#koTes').value];
    if (dokunuldu) {
      if (fUrun) fUrun.value = ad + (tup ? ' ' + tup : '');
      if (fMiktar) fMiktar.value = miktar;
    } else if (fUrun) fUrun.value = urunVars;
  }

  $('#koEkle').addEventListener('click', function () { var d = satirEkle(); d.querySelector('.ko-gaz').focus(); hesapla(); });
  kok.querySelectorAll('[data-hizli]').forEach(function (b) {
    b.addEventListener('click', function () {
      var k = b.getAttribute('data-hizli'), bos = null, var_ = null;
      satirlar.querySelectorAll('.ko-satir').forEach(function (d) { var g = d.querySelector('.ko-gaz').value; if (g === k) var_ = d; if (!g && !bos) bos = d; });
      var d = var_ || bos;
      if (!d) d = satirEkle(k); else if (!var_) { d.querySelector('.ko-gaz').value = k; d.querySelector('.ko-bir').value = G[k][3]; }
      d.querySelector('.ko-deg').focus(); hesapla();
    });
  });
  ['#koDenge', '#koDiger', '#koTup', '#koAdet', '#koCihaz', '#koSert', '#koReg', '#koTes'].forEach(function (s) { var el = $(s); el.addEventListener('input', hesapla); el.addEventListener('change', hesapla); });
  kok.querySelectorAll('.ko-orn').forEach(function (b) {
    b.addEventListener('click', function () {
      satirlar.innerHTML = ''; $('#koDiger').value = ''; $('#koDenge').value = A.denge || 'N2';
      var d = b.getAttribute('data-orn');
      if (d !== 'bos') d.split(';').forEach(function (p) {
        var m = p.match(/^(\w+)=([\d.,]+)(%|ppm)$/);
        if (m && G[m[1]]) satirEkle(m[1], m[2], m[3]);
        var dn = p.match(/^denge=(.+)$/); if (dn) $('#koDenge').value = dn[1];
      });
      kok.querySelectorAll('.ko-orn').forEach(function (x) { x.classList.remove('border-[#3b66c4]', 'text-[#3b66c4]'); });
      if (d !== 'bos') b.classList.add('border-[#3b66c4]', 'text-[#3b66c4]');
      hesapla();
    });
  });

  // Gönderimden hemen önce karışım bilgisini Mesaj alanına yaz (form betiğinden önce çalışır).
  if (form && fMesaj) document.addEventListener('submit', function (e) {
    if (e.target !== form) return;
    var not = fNot ? fNot.getAttribute('data-ko-not') : null;
    if (fNot && not === null) { not = fNot.value.trim(); fNot.setAttribute('data-ko-not', not); }
    if (!dokunuldu && fMesaj === fNot) return;
    fMesaj.value = (dokunuldu ? son.detay.join('\n') : (A.urun || urunVars)) + (not ? '\n\nNot: ' + not : '');
  }, true);

  hesapla();
})();
