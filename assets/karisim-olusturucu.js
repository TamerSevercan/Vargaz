/* VARGAZ karışım oluşturucu (tek ortak sayfa: /urunler/ozel-gaz-karisimi/)
 * Sayfada: <div data-karisim='{"urun":"…","sik":["co","so2",…]}'></div>
 * Başta satır yoktur; müşteri "Bileşen ekle" ile geniş gaz listesinden istediği kadar satır açar (2 de olabilir 15 de).
 * Kullanım alanı seçimi isteğe bağlıdır; seçilince o alanda sık istenen karışımlar önerilir (UYGULAMA tablosu).
 * Diğer sayfalardan hazır açma: ?uygulama=baca · ?uygulama=baca&ornek=0 · ?gaz=so2,no,co  (sonuna #olusturucu)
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
  // Kullanım alanları: ad (düğme), urun (talebe yazılan ad), sik (hızlı ekle), ornek ([etiket, tarif]), tup (varsayılan tüp).
  // Ürün sayfalarındaki ?ornek=N bağlantıları bu sırayı kullanır; örnek eklerken sona ekleyin.
  var UYGULAMA = {
    baca: { ad: 'Baca gazı ölçümü', urun: 'Baca gazı emisyon kalibrasyon gazı', sik: ['so2', 'no', 'no2', 'co', 'co2', 'o2'],
      ornek: [['500 ppm SO₂ · 500 ppm NO · 500 ppm CO', 'so2=500ppm;no=500ppm;co=500ppm'], ['%10 CO₂ · %8 O₂', 'co2=10%;o2=8%'], ['Tek bileşen: 250 ppm NO₂', 'no2=250ppm']] },
    seos: { ad: 'SEÖS (sürekli emisyon)', urun: 'SEÖS kalibrasyon gazı', sik: ['so2', 'no', 'no2', 'co', 'co2', 'o2', 'nh3', 'hcl', 'n2o', 'ch4'],
      ornek: [['Linyit santrali: 2500 ppm SO₂ · 800 ppm NO · 200 ppm CO', 'so2=2500ppm;no=800ppm;co=200ppm'], ['%15 CO₂ · %10 O₂', 'co2=15%;o2=10%'], ['DeNOx amonyak kaçağı: 20 ppm NH₃', 'nh3=20ppm']] },
    egzoz: { ad: 'Egzoz analizörü', urun: 'Egzoz gazı analizörü kalibrasyon gazı', sik: ['co', 'co2', 'c3h8', 'nc6', 'ch4', 'o2', 'no', 'no2'],
      ornek: [['%3,5 CO · %14 CO₂ · 2000 ppm C₃H₈', 'co=3,5%;co2=14%;c3h8=2000ppm'], ['%3,5 CO · %7 CO₂ · 3000 ppm C₃H₈', 'co=3,5%;co2=7%;c3h8=3000ppm'], ['%0,5 CO · %6 CO₂ · 200 ppm C₃H₈', 'co=0,5%;co2=6%;c3h8=200ppm']] },
    dedektor: { ad: 'Gaz dedektörü', urun: 'Yanıcı gaz / çoklu gaz dedektörü kalibrasyon gazı', sik: ['ch4', 'c3h8', 'co', 'h2s', 'o2', 'h2'], tup: '1,6 L (disposable)',
      ornek: [['4 gaz: %2,5 CH₄ · 50 ppm CO · 25 ppm H₂S · %18 O₂', 'ch4=2,5%;co=50ppm;h2s=25ppm;o2=18%'], ['%2,5 CH₄ (%50 LEL) · Kuru hava', 'ch4=2,5%;denge=Kuru Hava'], ['%0,85 C₃H₈ (%50 LEL) · Kuru hava', 'c3h8=0,85%;denge=Kuru Hava'],
        ['4 gaz: %2,5 CH₄ · 100 ppm CO · 25 ppm H₂S · %18 O₂', 'ch4=2,5%;co=100ppm;h2s=25ppm;o2=18%'], ['4 gaz: %2,2 CH₄ · 100 ppm CO · 25 ppm H₂S · %18 O₂', 'ch4=2,2%;co=100ppm;h2s=25ppm;o2=18%']] },
    h2s: { ad: 'H₂S ölçümü', urun: 'H₂S kalibrasyon gazı', sik: ['h2s', 'ch4', 'co', 'o2'], tup: '1,6 L (disposable)',
      ornek: [['25 ppm H₂S', 'h2s=25ppm'], ['50 ppm H₂S', 'h2s=50ppm'], ['60 ppm H₂S', 'h2s=60ppm']] },
    mudlogging: { ad: 'Mud logging / petrol sahası', urun: 'Mud logging kalibrasyon gazı', sik: ['ch4', 'c2h6', 'c3h8', 'ic4', 'nc4', 'h2s', 'co2'],
      ornek: [['C1–C4 her biri %1', 'ch4=1%;c2h6=1%;c3h8=1%;ic4=1%;nc4=1%'], ['50 ppm H₂S', 'h2s=50ppm'], ['%5 CO₂', 'co2=5%']] },
    hava: { ad: 'Hava kalitesi', urun: 'Hava kalitesi ölçüm kalibrasyon gazı', sik: ['so2', 'no', 'no2', 'co', 'ch4'],
      ornek: [['50 ppm SO₂ · 50 ppm NO · 50 ppm CO', 'so2=50ppm;no=50ppm;co=50ppm'], ['Tek bileşen: 40 ppm NO₂', 'no2=40ppm']] },
    toc: { ad: 'TOC / FID', urun: 'Propan kalibrasyon gazı', sik: ['c3h8', 'ch4'],
      ornek: [['100 ppm C₃H₈ · Kuru hava', 'c3h8=100ppm;denge=Kuru Hava'], ['500 ppm C₃H₈ · Kuru hava', 'c3h8=500ppm;denge=Kuru Hava'], ['100 ppm C₃H₈ · Azot', 'c3h8=100ppm']] },
    lab: { ad: 'Laboratuvar / GC', urun: 'Laboratuvar GC kalibrasyon gazı', sik: ['ch4', 'c2h6', 'c3h8', 'ic4', 'nc4', 'co', 'co2', 'h2'], ornek: [] },
    ivf: { ad: 'İnkübatör / hücre kültürü', urun: 'İnkübatör gaz karışımı', sik: ['co2', 'o2'],
      ornek: [['%6 CO₂ · %5 O₂', 'co2=6%;o2=5%'], ['%6 CO₂', 'co2=6%'], ['%5 CO₂ · %5 O₂', 'co2=5%;o2=5%']] },
    gida: { ad: 'Gıda / MAP', urun: 'Gıda ve MAP kalite kontrol gazı', sik: ['co2', 'o2'], ornek: [] }
  };
  var G = {}; GAZ.forEach(function (g) { G[g[0]] = g; });
  var DENGE = [['N2', 'Azot (N₂)'], ['Ar', 'Argon (Ar)'], ['He', 'Helyum (He)'], ['Kuru Hava', 'Kuru hava']];
  var ALT = function (s) { return s.replace(/(\d)/g, function (d) { return '₀₁₂₃₄₅₆₇₈₉'[d]; }); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var inp = 'w-full px-3 py-2.5 rounded-lg border border-slate-300 focus:border-[#3b66c4] outline-none text-sm';
  var sec = function (id, ops) { return '<select id="' + id + '" class="' + inp + '" style="background:#fff">' + ops.map(function (o) { return typeof o === 'string' ? '<option>' + o + '</option>' : '<option value="' + o[0] + '"' + (o[2] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>'; };
  var genelSik = (A.sik || []).filter(function (k) { return G[k]; });
  var chip = 'px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs md:text-sm font-semibold text-slate-700 hover:border-[#3b66c4] hover:text-[#3b66c4]';

  // Gaz seçim listesi: önce sık kullanılanlar, sonra gruplar
  var gruplar = []; GAZ.forEach(function (g) { if (gruplar.indexOf(g[4]) < 0) gruplar.push(g[4]); });
  function gazListesi(sik) {
    var op = function (k) { return '<option value="' + k + '">' + esc(G[k][2]) + ' (' + ALT(G[k][1]) + ')</option>'; };
    return '<option value="">Bileşen seçin…</option>' + (sik.length ? '<optgroup label="Sık kullanılanlar">' + sik.map(op).join('') + '</optgroup>' : '') +
      gruplar.map(function (gr) {
        var ic = GAZ.filter(function (g) { return g[4] === gr && sik.indexOf(g[0]) < 0; }).map(function (g) { return op(g[0]); }).join('');
        return ic ? '<optgroup label="' + gr + '">' + ic + '</optgroup>' : '';
      }).join('');
  }
  var gazOps = gazListesi(genelSik);

  var h = '';
  h += '<div class="mb-5 bg-white rounded-2xl border border-slate-200 p-5"><div class="text-sm font-bold text-slate-900">Öneri ister misiniz? <span class="font-normal text-slate-500">Kullanım alanınızı seçin, sık istenen karışımları gösterelim (isteğe bağlı).</span></div>' +
    '<div class="flex flex-wrap gap-2 mt-3" role="group" aria-label="Kullanım alanı">' + Object.keys(UYGULAMA).map(function (k) { return '<button type="button" data-uyg="' + k + '" aria-pressed="false" class="' + chip + '">' + esc(UYGULAMA[k].ad) + '</button>'; }).join('') + '</div>' +
    '<div id="koOneri" class="hidden mt-4 pt-4 border-t border-slate-100" aria-live="polite"></div></div>';
  h += '<div class="grid md:grid-cols-5 gap-6"><div class="md:col-span-3 bg-white rounded-2xl border border-slate-200 p-5">';
  h += '<div class="text-xs font-bold uppercase text-slate-500 mb-2">1 · Bileşenler ve oranlar</div>';
  h += '<p id="koBos" class="text-sm text-slate-500">Henüz bileşen eklenmedi. "Bileşen ekle" ile listeden seçin; istediğiniz kadar ekleyebilirsiniz.</p>';
  h += '<div id="koSatirlar"></div>';
  h += '<button type="button" id="koEkle" class="mt-3 inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-dashed border-[#3b66c4] text-sm font-semibold text-[#3b66c4] hover:bg-blue-50"><i class="fa-solid fa-plus"></i> Bileşen ekle</button>';
  h += '<button type="button" id="koTemizle" class="hidden mt-3 ml-2 px-3 py-2 text-sm font-semibold text-slate-500 hover:text-red-600">Temizle</button>';
  h += '<div id="koHizli" class="mt-3 flex flex-wrap items-center gap-1.5 text-xs"></div>';
  h += '<div class="grid grid-cols-12 gap-2 items-center py-2 mt-4 border-t border-slate-100"><label for="koDenge" class="col-span-6 md:col-span-5 text-sm font-semibold text-slate-800">Denge (balans) gazı</label>' +
    '<div class="col-span-6 md:col-span-7 flex items-center gap-2">' + sec('koDenge', DENGE.map(function (d) { return [d[0], d[1], d[0] === 'N2']; })) + '<span id="koDengeOran" class="text-sm text-slate-700 whitespace-nowrap">—</span></div></div>';
  h += '<div class="mt-2"><label for="koDiger" class="block text-xs font-bold uppercase text-slate-500 mb-1">Listede olmayan bileşen (isteğe bağlı)</label><input id="koDiger" type="text" placeholder="ör. 100 ppm metanol" class="' + inp + '"></div>';
  h += '<div class="text-xs font-bold uppercase text-slate-500 mt-6 mb-2">2 · Tüp ve adet</div><div class="grid grid-cols-2 gap-3">' +
    '<div><label for="koTup" class="block text-xs text-slate-600 mb-1">Tüp hacmi</label>' + '<select id="koTup" class="' + inp + '" style="background:#fff">' + [['Tek kullanımlık (disposable)', ['0,85 L (disposable)', '1,6 L (disposable)']], ['Çelik tüp', ['10 L', '20 L', '40 L', '50 L']]].map(function (g) { return '<optgroup label="' + g[0] + '">' + g[1].map(function (t) { return '<option value="' + t + '"' + (t === '10 L' ? ' selected' : '') + '>' + t + '</option>'; }).join('') + '</optgroup>'; }).join('') + '<option value="">Bilmiyorum</option></select>' + '</div>' +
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
  var urunVars = fUrun ? fUrun.value : (A.urun || ''), son = { detay: [] }, dokunuldu = false, uygulama = '', tupSecildi = false;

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
    $('#koTemizle').classList.toggle('hidden', !satirlar.children.length);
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
    if (gor[denge.toLowerCase()]) uy.push('Denge gazı ayrıca bileşen olarak da seçilmiş; birini değiştirin.');
    if (denge === 'Kuru Hava' && o2) uy.push('Kuru hava yaklaşık %20,9 O₂ içerir; O₂ değerini buna göre kontrol edin.');
    w.innerHTML = uy.map(esc).join('<br>'); w.classList.toggle('hidden', !uy.length);
    var tup = $('#koTup').value, adet = Math.max(1, parseInt($('#koAdet').value, 10) || 1);
    var miktar = adet + ' adet' + (tup ? ' × ' + tup + ' tüp' : ' (tüp hacmi belirtilmedi)');
    $('#koOzet').textContent = ad;
    $('#koOzetAlt').textContent = miktar + ' · ' + $('#koSert').value + ($('#koReg').selectedIndex ? ' · Regülatör dahil' : '');
    if (fOzet) fOzet.textContent = dokunuldu ? ad + ' — ' + miktar : '—';
    son.detay = [(uygulama ? UYGULAMA[uygulama].urun : A.urun || urunVars) + ' (web karışım oluşturucu)', 'Karışım: ' + ad, 'Denge gazı: ' + denge, 'Tüp: ' + (tup || 'bilmiyorum') + ' · Adet: ' + adet,
      'Cihaz: ' + ($('#koCihaz').value.trim() || '-'), 'Sertifika: ' + $('#koSert').value, 'Regülatör: ' + $('#koReg').value, 'Teslim: ' + $('#koTes').value];
    if (dokunuldu) {
      if (fUrun) fUrun.value = ad + (tup ? ' ' + tup : '');
      if (fMiktar) fMiktar.value = miktar;
    } else if (fUrun) fUrun.value = urunVars;
  }

  $('#koEkle').addEventListener('click', function () { var d = satirEkle(); d.querySelector('.ko-gaz').focus(); hesapla(); });
  $('#koTemizle').addEventListener('click', function () { satirlar.innerHTML = ''; ornekIsaretle(null); hesapla(); });
  $('#koTup').addEventListener('change', function () { tupSecildi = true; });

  function hizliEkle(k) {
    var bos = null, var_ = null;
    satirlar.querySelectorAll('.ko-satir').forEach(function (d) { var g = d.querySelector('.ko-gaz').value; if (g === k) var_ = d; if (!g && !bos) bos = d; });
    var d = var_ || bos;
    if (!d) d = satirEkle(k); else if (!var_) { d.querySelector('.ko-gaz').value = k; d.querySelector('.ko-bir').value = G[k][3]; }
    return d;
  }
  function hizliCiz(sik) {
    $('#koHizli').innerHTML = '<span class="text-slate-500 mr-1">Hızlı ekle:</span>' + sik.map(function (k) { return '<button type="button" data-hizli="' + k + '" class="px-2 py-1 rounded-md bg-slate-100 hover:bg-blue-50 hover:text-[#3b66c4] font-semibold text-slate-700">+ ' + ALT(G[k][1]) + '</button>'; }).join('');
  }
  $('#koHizli').addEventListener('click', function (e) {
    var b = e.target.closest('[data-hizli]'); if (!b) return;
    hizliEkle(b.getAttribute('data-hizli')).querySelector('.ko-deg').focus(); hesapla();
  });

  function isaretle(b, sec) { b.classList.toggle('border-[#3b66c4]', sec); b.classList.toggle('text-[#3b66c4]', sec); b.classList.toggle('bg-blue-50', sec); b.classList.toggle('bg-white', !sec); b.classList.toggle('border-slate-300', !sec); b.classList.toggle('text-slate-700', !sec); b.setAttribute('aria-pressed', sec ? 'true' : 'false'); }
  function ornekIsaretle(secili) { kok.querySelectorAll('[data-orn]').forEach(function (x) { isaretle(x, x === secili); }); }
  function ornekUygula(i) {
    var o = uygulama && UYGULAMA[uygulama].ornek[i]; if (!o) return;
    satirlar.innerHTML = ''; $('#koDiger').value = ''; $('#koDenge').value = 'N2';
    o[1].split(';').forEach(function (p) {
      var m = p.match(/^(\w+)=([\d.,]+)(%|ppm)$/);
      if (m && G[m[1]]) satirEkle(m[1], m[2], m[3]);
      var dn = p.match(/^denge=(.+)$/); if (dn) $('#koDenge').value = dn[1];
    });
    ornekIsaretle(kok.querySelector('[data-orn="' + i + '"]'));
    hesapla();
  }
  $('#koOneri').addEventListener('click', function (e) { var b = e.target.closest('[data-orn]'); if (b) ornekUygula(+b.getAttribute('data-orn')); });

  // Kullanım alanı yalnızca önerileri değiştirir; müşterinin girdiği satırlara dokunmaz.
  function uygulamaSec(k) {
    uygulama = Object.prototype.hasOwnProperty.call(UYGULAMA, k) ? k : '';
    var u = UYGULAMA[uygulama], sik = u ? u.sik : genelSik, kutu = $('#koOneri');
    kok.querySelectorAll('[data-uyg]').forEach(function (b) { isaretle(b, b.getAttribute('data-uyg') === uygulama); });
    kutu.classList.toggle('hidden', !u);
    kutu.innerHTML = !u ? '' : u.ornek.length
      ? '<div class="text-xs font-bold uppercase text-slate-500 mb-2">Sık istenen karışımlar</div><div class="flex flex-wrap gap-2">' + u.ornek.map(function (o, i) { return '<button type="button" data-orn="' + i + '" aria-pressed="false" class="' + chip + '">' + esc(o[0]) + '</button>'; }).join('') + '</div><p class="text-xs text-slate-500 mt-2">Birini seçince aşağıya eklenir ve daha önce girdiğiniz bileşenlerin yerini alır; değerleri değiştirebilirsiniz.</p>'
      : '<p class="text-sm text-slate-600">Bu alanda sık kullanılan gazlar aşağıdaki "Hızlı ekle" satırında: ' + sik.map(function (g) { return ALT(G[g][1]); }).join(', ') + '.</p>';
    hizliCiz(sik);
    gazOps = gazListesi(sik);
    satirlar.querySelectorAll('.ko-gaz').forEach(function (s) { var v = s.value; s.innerHTML = gazOps; s.value = v; });
    if (!tupSecildi) $('#koTup').value = (u && u.tup) || '10 L';
    hesapla();
  }
  kok.querySelectorAll('[data-uyg]').forEach(function (b) { b.addEventListener('click', function () { var k = b.getAttribute('data-uyg'); uygulamaSec(k === uygulama ? '' : k); }); });
  ['#koDenge', '#koDiger', '#koTup', '#koAdet', '#koCihaz', '#koSert', '#koReg', '#koTes'].forEach(function (s) { var el = $(s); el.addEventListener('input', hesapla); el.addEventListener('change', hesapla); });
  // Gönderimden hemen önce karışım bilgisini Mesaj alanına yaz (form betiğinden önce çalışır).
  if (form && fMesaj) document.addEventListener('submit', function (e) {
    if (e.target !== form) return;
    var not = fNot ? fNot.getAttribute('data-ko-not') : null;
    if (fNot && not === null) { not = fNot.value.trim(); fNot.setAttribute('data-ko-not', not); }
    if (!dokunuldu && fMesaj === fNot) return;
    fMesaj.value = (dokunuldu ? son.detay.join('\n') : (A.urun || urunVars)) + (not ? '\n\nNot: ' + not : '');
  }, true);

  // Diğer sayfalardan gelen seçim
  var q = new URLSearchParams(location.search);
  uygulamaSec(q.get('uygulama'));
  if (q.get('ornek')) ornekUygula(+q.get('ornek'));
  (q.get('gaz') || '').split(',').forEach(function (k) { if (G[k]) hizliEkle(k); });
  hesapla();
})();
