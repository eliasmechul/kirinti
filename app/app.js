// Kırıntı uygulaması: Supabase'e bağlı. Ödeme: iyzico güvenli ödeme sayfası (kart bilgisi Kırıntı'ya ulaşmaz).
const SUPABASE_URL = 'https://dkcwjgonziqizaouypsd.supabase.co';
const SUPABASE_KEY = 'sb_publishable_U8w5lw--srZQ9auJAeLTIQ_oxR065hS'; // herkese açık anahtar; güvenlik RLS kurallarında
const sb = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// Gerçek fotoğraf dosyası yoksa aynı adlı çizime dön (assets/photos/x.jpg yoksa assets/visuals/x.svg)
function photoFallback(i) {
  if (i.tagName !== 'IMG' || i.dataset.fb) return;
  const s = i.getAttribute('src') || '';
  if (/assets\/photos\/[a-z]+\.jpg$/.test(s)) { i.dataset.fb = '1'; i.src = s.replace(/photos\/([a-z]+)\.jpg$/, 'visuals/$1.svg'); }
}
document.addEventListener('error', e => photoFallback(e.target), true);
const sweepPhotos = () => document.querySelectorAll('img').forEach(i => { if (i.complete && i.naturalWidth === 0) photoFallback(i); });
document.addEventListener('DOMContentLoaded', sweepPhotos); window.addEventListener('load', sweepPhotos);

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hm = t => String(t).slice(0, 5);
const todayTR = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Istanbul' });
const nowTR = () => new Date().toLocaleTimeString('en-GB', { timeZone: 'Europe/Istanbul', hour: '2-digit', minute: '2-digit' });
const money = n => Number(n).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const toast = t => { const el = $('#toast'); el.textContent = t; el.classList.add('show'); setTimeout(() => el.classList.remove('show'), 2600); };
const km = ([a, b], [c, d]) => {
  const r = x => x * Math.PI / 180, h = Math.sin(r(c - a) / 2) ** 2 + Math.cos(r(a)) * Math.cos(r(c)) * Math.sin(r(d - b) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
};
const S = 'viewBox="0 0 24 24" aria-hidden="true"';
const ICON = {
  heart: `<svg ${S}><path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/></svg>`,
  back: `<svg ${S}><path d="M15 5l-7 7 7 7"/></svg>`,
  share: `<svg ${S}><circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.6M8.2 13.2l7.6 4.6"/></svg>`,
  close: `<svg ${S}><path d="M6 6l12 12M18 6L6 18"/></svg>`,
  clock: `<svg class="i" ${S}><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>`,
  bag: `<svg class="i" ${S}><path d="M6 8h12l1 12H5z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>`,
  pin: `<svg class="i" ${S}><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>`,
  chevR: `<svg class="i" style="stroke:var(--mut);width:18px;height:18px" ${S}><path d="M9 6l6 6-6 6"/></svg>`,
  chevD: `<svg ${S} style="width:18px;height:18px;fill:none;stroke:var(--ink);stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round"><path d="M6 9l6 6 6-6"/></svg>`,
  go: `<svg ${S}><path d="M5 12h14M13 6l6 6-6 6"/></svg>`,
  nav: `<svg ${S}><path d="M3 11l18-8-8 18-2-8z"/></svg>`,
  locate: `<svg ${S}><path d="M3 11l18-8-8 18-2-8z"/></svg>`,
  home: `<svg ${S}><path d="M4 11l8-7 8 7v9H4z"/></svg>`,
  work: `<svg ${S}><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2"/></svg>`,
  other: `<svg ${S}><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>`,
};

const DEFAULT_LOC = [40.9908, 29.0290];
// Türkiye'nin 81 ili (il merkezi koordinatları): konum olarak seçilebilir
const CITIES = [['Adana',37.0000,35.3213],['Adıyaman',37.7648,38.2786],['Afyonkarahisar',38.7507,30.5567],['Ağrı',39.7191,43.0503],['Aksaray',38.3687,34.0370],['Amasya',40.6499,35.8353],['Ankara',39.9334,32.8597],['Antalya',36.8969,30.7133],['Ardahan',41.1105,42.7022],['Artvin',41.1828,41.8183],['Aydın',37.8560,27.8416],['Balıkesir',39.6484,27.8826],['Bartın',41.6344,32.3375],['Batman',37.8812,41.1351],['Bayburt',40.2552,40.2249],['Bilecik',40.1451,29.9799],['Bingöl',38.8854,40.4980],['Bitlis',38.4006,42.1095],['Bolu',40.7392,31.6089],['Burdur',37.7203,30.2908],['Bursa',40.1826,29.0665],['Çanakkale',40.1553,26.4142],['Çankırı',40.6013,33.6134],['Çorum',40.5506,34.9556],['Denizli',37.7765,29.0864],['Diyarbakır',37.9144,40.2306],['Düzce',40.8438,31.1565],['Edirne',41.6818,26.5623],['Elazığ',38.6810,39.2264],['Erzincan',39.7500,39.5000],['Erzurum',39.9055,41.2658],['Eskişehir',39.7767,30.5206],['Gaziantep',37.0662,37.3833],['Giresun',40.9128,38.3895],['Gümüşhane',40.4603,39.4814],['Hakkari',37.5744,43.7408],['Hatay',36.4018,36.3498],['Iğdır',39.9237,44.0450],['Isparta',37.7648,30.5566],['İstanbul',41.0082,28.9784],['İzmir',38.4237,27.1428],['Kahramanmaraş',37.5858,36.9371],['Karabük',41.2061,32.6204],['Karaman',37.1759,33.2287],['Kars',40.6013,43.0975],['Kastamonu',41.3887,33.7827],['Kayseri',38.7312,35.4787],['Kırıkkale',39.8468,33.5153],['Kırklareli',41.7333,27.2167],['Kırşehir',39.1425,34.1709],['Kilis',36.7184,37.1212],['Kocaeli',40.8533,29.8815],['Konya',37.8746,32.4932],['Kütahya',39.4167,29.9833],['Malatya',38.3552,38.3095],['Manisa',38.6191,27.4289],['Mardin',37.3212,40.7245],['Mersin',36.8000,34.6333],['Muğla',37.2153,28.3636],['Muş',38.7432,41.5064],['Nevşehir',38.6939,34.6857],['Niğde',37.9667,34.6833],['Ordu',40.9839,37.8764],['Osmaniye',37.0742,36.2478],['Rize',41.0201,40.5234],['Sakarya',40.7569,30.3783],['Samsun',41.2867,36.3300],['Siirt',37.9333,41.9500],['Sinop',42.0231,35.1531],['Sivas',39.7477,37.0179],['Şanlıurfa',37.1591,38.7969],['Şırnak',37.5164,42.4611],['Tekirdağ',40.9833,27.5167],['Tokat',40.3167,36.5500],['Trabzon',41.0027,39.7168],['Tunceli',39.1079,39.5401],['Uşak',38.6823,29.4082],['Van',38.4891,43.4089],['Yalova',40.6500,29.2667],['Yozgat',39.8181,34.8147],['Zonguldak',41.4564,31.7987]];
let savedCard = null;
let user = null, bags = [], myOrders = [], myBiz = null, pending = null, ratings = {}, myReviews = {}, myDonated = 0;
let myCredit = 0, refData = null;   // davet: kredi bakiyesi ve kod
try { const rc = new URLSearchParams(location.search).get('ref'); if (rc) localStorage.setItem('kirinti_ref', rc.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12)); } catch {}
const refStored = () => { try { return localStorage.getItem('kirinti_ref') || ''; } catch { return ''; } };
let cat = 'hepsi', query = '', me = DEFAULT_LOC, locMode = 'preset', selId = null;
let favs = [], SECTIONS = {};
try { favs = JSON.parse(localStorage.getItem('kirinti_fav') || '[]'); } catch {}
const saveFavs = () => { try { localStorage.setItem('kirinti_fav', JSON.stringify(favs)); } catch {} };

// ---------- Görsel yardımcılar ----------
// Paketin kendi fotoğrafı yoksa türüne ve adına uygun varsayılan görsel
const photo = p => esc(p.photo_url || defaultPic(p));
function defaultPic(p) {
  const t = p.title, ty = p.businesses.type;
  if (isVeg(p)) return '../assets/photos/' + (/meyve/i.test(t) ? 'fruit' : 'vegetables') + '.jpg';
  if (isBread(p)) return '../assets/photos/bread.jpg';
  if (KAHVALTI.test(t)) return '../assets/photos/breakfast.jpg';
  if (PASTANE.test(t)) return '../assets/photos/cake.jpg';
  if (HAZIR.test(t)) return '../assets/photos/ready.jpg';
  return ty === 'kafe' ? '../assets/photos/coffee.jpg' : '../assets/photos/soup.jpg';
}
const initial = b => esc(b.name.trim()[0] || '?');
const TYPE_NAME = { restoran: 'Restoran', kafe: 'Kafe', firin: 'Fırın', manav: 'Manav', market: 'Market', sarkuteri: 'Şarküteri', otel: 'Otel' };
const typeLabel = b => TYPE_NAME[b.type] || 'Restoran';
const dist = p => p._d ??= km(me, [p.businesses.lat, p.businesses.lng]);
const fmtDist = d => d < 1 ? `${Math.max(50, Math.round(d * 10) * 100)} m` : `${d.toFixed(1)} km`;
const pct = p => Math.round((1 - p.price / p.original_price) * 100);
const minsLeft = p => { const [h, m] = hm(p.pickup_to).split(':').map(Number), [nh, nm] = nowTR().split(':').map(Number); return (h * 60 + m) - (nh * 60 + nm); };
const hot = p => p.qty_available > 0 && isOpen(p) && minsLeft(p) > 0 && minsLeft(p) <= 60;
const stars = id => ratings[id] ? `★ ${Number(ratings[id].avg_rating).toFixed(1).replace('.', ',')} (${ratings[id].n})` : '';
const timeLabel = p => isOpen(p) ? 'Şimdi teslim alınabilir' : ended(p) ? 'Süre doldu' : `Bugün ${hm(p.pickup_from)} - ${hm(p.pickup_to)}`;
const isFav = id => favs.includes(id);
const routeUrl = b => `https://www.google.com/maps/dir/?api=1&destination=${b.lat},${b.lng}`;

// ---------- Harita (Leaflet yalnızca gerektiğinde yüklenir) ----------
const LEAFLET = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min';
let leafletReady = null, map = null, meMarker = null, layer = null, mapDirty = true;
const loadLeaflet = () => leafletReady ||= new Promise((ok, fail) => {
  const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = LEAFLET + '.css'; document.head.append(css);
  const js = document.createElement('script'); js.src = LEAFLET + '.js'; js.onload = ok;
  js.onerror = () => { leafletReady = null; fail(new Error('leaflet')); }; document.head.append(js);
});
async function ensureMap() {
  if (map) return map;
  await loadLeaflet();
  map = L.map('map', { zoomControl: false }).setView(me, 14);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap' }).addTo(map);
  meMarker = L.circleMarker(me, { radius: 8, color: '#fff', weight: 3, fillColor: '#2f7cff', fillOpacity: 1 }).addTo(map);
  layer = L.layerGroup().addTo(map);
  return map;
}
function setLocation(coords, label, mode) {
  me = coords; locMode = mode; bags.forEach(p => delete p._d);
  try { localStorage.setItem('kirinti_loc', JSON.stringify({ c: coords, label, mode })); } catch {}
  if (map) { map.setView(me, 14); meMarker.setLatLng(me); }
  $('#locName').textContent = label; render();
}
function getPosition(ok) {
  if (!navigator.geolocation) return toast('Bu cihazda konum desteklenmiyor');
  toast('Konumun alınıyor…');
  navigator.geolocation.getCurrentPosition(p => ok([p.coords.latitude, p.coords.longitude]),
    () => toast('Konum izni verilmedi'), { timeout: 8000, maximumAge: 60000 });
}
function useCurrentLocation() {
  getPosition(c => { setLocation(c, 'Şu anki konum', 'current'); closeSheet(); });
}
// Kayıtlı konumlar (Ev / İş / Başka): yalnızca bu cihazda saklanır
let places = {};
try { places = JSON.parse(localStorage.getItem('kirinti_places') || '{}'); } catch {}
const savePlaces = () => { try { localStorage.setItem('kirinti_places', JSON.stringify(places)); } catch {} };
const PLACE_NAME = { home: 'Ev', work: 'İş', other: 'Başka konum' };
function locSheet() {
  const row = (ic, t, sub, tail, attr) => `<button class="locrow" type="button" ${attr}><span class="ic">${ic}</span><span class="t">${t}${sub ? `<small>${sub}</small>` : ''}</span>${tail}</button>`;
  const place = k => places[k]
    ? row(ICON[k], PLACE_NAME[k], 'Kayıtlı konum', `<span class="radio ${locMode === k ? 'on' : ''}"></span>`, `data-loc="${k}"`)
    : row(ICON[k], PLACE_NAME[k], 'Şu anki konumunu kaydet', '<span class="add">Ekle</span>', `data-addplace="${k}"`);
  sheet(`<h3>Konum</h3>
    ${row(ICON.other, 'Seçili konum', 'Kadıköy, İstanbul', `<span class="radio ${locMode === 'preset' ? 'on' : ''}"></span>`, 'data-loc="preset"')}
    ${row(ICON.locate, 'Şu anki konum', '', `<span class="radio ${locMode === 'current' ? 'on' : ''}"></span>`, 'data-loc="current"')}
    ${row(ICON.other, 'Şehir seç', locMode === 'city' ? $('#locName').textContent : 'Türkiye\u2019nin her ilinden', '<span class="add">Seç</span>', 'data-citypick="1"')}
    ${place('home')}${place('work')}${place('other')}
    <button class="btn sec" id="x" type="button" style="margin-top:8px">Kapat</button>`);
  $('#x').onclick = closeSheet;
}
// Şehir seçici: 81 il, yazarak ara (Türkçe harflere duyarsız)
const trKey = t => t.toLocaleLowerCase('tr').replace(/ı/g, 'i').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
function citySheet() {
  const list = q => CITIES.map((c, i) => [c, i]).filter(([c]) => !q || trKey(c[0]).includes(trKey(q)))
    .map(([c, i]) => `<button class="locrow" type="button" data-city="${i}"><span class="t">${c[0]}</span><span class="radio ${locMode === 'city' && $('#locName').textContent === c[0] ? 'on' : ''}"></span></button>`).join('')
    || '<p class="muted">Şehir bulunamadı</p>';
  sheet(`<h3>Şehir seç</h3>
    <label class="map-search" style="box-shadow:none;border:1px solid var(--line)"><span class="sr">Şehir ara</span><input id="cityQ" type="search" placeholder="Şehir ara" autocomplete="off"></label>
    <div id="cityList" style="max-height:48vh;overflow-y:auto">${list('')}</div>
    <button class="btn sec" id="x" type="button" style="margin-top:8px">Kapat</button>`);
  $('#x').onclick = closeSheet;
  $('#cityQ').oninput = e => { $('#cityList').innerHTML = list(e.target.value); };
}

// ---------- Veri ----------
let loaded = false, loadingBags = null;
const skeleton = () => `<div class="rail">${'<div class="card sk"></div>'.repeat(3)}</div>`;
function loadBags() {
  return loadingBags ||= (async () => {
    if (!loaded) $('#sections').innerHTML = `<div class="sec-h"><h3>Paketler yükleniyor…</h3></div>${skeleton()}`;
    const [{ data, error }, { data: rt }] = await Promise.all([
      sb.from('bags').select('*, businesses(*)').eq('pickup_date', todayTR()),
      sb.from('business_ratings').select('*'),
    ]);
    ratings = Object.fromEntries((rt || []).map(r => [r.business_id, r]));
    if (error) {
      if (!loaded) $('#sections').innerHTML = '<div class="empty"><p>Paketler yüklenemedi. İnternet bağlantını kontrol et.</p><button class="btn small" data-retry type="button" style="margin-top:12px">Tekrar dene</button></div>';
      else toast('Paketler güncellenemedi');
      return;
    }
    loaded = true; bags = data.filter(p => p.businesses && p.businesses.approved !== false); render();
  })().finally(() => { loadingBags = null; });
}
async function loadSavedCard() {
  if (!user) { savedCard = null; return; }
  const { data } = await sb.rpc('my_saved_card');
  savedCard = data && data[0] ? data[0] : null; renderAuthBars();
}
async function loadMyOrders() {
  if (!user) { myOrders = []; savedCard = null; return renderOrders(); }
  loadSavedCard();
  const [{ data }, { data: rv }] = await Promise.all([
    sb.from('orders').select('*, bags(title, pickup_date, pickup_from, pickup_to, price, original_price, businesses(id, name, address, lat, lng))').eq('customer_id', user.id).order('created_at', { ascending: false }),
    sb.from('reviews').select('order_id, rating').eq('customer_id', user.id),
  ]);
  myDonated = 0;
  myOrders = (data || []).filter(o => o.status !== 'odeme_bekliyor' && !(o.status === 'iptal' && o.payment_status === 'basarisiz' && o.payment_method !== 'mekanda'));
  myReviews = Object.fromEntries((rv || []).map(r => [r.order_id, r.rating])); renderOrders();
}
async function loadMyBiz() {
  if (!user) { myBiz = null; return renderBiz(); }
  const { data } = await sb.from('businesses').select('*').eq('owner_id', user.id).limit(1);
  myBiz = data?.[0] || null; renderBiz();
}

const isOpen = p => nowTR() >= hm(p.pickup_from) && nowTR() <= hm(p.pickup_to);
const ended = p => nowTR() > hm(p.pickup_to);
const PASTANE = /pasta|kurabiye|börek|tatlı|baklava|poğaça/i;
const SEBZE = /sebze|meyve|manav|domates|elma|portakal|salata/i;
const EKMEK = /ekmek|francala|somun|baget|simit|fırın/i;
const HAZIR = /hazır|menü|ana yemek|çorba|yemek paketi/i;
const isVeg = p => ['manav', 'market'].includes(p.businesses.type) && !EKMEK.test(p.title) || SEBZE.test(p.title);
const isBread = p => p.businesses.type === 'firin' || EKMEK.test(p.title);
const KAHVALTI = /brunch|kahvaltı/i;
function visible() {
  return bags.filter(p => {
    const b = p.businesses;
    if (cat === 'restoran' || cat === 'kafe') return b.type === cat;
    if (cat === 'pastane') return PASTANE.test(p.title);
    if (cat === 'sebze') return isVeg(p);
    if (cat === 'ekmek') return isBread(p);
    if (cat === 'hazir') return HAZIR.test(p.title);
    if (cat === 'vejetaryen') return /vejetaryen|vegan/i.test(p.title + ' ' + (p.description || ''));
    if (cat === 'kahvalti') return KAHVALTI.test(p.title);
    if (cat === 'simdi') return isOpen(p) && p.qty_available > 0;
    return true;
  }).sort((a, b) => dist(a) - dist(b));
}

// ---------- Kartlar ----------
function card(p) {
  const b = p.businesses;
  return `<article class="card" data-id="${p.id}">
    <div class="ph"><img class="cover" src="${photo(p)}" alt="${esc(p.title)}" loading="lazy" decoding="async">
      <div class="tags"><span class="tagq ${p.qty_available ? '' : 'out'}">${p.qty_available ? p.qty_available + ' kaldı' : 'Tükendi'}</span>${hot(p) ? `<span class="tagq hot">Son ${minsLeft(p)} dk</span>` : ''}${b.owner_id ? '' : '<span class="tagq demo">Örnek</span>'}</div>
      <div class="logo-c">${initial(b)}</div></div>
    <div class="body"><div class="top-row"><div class="nm">${esc(b.name)}</div>
      <button class="heart-o ${isFav(b.id) ? 'on' : ''}" data-fav="${b.id}" aria-label="Favorilere ekle veya çıkar" type="button">${ICON.heart}</button></div>
      <div class="ty">${esc(p.title)}${stars(b.id) ? ` · <span class="star">${stars(b.id)}</span>` : ''}</div>
      <div class="when">${timeLabel(p)} · ${fmtDist(dist(p))}</div>
      <div class="pr"><s>${money(p.original_price)} ₺</s><b>${money(p.price)} ₺</b><i class="off">%${pct(p)}</i></div></div></article>`;
}
function rail(id, title, list) {
  if (!list.length) return '';
  SECTIONS[id] = { title, list };
  return `<div class="sec-h"><h3>${title}</h3><button type="button" data-all="${id}">Tümünü gör</button></div><div class="rail">${list.map(card).join('')}</div>`;
}

// Yakında (30 km) hiç mekân yoksa: sahte mekân göstermek yerine öner / kaydol çağrısı
const NEAR_KM = 30;
const nothingNear = () => loaded && !bags.some(p => dist(p) <= NEAR_KM);
const areaEmpty = () => `<div class="area-empty"><img class="empty-mark" src="../assets/logo/mark.svg" alt="" width="48" height="48">
  <b>Bu bölgede henüz mekân yok</b>
  <p>Yakında paket kurtaran bir yer biliyorsan haber ver. İşletme sahibiysen mekânını Kırıntı’ya ekle, ilk paketin yayında olsun.</p>
  <div class="ae-btns"><a class="btn small" href="mailto:destek@kirinti-app.com?subject=${encodeURIComponent('Mekân önerisi')}&body=${encodeURIComponent('Şehir / mahalle: ' + $('#locName').textContent + '\nMekânın adı:\n')}">Mekân öner</a>
  <button class="btn small sec" data-bizreg type="button">İşletme olarak kaydol</button>
  <button class="btn small sec" data-loc="preset" type="button">Kadıköy’deki örnek mekânlara bak</button></div></div>`;
function render() {
  const list = visible();
  const open = list.filter(p => p.qty_available > 0 && !ended(p));
  const last = [...open].sort((a, b) => hm(a.pickup_to).localeCompare(hm(b.pickup_to)));
  const fresh = [...open].sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
  SECTIONS = {};
  $('#sections').innerHTML = nothingNear() ? areaEmpty() :
    rail('fav', 'Çevrendeki favoriler', open)
    + rail('last', 'Kaçmadan kurtar', last)
    + rail('new', 'Yeni paketler', fresh)
    + rail('past', 'Pastane', open.filter(p => PASTANE.test(p.title)))
    + rail('bread', 'Ekmek & fırın', open.filter(isBread))
    + rail('veg', 'Sebze & meyve', open.filter(isVeg))
    + rail('rest', 'Restoranlar', open.filter(p => p.businesses.type === 'restoran'))
    + rail('kafe', 'Kafeler', open.filter(p => p.businesses.type === 'kafe'))
    + rail('out', 'Tükenenler', list.filter(p => p.qty_available === 0))
    || '<p class="empty"><img class="empty-mark" src="../assets/logo/mark.svg" alt="" width="56" height="56"><br>Aramana uygun paket bulunamadı.</p>';
  mapDirty = true; if ($('#tab-gozat').classList.contains('active')) renderBrowse();
  renderFavs();
}

// ---------- Gözat: arama, filtre, harita (mekân işaretleri) ve liste ----------
let bq = '', view = 'map', selBiz = null, fitNext = true;
const F0 = { time: 'all', cats: [], maxPrice: 0, dist: 0, hideSold: true, sort: 'dist' };
let F = { ...F0 };
try { Object.assign(F, JSON.parse(localStorage.getItem('kirinti_filters') || '{}')); } catch {}
const saveF = () => { try { localStorage.setItem('kirinti_filters', JSON.stringify(F)); } catch {} };
const WIN = { morn: ['06:00', '12:00'], noon: ['12:00', '17:00'], eve: ['17:00', '21:00'], night: ['21:00', '23:59'] };
const CATS = {
  yemek: p => p.businesses.type === 'restoran' && !PASTANE.test(p.title) && !isBread(p) && !isVeg(p) && !KAHVALTI.test(p.title),
  pastane: p => PASTANE.test(p.title), ekmek: isBread, sebze: isVeg, hazir: p => HAZIR.test(p.title),
  kafe: p => p.businesses.type === 'kafe', kahvalti: p => KAHVALTI.test(p.title),
};
const CAT_NAME = { yemek: 'Yemek', pastane: 'Pastane', ekmek: 'Ekmek & fırın', sebze: 'Sebze & meyve', hazir: 'Hazır yemek', kafe: 'Kafe', kahvalti: 'Kahvaltı' };
const SORTS = { dist: 'Mesafe', price: 'Fiyat', rating: 'Puan', ending: 'Bitiş saati' };
const activeFilters = () => (F.time !== 'all') + F.cats.length + !!F.maxPrice + !!F.dist + !F.hideSold + (F.sort !== 'dist');
function browseResults() {
  const q = bq.trim().toLocaleLowerCase('tr');
  const list = bags.filter(p => {
    const b = p.businesses;
    if (q && !(b.name + ' ' + p.title + ' ' + typeLabel(b)).toLocaleLowerCase('tr').includes(q)) return false;
    if (F.hideSold && (!p.qty_available || ended(p))) return false;
    if (F.maxPrice && p.price > F.maxPrice) return false;
    if (F.dist && dist(p) > F.dist) return false;
    if (F.time === 'now' && !isOpen(p)) return false;
    const w = WIN[F.time]; if (w && !(hm(p.pickup_from) < w[1] && hm(p.pickup_to) > w[0])) return false;
    if (F.cats.length && !F.cats.some(k => CATS[k](p))) return false;
    return true;
  });
  const by = { dist: (a, b) => dist(a) - dist(b), price: (a, b) => a.price - b.price,
    rating: (a, b) => (ratings[b.businesses.id]?.avg_rating || 0) - (ratings[a.businesses.id]?.avg_rating || 0),
    ending: (a, b) => hm(a.pickup_to).localeCompare(hm(b.pickup_to)) };
  return list.sort(by[F.sort] || by.dist);
}
function groupBiz(list) {
  const m = new Map();
  list.forEach(p => { const b = p.businesses; if (!m.has(b.id)) m.set(b.id, { b, bags: [] }); m.get(b.id).bags.push(p); });
  return [...m.values()];
}
function renderBrowse() {
  const list = browseResults(), groups = groupBiz(list), n = activeFilters();
  $('#fCount').hidden = !n; $('#fCount').textContent = n;
  if (view === 'list') {
    $('#browseList').innerHTML = list.length
      ? `<p class="muted count">${groups.length} mekân · ${list.length} paket</p><div class="grid">${list.map(card).join('')}</div>`
      : `<div class="empty"><p>Bu aramaya uygun paket yok.</p>${n || bq ? '<button class="btn small sec" data-fclear type="button" style="margin-top:12px">Filtreleri ve aramayı temizle</button>' : ''}</div>`;
    return;
  }
  if (!map) return;
  mapDirty = false; layer.clearLayers();
  if (selBiz && !groups.some(g => g.b.id === selBiz)) selBiz = null;
  groups.forEach(g => {
    const left = g.bags.reduce((a, p) => a + p.qty_available, 0), sel = g.b.id === selBiz;
    const icon = L.divIcon({ className: '', iconSize: [0, 0], html:
      `<div class="pin ${sel ? 'sel' : ''} ${left ? '' : 'out'}" aria-label="${esc(g.b.name)}"><span>${initial(g.b)}</span><b>${left}</b>${sel ? `<em>${esc(g.b.name)}</em>` : ''}</div>` });
    L.marker([g.b.lat, g.b.lng], { icon, zIndexOffset: sel ? 1000 : 0 }).addTo(layer).on('click', () => { selBiz = g.b.id; renderBrowse(); });
  });
  if (fitNext && groups.length) {
    fitNext = false;
    const near = groups.filter(g => km(me, [g.b.lat, g.b.lng]) <= 30);
    if (near.length) map.fitBounds(L.latLngBounds(near.map(g => [g.b.lat, g.b.lng]).concat([me])), { padding: [70, 70], maxZoom: 15 });
    else map.setView(me, 12);
  }
  renderPick(groups);
}
function renderPick(groups) {
  const g = groups.find(x => x.b.id === selBiz);
  if (!g && nothingNear()) { $('#pick').innerHTML = areaEmpty(); return; }
  $('#pick').innerHTML = g ? `<div class="pick-card"><div class="pk-head"><i>${initial(g.b)}</i>
      <div><b>${esc(g.b.name)}</b><small>${typeLabel(g.b)} · ${fmtDist(dist(g.bags[0]))}${stars(g.b.id) ? ` · <span class="star">${stars(g.b.id)}</span>` : ''}</small></div>
      <button class="circ" id="pkClose" type="button" aria-label="Kapat">${ICON.close}</button></div>
    ${g.bags.map(p => `<button class="pick-row" data-id="${p.id}" type="button"><img src="${photo(p)}" alt="" loading="lazy">
      <span><b>${esc(p.title)}</b><small>${timeLabel(p)} · ${p.qty_available ? p.qty_available + ' kaldı' : 'Tükendi'}</small></span><em>${money(p.price)} ₺</em></button>`).join('')}</div>` : '';
  const x = $('#pkClose'); if (x) x.onclick = () => { selBiz = null; renderBrowse(); };
}
function setView(v) {
  view = v;
  $('#tab-gozat').classList.toggle('list', v === 'list');
  document.querySelectorAll('#seg button').forEach(b => { const on = b.dataset.v === v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  $('#mapWrap').hidden = v === 'list'; $('#browseList').hidden = v !== 'list';
  if (v === 'map') { fitNext = true; ensureMap().then(() => { map.invalidateSize(); renderBrowse(); }).catch(() => toast('Harita yüklenemedi')); }
  else renderBrowse();
}
function openSearch() { setTab('gozat'); setView('list'); setTimeout(() => $('#q').focus(), 80); }

// Filtre paneli: seçimler anında uygulanır, düğmede sonuç sayısı görünür
function filterSheet() {
  const chip = (k, v, label, on) => `<button type="button" class="fchip ${on ? 'on' : ''}" data-fk="${k}" data-fv="${v}" aria-pressed="${on}">${label}</button>`;
  const grp = (t, inner) => `<div class="fgrp"><h4>${t}</h4><div class="fchips">${inner}</div></div>`;
  sheet(`<h3>Filtreler</h3>
    ${grp('Sırala', Object.entries(SORTS).map(([k, l]) => chip('sort', k, l, F.sort === k)).join(''))}
    ${grp('Teslim saati', [['all', 'Hepsi'], ['now', 'Şimdi'], ['morn', 'Sabah'], ['noon', 'Öğle'], ['eve', 'Akşam'], ['night', 'Gece']].map(([k, l]) => chip('time', k, l, F.time === k)).join(''))}
    ${grp('Ne kurtarmak istersin?', Object.entries(CAT_NAME).map(([k, l]) => chip('cat', k, l, F.cats.includes(k))).join(''))}
    ${grp('Mesafe', [[0, 'Hepsi'], [1, '1 km'], [3, '3 km'], [5, '5 km'], [10, '10 km']].map(([k, l]) => chip('dist', k, l, F.dist === k)).join(''))}
    ${grp('En yüksek fiyat', [[0, 'Hepsi'], [50, '50 ₺'], [100, '100 ₺'], [150, '150 ₺']].map(([k, l]) => chip('price', k, l, F.maxPrice === k)).join(''))}
    <label class="fswitch"><input type="checkbox" id="fsold" ${F.hideSold ? 'checked' : ''}><span>Tükenenleri gizle</span></label>
    <div class="row2" style="margin-top:6px"><button class="btn sec" id="fclear" type="button">Temizle</button><button class="btn" id="fshow" type="button"></button></div>`);
  const sync = () => {
    document.querySelectorAll('.fchip').forEach(c => {
      const k = c.dataset.fk, v = c.dataset.fv;
      const on = k === 'cat' ? F.cats.includes(v) : k === 'sort' ? F.sort === v : k === 'time' ? F.time === v : k === 'dist' ? F.dist === +v : F.maxPrice === +v;
      c.classList.toggle('on', on); c.setAttribute('aria-pressed', on);
    });
    const n = browseResults().length;
    $('#fshow').textContent = n ? `${n} paketi göster` : 'Sonuç yok';
    saveF(); renderBrowse();
  };
  $('#sheetBody').onclick = e => {
    const c = e.target.closest('.fchip'); if (!c) return;
    const k = c.dataset.fk, v = c.dataset.fv;
    if (k === 'cat') F.cats = F.cats.includes(v) ? F.cats.filter(x => x !== v) : [...F.cats, v];
    else if (k === 'sort') F.sort = v; else if (k === 'time') F.time = v;
    else if (k === 'dist') F.dist = +v; else F.maxPrice = +v;
    sync();
  };
  $('#fsold').onchange = e => { F.hideSold = e.target.checked; sync(); };
  $('#fclear').onclick = () => { F = { ...F0 }; $('#fsold').checked = true; sync(); };
  $('#fshow').onclick = closeSheet;
  sync();
}
function renderFavs() {
  const el = $('#favs'); if (!el) return;
  const list = bags.filter(p => isFav(p.businesses.id));
  el.innerHTML = list.length ? list.map(card).join('') : '<p class="empty"><img class="empty-mark" src="../assets/logo/mark.svg" alt="" width="56" height="56"><br>Henüz favorin yok. Kalbe dokunarak mekânları buraya ekle.</p>';
}

// ---------- Sheet / sayfa ----------
// Panel ve sayfalar tarayıcı geçmişine işlenir; telefonun geri tuşu uygulamadan çıkarmadan bunları kapatır.
let depth = 0, ignorePop = 0;
const afterPop = [];
const pushOverlay = () => { depth++; if (ignorePop) afterPop.push(() => history.pushState({ o: 1 }, '')); else history.pushState({ o: 1 }, ''); };
const popOverlay = () => { if (depth > 0) { depth--; ignorePop++; history.back(); } };
let dmap = null;
function sheet(html) {
  $('#sheetBody').innerHTML = html;
  if ($('#sheet').hidden) { $('#sheet').hidden = false; pushOverlay(); }
  const f = $('#sheetBody').querySelector('input,button'); if (f && !matchMedia('(pointer:coarse)').matches) f.focus();
}
function hideSheet() { $('#sheet').hidden = true; }
function hidePage() { if (dmap) { dmap.remove(); dmap = null; } mapToken++; $('#page').hidden = true; }
// Eigene Bestätigung statt window.confirm: eingebettete Browser (z. B. App-Ansichten) unterdrücken confirm() und der Knopf tat dann nichts
function ask(msg, yes = 'Evet', no = 'Vazgeç') {
  return new Promise(res => {
    sheet(`<h3 style="text-align:center">${esc(msg)}</h3><button class="btn" id="askY" type="button">${esc((window.T || String)(yes))}</button><button class="btn sec" id="askN" type="button">${esc((window.T || String)(no))}</button>`);
    let done = false; const fin = v => { if (done) return; done = true; closeSheet(); res(v); };
    $('#askY').onclick = () => fin(true); $('#askN').onclick = () => fin(false);
  });
}
function closeSheet() { if (!$('#sheet').hidden) { hideSheet(); popOverlay(); } }
function closePage() { if (!$('#page').hidden) { hidePage(); popOverlay(); } }
function openPage() { if ($('#page').hidden) { $('#page').hidden = false; pushOverlay(); } }
let mapToken = 0;
window.addEventListener('popstate', () => {
  if (ignorePop) { if (!--ignorePop) afterPop.splice(0).forEach(f => f()); return; }
  if (depth > 0) depth--;
  if (!$('#sheet').hidden) hideSheet(); else if (!$('#page').hidden) hidePage();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (!$('#sheet').hidden) closeSheet(); else closePage(); } });
$('.sheet-bg').onclick = closeSheet;

function showList(id) {
  const s = SECTIONS[id]; if (!s) return;
  const pg = $('#page'); pg.className = 'page'; openPage();
  pg.innerHTML = `<div class="l-head"><button class="circ" id="back" type="button" aria-label="Geri">${ICON.back}</button><div class="tt">${esc(s.title)}</div></div>
    <div class="l-body">${s.list.map(card).join('')}</div>`;
  $('#back').onclick = closePage;
}

// ---------- Giriş ----------
function authSheet(msg, mode = 'in') {
  const up = mode === 'up';
  sheet(`<h3>${up ? 'Kayıt ol' : 'Giriş yap'}</h3>
    <div class="seg" style="display:flex;margin:0 auto 12px;max-width:280px"><button type="button" id="tabIn" class="${up ? '' : 'on'}" style="flex:1">Giriş yap</button><button type="button" id="tabUp" class="${up ? 'on' : ''}" style="flex:1">Kayıt ol</button></div>
    ${msg ? `<p class="muted" style="text-align:center">${esc(msg)}</p>` : ''}
    <form class="form" id="authForm" style="margin-top:0">
      <input name="email" type="email" required placeholder="E-posta" autocomplete="email" aria-label="E-posta">
      <input name="password" type="password" required minlength="6" placeholder="Şifre (en az 6 karakter)" autocomplete="${up ? 'new-password' : 'current-password'}" aria-label="Şifre">
      ${up ? `<input name="ref" placeholder="Davet kodu (isteğe bağlı)" autocomplete="off" maxlength="12" value="${esc(refStored())}" aria-label="Davet kodu">` : ''}
      <button class="btn" type="submit">${up ? 'Kayıt ol' : 'Giriş yap'}</button>
      ${up ? '' : '<button class="linkbtn" type="button" id="forgot">Şifremi unuttum</button>'}</form>
    <button class="btn sec" id="x" type="button">Kapat</button>`);
  $('#x').onclick = closeSheet;
  $('#tabIn').onclick = () => authSheet(msg, 'in');
  $('#tabUp').onclick = () => authSheet(msg, 'up');
  const creds = () => { const f = new FormData($('#authForm')); return { email: f.get('email'), password: f.get('password') }; };
  $('#authForm').onsubmit = async e => {
    e.preventDefault();
    const btn = e.submitter; btn.disabled = true;
    if (up) {
      const rcv = String(new FormData($('#authForm')).get('ref') || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (rcv) { try { localStorage.setItem('kirinti_ref', rcv); } catch {} }
      const { data, error } = await sb.auth.signUp(creds());
      btn.disabled = false;
      if (error) return toast(/rate limit/i.test(error.message) ? 'Çok fazla deneme yapıldı, biraz sonra tekrar dene' : error.message);
      return data.session ? afterAuth(data.user, 'Hoş geldin!') : toast('Kayıt tamam. E-postanı doğrula.');
    }
    const { data, error } = await sb.auth.signInWithPassword(creds());
    btn.disabled = false;
    if (error) return toast(error.message.includes('confirm') ? 'E-postanı doğrula' : 'E-posta veya şifre hatalı');
    afterAuth(data.user, 'Giriş yapıldı');
  };
  const fg = $('#forgot');
  if (fg) fg.onclick = async () => {
    const email = new FormData($('#authForm')).get('email');
    if (!email) return toast('Önce e-posta adresini yaz');
    const { error } = await sb.auth.resetPasswordForEmail(email);
    toast(error ? 'Gönderilemedi, tekrar dene' : 'Şifre yenileme bağlantısı e-postana gönderildi');
  };
}
// Girişten sonra yarım kalan rezervasyona kaldığı yerden devam et
function afterAuth(u, msg) {
  user = u; renderAuthBars(); closeSheet(); toast(msg);
  const p = pending; pending = null;
  if (p) setTimeout(() => confirmSheet(p.p, p.q), 250);
}
// Hesabı sil (Google Play zorunluluğu): hesap, siparişler, favoriler ve yorumlar kalıcı silinir
function delAccount() {
  const T = window.T || String;
  sheet(`<h3>${T('Hesabı sil')}</h3><p class="muted">${T('Hesabın, siparişlerin, favorilerin ve yorumların kalıcı olarak silinir. Bu işlem geri alınamaz.')}</p>
    <button class="btn danger" id="delOk" type="button">${T('Evet, hesabımı sil')}</button><button class="btn sec" id="x" type="button">${T('Vazgeç')}</button>`);
  $('#x').onclick = closeSheet;
  $('#delOk').onclick = async () => {
    if (savedCard) { try { await sb.functions.invoke('pay-card', { body: {} }); } catch {} }
    const { error } = await sb.rpc('delete_my_account');
    if (error) return toast(T('Hesap silinemedi: ') + error.message);
    closeSheet(); await sb.auth.signOut(); toast(T('Hesabın silindi'));
  };
}
function savedCardHtml() {
  if (!savedCard) return '';
  return `<div class="savedcard"><span>${esc((savedCard.brand || 'Kart').replace(/_/g, ' '))} •••• ${esc(savedCard.last4 || '')}</span><button class="linkbtn" data-delcard type="button">Kayıtlı kartı sil</button></div>`;
}
async function delCard() {
  const T = window.T || String;
  if (!await ask(T('Kayıtlı kartın iyzico\'dan silinsin mi? Sonraki ödemede kartını yeniden girmen gerekir.'))) return;
  const { data, error } = await sb.functions.invoke('pay-card', { body: {} });
  if (error || !data || data.error) return toast(T('Kart silinemedi, tekrar dene'));
  savedCard = null; renderAuthBars(); toast(T('Kayıtlı kart silindi'));
}
function renderAuthBars() {
  document.querySelectorAll('.authbar').forEach(el => {
    el.innerHTML = user
      ? `<div class="me"><span class="av">${esc((user.email || '?')[0].toUpperCase())}</span><div><b>${esc(user.email)}</b><small>${myOrders.length} sipariş · ${favs.length} favori</small></div><button class="btn small sec" data-out type="button">Çıkış</button></div>${savedCardHtml()}<div class="refcard">${refHtml()}</div><button class="linkbtn" data-delacc type="button">Hesabımı sil</button>${(() => { const m = impact(); return (m.meals || myDonated) ? `<div class="impact"><div><b>${m.meals}</b><small>öğün kurtardın</small></div><div><b>${money(m.saved)} ₺</b><small>tasarruf</small></div><div><b>${m.co2.toFixed(1).replace('.', ',')} kg</b><small>CO₂ azaldı*</small></div>${myDonated > 0 ? `<div class="wide"><b>${money(myDonated)} ₺</b><small>Filistin'e bağış (test)</small></div>` : ''}<p>*Kurtarılan öğün başına ortalama 2,5 kg CO₂e varsayımıyla.</p></div>` : ''; })()}`
      : `<button class="btn small" data-in type="button">Giriş yap / Kayıt ol</button>`;
  });
}
// Giriş yapınca cihazdaki favorilerle hesaptaki favorileri birleştir
async function syncFavs() {
  if (!user) return;
  const { data } = await sb.from('favorites').select('business_id');
  const remote = (data || []).map(r => r.business_id), merged = [...new Set([...remote, ...favs])];
  const add = merged.filter(x => !remote.includes(x));
  if (add.length) await sb.from('favorites').insert(add.map(id => ({ user_id: user.id, business_id: id })));
  favs = merged; saveFavs(); render(); renderAuthBars();
}
sb.auth.onAuthStateChange((_ev, session) => {
  user = session?.user || null;
  renderAuthBars();
  setTimeout(() => { renderAdmin(); loadMyOrders(); loadMyBiz(); syncFavs(); tryRedeem(); loadReferral(); }, 0);
  if (!user) pending = null;
});
// ---------- Arkadaşını davet et ----------
async function tryRedeem() {
  const code = refStored();
  if (!user || !code) return;
  const { data, error } = await sb.rpc('redeem_referral', { p_code: code });
  if (error) return;
  try { localStorage.removeItem('kirinti_ref'); } catch {}
  if (data === 'ok') toast((window.T || String)('Davet kodun eklendi: ilk siparişini teslim alınca ikiniz de 100 ₺ kazanırsınız'));
  else if (data === 'gecersiz') toast((window.T || String)('Davet kodu geçersiz'));
  loadReferral();
}
async function loadReferral() {
  if (!user) { refData = null; myCredit = 0; return; }
  const { data } = await sb.rpc('my_referral');
  refData = data || null; myCredit = refData ? Number(refData.balance) || 0 : 0;
  document.querySelectorAll('.refcard').forEach(el => { el.innerHTML = refHtml(); });
}
function refHtml() {
  if (!refData) return '';
  const r = refData, T = window.T || String;
  return `<div class="ref"><h3>${esc(T('Arkadaşını davet et, ikiniz de 100 ₺ kazanın'))} 🎁</h3>
    <p class="muted">${esc(T('Arkadaşın kodunla kaydolup ilk siparişini teslim alınca ikinize de 100 ₺ kredi yüklenir. Kredi, kartlı ödemelerde otomatik düşer.'))}</p>
    <div class="refcode"><b>${esc(r.code)}</b><button class="btn small" data-shareref type="button">${esc(T('Davet linkini paylaş'))}</button></div>
    <small class="muted">${r.invited} ${esc(T('davet'))} · ${r.rewarded} ${esc(T('ödül'))} · ${esc(T('Kredin'))}: <b>${money(r.balance)} ₺</b></small></div>`;
}
async function shareRef() {
  if (!refData) return;
  const url = `https://kirinti-app.com/app/?ref=${refData.code}`;
  const text = `Kırıntı ile akşam kalan yemekleri uygun fiyata kurtar. Kodum ${refData.code}: ikimiz de 100 ₺ kazanırız 🥐`;
  try { if (navigator.share) return await navigator.share({ title: 'Kırıntı', text, url }); } catch { return; }
  try { await navigator.clipboard.writeText(`${text} ${url}`); toast('Davet metni kopyalandı'); } catch { toast(url); }
}
function toggleFav(id) {
  favs = isFav(id) ? favs.filter(x => x !== id) : [...favs, id];
  if (user) (isFav(id) ? sb.from('favorites').insert({ user_id: user.id, business_id: id }) : sb.from('favorites').delete().eq('business_id', id)).then(() => {});
  saveFavs(); renderFavs(); renderAuthBars();
  document.querySelectorAll(`[data-fav="${id}"]`).forEach(h => h.classList.toggle('on', isFav(id)));
  toast(isFav(id) ? 'Favorilere eklendi' : 'Favorilerden çıkarıldı');
}
async function share(p) {
  const data = { title: p.businesses.name, text: `${p.title} · ${money(p.price)} ₺`, url: location.href };
  if (navigator.share) { try { await navigator.share(data); } catch {} return; }
  try { await navigator.clipboard.writeText(data.url); toast('Bağlantı kopyalandı'); } catch { toast('Paylaşılamadı'); }
}

// ---------- Paket detay sayfası ----------
function openBag(id) {
  const p = bags.find(x => x.id === id); if (!p) return;
  const b = p.businesses; let q = 1;
  const pg = $('#page'); if (dmap) { dmap.remove(); dmap = null; }
  pg.className = 'page'; openPage();
  const heartC = `<button class="circ ${isFav(b.id) ? 'on' : ''}" data-fav="${b.id}" type="button" aria-label="Favorilere ekle veya çıkar">${ICON.heart}</button>`;
  const catName = isVeg(p) ? 'Sebze & meyve' : isBread(p) ? 'Ekmek & fırın' : PASTANE.test(p.title) ? 'Pastane' : KAHVALTI.test(p.title) ? 'Kahvaltı' : typeLabel(b);
  const info = esc(p.description) || 'Mekânın gün sonunda kalan lezzetli ürünleri.';
  pg.innerHTML = `
    <div class="p-bar" id="pbar"><button class="circ" id="back2" type="button" aria-label="Geri">${ICON.back}</button><div class="tt">${esc(b.name)}</div>
      <button class="circ" id="share2" type="button" aria-label="Paylaş">${ICON.share}</button>${heartC}</div>
    <div class="p-scroll" id="pscroll">
      <div class="p-hero"><img class="cover" src="${photo(p)}" alt="${esc(p.title)}"><div class="fade"></div>
        <div class="acts"><button class="circ" id="back" type="button" aria-label="Geri">${ICON.back}</button>
          <div class="r"><button class="circ" id="share" type="button" aria-label="Paylaş">${ICON.share}</button>${heartC}</div></div>
        <div class="p-badges"><span class="tagq ${p.qty_available ? '' : 'out'}">${p.qty_available ? p.qty_available + ' kaldı' : 'Tükendi'}</span></div>
        <div class="p-name"><i>${initial(b)}</i>${esc(b.name)}</div></div>
      <div class="p-lines">
        <div class="ln">${ICON.bag}<span>Sürpriz paket · ${esc(p.title)}</span><span class="pill-s off">%${pct(p)}</span></div>
        ${stars(b.id) ? `<div class="ln"><span class="star">${stars(b.id)}</span><span class="muted">değerlendirme</span></div>` : ''}
        <div class="ln">${ICON.clock}<span>Teslim: ${hm(p.pickup_from)} - ${hm(p.pickup_to)}</span><span class="pill-s">${isOpen(p) ? 'Şimdi' : 'Bugün'}</span></div>
      </div>
      <a class="p-addr" href="${routeUrl(b)}" target="_blank" rel="noopener">${ICON.pin}
        <div class="a"><b>${esc(b.address) || 'Adres bilgisi yok'}</b><small>${fmtDist(dist(p))} uzaklıkta</small></div>${ICON.chevR}</a>
      <div class="p-sec"><h4>Bu sürpriz paket hakkında</h4><p>${info}</p>
        <span class="chip-c"><img src="${photo(p)}" alt="">${catName}</span></div>
      <div class="p-sec"><h4>Yol tarifi</h4>
        <div style="display:flex;gap:10px;align-items:center;font-size:15px">${ICON.pin}<span>${esc(b.address) || 'Türkiye'}</span></div>
        <div id="dmap"></div>
        <a class="btn line" style="margin-top:12px" href="${routeUrl(b)}" target="_blank" rel="noopener">Rotayı göster</a></div>
      <div class="p-sec" id="revs" hidden><h4>Yorumlar</h4><div id="revList"></div></div>
      <div class="p-sec"><h4>Teslim bilgisi</h4><p>Siparişini ve teslim kodunu mekândaki bir çalışana göstererek sürpriz paketini teslim al.</p></div>
      <div class="p-sec"><h4>Ambalaj</h4><div class="tip">Kendi çantanı veya kabını getirmeni öneririz.</div>
        <details><summary>İçindekiler ve alerjenler ${ICON.chevD}</summary><p style="padding:6px 0 10px">${info}</p></details></div>
      <div class="p-foot"></div>
    </div>
    <div class="p-cta" id="cta"></div>`;
  const drawCta = () => {
    $('#cta').innerHTML = p.qty_available
      ? `<div class="pc"><s>${money(p.original_price * q)} ₺</s><b>${money(p.price * q)} ₺</b></div>
         <div class="qty-sm"><button id="m" type="button" aria-label="Azalt" ${q <= 1 ? 'disabled' : ''}>−</button><span aria-live="polite">${q}</span><button id="pl" type="button" aria-label="Artır" ${q >= Math.min(p.qty_available, 3) ? 'disabled' : ''}>+</button></div>
         <button class="btn coral" id="buy" type="button">Rezerve et</button>`
      : '<button class="btn" disabled type="button">Tükendi</button>';
    if (p.qty_available) {
      $('#m').onclick = () => { q = Math.max(1, q - 1); drawCta(); };
      $('#pl').onclick = () => { q = Math.min(p.qty_available, 3, q + 1); drawCta(); };
      $('#buy').onclick = () => confirmSheet(p, q);
    }
  };
  drawCta();
  $('#back').onclick = closePage; $('#back2').onclick = closePage;
  $('#share').onclick = () => share(p); $('#share2').onclick = () => share(p);
  const sc = $('#pscroll'), bar = $('#pbar');
  sc.onscroll = () => bar.classList.toggle('show', sc.scrollTop > 150);
  sb.from('reviews').select('rating, comment, created_at').eq('business_id', b.id).not('comment', 'is', null).order('created_at', { ascending: false }).limit(3).then(({ data }) => {
    if (!data?.length || !$('#revList')) return;
    $('#revs').hidden = false;
    $('#revList').innerHTML = data.map(r => `<div class="rev"><span class="star">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</span><p>${esc(r.comment)}</p></div>`).join('');
  });
  // küçük harita: kütüphane yüklenince çizilir; sayfa o arada kapandıysa çizilmez
  const tok = ++mapToken;
  loadLeaflet().then(() => {
    if (tok !== mapToken || !$('#dmap')) return;
    dmap = L.map('dmap', { zoomControl: false, dragging: false, scrollWheelZoom: false, doubleClickZoom: false, touchZoom: false, attributionControl: false }).setView([b.lat, b.lng], 16);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(dmap);
    L.circleMarker([b.lat, b.lng], { radius: 9, color: '#fff', weight: 3, fillColor: '#FFC93C', fillOpacity: 1 }).addTo(dmap);
  }).catch(() => { const m = $('#dmap'); if (m) m.remove(); });
}

// Kaydırarak onayla
// ---------- Ödeme ----------
// Çevrim içi kart ödemesi (iyzico). false: paket ayrılır, ödeme teslimde mekânda yapılır.
// Çevrim içi kart ödemesi canlı satıcı hesabı gelene kadar kapalı. Test için adrese ?kart=1 eklenirse bu cihazda açılır, ?kart=0 ile kapanır.
const PAY_ONLINE = (() => {
  try {
    const q = new URLSearchParams(location.search).get('kart');
    if (q === '1') localStorage.setItem('kirinti_kart', '1'); else if (q === '0') localStorage.removeItem('kirinti_kart');
    return localStorage.getItem('kirinti_kart') === '1';
  } catch { return false; }
})();
// iyzico sandbox anahtarları kullanılıyorken true: ödeme ekranında test aşaması uyarısı gösterilir. Canlı anahtarlara geçince false yap.
const PAY_TEST_MODE = true;
const PAY = {
  mekanda: { name: 'Mekânda öde', sub: 'Paketi teslim alırken mekânda ödersin', icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10l1.5-5h15L21 10M4 10v9h16v-9M9 19v-5h6v5"/></svg>' },
  kart: { name: 'Kredi / banka kartı', sub: 'Visa, Mastercard, Troy · güvenli ödeme sayfası', icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19M6 15h4"/></svg>' },
};

function confirmSheet(p, q) {
  if (!user) { pending = { p, q }; return authSheet('Paket ayırmak için giriş yapmalısın.'); }
  const sub = p.price * q, cr = PAY_ONLINE ? Math.max(0, Math.min(myCredit, sub - 10)) : 0;
  sheet(`<h3>Siparişi onayla</h3>
    <p><b>${q}× ${esc(p.title)}</b><br><span class="muted">${esc(p.businesses.name)} · Bugün ${hm(p.pickup_from)} - ${hm(p.pickup_to)}</span></p>
    <div class="pay-h">Ödeme</div>
    ${PAY_ONLINE ? '' : `<div class="pay-list"><div class="pay-opt on"><span class="pay-ic">${PAY.mekanda.icon}</span><span class="pay-t"><b>${PAY.mekanda.name}</b><small>${PAY.mekanda.sub}</small></span></div></div>`}
    <div class="pay-list" ${PAY_ONLINE ? '' : 'hidden'}><div class="pay-opt on"><span class="pay-ic">${PAY.kart.icon}</span><span class="pay-t"><b>${savedCard ? esc((savedCard.brand || 'Kart').replace(/_/g, ' ')) + ' •••• ' + esc(savedCard.last4 || '') : PAY.kart.name}</b><small>${savedCard ? 'Kayıtlı kartınla öde · güvenli ödeme sayfası' : PAY.kart.sub}</small></span></div></div>
    <div class="sum"><div><span>Paket</span><span>${money(sub)} ₺</span></div>${cr ? `<div><span>Hediye kredisi</span><span>−${money(cr)} ₺</span></div>` : ''}<div class="tot"><span>Toplam</span><b>${money(sub - cr)} ₺</b></div></div>
    ${PAY_ONLINE ? '' : '<p class="muted">Ödemeyi paketi teslim alırken mekânda yaparsın; şimdi hiçbir ödeme alınmaz. Teslim saati içinde kodunu göstermen yeterli. Gelemeyeceksen siparişi teslim saatinden en az 3 saat önce iptal et.</p>'}
    ${PAY_TEST_MODE ? '<p class="muted" style="color:#B3261E"><b>Test aşaması:</b> Şu an yalnızca test kartları kabul edilir; gerçek kartından para çekilmez ve gerçek kartın reddedilir.</p>' : ''}
    <p class="muted" ${PAY_ONLINE ? '' : 'hidden'}>Kart bilgilerini ödeme sağlayıcının güvenli sayfasında girersin (Apple Pay / Google Pay varsa orada da çıkar). Kırıntı kart numaranı görmez ve saklamaz. Ödeme sayfasına geçtikten sonra paketin 10 dakika senin için ayrılır.</p>
    <div class="swipe" id="sw" role="button" aria-label="Kaydırarak onayla"><div class="thumb" id="th">${ICON.go}</div><span>${PAY_ONLINE ? 'Kaydırarak öde' : 'Kaydırarak ayır'}</span></div>
    <button class="btn sec" id="x" type="button">Vazgeç</button>`);
  $('#x').onclick = closeSheet;
  const go = () => startPayment(p, q);
  const sw = $('#sw'), th = $('#th');
  let drag = false, x0 = 0, done = false;
  sw.tabIndex = 0;
  sw.onkeydown = async e => { if ((e.key === 'Enter' || e.key === ' ') && !done) { e.preventDefault(); done = true; sw.classList.add('busy'); await go(); } };
  const max = () => sw.clientWidth - th.clientWidth - 10;
  th.onpointerdown = e => { drag = true; x0 = e.clientX; th.setPointerCapture(e.pointerId); };
  th.onpointermove = e => { if (drag) th.style.left = 5 + Math.min(max(), Math.max(0, e.clientX - x0)) + 'px'; };
  th.onpointerup = async () => {
    if (!drag) return; drag = false;
    if (!done && parseFloat(th.style.left) - 5 > max() * 0.85) { done = true; th.style.left = max() + 5 + 'px'; sw.classList.add('busy'); await go(); }
    else th.style.left = '5px';
  };
}

// Gerçek ödeme: paket 10 dk ayrılır, kullanıcı iyzico'nun güvenli ödeme sayfasına yönlendirilir
async function startPayment(p, q) {
  const fail = msg => { toast(msg); closeSheet(); loadBags(); };
  if (!PAY_ONLINE) {
    const { data: r, error: re } = await sb.rpc('reserve_pickup', { p_bag_id: p.id, p_qty: q });
    if (re) return fail(/yeterli/i.test(re.message) ? 'Üzgünüz, paket az önce tükendi' : re.message);
    closeSheet(); await Promise.all([loadMyOrders(), loadBags()]);
    return showCode(r, p);
  }
  const { data: o, error } = await sb.rpc('start_payment', { p_bag_id: p.id, p_qty: q, p_method: 'kart' });
  if (error) return fail(/stock|stok|yeterli/i.test(error.message) ? 'Üzgünüz, paket az önce tükendi' : error.message);
  const { data, error: fe } = await sb.functions.invoke('pay-init', { body: { order_id: o.id } });
  if (fe || !data || !data.url) {
    await sb.rpc('abort_payment', { p_order_id: o.id });
    return fail(data && data.error === 'not_configured' ? 'Ödeme sistemi henüz açık değil' : 'Ödeme başlatılamadı, tekrar dene');
  }
  location.href = data.url;
}

// iyzico'dan döndükten sonra: ?pay=ok&order=... → teslim kodu ekranı; ?pay=fail → bilgi
async function handlePayReturn() {
  const q = new URLSearchParams(location.search), st = q.get('pay'); if (!st) return;
  history.replaceState(null, '', location.pathname);
  for (let i = 0; i < 50 && !user; i++) await new Promise(r => setTimeout(r, 100));
  if (st !== 'ok') { toast('Ödeme tamamlanamadı; paketin serbest bırakıldı'); return loadBags(); }
  await Promise.all([loadMyOrders(), loadBags()]);
  const o = myOrders.find(x => x.id === q.get('order'));
  if (o) showCode(o, o.bags); else toast('Ödemen alındı; siparişini Siparişler sekmesinde görebilirsin');
}

// Teslim kodu ekranı
function showCode(o, p) {
  const b = p.businesses, pg = $('#page');
  if (dmap) { dmap.remove(); dmap = null; } mapToken++;
  pg.className = 'page teal'; openPage();
  pg.innerHTML = `<button class="x" id="back" type="button" aria-label="Kapat">${ICON.close}</button>
    <div class="ready"><h2>Paketin hazır</h2><p>${esc(b.name)} · Bugün ${hm(p.pickup_from)} - ${hm(p.pickup_to)}</p></div>
    <div class="codecard"><div class="k">Teslim kodu</div><div class="codebox">${esc(o.code)}</div><hr>
      <div class="ln"><span>${o.qty}× ${esc(p.title)}</span><b>${money(o.total)} ₺</b></div>
      <div class="ln" style="margin-top:6px;color:var(--mut);font-size:13px"><span>Ödeme: ${o.payment_method === 'mekanda' ? 'Mekânda öde (teslimde)' : PAY.kart.name}${o.payment_status === 'simule' ? ' (test)' : ''}</span></div>
      <div class="ln" style="margin-top:6px;color:var(--mut);font-size:13px"><span>${esc(b.address) || ''}</span></div></div>
    <a class="route" href="${routeUrl(b)}" target="_blank" rel="noopener">${ICON.nav}Yol tarifi al</a>
    <p class="note">Yemeğini teslim alırken bu kodu mekâna göster.</p>
    <button class="btn" id="ok" type="button">Tamam</button>`;
  $('#back').onclick = closePage; $('#ok').onclick = closePage;
  confetti(pg);
}

// Kutlama: düşen kırıntılar
function confetti(root) {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const colors = ['#2A2410', '#F5BE3A', '#FFFFFF', '#8A5A00'];
  const box = document.createElement('div'); box.className = 'confetti'; box.setAttribute('aria-hidden', 'true');
  for (let k = 0; k < 30; k++) {
    const i = document.createElement('i'), sz = 5 + Math.random() * 7;
    i.style.cssText = `left:${Math.random() * 100}%;width:${sz}px;height:${sz}px;background:${colors[k % colors.length]};animation-delay:${Math.random() * .6}s;animation-duration:${1.6 + Math.random() * 1.4}s`;
    box.append(i);
  }
  root.append(box); setTimeout(() => box.remove(), 3600);
}

// ---------- Yardım ve ilk açılış ----------
const FAQ = [
  ['Sürpriz paket nedir?', 'Kapanıştan önce satılamayan ama hâlâ taptaze ürünlerin, içeriği sürpriz olarak, normal fiyatın çok altında satıldığı pakettir. İçerik gün sonuna göre değişir; alerjen bilgisi paket sayfasındadır.'],
  ['Paketimi nasıl alırım?', 'Paketi rezerve et, belirtilen saat aralığında mekâna git ve 4 haneli teslim kodunu göster. Kodu Siparişler sekmesinde her zaman bulabilirsin.'],
  ['Siparişimi iptal edebilir miyim?', 'Teslim saatinden en az 3 saat öncesine kadar Siparişler sekmesinden ücretsiz iptal edebilirsin; paket stoğa geri döner' + (PAY_ONLINE ? ' ve ödemen aynı karta iade edilir. Teslime 3 saatten az kaldıysa, teslim başlamadan önce iptal edebilirsin ama tutarın %30\'si kesilir (işletme paketi senin için ayırdığı için). Teslim başladıktan sonra iptal edilemez.' : '. Ödemeyi teslimde yaptığın için ücret alınmaz.')],
  ['Paketi zamanında alamazsam?', 'Teslim saati geçen sipariş “teslim alınmadı” olarak kapanır. Rezerve etmeden önce saat aralığını kontrol et.'],
  ['Ödeme nasıl çalışıyor?', PAY_ONLINE ? 'Ödemeyi kartınla, güvenli ödeme sayfasında yaparsın. Kart bilgilerin Kırıntı\'ya ulaşmaz ve saklanmaz.' : 'Şimdilik paketi uygulamadan ayırırsın, ödemeyi teslim alırken mekânda yaparsın. Kartla çevrim içi ödeme çok yakında.'],
  ['İşletmemi nasıl eklerim?', 'Profil sekmesindeki İşletme paneli bölümünden mekânını kaydet, paketlerini ekle veya tekrarlayan paket kur.'],
];
function showHelp() {
  const pg = $('#page'); pg.className = 'page'; openPage();
  pg.innerHTML = `<div class="l-head"><button class="circ" id="back" type="button" aria-label="Geri">${ICON.back}</button><div class="tt">Yardım</div></div>
    <div class="l-body"><div class="faq-app">${FAQ.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>
    <p class="muted" style="text-align:center">Aradığını bulamadın mı? Yakında destek hattı eklenecek.</p></div>`;
  $('#back').onclick = closePage;
}
const ONB = [
  [ICON.pin, 'Yakınındakini keşfet', 'Restoran, fırın, kafe ve manavların kapanıştan önce artan yemeklerini haritada ve listede gör.'],
  [ICON.bag, 'Sürpriz paketini ayır', 'Beğendiğin paketi kaydırarak onayla. Teslim saatinden en az 3 saat öncesine kadar ücretsiz iptal edebilirsin.'],
  [ICON.clock, 'Kodunla teslim al', 'Belirtilen saatte mekâna git, 4 haneli kodunu göster ve paketini al. Yemek çöpe gitmesin.'],
];
function showOnboarding() {
  let i = 0; const pg = $('#page'); pg.className = 'page onb'; openPage();
  const draw = () => {
    const [ic, t, p] = ONB[i], last = i === ONB.length - 1;
    pg.innerHTML = `<button class="onb-skip" id="onbSkip" type="button">${last ? '' : 'Atla'}</button>
      <div class="onb-art" aria-hidden="true">${ic}</div>
      <h2>${t}</h2><p>${p}</p>
      <div class="onb-dots" aria-hidden="true">${ONB.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div>
      <button class="btn" id="onbNext" type="button">${last ? 'Başlayalım' : 'İleri'}</button>`;
    $('#onbNext').onclick = () => { if (last) done(); else { i++; draw(); } };
    $('#onbSkip').onclick = done;
  };
  const done = () => { try { localStorage.setItem('kirinti_onb', '1'); } catch {} closePage(); };
  draw();
}

// ---------- Siparişler ----------
const canCancel = o => {
  const g = o.bags; if (o.status !== 'bekliyor') return false;
  const start = new Date(`${g.pickup_date}T${g.pickup_from}+03:00`).getTime();
  return o.payment_method === 'mekanda' ? Date.now() + 3 * 3600e3 <= start : Date.now() < start;   // kartlı: teslim başlayana kadar (3 saatten sonra %30 kesinti); mekânda ödemeli: teslimden en az 3 saat önce
};
const isLateCancel = o => o.payment_method !== 'mekanda' && Date.now() + 3 * 3600e3 > new Date(`${o.bags.pickup_date}T${o.bags.pickup_from}+03:00`).getTime();
const cancelLate = o => o.status === 'bekliyor' && !canCancel(o) && o.bags.pickup_date >= todayTR()
  && (o.payment_method === 'mekanda' ? Date.now() < new Date(`${o.bags.pickup_date}T${o.bags.pickup_from}+03:00`).getTime() : false);
const pickupRunning = o => o.status === 'bekliyor' && !canCancel(o) && !cancelLate(o);
const orderDone = o => o.status !== 'bekliyor' || (o.bags.pickup_date < todayTR() || (o.bags.pickup_date === todayTR() && nowTR() > hm(o.bags.pickup_to)));
function impact() {
  const got = myOrders.filter(o => o.status === 'teslim');
  const meals = got.reduce((a, o) => a + o.qty, 0);
  const saved = got.reduce((a, o) => a + (o.bags.original_price - o.bags.price) * o.qty, 0);
  return { meals, saved, co2: meals * 2.5 };
}
function orderCard(o) {
  const p = o.bags, live = !orderDone(o);
  const when = `Teslim: ${hm(p.pickup_from)} - ${hm(p.pickup_to)} · ${new Date(o.created_at).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' })}`;
  let foot = '';
  if (o.status === 'teslim') foot = `<span class="badge">Teslim alındı</span>` + (myReviews[o.id]
    ? `<span class="star">${'★'.repeat(myReviews[o.id])}${'☆'.repeat(5 - myReviews[o.id])}</span>`
    : `<div><button class="btn small" data-rate="${o.id}" type="button">Puanla</button></div>`);
  else if (o.status === 'iptal') foot = '<span class="badge off">İptal edildi · iade edilecek</span>';
  else if (o.status === 'gelmedi' || !live) foot = '<span class="badge off">Teslim alınmadı</span>';
  else foot = `<span class="muted">Kodu mekâna göstermek için dokun</span><div class="codebox">${esc(o.code)}</div>`
    + (canCancel(o) ? `<div><button class="btn small sec" data-cancel="${o.id}" type="button">Siparişi iptal et</button></div>` : cancelLate(o) ? '<p class="muted">İptal süresi geçti: mekânda ödemeli siparişler teslim saatinden en az 3 saat önce iptal edilebilir.</p>' : '')
    + (pickupRunning(o) ? '<p class="muted">Teslim saati başladı: sipariş artık iptal edilemez.</p>' : '')
    + (canCancel(o) && isLateCancel(o) ? '<p class="muted">Teslime 3 saatten az kaldı: iptalde tutarın %30\'si kesilir.</p>' : '');
  return `<div class="order" ${live ? `data-oid="${o.id}" style="cursor:pointer"` : ''}><b>${esc(p.businesses.name)}</b>
    <span class="muted">${o.qty}× ${esc(p.title)} · ${money(o.total)} ₺</span><span class="muted">${when}</span>${foot}</div>`;
}
function renderOrders() {
  $('#orders').innerHTML = !user ? '<button class="btn small" data-in type="button">Giriş yap</button><p class="empty">Siparişlerini görmek için giriş yap.</p>'
    : myOrders.length ? (() => {
      const act = myOrders.filter(o => !orderDone(o)), past = myOrders.filter(orderDone);
      return (act.length ? `<h3 class="sub" style="margin-top:0">Aktif</h3>${act.map(orderCard).join('')}` : '')
        + (past.length ? `<h3 class="sub">Geçmiş</h3>${past.map(orderCard).join('')}` : '');
    })() : '<p class="empty"><img class="empty-mark" src="../assets/logo/mark.svg" alt="" width="56" height="56"><br>Henüz siparişin yok. Bir paket kurtar!</p>';
  renderAuthBars();
}
async function cancelOrder(id) {
  const ord = myOrders.find(x => x.id === id);
  if (ord && ord.payment_method === 'mekanda') {
    if (!await ask((window.T || String)('Siparişi iptal etmek istiyor musun?'))) return;
    const { error: ce } = await sb.rpc('cancel_order', { p_order_id: id });
    if (ce) return toast(ce.message || 'İptal edilemedi');
    toast('Sipariş iptal edildi'); return Promise.all([loadMyOrders(), loadBags()]);
  }
  const { data: q, error: qe } = await sb.rpc('cancel_quote', { p_order_id: id });
  if (qe) return toast(qe.message || 'İptal edilemedi');
  const msg = q.late
    ? `Teslime 3 saatten az kaldı: tutarın %30'si (${money(q.fee)} ₺) kesilir, ${money(q.refund)} ₺ iade edilir. İptal edilsin mi?`
    : 'Siparişi iptal etmek istiyor musun? Ödemen iade edilir.';
  if (!await ask((window.T || String)(msg))) return;
  const { data, error } = await sb.functions.invoke('pay-cancel', { body: { order_id: id } });
  if (error || !data || data.error) {
    const e = data && data.error;
    return toast(e === 'not_configured' ? 'İade sistemi henüz hazır değil' : e === 'refund_failed' ? 'İade yapılamadı; lütfen bizimle iletişime geç' : (e || 'İptal edilemedi'));
  }
  toast('Sipariş iptal edildi'); await Promise.all([loadMyOrders(), loadBags()]);
}
function rateSheet(id) {
  const o = myOrders.find(x => x.id === id); if (!o) return;
  let r = 0;
  sheet(`<h3>${esc(o.bags.businesses.name)}</h3><p class="muted" style="text-align:center">Paketini nasıl buldun?</p>
    <div class="stars-in" id="starsIn" role="radiogroup" aria-label="Puan">${[1, 2, 3, 4, 5].map(n => `<button type="button" data-s="${n}" role="radio" aria-checked="false" aria-label="${n} yıldız">★</button>`).join('')}</div>
    <textarea id="rcomment" class="rtext" maxlength="300" placeholder="Yorum (isteğe bağlı)" aria-label="Yorum"></textarea>
    <button class="btn" id="rsend" type="button" disabled>Gönder</button><button class="btn sec" id="x" type="button">Vazgeç</button>`);
  $('#x').onclick = closeSheet;
  $('#starsIn').onclick = e => {
    const b = e.target.closest('[data-s]'); if (!b) return; r = +b.dataset.s;
    document.querySelectorAll('#starsIn button').forEach(x => { const on = +x.dataset.s <= r; x.classList.toggle('on', on); x.setAttribute('aria-checked', +x.dataset.s === r); });
    $('#rsend').disabled = false;
  };
  $('#rsend').onclick = async () => {
    $('#rsend').disabled = true;
    const { error } = await sb.rpc('rate_order', { p_order_id: id, p_rating: r, p_comment: $('#rcomment').value });
    if (error) { $('#rsend').disabled = false; return toast(error.message); }
    closeSheet(); toast('Teşekkürler!'); loadMyOrders(); loadBags();
  };
}

// ---------- İşletme paneli ----------
// Fotoğrafı küçültüp (en fazla 1200px) JPEG olarak Supabase Storage'a yükler
async function uploadPhoto(file, bizId) {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, 1200 / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.82));
  const path = `${bizId}/${Date.now()}.jpg`;
  const { error } = await sb.storage.from('photos').upload(path, blob, { contentType: 'image/jpeg' });
  if (error) throw error;
  return sb.storage.from('photos').getPublicUrl(path).data.publicUrl;
}

const DAYS = { all: [1, 2, 3, 4, 5, 6, 7], wd: [1, 2, 3, 4, 5], we: [6, 7] };
const dayLabel = a => a.length === 7 ? 'Her gün' : a.join() === '1,2,3,4,5' ? 'Hafta içi' : a.join() === '6,7' ? 'Hafta sonu' : a.map(d => 'PztSalÇarPerCumCmtPaz'.slice((d - 1) * 3, d * 3)).join(' ');
// ---------- Bildirimler (web push) ----------
const pushSupported = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const pushBtn = () => !pushSupported() ? '' : Notification.permission === 'granted'
  ? '<button class="btn small sec" data-push type="button">Bildirimler açık ✓ (yenile)</button>'
  : '<button class="btn small" data-push type="button">🔔 Bildirimleri aç</button>';
async function enablePush() {
  const T = window.T || String;
  try {
    if (await Notification.requestPermission() !== 'granted') return toast(T('Bildirim izni verilmedi. Telefon ayarlarından açabilirsin.'));
    const { key } = await (await fetch(`${SUPABASE_URL}/functions/v1/notify`)).json();
    const reg = await navigator.serviceWorker.ready;
    const raw = atob(key.replace(/-/g, '+').replace(/_/g, '/'));
    const s = await reg.pushManager.getSubscription() || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: Uint8Array.from(raw, c => c.charCodeAt(0)) });
    const j = s.toJSON();
    const { error } = await sb.rpc('save_push_subscription', { p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth });
    if (error) throw error;
    toast(T('Bildirimler açıldı')); renderBiz();
  } catch { toast(T('Bildirimler bu cihazda açılamadı')); }
}

// ---------- Yönetici paneli (yalnızca yöneticilere görünür) ----------
async function renderAdmin() {
  let box = $('#adminBox');
  const { data } = user ? await sb.rpc('is_admin') : { data: false };
  if (!data) { box?.remove(); return; }
  const { data: o, error } = await sb.rpc('admin_overview');
  if (error) return;
  box = $('#adminBox');
  if (!box) { $('#bizBox').insertAdjacentHTML('beforebegin', '<details class="bizbox" id="adminBox"></details>'); box = $('#adminBox'); }
  box.innerHTML = `<summary>Yönetici <small>${o.pending.length} işletme onay bekliyor</small></summary>
    <div>${pushBtn()}
    <h3 class="sub">Onay bekleyen işletmeler</h3>
    ${o.pending.map(b => `<div class="order"><b>${esc(b.name)}</b><span class="muted">${esc(b.type)} · ${esc(b.address || 'adres yok')} · ${esc(b.email || '')}</span><div><button class="btn small" data-approve="${b.id}" type="button">Onayla</button></div></div>`).join('') || '<p class="muted">Bekleyen yok.</p>'}
    <h3 class="sub">Başvurular</h3>
    ${o.applications.map(x => `<div class="order"><b>${esc(x.business_name)}</b><span class="muted">${esc(x.contact || '')} · ${esc(x.email || '')}</span></div>`).join('') || '<p class="muted">Başvuru yok.</p>'}
    <h3 class="sub">Mekânda ödeme: tahsil edilecek komisyon</h3>
    ${o.cash.map(c => `<div class="order"><b>${esc(c.name)} · ${money(c.commission)} ₺</b><span class="muted">${esc(c.month)} · ${c.orders} sipariş · satış ${money(c.total)} ₺</span></div>`).join('') || '<p class="muted">Tahsil edilecek komisyon yok.</p>'}</div>`;
}

async function renderBiz() {
  const root = $('#bizRoot');
  if (!user) return root.innerHTML = '<p class="muted">İşletme paneli için giriş yap.</p>';
  if (!myBiz) {
    root.innerHTML = `<form class="form" id="bizForm"><h3>İşletmeni kaydet</h3>
      <input name="name" required placeholder="İşletme adı" aria-label="İşletme adı">
      <select name="type" aria-label="Tür"><option value="restoran">Restoran / Lokanta</option><option value="kafe">Kafe</option><option value="firin">Fırın / Pastane</option><option value="manav">Manav</option><option value="market">Market</option><option value="sarkuteri">Şarküteri / Kasap</option><option value="otel">Otel / Catering</option></select>
      <input name="address" placeholder="Adres" aria-label="Adres">
      <button class="btn sec" id="bizLoc" type="button">Konumumu kullan</button>
      <p class="muted" id="bizLocNote">Mekânda isen "Konumumu kullan"a bas. Aksi hâlde seçili konum (${esc($('#locName').textContent)}) kullanılır.</p>
      <button class="btn" type="submit">Kaydet</button></form>`;
    let bizPos = null;
    $('#bizLoc').onclick = () => getPosition(c => { bizPos = c; $('#bizLocNote').textContent = 'Konum alındı ✓'; });
    $('#bizForm').onsubmit = async e => {
      e.preventDefault();
      const f = Object.fromEntries(new FormData(e.target)), c = bizPos || me;
      const { error } = await sb.from('businesses').insert({ owner_id: user.id, name: f.name, type: f.type, address: f.address, lat: c[0], lng: c[1] });
      if (error) return toast(error.message);
      toast('İşletme kaydedildi, onay bekliyor'); await loadMyBiz(); loadBags(); renderAdmin();
    };
    return;
  }
  await sb.rpc('publish_my_templates');   // bugünün tekrarlayan paketlerini yayınla
  const [{ data: mine }, { data: ords }, { data: tpls }, { data: st }, { data: terms }] = await Promise.all([
    sb.from('bags').select('*').eq('business_id', myBiz.id).eq('pickup_date', todayTR()),
    sb.from('orders').select('*, bags!inner(title, business_id, pickup_date)').eq('bags.business_id', myBiz.id).neq('status', 'odeme_bekliyor').order('created_at', { ascending: false }).limit(40),
    sb.from('bag_templates').select('*').eq('business_id', myBiz.id).order('created_at'),
    sb.rpc('business_stats', { p_business: myBiz.id }),
    sb.from('business_terms').select('commission_rate, promo_rate, promo_until').eq('business_id', myBiz.id).maybeSingle(),
  ]);
  const { data: pay } = await sb.rpc('my_payout_summary', { p_business: myBiz.id });   // hakediş özeti (tablo yoksa null)
  const t = st || {};
  const tm = terms || { commission_rate: 0.25, promo_rate: 0.10, promo_until: null };
  const todayIso = todayTR(), promoOn = !!tm.promo_until && tm.promo_until >= todayIso;
  const pctStd = Math.round(tm.commission_rate * 100), pctPromo = Math.round(tm.promo_rate * 100);
  const promoEnd = promoOn ? tm.promo_until.split('-').reverse().join('.') : '';
  const commNote = promoOn
    ? `Hoş geldin teklifi: ${promoEnd}'e kadar %${pctPromo} komisyon, sonra %${pctStd}.`
    : `Kazanç, %${pctStd} komisyon düşüldükten sonraki tutardır.`;
  const tile = (v, l) => `<div><b>${v}</b><small>${l}</small></div>`;
  const live = (ords || []).filter(o => o.status === 'bekliyor'), past = (ords || []).filter(o => o.status !== 'bekliyor');
  root.innerHTML = `<p><b>${esc(myBiz.name)}</b> <span class="muted">· ${esc(myBiz.address)}</span></p>
    ${myBiz.approved === false ? '<p class="order"><b>Onay bekliyor ⏳</b><span class="muted">Paketlerini şimdiden hazırlayabilirsin. Onayladığımızda müşterilere görünür.</span></p>' : ''}
    <p>${pushBtn()}</p>
    <div class="stats">${tile(t.today_orders ?? 0, 'bugün sipariş')}${tile(t.today_delivered ?? 0, 'bugün teslim')}${tile(money(t.today_revenue ?? 0) + ' ₺', 'bugünkü kazanç')}${tile(t.total_meals ?? 0, 'kurtarılan öğün')}${tile(t.avg_rating ? '★ ' + String(t.avg_rating).replace('.', ',') : '–', (t.reviews ?? 0) + ' yorum')}${tile(t.no_shows ?? 0, 'gelmeyen')}</div>
    <p class="muted" style="margin-top:8px">${commNote}</p>
    ${pay ? `<h3 class="sub">Hakediş ve ödeme</h3>
      <p class="muted">Müşteriler Kırıntı'ya öder; komisyon düşüldükten sonra net tutar belirli aralıklarla IBAN'ına havale edilir.${pay.pending_cash_commission > 0 ? ' Mekânda tahsil ettiğin siparişlerin komisyonu hakedişinden mahsup edilir.' : ''}</p>
      <div class="stats">${tile(pay.pending_orders, 'ödemeyi bekleyen sipariş')}${tile(money(pay.pending_net) + ' ₺', 'sonraki hakediş')}</div>
      <form id="ibanForm" class="form"><input name="holder" required placeholder="Hesap sahibi (ad soyad / unvan)" value="${esc(pay.holder || '')}" aria-label="Hesap sahibi">
        <input name="iban" required placeholder="${pay.iban_masked ? esc(pay.iban_masked) + ' (değiştirmek için yeni IBAN yaz)' : 'TR00 0000 0000 0000 0000 0000 00'}" aria-label="IBAN" autocomplete="off">
        <button class="btn small" type="submit">${pay.iban_masked ? 'IBAN\'ı güncelle' : 'IBAN\'ı kaydet'}</button></form>
      ${(pay.payouts || []).map(x => `<div class="order"><b>${money(x.net)} ₺</b><span class="muted">${x.period_end.split('-').reverse().join('.')} dönemi · ${x.orders} sipariş</span><span class="badge ${x.status === 'odendi' ? '' : 'off'}">${x.status === 'odendi' ? 'Ödendi' : 'Hazırlanıyor'}</span></div>`).join('')}` : ''}
    <form id="bagForm" class="form"><h3>Yeni sürpriz paket</h3>
      <input name="title" required placeholder="Paket adı (örn. Akşam Yemeği Paketi)" aria-label="Paket adı">
      <input name="desc" placeholder="Kısa açıklama / alerjen bilgisi" aria-label="Açıklama">
      <div class="row2"><input name="orig" type="number" min="1" required placeholder="Normal ₺" aria-label="Normal fiyat"><input name="price" type="number" min="1" required placeholder="İndirimli ₺" aria-label="İndirimli fiyat"></div>
      <div class="row2"><input name="qty" type="number" min="1" max="50" required placeholder="Adet" aria-label="Adet"><input name="from" type="time" required value="21:00" aria-label="Başlangıç"><input name="to" type="time" required value="22:00" aria-label="Bitiş"></div>
      <label class="f">Tekrar<select name="repeat"><option value="none">Yalnızca bugün</option><option value="all">Her gün</option><option value="wd">Hafta içi</option><option value="we">Hafta sonu</option></select></label>
      <label class="f">Paket fotoğrafı (isteğe bağlı)<input name="photo" type="file" accept="image/jpeg,image/png,image/webp"></label>
      <button class="btn" type="submit">Yayınla</button></form>
    ${(tpls || []).length ? `<h3 class="sub">Tekrarlayan paketler</h3>${tpls.map(x => `<div class="order"><b>${esc(x.title)}</b>
      <span class="muted">${dayLabel(x.weekdays)} · ${hm(x.pickup_from)} - ${hm(x.pickup_to)} · ${x.qty} adet · ${money(x.price)} ₺</span>
      <div class="row2"><button class="btn small sec" data-tact="${x.id}" data-on="${x.active}" type="button">${x.active ? 'Duraklat' : 'Devam ettir'}</button><button class="btn small sec" data-tdel="${x.id}" type="button">Sil</button></div></div>`).join('')}` : ''}
    <h3 class="sub">Bugünkü paketler</h3>
    ${(mine || []).map(p => `<div class="order"><b>${esc(p.title)}</b>
      <span class="muted">${money(p.price)} ₺ (normal ${money(p.original_price)} ₺) · ${hm(p.pickup_from)} - ${hm(p.pickup_to)} · ${p.qty_available} adet kaldı</span>
      <div><button class="btn small sec" data-del="${p.id}" type="button">Kaldır</button></div></div>`).join('') || '<p class="muted">Aktif paket yok.</p>'}
    <h3 class="sub">Teslim bekleyen siparişler</h3>
    ${live.map(o => `<div class="order"><b>${o.qty}× ${esc(o.bags.title)}</b>
      <div class="row2"><input data-code="${o.id}" placeholder="Müşteri kodu" inputmode="numeric" maxlength="4" aria-label="Müşteri kodu" style="min-height:44px;border:2px solid var(--line);border-radius:12px;padding:0 12px;width:100%"><button class="btn small" data-ok="${o.id}" type="button">Onayla</button></div></div>`).join('') || '<p class="muted">Bekleyen sipariş yok.</p>'}
    ${past.length ? `<h3 class="sub">Geçmiş siparişler</h3>${past.slice(0, 15).map(o => `<div class="order"><b>${o.qty}× ${esc(o.bags.title)}</b><span class="badge ${o.status === 'teslim' ? '' : 'off'}">${{ teslim: 'Teslim edildi', iptal: 'İptal edildi', gelmedi: 'Gelmedi' }[o.status]}</span></div>`).join('')}` : ''}`;
  if ($('#ibanForm')) $('#ibanForm').onsubmit = async e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    const { error } = await sb.rpc('save_payout_details', { p_business: myBiz.id, p_holder: f.holder, p_iban: f.iban });
    if (error) return toast(error.message);
    toast('Ödeme bilgisi kaydedildi'); renderBiz();
  };
  $('#bagForm').onsubmit = async e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target)), btn = e.submitter; btn.disabled = true;
    try {
      if (+f.price >= +f.orig) return toast('İndirimli fiyat normalden düşük olmalı');
      if (f.to <= f.from) return toast('Bitiş saati başlangıçtan sonra olmalı');
      let photo_url = null;
      if (f.photo && f.photo.size) {
        try { photo_url = await uploadPhoto(f.photo, myBiz.id); } catch { return toast('Fotoğraf yüklenemedi'); }
      }
      if (f.repeat !== 'none') {
        const { error } = await sb.from('bag_templates').insert({ business_id: myBiz.id, title: f.title, description: f.desc, original_price: +f.orig, price: +f.price, qty: +f.qty, pickup_from: f.from, pickup_to: f.to, weekdays: DAYS[f.repeat], photo_url });
        if (error) return toast(error.message);
        await sb.rpc('publish_my_templates');
        toast('Tekrarlayan paket kaydedildi');
      } else {
        const { error } = await sb.from('bags').insert({ business_id: myBiz.id, title: f.title, description: f.desc, original_price: +f.orig, price: +f.price, qty_available: +f.qty, pickup_from: f.from, pickup_to: f.to, photo_url });
        if (error) return toast(error.message);
        toast('Paket yayınlandı');
      }
      renderBiz(); loadBags();
    } finally { btn.disabled = false; }
  };
}

// ---------- Gezinme ve olaylar ----------
function setTab(name) {
  document.querySelectorAll('.tabbar button').forEach(x => x.classList.toggle('on', x.dataset.t === name));
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.id === 'tab-' + name));
  closePage(); closeSheet();
  if (name === 'gozat') setView(view);
}
document.querySelectorAll('.tabbar button').forEach(btn => btn.onclick = () => setTab(btn.dataset.t));
$('#locBtn').onclick = locSheet;
// Haritada "Konumuma git": konumu al, işaretçiyi ve haritayı oraya taşı
$('#locMe').onclick = () => {
  const b = $('#locMe'); b.classList.add('busy');
  getPosition(c => { b.classList.remove('busy'); fitNext = false; setLocation(c, 'Şu anki konum', 'current'); });
  setTimeout(() => b.classList.remove('busy'), 9000);
};
// İki arama kutusu (Keşfet ve Gözat) birbirine bağlı; yazarken liste her tuşta değil, kısa bir beklemeden sonra yenilenir
let qTimer;
$('#q').oninput = e => { bq = e.target.value; clearTimeout(qTimer); qTimer = setTimeout(renderBrowse, 160); };
$('#q0').onfocus = $('#q0').onclick = openSearch;   // Keşfet'teki arama kutusu Gözat'ı açar
$('#fBtn').onclick = filterSheet;
document.querySelectorAll('#seg button').forEach(b => b.onclick = () => setView(b.dataset.v));
$('#cats').onclick = e => {
  const b = e.target.closest('button[data-c]'); if (!b) return; cat = b.dataset.c;
  document.querySelectorAll('#cats button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); render();
};
document.addEventListener('click', async e => {
  const t = e.target;
  if (t.closest('[data-in]')) return authSheet();
  if (t.closest('[data-out]')) { e.preventDefault(); return sb.auth.signOut(); }
  if (t.closest('[data-delacc]')) { e.preventDefault(); return delAccount(); }
  if (t.closest('[data-delcard]')) { e.preventDefault(); return delCard(); }
  if (t.closest('[data-bizreg]')) return setTab('profil');
  if (t.closest('[data-retry]')) return loadBags();
  const ap = t.closest('[data-addplace]');
  if (ap) return getPosition(c => { places[ap.dataset.addplace] = c; savePlaces(); setLocation(c, PLACE_NAME[ap.dataset.addplace], ap.dataset.addplace); closeSheet(); toast('Konum kaydedildi'); });
  if (t.closest('[data-citypick]')) return citySheet();
  const ct = t.closest('[data-city]');
  if (ct) { const c = CITIES[+ct.dataset.city]; setLocation([c[1], c[2]], c[0], 'city'); fitNext = true; closeSheet(); return; }
  const loc = t.closest('[data-loc]');
  if (loc) {
    const k = loc.dataset.loc;
    if (k === 'preset') { setLocation(DEFAULT_LOC, 'Kadıköy', 'preset'); closeSheet(); }
    else if (k === 'current') useCurrentLocation();
    else if (places[k]) { setLocation(places[k], PLACE_NAME[k], k); closeSheet(); }
    return;
  }
  const all = t.closest('[data-all]');
  if (all) return showList(all.dataset.all);
  const fav = t.closest('[data-fav]');
  if (fav) { e.stopPropagation(); return toggleFav(fav.dataset.fav); }
  const c = t.closest('.card[data-id], .pick-row[data-id]');
  if (c) return openBag(c.dataset.id);
  if (t.closest('[data-fclear]')) { F = { ...F0 }; bq = ''; $('#q').value = ''; saveF(); return renderBrowse(); }
  if (t.closest('[data-shareref]')) return shareRef();
  if (t.closest('[data-push]')) return enablePush();
  const apr = t.closest('[data-approve]');
  if (apr) {
    const { error } = await sb.rpc('approve_business', { p_id: apr.dataset.approve });
    if (error) return toast(error.message);
    toast('İşletme onaylandı'); renderAdmin(); return loadBags();
  }
  const lg = t.closest('[data-lang]'); if (lg) return window.setKirintiLang && window.setKirintiLang(lg.dataset.lang);
  const go = t.closest('[data-go]'); if (go) return setTab(go.dataset.go);
  if (t.closest('[data-help]')) return showHelp();
  if (t.closest('[data-onb]')) return showOnboarding();
  const cx = t.closest('[data-cancel]'); if (cx) return cancelOrder(cx.dataset.cancel);
  const rt = t.closest('[data-rate]'); if (rt) return rateSheet(rt.dataset.rate);
  const od = t.closest('.order[data-oid]');
  if (od) { const o = myOrders.find(x => x.id === od.dataset.oid); if (o) showCode(o, o.bags); }
});
$('#tab-profil').addEventListener('click', async e => {
  const del = e.target.dataset.del, ok = e.target.dataset.ok;
  if (e.target.dataset.tact) {
    const { error } = await sb.from('bag_templates').update({ active: e.target.dataset.on !== 'true' }).eq('id', e.target.dataset.tact);
    if (!error) renderBiz(); else toast(error.message);
  }
  if (e.target.dataset.tdel) {
    if (!await ask((window.T || String)('Tekrarlayan paketi silmek istiyor musun? Bugünkü paket etkilenmez.'))) return;
    const { error } = await sb.from('bag_templates').delete().eq('id', e.target.dataset.tdel);
    if (!error) renderBiz(); else toast(error.message);
  }
  if (del) {
    if (!await ask((window.T || String)('Bu paketi kaldırmak istiyor musun?'))) return;
    const { error } = await sb.from('bags').delete().eq('id', del);
    if (error) toast('Siparişi olan paket silinemez'); else { renderBiz(); loadBags(); }
  }
  if (ok) {
    const code = document.querySelector(`[data-code="${ok}"]`).value.trim();
    const { data, error } = await sb.rpc('complete_order', { p_order_id: ok, p_code: code });
    if (error) return toast(error.message);
    toast(data ? 'Teslim onaylandı' : 'Kod yanlış'); if (data) renderBiz();
  }
});

document.querySelectorAll('.langseg [data-lang]').forEach(b => { const on = b.dataset.lang === (window.KIRINTI_LANG || 'tr'); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
// Son seçilen konumu geri yükle; konum izni zaten verilmişse sessizce güncelle
try {
  const sv = JSON.parse(localStorage.getItem('kirinti_loc') || 'null');
  if (sv && Array.isArray(sv.c) && sv.c.length === 2) { me = sv.c; locMode = sv.mode || 'preset'; $('#locName').textContent = sv.label || 'Kadıköy'; }
} catch {}
if (navigator.permissions && navigator.geolocation) navigator.permissions.query({ name: 'geolocation' }).then(r => {
  if (r.state === 'granted') navigator.geolocation.getCurrentPosition(p => { const { latitude: la, longitude: lo } = p.coords; if (la > 35.7 && la < 42.3 && lo > 25.6 && lo < 44.9) setLocation([la, lo], 'Şu anki konum', 'current'); }, () => {}, { timeout: 8000, maximumAge: 300000 });
}).catch(() => {});
renderAuthBars();
loadBags();
// Açılış animasyonu: oturumda bir kez gösterilir
let splashShown = false;
try { splashShown = !sessionStorage.getItem('kirinti_splash'); sessionStorage.setItem('kirinti_splash', '1'); } catch {}
const sp = $('#splash');
if (sp && !splashShown) sp.remove();
else if (sp) { setTimeout(() => sp.classList.add('out'), matchMedia('(prefers-reduced-motion:reduce)').matches ? 900 : 2700); setTimeout(() => sp.remove(), matchMedia('(prefers-reduced-motion:reduce)').matches ? 1300 : 3400); }
try { if (!localStorage.getItem('kirinti_onb')) setTimeout(showOnboarding, splashShown ? 3500 : 400); } catch {}
// Uygulama arka plandan dönünce ve her 2 dakikada bir paketleri yenile (stok, süre ve gün değişimi için)
document.addEventListener('visibilitychange', () => { if (!document.hidden) loadBags(); });
setInterval(() => { if (!document.hidden) loadBags(); }, 120000);
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
handlePayReturn();
if (location.hash === '#isletme') { setTab('profil'); $('#bizBox').open = true; }
