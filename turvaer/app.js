{
'use strict';

const VERSION = 'Turvær 1.2 · jul 2026';

/* ===== Hjelpere ===== */
const TZ = 'Europe/Oslo', DAY = 864e5;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = {
  get(k, d = null) { try { const v = localStorage.getItem('tv:' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('tv:' + k, JSON.stringify(v)); return true; } catch (e) { return false; } },
  del(k) { try { localStorage.removeItem('tv:' + k); } catch (e) { /* ingen lagring */ } },
  keys() { try { return Object.keys(localStorage).filter(k => k.startsWith('tv:')).map(k => k.slice(3)); } catch (e) { return []; } }
};
const WD = ['søndag', 'mandag', 'tirsdag', 'onsdag', 'torsdag', 'fredag', 'lørdag'];
const MO = ['januar', 'februar', 'mars', 'april', 'mai', 'juni', 'juli', 'august', 'september', 'oktober', 'november', 'desember'];
const PF = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
function loc(ts) { const o = {}; for (const p of PF.formatToParts(new Date(ts))) o[p.type] = p.value; return { key: `${o.year}-${o.month}-${o.day}`, h: +o.hour % 24, m: +o.minute }; }
const hm = ts => { const l = loc(ts); return String(l.h).padStart(2, '0') + ':' + String(l.m).padStart(2, '0'); };
function kp(k) { const [y, m, d] = k.split('-').map(Number); return { y, m, d, wd: new Date(Date.UTC(y, m - 1, d)).getUTCDay() }; }
const kUTC = k => { const p = kp(k); return Date.UTC(p.y, p.m - 1, p.d); };
const today = () => loc(Date.now()).key;
const dd = k => Math.round((kUTC(k) - kUTC(today())) / DAY);
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
function dayShort(k) { return dd(k) === 0 ? 'I dag' : cap(WD[kp(k).wd].slice(0, 3)); }
function dayPhrase(k) { const n = dd(k), p = kp(k); return n === 0 ? 'i dag' : n === 1 ? 'i morgen' : n < 6 ? 'på ' + WD[p.wd] : `${WD[p.wd]} ${p.d}.`; }
function dateLong(k) { const p = kp(k); return `${WD[p.wd]} ${p.d}. ${MO[p.m - 1]}`; }
const fmtT = v => { const r = Math.round(v); return (r < 0 ? '−' + Math.abs(r) : r) + '°'; };
const fmtR = mm => mm < 0.2 ? 'opphold' : (mm < 10 ? mm.toFixed(1).replace('.', ',') : Math.round(mm)) + ' mm';
const shortName = a => a.n.split(' – ')[0].split(' og ')[0];
const mapUrl = q => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
function travel(a) {
  if (a.t == null) return a.fly || 'Fly';
  const m = Math.round(a.t * 6) * 10, h = Math.floor(m / 60), mm = m % 60;
  const s = 'ca. ' + [h ? h + ' t' : '', mm ? mm + ' min' : ''].filter(Boolean).join(' ') + ' med bil';
  return a.fly ? s + ', eller fly' : s;
}
function toast(msg) {
  let t = $('#toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); t.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:calc(84px + env(safe-area-inset-bottom));z-index:70;background:var(--ink);color:var(--bg);padding:10px 16px;border-radius:12px;font-size:16px;max-width:90vw;box-shadow:0 6px 20px rgb(0 0 0/.25)'; document.body.appendChild(t); }
  t.textContent = msg; t.hidden = false; clearTimeout(t._h); t._h = setTimeout(() => { t.hidden = true; }, 3200);
}

/* ===== Vær: score og symboler ===== */
const BANDS = [[80, 'Strålende', 'var(--s5)', '#13212b'], [65, 'Fint', 'var(--s4)', '#13212b'], [50, 'Greit', 'var(--s3)', '#13212b'], [35, 'Grått', 'var(--s2)', '#0d1b26'], [0, 'Ruskevær', 'var(--s1)', '#ffffff']];
const band = s => BANDS.find(b => s >= b[0]);
const FAMN = { sun: 'Klarvær', fair: 'Lettskyet', partly: 'Delvis skyet', cloud: 'Skyet', showers: 'Byger', rain: 'Regn', snow: 'Snø', sleet: 'Sludd', fog: 'Tåke', thunder: 'Torden', none: 'Ingen data' };
function family(code) {
  if (!code) return 'none';
  const c = code.replace(/_(day|night|polartwilight)$/, '');
  if (c.includes('thunder')) return 'thunder'; if (c.includes('sleet')) return 'sleet'; if (c.includes('snow')) return 'snow';
  if (c.includes('showers')) return 'showers'; if (c.includes('rain')) return 'rain'; if (c === 'fog') return 'fog';
  return { clearsky: 'sun', fair: 'fair', partlycloudy: 'partly' }[c] || 'cloud';
}
const ico = f => `<svg viewBox="0 0 32 32" role="img" aria-label="${FAMN[f]}"><use href="#w-${f}"/></svg>`;
function conf(n) { return n <= 2 ? { l: 'ganske sikkert', d: '●●●', pen: 0 } : n <= 5 ? { l: 'middels sikkert', d: '●●○', pen: 4 } : { l: 'usikkert', d: '●○○', pen: 10 }; }
function score(d) {
  let s = 100 - Math.min(45, d.rain * 9) - Math.min(28, Math.max(0, d.wind - 5) * 3.5) - d.cloud * 0.35;
  if (d.tmax < -12) s -= Math.min(20, (-12 - d.tmax) * 2);
  if (d.tmax > 26) s -= (d.tmax - 26) * 3;
  if (d.fam === 'thunder') s -= 10;
  if (d.fam === 'fog') s -= 8;
  return Math.max(0, Math.min(100, Math.round(s)));
}
/* Tidsserie fra MET: [tid, temp, vind, sky, trykk, nedbør1t, symbol1t, nedbør6t, symbol6t, tmax6t, tmin6t] */
function trim(j) {
  return (j.properties?.timeseries || []).map(e => {
    const i = e.data.instant.details, n1 = e.data.next_1_hours, n6 = e.data.next_6_hours;
    return [Date.parse(e.time), i.air_temperature, i.wind_speed, i.cloud_area_fraction ?? 50, i.air_pressure_at_sea_level ?? null,
      n1 ? (n1.details?.precipitation_amount ?? 0) : null, n1?.summary?.symbol_code ?? null,
      n6 ? (n6.details?.precipitation_amount ?? 0) : null, n6?.summary?.symbol_code ?? null,
      n6?.details?.air_temperature_max ?? null, n6?.details?.air_temperature_min ?? null];
  });
}
function summarize(ser) {
  const P = new Map(), by = {}, from = Date.now() - 36e5;
  const mk = () => ({ rain: 0, n: 0, temps: [], tmin: Infinity, wind: 0, cl: 0, sd: 99, sym: null, pr: null, nc: 0, nn: 0 });
  for (const e of ser) if (e[5] != null) P.set(e[0], e[5]);
  for (const e of ser) if (e[5] == null && e[7] != null) for (let k = 0; k < 6; k++) { const t = e[0] + k * 36e5; if (!P.has(t)) P.set(t, e[7] / 6); }
  for (const [t, p] of P) { if (t < from) continue; const l = loc(t); if (l.h >= 8 && l.h < 20) (by[l.key] ||= mk()).rain += p; }
  for (const e of ser) {
    if (e[0] < from) continue;
    const l = loc(e[0]), d = (by[l.key] ||= mk());
    if (l.h >= 7 && l.h <= 20) {
      d.n++; d.temps.push(e[1]); if (e[9] != null && l.h <= 14) d.temps.push(e[9]);
      d.tmin = Math.min(d.tmin, e[1], e[10] ?? Infinity); d.wind = Math.max(d.wind, e[2]); d.cl += e[3];
      const sym = e[6] || e[8], dist = Math.abs(l.h - 12.5);
      if (sym && dist < d.sd) { d.sd = dist; d.sym = sym; d.pr = e[4]; }
    }
    if (l.h >= 19) { d.nc += e[3]; d.nn++; }
  }
  const out = {};
  for (const k in by) {
    const d = by[k]; if (d.n < 2) continue;
    const o = { rain: d.rain, wind: d.wind, cloud: d.cl / d.n, tmax: Math.max(...d.temps), tmin: d.tmin, fam: family(d.sym), pr: d.pr, night: d.nn ? d.nc / d.nn : null };
    o.score = score(o); out[k] = o;
  }
  return out;
}

/* ===== Tilstand ===== */
const ACTS = ['alle', 'tur', 'ski', 'fiske', 'jakt', 'kultur', 'nordlys', 'barn'];
const S = { mode: store.get('mode', 'vaer'), reach: store.get('reach', '4'), act: store.get('act', 'alle'), jreg: store.get('jreg', 'sor'), di: 0, days: [], data: {}, alerts: [], loading: false, view: 'turvaer', area: null, focus: null, all: false };
if (!ACTS.includes(S.act)) S.act = 'alle';
const inReach = a => S.reach === 'alle' || (a.t != null && a.t <= +S.reach + 0.1);
const dayOf = (a, k) => S.data[a.id]?.days?.[k];

/* ===== Turer og aktiviteter ===== */
const TRIPLIST = [];
for (const a of AREAS) (TRIPS[a.id] || []).forEach((t, i) => TRIPLIST.push({ ...t, a, id: a.id + '-' + i }));
const CATN = { tur: 'Tur', ski: 'Ski', fiske: 'Fiske', jakt: 'Jakt', kultur: 'Kultur', nordlys: 'Nordlys' };
function inMonths(spec, m) { const [x, y] = String(spec).split('-').map(Number), e = y || x; return x <= e ? m >= x && m <= e : m >= x || m <= e; }
const isNorth = a => a.lat > 68.5;
function inSeason(tr, k) {
  if (tr.sp) { const s = SEASONS.find(x => x.a === tr.sp); if (!s) return true; const p = kp(k), Y = p.m >= 4 ? p.y : p.y - 1, t = jIdx(p.m, p.d, Y); return spans(s, Y, isNorth(tr.a)).some(([a, b]) => t >= a && t < b); }
  return inMonths(tr.mo, kp(k).m);
}
function seasonText(tr) {
  if (tr.sp) { const s = SEASONS.find(x => x.a === tr.sp); if (!s) return ''; const to = isNorth(tr.a) && s.nord ? s.nord : s.t, f = s.f.split('-').map(Number), t = to.split('-').map(Number); return `Jakttid ${f[1]}. ${MO[f[0] - 1].slice(0, 3)} – ${t[1]}. ${MO[t[0] - 1].slice(0, 3)}`; }
  const [x, y] = String(tr.mo).split('-').map(Number);
  if (!y) return cap(MO[x - 1]);
  if ((x === 1 && y === 12)) return 'Hele året';
  return `${cap(MO[x - 1])}–${MO[y - 1]}`;
}
function actScore(tr, d) {
  if (!d) return null;
  const pen = (wr, ww, wc) => {
    let s = 100 - Math.min(45, d.rain * wr) - Math.min(30, Math.max(0, d.wind - 5) * ww) - d.cloud * wc;
    if (d.tmax < -15) s -= Math.min(20, (-15 - d.tmax) * 2);
    if (d.tmax > 26) s -= (d.tmax - 26) * 3;
    if (d.fam === 'thunder') s -= 15;
    return s;
  };
  let s;
  switch (tr.k) {
    case 'utsikt': s = pen(9, 5, 0.5) - (d.fam === 'fog' ? 25 : 0); break;
    case 'ski': s = pen(d.fam === 'snow' ? 3 : 10, 3.5, 0.25) - Math.max(0, d.tmax - 1) * 6; break;
    case 'isfiske': s = pen(5, 5, 0.1) - Math.max(0, d.tmax - 2) * 8; break;
    case 'fiske': s = pen(6, 3, 0.1); break;
    case 'sjo': s = pen(7, 6.5, 0.15); break;
    case 'jakt': s = pen(7, 2.5, 0.1); break;
    case 'nordlys': if (d.night == null) return null; s = 100 - d.night * 1.1 - Math.max(0, d.wind - 10) * 2; break;
    case 'kultur': s = d.score < 50 ? 72 : 62; break;
    default: s = pen(9, 3.5, 0.3) - (d.fam === 'fog' ? 6 : 0);
  }
  return Math.max(0, Math.min(100, Math.round(s)));
}
const KWHY = { kultur: 'passer i all slags vær', nordlys: 'klar kveldshimmel teller', utsikt: 'trenger klarvær for utsikten', ski: 'kaldt og tørt gir best føre', isfiske: 'lite vind på isen', sjo: 'vinden teller mest på vannet' };
function tripFilter(tr) {
  if (!inReach(tr.a)) return false;
  if (S.act === 'alle') return true;
  if (S.act === 'barn') return !!tr.barn;
  return tr.cat === S.act;
}
function diversify(list, w1 = 4, w2 = 6) {
  const out = [], cnt = {}, pool = list.slice(), key = x => x.tr.cat + '|' + (x.tr.sp || x.tr.t);
  while (pool.length) {
    let bi = 0, bv = -1e9;
    pool.forEach((x, i) => { const v = (x.adj ?? x.s) - w1 * (cnt[x.tr.cat] || 0) - w2 * (cnt[key(x)] || 0); if (v > bv) { bv = v; bi = i; } });
    const x = pool.splice(bi, 1)[0]; cnt[x.tr.cat] = (cnt[x.tr.cat] || 0) + 1; cnt[key(x)] = (cnt[key(x)] || 0) + 1; out.push(x);
  }
  return out;
}
function tripsFor(k) {
  return TRIPLIST.filter(tr => tripFilter(tr) && inSeason(tr, k)).map(tr => ({ tr, s: actScore(tr, dayOf(tr.a, k)), d: dayOf(tr.a, k) })).filter(x => x.s != null).sort((x, y) => y.s - x.s);
}

/* ===== Henting (MET Norway: cache minst 30 min, respekter Expires) ===== */
function roundGeo(c) { return typeof c === 'number' ? Math.round(c * 1000) / 1000 : c.map(roundGeo); }
async function loadArea(a) {
  const key = 'lf:' + a.id, c = store.get(key);
  if (c && c.exp > Date.now()) return c;
  const url = `https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${a.lat.toFixed(4)}&lon=${a.lon.toFixed(4)}&altitude=${Math.round(a.alt)}`;
  try {
    const r = await fetch(url);
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const j = await r.json(), ex = Date.parse(r.headers.get('Expires') || '') || 0;
    const o = { exp: Math.max(ex, Date.now() + 30 * 6e4), at: Date.now(), ser: trim(j) };
    store.set(key, o); return o;
  } catch (e) { if (c) return { ...c, stale: true }; throw e; }
}
async function loadAlerts() {
  const c = store.get('alerts');
  if (c && c.exp > Date.now()) return c.f;
  try {
    const r = await fetch('https://api.met.no/weatherapi/metalerts/2.0/current.json?lang=no');
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const j = await r.json(), ex = Date.parse(r.headers.get('Expires') || '') || 0;
    const f = (j.features || []).map(x => {
      const p = x.properties || {};
      return { g: x.geometry ? { type: x.geometry.type, coordinates: roundGeo(x.geometry.coordinates) } : null, ev: p.eventAwarenessName || p.event, col: p.riskMatrixColor || 'Yellow', area: p.area, ins: p.instruction, dom: p.geographicDomain, to: x.when?.interval?.[1] || p.eventEndingTime };
    });
    store.set('alerts', { exp: Math.max(ex, Date.now() + 30 * 6e4), f }); return f;
  } catch (e) { return c ? c.f : []; }
}
function inRing(x, y, r) { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, yi] = r[i], [xj, yj] = r[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; }
function inGeom(g, lon, lat) { if (!g) return false; const P = g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : []; return P.some(p => p[0] && inRing(lon, lat, p[0])); }
const alertsFor = a => (S.alerts || []).filter(f => (f.dom !== 'marine' || a.tags.includes('kyst')) && (!f.to || Date.parse(f.to) > Date.now()) && inGeom(f.g, a.lon, a.lat));
function setStatus(h) { $('#status').innerHTML = h; }
function computeDays() {
  const t = today(), cnt = {}, n = Object.keys(S.data).length;
  for (const id in S.data) for (const k in S.data[id].days) cnt[k] = (cnt[k] || 0) + 1;
  S.days = Object.keys(cnt).filter(k => k >= t && cnt[k] >= Math.max(1, n * 0.5)).sort().slice(0, 10);
  if (S.di >= S.days.length) S.di = 0;
}
async function loadAll(manual) {
  if (S.loading) return;
  S.loading = true; $('#refresh').classList.add('spin');
  const q = AREAS.slice(); let ok = 0, fail = 0, stale = 0, fetched = 0, done = 0;
  const before = AREAS.filter(a => { const c = store.get('lf:' + a.id); return !(c && c.exp > Date.now()); }).length;
  if (before) setStatus('Henter vær …');
  async function worker() {
    while (q.length) {
      const a = q.shift();
      try { const o = await loadArea(a); S.data[a.id] = { at: o.at, exp: o.exp, days: summarize(o.ser) }; ok++; if (o.stale) stale++; }
      catch (e) { fail++; }
      done++; if (before) setStatus(`Henter vær … ${done}/${AREAS.length}`);
      if (done % 6 === 0) { computeDays(); render(true); }
    }
  }
  await Promise.all([worker(), worker(), worker()]);
  S.alerts = await loadAlerts();
  S.loading = false; $('#refresh').classList.remove('spin');
  computeDays(); render(true);
  const msg = $('#netmsg');
  if (!ok) { msg.hidden = false; msg.textContent = 'Fikk ikke hentet værdata. Sjekk at telefonen er på nett, og trykk på oppdater-knappen øverst.'; }
  else if (fail) { msg.hidden = false; msg.textContent = `Fikk ikke hentet vær for ${fail} av ${AREAS.length} områder. Prøv igjen litt senere.`; }
  else if (stale) { msg.hidden = false; msg.textContent = 'Fikk ikke kontakt akkurat nå, så du ser sist lagrede værvarsel.'; }
  else msg.hidden = true;
  const ats = Object.values(S.data).map(d => d.at);
  if (ats.length) setStatus(`Oppdatert ${hm(Math.min(...ats))}<br>fra ${HOME.n}`); else setStatus('Fra ' + HOME.n);
  if (manual && !before && ok) { const nx = Math.min(...Object.values(S.data).map(d => d.exp)); toast(`Værvarselet er ferskt. Neste oppdatering etter kl. ${hm(nx)}.`); }
}

/* ===== Kart ===== */
const RE = 6371, L0 = 15 * Math.PI / 180, P0 = 65 * Math.PI / 180;
function proj(lon, lat) { const l = lon * Math.PI / 180 - L0, p = lat * Math.PI / 180, B = Math.cos(p) * Math.sin(l); return [RE * 0.5 * Math.log((1 + B) / (1 - B)), -RE * (Math.atan2(Math.tan(p), Math.cos(l)) - P0)]; }
let lastMap = null;
function drawMap(list, rows) {
  lastMap = [list, rows];
  const svg = $('#map'), W = svg.clientWidth || 360, H = svg.clientHeight || 420, TOP = 62, BOT = 40;
  const pts = list.map(a => proj(a.lon, a.lat)).concat([proj(HOME.lon, HOME.lat)]);
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const w = Math.max(Math.max(...xs) - Math.min(...xs), 160) * 1.3 + 60, h = Math.max(Math.max(...ys) - Math.min(...ys), 160) * 1.25 + 60;
  const k = Math.max(w / W, h / (H - TOP - BOT)), vw = W * k, vh = H * k;
  const vx = cx - vw / 2, vy = cy - (H - TOP - BOT) * k / 2 - TOP * k;
  svg.setAttribute('viewBox', `${vx.toFixed(1)} ${vy.toFixed(1)} ${vw.toFixed(1)} ${vh.toFixed(1)}`);
  const sc = rows ? rows.filter(r => r.d) : [];
  const top3 = sc.slice(0, 3).map(r => r.a.id);
  const fs = 14 * k, halo = `paint-order:stroke;stroke:var(--bg);stroke-width:${(3.5 * k).toFixed(2)}px;stroke-linejoin:round`;
  let g = `<path d="${MAP_PATHS.se}${MAP_PATHS.fi}${MAP_PATHS.ru}${MAP_PATHS.dk}${MAP_PATHS.ee}" style="fill:var(--land2);stroke:var(--coast)" stroke-width="${(0.6 * k).toFixed(2)}"/>`;
  g += `<path d="${MAP_PATHS.no}" style="fill:var(--land);stroke:var(--coast)" stroke-width="${(1.1 * k).toFixed(2)}" stroke-linejoin="round"/>`;
  const [hx, hy] = proj(HOME.lon, HOME.lat);
  const small = list.length > 20 ? 6.5 : 8.5;
  const order = list.slice().sort((a, b) => (top3.indexOf(a.id) > -1) - (top3.indexOf(b.id) > -1));
  const homeTw = HOME.n.length * 12 * k * 0.55;
  const boxes = [[hx - 11 * k - homeTw, hy - 8 * k, homeTw, 16 * k], [hx - 8 * k, hy - 8 * k, 16 * k, 16 * k]];
  const dots = [];
  for (const a of order) { const [x, y] = proj(a.lon, a.lat), r = (top3.indexOf(a.id) > -1 ? 14 : small) * k; dots.push([x - r, y - r, 2 * r, 2 * r, a.id]); }
  const ov = (A, B) => Math.max(0, Math.min(A[0] + A[2], B[0] + B[2]) - Math.max(A[0], B[0])) * Math.max(0, Math.min(A[1] + A[3], B[1] + B[3]) - Math.max(A[1], B[1]));
  let labels = '';
  for (const a of order) {
    const [x, y] = proj(a.lon, a.lat), d = rows ? (rows.find(r => r.a.id === a.id) || {}).d : null;
    const ti = top3.indexOf(a.id), big = ti > -1, r = (big ? 14 : small) * k;
    const fill = d ? band(d.score)[2] : 'var(--line)';
    g += `<g data-open="${a.id}" style="cursor:pointer"><title>${esc(a.n)}${d ? ': ' + band(d.score)[1] + ' (' + d.score + ')' : ''}</title><circle cx="${x}" cy="${y}" r="${22 * k}" fill="transparent"/><circle cx="${x}" cy="${y}" r="${r}" style="fill:${fill};stroke:var(--dot)" stroke-width="${(big ? 2 : 1.3) * k}"/>`;
    if (big) g += `<text x="${x}" y="${y + 5.5 * k}" text-anchor="middle" font-size="${15 * k}" font-weight="700" style="fill:#13212b;font-family:var(--f-head)">${ti + 1}</text>`;
    g += '</g>';
  }
  for (const id of top3) {
    const a = AREAS.find(x => x.id === id), [x, y] = proj(a.lon, a.lat), r = 14 * k;
    const txt = shortName(a), tw = txt.length * fs * 0.53, th = fs * 1.15, gap = 5 * k;
    const cand = [[x + r + gap, y + fs * 0.35, 'start'], [x - r - gap, y + fs * 0.35, 'end'], [x, y + r + fs * 1.05, 'middle'], [x, y - r - gap, 'middle'],
      [x + r, y + r + fs * 0.9, 'start'], [x - r, y + r + fs * 0.9, 'end'], [x + r, y - r - gap, 'start'], [x - r, y - r - gap, 'end']];
    let best = null;
    cand.forEach((c, ci) => {
      const bx = c[2] === 'start' ? c[0] : c[2] === 'end' ? c[0] - tw : c[0] - tw / 2, by = c[1] - fs * 0.9, B = [bx, by, tw, th];
      const out = bx < vx + 4 * k || bx + tw > vx + vw - 4 * k || by < vy + TOP * k || by + th > vy + vh - BOT * k;
      const cost = (out ? 1e9 : 0) + boxes.reduce((s2, b) => s2 + ov(B, b), 0) * 3 + dots.filter(o => o[4] !== id).reduce((s2, b) => s2 + ov(B, b), 0) + ci * 1e-6;
      if (!best || cost < best.cost) best = { c, B, cost };
    });
    boxes.push(best.B);
    labels += `<text x="${best.c[0]}" y="${best.c[1]}" text-anchor="${best.c[2]}" font-size="${fs}" font-weight="700" style="fill:var(--ink);font-family:var(--f-head);${halo}" pointer-events="none">${esc(txt)}</text>`;
  }
  labels += `<g aria-hidden="true"><circle cx="${hx}" cy="${hy}" r="${7 * k}" style="fill:var(--bg);stroke:var(--accent)" stroke-width="${3 * k}"/><text x="${hx - 11 * k}" y="${hy + 5 * k}" text-anchor="end" font-size="${12 * k}" font-weight="600" style="fill:var(--ink);font-family:var(--f-body);${halo}">${esc(HOME.n)}</text></g>`;
  svg.innerHTML = g + labels;
}

/* ===== Visning: Turvær ===== */
function bestWindows() {
  const c = [];
  S.days.forEach((k, i) => { for (const x of tripsFor(k)) c.push({ ...x, k, i, adj: x.s - conf(dd(k)).pen }); });
  c.sort((x, y) => y.adj - x.adj || x.i - y.i);
  const best = new Map();
  for (const x of c) if (!best.has(x.tr.id)) best.set(x.tr.id, x);
  const out = [], seenA = new Set();
  for (const x of diversify([...best.values()], 8, 10)) { if (seenA.has(x.tr.a.id)) continue; seenA.add(x.tr.a.id); out.push(x); if (out.length === 3) break; }
  return out;
}
const tripMeta = tr => [tr.t, shortName(tr.a), tr.dur].filter(Boolean).join(' · ');
function areasFor(k) {
  return AREAS.filter(a => inReach(a) && (S.act === 'alle' || TRIPLIST.some(tr => tr.a === a && tripFilter(tr) && inSeason(tr, k))));
}
function topTrips(a, k, n) {
  return TRIPLIST.filter(tr => tr.a === a && tripFilter(tr) && inSeason(tr, k)).map(tr => ({ tr, s: actScore(tr, dayOf(a, k)) })).filter(x => x.s != null).sort((x, y) => y.s - x.s).slice(0, n);
}
function renderWeatherMode() {
  const find = $('#find');
  const cand = [];
  S.days.forEach((k, i) => { for (const a of areasFor(k)) { const d = dayOf(a, k); if (d) cand.push({ a, k, i, d, s: d.score, adj: d.score - conf(dd(k)).pen }); } });
  cand.sort((x, y) => y.adj - x.adj || x.i - y.i);
  const best = [], seen = new Set();
  for (const x of cand) { if (seen.has(x.a.id)) continue; seen.add(x.a.id); best.push(x); if (best.length === 3) break; }
  if (!best.length) find.innerHTML = '<p class="kicker">Beste turvær</p><h1>Ingen områder passer</h1><p class="sub">Velg «Alt» eller «Hele landet».</p>';
  else {
    const b = best[0], bd = band(b.s), cf = conf(dd(b.k)), tt = topTrips(b.a, b.k, 2);
    find.innerHTML = `<p class="kicker">Beste turvær de neste ${S.days.length} dagene</p>
      <h1><button data-open="${b.a.id}" data-k="${b.k}">${esc(shortName(b.a))} ${dayPhrase(b.k)}</button></h1>
      <p class="sub"><span class="chip" style="background:${bd[2]};color:${bd[3]}">${bd[1]} · ${b.s}</span><span>${FAMN[b.d.fam]}, ${fmtT(b.d.tmax)}, ${Math.round(b.d.wind)} m/s</span><span>${esc(travel(b.a))}</span><span class="meta">${cf.d} ${cf.l}</span></p>
      ${tt.length ? `<p class="also">Passer for: ${tt.map(x => `<button data-trip="${x.tr.id}" data-k="${b.k}">${esc(x.tr.n)}</button>`).join(' eller ')}</p>` : ''}
      ${best.length > 1 ? `<p class="also">Også fint: ${best.slice(1).map(x => `<button data-open="${x.a.id}" data-k="${x.k}">${esc(shortName(x.a))} ${dayPhrase(x.k)} (${x.s})</button>`).join(' og ')}</p>` : ''}`;
  }
  $('#days').innerHTML = S.days.map((k, i) => {
    const m = Math.max(-1, ...areasFor(k).map(a => dayOf(a, k)?.score ?? -1)), bd = m >= 0 ? band(m) : null, p = kp(k), cf = conf(dd(k));
    return `<button class="day" data-i="${i}" aria-pressed="${i === S.di}" aria-label="${cap(dateLong(k))}, ${cf.l}"><b>${dayShort(k)}</b><small>${p.d}. ${MO[p.m - 1].slice(0, 3)}</small><span class="bar" style="background:${bd ? bd[2] : 'var(--line)'}"></span><span class="conf">${cf.d}</span></button>`;
  }).join('');
  centerSel($('#days'));
  const k = S.days[S.di], areas = areasFor(k);
  const rows = areas.map(a => ({ a, d: dayOf(a, k) })).sort((x, y) => (y.d?.score ?? -1) - (x.d?.score ?? -1));
  $('#rank').innerHTML = `<li><p class="kicker" style="margin:2px 0 0">${cap(dateLong(k))} · ${rows.length} områder · ${conf(dd(k)).l}</p></li>` + (rows.length ? rows.map(({ a, d }) => {
    const bd = d ? band(d.score) : null, tt = topTrips(a, k, 3), al = alertsFor(a).length;
    const tip = tt.length ? `Tips: ${esc(tt[0].tr.n)}${tt.length > 1 ? ` (+${TRIPLIST.filter(tr => tr.a === a && tripFilter(tr) && inSeason(tr, k)).length - 1})` : ''}` : 'Ingen turer i sesong nå';
    return `<li><button class="row" data-open="${a.id}"><span class="ic">${d ? ico(d.fam) : ico('none')}</span><span><strong class="nm">${esc(a.n)}</strong><p>${esc(travel(a))}${al ? ' · <b style="color:var(--accent-ink)">Farevarsel</b>' : ''}</p><p class="tip">${tip}</p></span><span class="wx">${d ? `<span class="nums">${fmtT(d.tmax)}<br>${fmtR(d.rain)} · ${Math.round(d.wind)} m/s</span><span class="score" style="background:${bd[2]};color:${bd[3]}">${d.score}</span>` : '<span class="nums">Ingen data</span>'}</span></button></li>`;
  }).join('') : '<li class="empty">Ingen områder passer valget. Prøv «Alt» eller «Hele landet».</li>');
  drawMap(areas.length ? areas : AREAS.filter(inReach), rows.filter(r => r.d));
}
function renderTurvaer() {
  $$('#reach button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.r === S.reach)));
  $$('#acts button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.a === S.act)));
  const find = $('#find'), areas = AREAS.filter(inReach);
  if (!S.days.length) {
    find.innerHTML = `<p class="kicker">Turforslag</p><h1>${S.loading ? 'Henter vær for hele Norge …' : 'Ingen værdata ennå'}</h1>`;
    $('#days').innerHTML = ''; $('#rank').innerHTML = '';
    drawMap(areas.length ? areas : AREAS, null); return;
  }
  $$('#mode button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.m === S.mode)));
  if (S.mode === 'vaer') { renderWeatherMode(); return; }
  const best = bestWindows();
  if (!best.length) find.innerHTML = '<p class="kicker">Turforslag</p><h1>Ingen turer i sesong her</h1><p class="sub">Velg «Alt» eller «Hele landet» for flere forslag.</p>';
  else {
    const b = best[0], bd = band(b.s), cf = conf(dd(b.k));
    find.innerHTML = `<p class="kicker">Beste turforslag de neste ${S.days.length} dagene</p>
      <h1><button data-trip="${b.tr.id}" data-k="${b.k}">${esc(b.tr.n)} ${dayPhrase(b.k)}</button></h1>
      <p class="sub"><span class="chip" style="background:${bd[2]};color:${bd[3]}">${bd[1]} · ${b.s}</span><span>${esc(b.tr.a.n)}</span><span>${FAMN[b.d.fam]}, ${fmtT(b.d.tmax)}</span><span>${esc(travel(b.tr.a))}</span><span class="meta">${cf.d} ${cf.l}</span></p>
      ${best.length > 1 ? `<p class="also">Også fint: ${best.slice(1).map(x => `<button data-trip="${x.tr.id}" data-k="${x.k}">${esc(x.tr.n)} ${dayPhrase(x.k)} (${x.s})</button>`).join(' og ')}</p>` : ''}`;
  }
  $('#days').innerHTML = S.days.map((k, i) => {
    const t = tripsFor(k), m = t.length ? t[0].s : -1, bd = m >= 0 ? band(m) : null, p = kp(k), cf = conf(dd(k));
    return `<button class="day" data-i="${i}" aria-pressed="${i === S.di}" aria-label="${cap(dateLong(k))}, ${cf.l}"><b>${dayShort(k)}</b><small>${p.d}. ${MO[p.m - 1].slice(0, 3)}</small><span class="bar" style="background:${bd ? bd[2] : 'var(--line)'}"></span><span class="conf">${cf.d}</span></button>`;
  }).join('');
  centerSel($('#days'));
  const k = S.days[S.di], list = diversify(tripsFor(k), 2, 5);
  const shown = S.all ? list : list.slice(0, 12);
  const wet = list.length && list.filter(x => x.tr.k !== 'kultur').every(x => x.s < 50);
  $('#rank').innerHTML = `<li><p class="kicker" style="margin:2px 0 0">${cap(dateLong(k))} · ${list.length} ${list.length === 1 ? 'tur' : 'turer'} i sesong · ${conf(dd(k)).l}</p>${wet ? '<p class="note" style="margin:8px 0 0">Ruskevær de fleste steder. Kulturforslagene passer uansett vær.</p>' : ''}</li>` +
    (list.length ? shown.map(({ tr, s, d }) => {
      const bd = band(s);
      return `<li><button class="row" data-trip="${tr.id}"><span class="ic">${ico(d.fam)}</span><span><strong class="nm">${esc(tr.n)}</strong><p>${esc(tripMeta(tr))}</p><p>${esc(travel(tr.a))}${tr.barn ? ' · Barnevennlig' : ''}${alertsFor(tr.a).length ? ' · <b style="color:var(--accent-ink)">Farevarsel</b>' : ''}</p></span><span class="wx"><span class="nums">${fmtT(d.tmax)}<br>${fmtR(d.rain)} · ${Math.round(d.wind)} m/s</span><span class="score" style="background:${bd[2]};color:${bd[3]}">${s}</span></span></button></li>`;
    }).join('') : '<li class="empty">Ingen turer i sesong for dette valget. Prøv «Alt» eller «Hele landet».</li>') +
    (list.length > 12 ? `<li><button class="ghost" data-all style="width:100%">${S.all ? 'Vis færre' : `Vis alle ${list.length} turer`}</button></li>` : '');
  const by = {}, order = [];
  for (const x of list) if (!(x.tr.a.id in by)) { by[x.tr.a.id] = x.s; order.push(x.tr.a); }
  drawMap(order, order.map(a => ({ a, d: { score: by[a.id] } })));
}

/* ===== Sol og måne ===== */
const rad = Math.PI / 180, J1970 = 2440588, J2000 = 2451545, OBL = rad * 23.4397;
function sunTimes(k, lat, lon) {
  const p = kp(k), lw = rad * -lon, phi = rad * lat, d = Date.UTC(p.y, p.m - 1, p.d, 11) / DAY - 0.5 + J1970 - J2000;
  const n = Math.round(d - 0.0009 - lw / (2 * Math.PI)), ds = 0.0009 + lw / (2 * Math.PI) + n;
  const M = rad * (357.5291 + 0.98560028 * ds), C = rad * (1.9148 * Math.sin(M) + 0.02 * Math.sin(2 * M) + 0.0003 * Math.sin(3 * M));
  const L = M + C + rad * 102.9372 + Math.PI, dec = Math.asin(Math.sin(OBL) * Math.sin(L));
  const Jnoon = J2000 + ds + 0.0053 * Math.sin(M) - 0.0069 * Math.sin(2 * L);
  const cw = (Math.sin(-0.833 * rad) - Math.sin(phi) * Math.sin(dec)) / (Math.cos(phi) * Math.cos(dec));
  if (cw > 1) return { polar: 'night' };
  if (cw < -1) return { polar: 'day' };
  const a = 0.0009 + (Math.acos(cw) + lw) / (2 * Math.PI) + n;
  const Jset = J2000 + a + 0.0053 * Math.sin(M) - 0.0069 * Math.sin(2 * L), Jrise = Jnoon - (Jset - Jnoon);
  const toMs = j => (j + 0.5 - J1970) * DAY;
  return { rise: toMs(Jrise), set: toMs(Jset) };
}
function moon(k) {
  const p = kp(k), syn = 29.530588853;
  let age = ((Date.UTC(p.y, p.m - 1, p.d, 21) - Date.UTC(2000, 0, 6, 18, 14)) / DAY) % syn; if (age < 0) age += syn;
  const names = [[1.85, 'Nymåne'], [5.54, 'Voksende månesigd'], [9.23, 'Halvmåne, voksende'], [12.92, 'Voksende måne'], [16.61, 'Fullmåne'], [20.3, 'Minkende måne'], [23.99, 'Halvmåne, minkende'], [27.68, 'Minkende månesigd'], [31, 'Nymåne']];
  return { name: names.find(x => age < x[0])[1], ill: Math.round((1 - Math.cos(2 * Math.PI * age / syn)) / 2 * 100) };
}

/* ===== Visning: område ===== */
function areaLinks(a) {
  const T = TRIPS[a.id] || [], L = ['inatur'];
  if (T.some(t => t.cat === 'ski')) L.push('skisporet');
  if (a.tags.includes('fjell') || a.tags.includes('ski')) L.push('ut', 'varsom');
  if (T.some(t => t.cat === 'jakt' || t.cat === 'fiske')) L.push('statskog');
  if (a.tags.includes('kyst')) L.push('fiskdir', 'havniva');
  if (T.some(t => t.laks)) L.push('laks');
  if (a.note || (a.t || 0) > 2.5) L.push('veg');
  L.push('yr');
  return [...new Set(L)].map(x => LINKS[x]).filter(Boolean);
}
const ALC = { Yellow: '#f5c400', Orange: '#ff8c1a', Red: '#e0322b' };
const srcLink = u => { if (!u) return ''; let h = u; try { h = new URL(u).hostname.replace(/^www\./, ''); } catch (e) { /* behold */ } return `<a href="${esc(u)}" target="_blank" rel="noopener">Kilde: ${esc(h)}</a>`; };
function tripItem(tr, k, later) {
  let sc = '', bestTxt = '';
  if (!later && k) {
    const s = actScore(tr, dayOf(tr.a, k));
    if (s != null) { const bd = band(s); sc = `<span class="score" style="background:${bd[2]};color:${bd[3]};font-size:16px">${s}</span>`; }
    let bb = null;
    for (const dk of S.days) { if (!inSeason(tr, dk)) continue; const v = actScore(tr, dayOf(tr.a, dk)); if (v == null) continue; const adj = v - conf(dd(dk)).pen; if (!bb || adj > bb.adj) bb = { dk, v, adj }; }
    if (bb) bestTxt = `<p class="best">Beste dag: <b>${dayPhrase(bb.dk).replace(/^på /, '')}</b> (${bb.v})${KWHY[tr.k] ? ' – ' + KWHY[tr.k] : ''}</p>`;
  }
  const typeFor = { fiske: 'fiske', jakt: 'jakt' }[tr.cat] || 'tur';
  return `<li class="item trip" id="tr-${tr.id}"><div class="th"><span><b>${esc(tr.n)}</b><small>${esc([tr.t, tr.dur, tr.lvl].filter(Boolean).join(' · '))}${tr.barn ? ' · <span class="kid">Barnevennlig</span>' : ''}</small></span>${sc}</div>
    <p>${esc(tr.d)}</p>${later ? `<p class="best">${esc(seasonText(tr))}</p>` : bestTxt}
    <div class="acts"><a href="${mapUrl(tr.q)}" target="_blank" rel="noopener">Vis i kart</a>${tr.laks ? `<a href="${LINKS.laks.u}" target="_blank" rel="noopener">Er elva åpen i år?</a>` : ''}${tr.tide ? `<a href="${LINKS.havniva.u}" target="_blank" rel="noopener">Tidevann</a>` : ''}${tr.sp ? '<a href="#jakt">Jakttider</a>' : ''}${srcLink(tr.src)}${later ? '' : `<button class="linkbtn" data-log="${tr.a.id}" data-place="${esc(tr.n)}" data-type="${typeFor}">Skriv i turboka</button>`}</div></li>`;
}
function renderArea(keepScroll) {
  const a = AREAS.find(x => x.id === S.area), v = $('#v-omr');
  if (!a) { location.hash = '#turvaer'; return; }
  const sy = window.scrollY, k = S.days[S.di] || S.days[0], d = k ? dayOf(a, k) : null;
  const trips = TRIPLIST.filter(t => t.a === a), kk = k || today();
  const now = trips.filter(t => inSeason(t, kk)).sort((x, y) => (actScore(y, d) ?? -1) - (actScore(x, d) ?? -1));
  const later = trips.filter(t => !inSeason(t, kk));
  let facts = '';
  if (k) {
    const st = sunTimes(k, a.lat, a.lon), mn = moon(k);
    const sun = st.polar === 'night' ? '<b>Mørketid</b><p>Sola står ikke opp.</p>' : st.polar === 'day' ? '<b>Midnattssol</b><p>Sola går ikke ned.</p>' :
      `<b>${hm(st.rise)} – ${hm(st.set)}</b><p>${Math.floor((st.set - st.rise) / 36e5)} t ${Math.round(((st.set - st.rise) % 36e5) / 6e4)} min dagslys</p>`;
    facts += `<div class="fact"><small>Sola</small>${sun}</div>`;
    if (d) {
      facts += `<div class="fact"><small>Temperatur og vind</small><b>${fmtT(d.tmin)} til ${fmtT(d.tmax)}</b><p>Vind inntil ${Math.round(d.wind)} m/s</p></div>`;
      facts += `<div class="fact"><small>Nedbør kl. 8–20</small><b>${cap(fmtR(d.rain))}</b><p>${FAMN[d.fam]}, ${Math.round(d.cloud)} % skydekke</p></div>`;
      if (trips.some(t => t.cat === 'fiske') && d.pr) {
        const i = S.days.indexOf(k), pd = i > 0 ? dayOf(a, S.days[i - 1]) : null, dp = pd && pd.pr ? d.pr - pd.pr : null;
        const tr = dp == null ? '' : dp > 3 ? 'stigende' : dp < -3 ? 'fallende' : 'stabilt';
        facts += `<div class="fact"><small>Lufttrykk</small><b>${Math.round(d.pr)} hPa${tr ? ', ' + tr : ''}</b><p>Mange fiskere mener fallende trykk gir bedre napp. Forskningen er mer usikker.</p></div>`;
      }
      const mth = kp(k).m;
      if (a.tags.includes('nordlys') && (mth >= 9 || mth <= 3) && d.night != null)
        facts += `<div class="fact"><small>Nordlys i kveld</small><b>${d.night < 40 ? 'Klar himmel' : d.night < 70 ? 'Litt skyer' : 'Mye skyer'}</b><p>${d.night < 40 ? 'Gode forhold hvis det er nordlysaktivitet.' : 'Følg med på skyene utover kvelden.'}</p></div>`;
    }
    facts += `<div class="fact"><small>Månen</small><b>${mn.name}</b><p>${mn.ill} % opplyst</p></div>`;
  }
  const al = alertsFor(a);
  v.innerHTML = `<button class="back" data-back><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M15 5l-7 7 7 7"/></svg>Alle turforslag</button>
    <div class="ahead"><p class="kicker">${esc(a.r)}</p><h1>${esc(a.n)}</h1><p class="meta">${esc(travel(a))}</p><p style="margin:0">${esc(a.blurb)}</p>${a.note ? `<p class="note">${esc(a.note)}</p>` : ''}</div>
    ${S.days.length ? `<div class="strip" role="group" aria-label="Dager">${S.days.map((dk, i) => {
      const x = dayOf(a, dk), bd = x ? band(x.score) : null, p = kp(dk);
      return `<button class="dc${dd(dk) > 5 ? ' low' : ''}" data-i="${i}" aria-pressed="${i === S.di}"><b>${dayShort(dk)} ${p.d}.</b>${x ? `${ico(x.fam)}<span class="score" style="background:${bd[2]};color:${bd[3]};font-size:16px">${x.score}</span><span class="t">${fmtT(x.tmax)}</span><small>${fmtR(x.rain)}</small><small>${Math.round(x.wind)} m/s</small>` : '<small>Ingen data</small>'}</button>`;
    }).join('')}</div>` : '<p class="empty">Værvarselet er ikke hentet ennå.</p>'}
    <div class="sec" style="margin-top:6px"><h2>Turer og aktiviteter${k ? ' ' + dayPhrase(k) : ''}</h2>
      ${now.length ? `<ul class="items">${now.map(t => tripItem(t, k, false)).join('')}</ul>` : '<p class="empty">Ingen av turene her er i sesong nå.</p>'}
      ${later.length ? `<details class="later"><summary>Senere i året (${later.length})</summary><ul class="items">${later.map(t => tripItem(t, k, true)).join('')}</ul></details>` : ''}</div>
    ${al.length ? `<div class="sec"><h2>Farevarsel</h2>${al.map(f => `<div class="alert" style="border-color:${ALC[f.col] || ALC.Yellow}"><b>${esc(f.ev)}</b> · ${esc(f.area || '')}${f.to ? `<br><small>Til ${dateLong(loc(Date.parse(f.to)).key)} kl. ${hm(Date.parse(f.to))}</small>` : ''}${f.ins ? `<p style="margin:6px 0 0">${esc(f.ins)}</p>` : ''}</div>`).join('')}</div>` : ''}
    ${k ? `<div class="sec"><h2>Været ${dayPhrase(k)}</h2><p class="meta" style="margin:2px 0 0">${conf(dd(k)).d} ${cap(conf(dd(k)).l)} varsel</p><div class="facts">${facts}</div></div>` : ''}
    <div class="sec"><h2>Overnatting</h2>${a.sove.length ? `<ul class="items">${a.sove.map(x => `<li class="item"><b>${esc(x.n)}</b><p>${esc(x.d)}</p><div class="acts"><a href="${mapUrl(x.q)}" target="_blank" rel="noopener">Vis i kart</a>${srcLink(x.src)}</div></li>`).join('')}</ul>` : '<p class="empty">Hjemme i egen seng. Dette er hjemmebane.</p>'}</div>
    <div class="sec"><h2>Nyttige lenker</h2><div class="links">${areaLinks(a).map(l => `<a href="${l.u}" target="_blank" rel="noopener"><b>${esc(l.n)}</b><span>${esc(l.d)}</span></a>`).join('')}</div></div>`;
  if (keepScroll) window.scrollTo(0, sy);
  centerSel($('.strip', v));
  if (S.focus) { const el = $('#tr-' + S.focus); S.focus = null; if (el) { el.classList.add('focus'); requestAnimationFrame(() => el.scrollIntoView({ block: 'center' })); } }
}
function centerSel(c) { const b = c && c.querySelector('[aria-pressed="true"]'); if (b) c.scrollLeft = b.offsetLeft - c.clientWidth / 2 + b.offsetWidth / 2; }

/* ===== Visning: jakt ===== */
const leap = y => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
function jIdx(m, d, Y) { const y = m >= 4 ? Y : Y + 1; if (m === 2 && d === 28 && leap(y)) d = 29; return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(Y, 3, 1)) / DAY); }
const jLen = Y => Math.round((Date.UTC(Y + 1, 3, 1) - Date.UTC(Y, 3, 1)) / DAY);
function spans(s, Y, north) {
  const [fm, fd] = s.f.split('-').map(Number), [tm, td] = (north && s.nord ? s.nord : s.t).split('-').map(Number);
  const a = jIdx(fm, fd, Y), b = jIdx(tm, td, Y) + 1;
  return b > a ? [[a, b]] : [[a, jLen(Y)], [0, b]];
}
function renderJakt() {
  const p = kp(today()), Y = p.m >= 4 ? p.y : p.y - 1, L = jLen(Y), t = jIdx(p.m, p.d, Y), north = S.jreg === 'nord';
  $$('#jreg button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.j === S.jreg)));
  const open = SEASONS.filter(s => spans(s, Y, north).some(([a, b]) => t >= a && t < b));
  $('#jtitle').textContent = open.length ? `Åpent for jakt i dag: ${open.length} arter` : 'Ingen ordinær jakt åpen i dag';
  $('#jopen').innerHTML = open.map(s => `<span>${esc(s.a)}</span>`).join('');
  const months = ['A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D', 'J', 'F', 'M'];
  let h = `<div class="months"><div></div><div>${months.map(m => `<span>${m}</span>`).join('')}</div></div>`;
  for (const g of ['Storvilt', 'Småvilt', 'Fugl']) {
    h += `<h3>${g}</h3>`;
    for (const s of SEASONS.filter(x => x.g === g)) {
      const sp = spans(s, Y, north), on = sp.some(([a, b]) => t >= a && t < b);
      const to = north && s.nord ? s.nord : s.t, lab = `${+s.f.split('-')[1]}. ${MO[+s.f.split('-')[0] - 1].slice(0, 3)} – ${+to.split('-')[1]}. ${MO[+to.split('-')[0] - 1].slice(0, 3)}`;
      h += `<div class="trow"><div class="lab">${esc(s.a)}<small>${s.f === '04-01' && s.t === '03-31' ? 'Hele året' : lab}${s.n ? '. ' + esc(s.n) : ''}</small></div><div class="track">${sp.map(([a, b]) => `<i class="${on ? 'on' : ''}" style="left:${(a / L * 100).toFixed(2)}%;width:${((b - a) / L * 100).toFixed(2)}%"></i>`).join('')}<span class="now" style="left:${(t / L * 100).toFixed(2)}%" title="I dag"></span></div></div>`;
    }
  }
  $('#jtl').innerHTML = h;
}

/* ===== Turbok (IndexedDB på telefonen) ===== */
const DB = {
  p: null,
  open() { return this.p || (this.p = new Promise((res, rej) => { try { const r = indexedDB.open('turvaer', 1); r.onupgradeneeded = () => r.result.createObjectStore('log', { keyPath: 'id' }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); } catch (e) { rej(e); } })); },
  async run(mode, fn) { const db = await this.open(); return new Promise((res, rej) => { const tx = db.transaction('log', mode), rq = fn(tx.objectStore('log')); tx.oncomplete = () => res(rq ? rq.result : undefined); tx.onerror = () => rej(tx.error); tx.onabort = () => rej(tx.error); }); },
  all() { return this.run('readonly', s => s.getAll()); },
  put(e) { return this.run('readwrite', s => s.put(e)); },
  del(id) { return this.run('readwrite', s => s.delete(id)); }
};
const TYPES = { tur: 'Tur', fiske: 'Fiske', jakt: 'Jakt' };
let urls = [];
const placeOf = e => e.place || (AREAS.find(a => a.id === e.area) || {}).n || 'Tur';
async function renderLog() {
  let all = [];
  try { all = await DB.all(); } catch (e) { $('#logs').innerHTML = '<li class="empty">Turboka trenger lagring i nettleseren, og den er slått av her. Åpne appen fra hjemskjermen eller i vanlig Safari/Chrome-vindu.</li>'; return; }
  urls.forEach(u => URL.revokeObjectURL(u)); urls = [];
  all.sort((a, b) => b.date.localeCompare(a.date) || b.created - a.created);
  const y = today().slice(0, 4), yr = all.filter(e => e.date.startsWith(y));
  const fish = all.filter(e => e.type === 'fiske').reduce((s, e) => s + (+e.count || 0), 0), places = new Set(all.map(placeOf)).size;
  const pl = (n, a, b) => `<b>${n}</b> ${n === 1 ? a : b}`;
  $('#lstats').innerHTML = all.length ? `<span>${pl(yr.length, 'tur', 'turer')} i ${y}</span><span>${pl(all.length, 'tur', 'turer')} totalt</span><span>${pl(places, 'sted', 'steder')}</span>${fish ? `<span><b>${fish}</b> fisk</span>` : ''}` : '';
  $('#logs').innerHTML = all.length ? all.map(e => {
    let bg = '';
    if (e.photo instanceof Blob) { const u = URL.createObjectURL(e.photo); urls.push(u); bg = `style="background-image:url('${u}')"`; }
    const p = kp(e.date), catchTxt = e.species || e.count || e.weight ? [e.count ? e.count + ' ×' : '', e.species, e.weight ? String(e.weight).replace('.', ',') + ' kg' : ''].filter(Boolean).join(' ') : '';
    return `<li><button class="log" data-edit="${e.id}"><span class="ph" ${bg}>${bg ? '' : esc(TYPES[e.type] || 'Tur')}</span><span><b>${esc(placeOf(e))}</b><p>${p.d}. ${MO[p.m - 1]} ${p.y} · ${esc(TYPES[e.type] || 'Tur')}${catchTxt ? ' · ' + esc(catchTxt) : ''}</p>${e.note ? `<p>${esc(e.note.length > 110 ? e.note.slice(0, 110) + ' …' : e.note)}</p>` : ''}</span></button></li>`;
  }).join('') : '<li class="empty">Ingen turer ennå. Trykk «Ny tur» når du kommer hjem fra den første – med bilde, fangst og et par ord om dagen.</li>';
}
function closeSheet() { $('#sheet').hidden = true; $('#panel').innerHTML = ''; }
async function shrink(file) {
  const u = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = u; });
    const s = Math.min(1, 1400 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return await new Promise(res => c.toBlob(res, 'image/jpeg', 0.82));
  } finally { URL.revokeObjectURL(u); }
}
function openForm(e, preset = {}) {
  const isNew = !e;
  e = e || { id: 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), date: today(), area: preset.area || '', place: preset.place || '', type: preset.type || 'tur', species: '', count: '', weight: '', note: '', photo: null, created: Date.now() };
  let photo = e.photo, type = e.type;
  const panel = $('#panel');
  panel.innerHTML = `<h2>${isNew ? 'Ny tur' : 'Rediger tur'}</h2>
  <form class="form" id="lform" novalidate>
    <div class="types" role="group" aria-label="Type">${Object.entries(TYPES).map(([k, v]) => `<button type="button" data-type="${k}" aria-pressed="${k === type}">${v}</button>`).join('')}</div>
    <label>Dato<input type="date" name="date" value="${esc(e.date)}" required></label>
    <label>Område<select name="area"><option value="">Annet sted</option>${AREAS.map(a => `<option value="${a.id}" ${a.id === e.area ? 'selected' : ''}>${esc(a.n)}</option>`).join('')}</select></label>
    <label>Stedsnavn (valgfritt)<input name="place" value="${esc(e.place)}" placeholder="F.eks. Rondvassbu"></label>
    <div id="catch" ${type === 'tur' ? 'hidden' : ''}><label><span id="splab">${type === 'jakt' ? 'Vilt' : 'Art'}</span><input name="species" value="${esc(e.species)}" placeholder="${type === 'jakt' ? 'F.eks. rype' : 'F.eks. ørret'}"></label>
      <div class="two" style="margin-top:12px"><label>Antall<input name="count" inputmode="numeric" pattern="[0-9]*" value="${esc(e.count)}"></label><label>Største (kg)<input name="weight" inputmode="decimal" value="${esc(String(e.weight || '').replace('.', ','))}"></label></div></div>
    <label>Notat<textarea name="note" placeholder="Hvem var med, hvordan var dagen?">${esc(e.note)}</textarea></label>
    <label>Bilde<input type="file" name="photo" accept="image/*"></label>
    <div id="prev"></div>
    <div class="fbtns"><span style="display:flex;gap:8px"><button type="submit" class="cta">Lagre</button><button type="button" class="ghost" data-close>Avbryt</button></span>${isNew ? '' : '<button type="button" class="ghost" id="ldel">Slett</button>'}</div>
  </form>`;
  const showPrev = () => { const pv = $('#prev'); if (photo instanceof Blob) { const u = URL.createObjectURL(photo); pv.innerHTML = `<img class="preview" src="${u}" alt="Bilde fra turen">`; } else pv.innerHTML = ''; };
  showPrev();
  $('#sheet').hidden = false;
  const f = $('#lform');
  f.addEventListener('click', ev => {
    const b = ev.target.closest('[data-type]');
    if (b) { type = b.dataset.type; $$('[data-type]', f).forEach(x => x.setAttribute('aria-pressed', String(x === b))); $('#catch').hidden = type === 'tur'; $('#splab').textContent = type === 'jakt' ? 'Vilt' : 'Art'; }
  });
  f.photo.addEventListener('change', async () => { const fl = f.photo.files[0]; if (!fl) return; try { photo = await shrink(fl); showPrev(); } catch (err) { toast('Klarte ikke å lese bildet.'); } });
  f.addEventListener('submit', async ev => {
    ev.preventDefault();
    const o = { ...e, date: f.date.value || today(), area: f.area.value, place: f.place.value.trim(), type, species: type === 'tur' ? '' : f.species.value.trim(), count: type === 'tur' ? '' : (parseInt(f.count.value, 10) || ''), weight: type === 'tur' ? '' : (parseFloat(f.weight.value.replace(',', '.')) || ''), note: f.note.value.trim(), photo };
    try { await DB.put(o); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); closeSheet(); toast('Lagret i turboka.'); if (location.hash !== '#turbok') location.hash = '#turbok'; else renderLog(); }
    catch (err) { toast('Klarte ikke å lagre. Er lagringen full?'); }
  });
  const del = $('#ldel');
  if (del) del.addEventListener('click', () => {
    const fb = $('.fbtns', f);
    fb.innerHTML = '<span>Slette denne turen for godt?</span><span style="display:flex;gap:8px"><button type="button" class="cta" id="lyes">Ja, slett</button><button type="button" class="ghost" data-close>Nei</button></span>';
    $('#lyes').addEventListener('click', async () => { await DB.del(e.id); closeSheet(); toast('Turen er slettet.'); renderLog(); });
  });
}
const blobToData = b => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(b); });
async function exportLog() {
  const all = await DB.all();
  if (!all.length) { toast('Turboka er tom.'); return; }
  const entries = [];
  for (const e of all) entries.push({ ...e, photo: e.photo instanceof Blob ? await blobToData(e.photo) : null });
  const name = `turbok-${today()}.json`, blob = new Blob([JSON.stringify({ app: 'turvaer', v: 1, exported: new Date().toISOString(), entries })], { type: 'application/json' });
  try { const file = new File([blob], name, { type: 'application/json' }); if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'Turbok – sikkerhetskopi' }); return; } }
  catch (err) { if (err && err.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
}
async function importLog(file) {
  try {
    const j = JSON.parse(await file.text()); let n = 0;
    for (const e of (j.entries || [])) { if (!e.id || !e.date) continue; if (typeof e.photo === 'string' && e.photo.startsWith('data:')) e.photo = await (await fetch(e.photo)).blob(); else e.photo = null; await DB.put(e); n++; }
    toast(`Hentet ${n} turer fra sikkerhetskopien.`); renderLog();
  } catch (err) { toast('Fant ingen turer i den filen.'); }
}

/* ===== Navigasjon ===== */
function render(soft) {
  if (S.view === 'turvaer') renderTurvaer();
  else if (S.view === 'omr') renderArea(soft);
  else if (S.view === 'jakt') renderJakt();
  else if (S.view === 'turbok' && !soft) renderLog();
}
function route() {
  const h = decodeURIComponent(location.hash.slice(1)) || 'turvaer';
  let v = h; S.area = null;
  if (h.startsWith('omr-')) { v = 'omr'; S.area = h.slice(4); }
  if (!['turvaer', 'omr', 'jakt', 'turbok', 'om'].includes(v)) v = 'turvaer';
  S.view = v;
  $$('.view').forEach(x => { x.hidden = x.id !== 'v-' + v; });
  $$('.tabs a').forEach(a => { if (a.dataset.v === (v === 'omr' ? 'turvaer' : v)) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  window.scrollTo(0, 0); render(false);
}
function openArea(id, k, focus) {
  if (k && S.days.includes(k)) S.di = S.days.indexOf(k);
  S.focus = focus || null;
  if (location.hash === '#omr-' + id) renderArea(false); else location.hash = '#omr-' + id;
}

document.addEventListener('click', ev => {
  const t = ev.target;
  const tp = t.closest('[data-trip]');
  if (tp) { const tr = TRIPLIST.find(x => x.id === tp.dataset.trip); if (tr) openArea(tr.a.id, tp.dataset.k, tr.id); return; }
  const op = t.closest('[data-open]');
  if (op) { openArea(op.dataset.open, op.dataset.k); return; }
  const lg = t.closest('[data-log]');
  if (lg) { openForm(null, { area: lg.dataset.log, place: lg.dataset.place || '', type: lg.dataset.type || 'tur' }); return; }
  const dy = t.closest('.day,.dc');
  if (dy) { S.di = +dy.dataset.i; render(true); return; }
  const r = t.closest('#reach button');
  if (r) { S.reach = r.dataset.r; S.all = false; store.set('reach', S.reach); renderTurvaer(); return; }
  const ac = t.closest('#acts button');
  if (ac) { S.act = ac.dataset.a; S.all = false; store.set('act', S.act); renderTurvaer(); return; }
  if (t.closest('[data-all]')) { S.all = !S.all; renderTurvaer(); return; }
  const md = t.closest('#mode button');
  if (md) { S.mode = md.dataset.m; S.all = false; store.set('mode', S.mode); renderTurvaer(); return; }
  const jr = t.closest('#jreg button');
  if (jr) { S.jreg = jr.dataset.j; store.set('jreg', S.jreg); renderJakt(); return; }
  if (t.closest('[data-back]')) { location.hash = '#turvaer'; return; }
  const ed = t.closest('[data-edit]');
  if (ed) { DB.all().then(all => { const e = all.find(x => x.id === ed.dataset.edit); if (e) openForm(e); }); return; }
  if (t.closest('[data-close]') || t.id === 'sheet') { closeSheet(); return; }
});
document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && !$('#sheet').hidden) closeSheet(); });
$('#refresh').addEventListener('click', () => loadAll(true));
$('#lnew').addEventListener('click', () => openForm(null));
$('#lexport').addEventListener('click', () => exportLog().catch(() => toast('Klarte ikke å lage sikkerhetskopi.')));
$('#limport').addEventListener('change', ev => { const f = ev.target.files[0]; if (f) importLog(f); ev.target.value = ''; });
$('#clearcache').addEventListener('click', () => { store.keys().filter(k => k.startsWith('lf:') || k === 'alerts').forEach(k => store.del(k)); toast('Værlageret er tømt. Henter på nytt …'); S.data = {}; loadAll(); });
window.addEventListener('hashchange', route);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') return;
  if (AREAS.some(a => { const c = store.get('lf:' + a.id); return !(c && c.exp > Date.now()); })) loadAll();
});
const mapObs = new ResizeObserver(() => { if (lastMap && S.view === 'turvaer') drawMap(lastMap[0], lastMap[1]); });
mapObs.observe($('#map'));
$('#ver').textContent = VERSION;

route();
loadAll();
}
