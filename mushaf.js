/* ================= MUSHAF : lecture page par page (pagination de Médine, 604 pages) ================= */
/* début de chaque page [sourate, verset] — source : fawazahmed0/quran-api info.json */
const PAGE_START = [[1,1],[2,1],[2,6],[2,17],[2,25],[2,30],[2,38],[2,49],[2,58],[2,62],[2,70],[2,77],[2,84],[2,89],[2,94],[2,102],[2,106],[2,113],[2,120],[2,127],[2,135],[2,142],[2,146],[2,154],[2,164],[2,170],[2,177],[2,182],[2,187],[2,191],[2,197],[2,203],[2,211],[2,216],[2,220],[2,225],[2,231],[2,234],[2,238],[2,246],[2,249],[2,253],[2,257],[2,260],[2,265],[2,270],[2,275],[2,282],[2,283],[3,1],[3,10],[3,16],[3,23],[3,30],[3,38],[3,46],[3,53],[3,62],[3,71],[3,78],[3,84],[3,92],[3,101],[3,109],[3,116],[3,122],[3,133],[3,141],[3,149],[3,154],[3,158],[3,166],[3,174],[3,181],[3,187],[3,195],[4,1],[4,7],[4,12],[4,15],[4,20],[4,24],[4,27],[4,34],[4,38],[4,45],[4,52],[4,60],[4,66],[4,75],[4,80],[4,87],[4,92],[4,95],[4,102],[4,106],[4,114],[4,122],[4,128],[4,135],[4,141],[4,148],[4,155],[4,163],[4,171],[4,176],[5,3],[5,6],[5,10],[5,14],[5,18],[5,24],[5,32],[5,37],[5,42],[5,46],[5,51],[5,58],[5,65],[5,71],[5,77],[5,83],[5,90],[5,96],[5,104],[5,109],[5,114],[6,1],[6,9],[6,19],[6,28],[6,36],[6,45],[6,53],[6,60],[6,69],[6,74],[6,82],[6,91],[6,95],[6,102],[6,111],[6,119],[6,125],[6,132],[6,138],[6,143],[6,147],[6,152],[6,158],[7,1],[7,12],[7,23],[7,31],[7,38],[7,44],[7,52],[7,58],[7,68],[7,74],[7,82],[7,88],[7,96],[7,105],[7,121],[7,131],[7,138],[7,144],[7,150],[7,156],[7,160],[7,164],[7,171],[7,179],[7,188],[7,196],[8,1],[8,9],[8,17],[8,26],[8,34],[8,41],[8,46],[8,53],[8,62],[8,70],[9,1],[9,7],[9,14],[9,21],[9,27],[9,32],[9,37],[9,41],[9,48],[9,55],[9,62],[9,69],[9,73],[9,80],[9,87],[9,94],[9,100],[9,107],[9,112],[9,118],[9,123],[10,1],[10,7],[10,15],[10,21],[10,26],[10,34],[10,43],[10,54],[10,62],[10,71],[10,79],[10,89],[10,98],[10,107],[11,6],[11,13],[11,20],[11,29],[11,38],[11,46],[11,54],[11,63],[11,72],[11,82],[11,89],[11,98],[11,109],[11,118],[12,5],[12,15],[12,23],[12,31],[12,38],[12,44],[12,53],[12,64],[12,70],[12,79],[12,87],[12,96],[12,104],[13,1],[13,6],[13,14],[13,19],[13,29],[13,35],[13,43],[14,6],[14,11],[14,19],[14,25],[14,34],[14,43],[15,1],[15,16],[15,32],[15,52],[15,71],[15,91],[16,7],[16,15],[16,27],[16,35],[16,43],[16,55],[16,65],[16,73],[16,80],[16,88],[16,94],[16,103],[16,111],[16,119],[17,1],[17,8],[17,18],[17,28],[17,39],[17,50],[17,59],[17,67],[17,76],[17,87],[17,97],[17,105],[18,5],[18,16],[18,21],[18,28],[18,35],[18,46],[18,54],[18,62],[18,75],[18,84],[18,98],[19,1],[19,12],[19,26],[19,39],[19,52],[19,65],[19,77],[19,96],[20,13],[20,38],[20,52],[20,65],[20,77],[20,88],[20,99],[20,114],[20,126],[21,1],[21,11],[21,25],[21,36],[21,45],[21,58],[21,73],[21,82],[21,91],[21,102],[22,1],[22,6],[22,16],[22,24],[22,31],[22,39],[22,47],[22,56],[22,65],[22,73],[23,1],[23,18],[23,28],[23,43],[23,60],[23,75],[23,90],[23,105],[24,1],[24,11],[24,21],[24,28],[24,32],[24,37],[24,44],[24,54],[24,59],[24,62],[25,3],[25,12],[25,21],[25,33],[25,44],[25,56],[25,68],[26,1],[26,20],[26,40],[26,61],[26,84],[26,112],[26,137],[26,160],[26,184],[26,207],[27,1],[27,14],[27,23],[27,36],[27,45],[27,56],[27,64],[27,77],[27,89],[28,6],[28,14],[28,22],[28,29],[28,36],[28,44],[28,51],[28,60],[28,71],[28,78],[28,85],[29,7],[29,15],[29,24],[29,31],[29,39],[29,46],[29,53],[29,64],[30,6],[30,16],[30,25],[30,33],[30,42],[30,51],[31,1],[31,12],[31,20],[31,29],[32,1],[32,12],[32,21],[33,1],[33,7],[33,16],[33,23],[33,31],[33,36],[33,44],[33,51],[33,55],[33,63],[34,1],[34,8],[34,15],[34,23],[34,32],[34,40],[34,49],[35,4],[35,12],[35,19],[35,31],[35,39],[35,45],[36,13],[36,28],[36,41],[36,55],[36,71],[37,1],[37,25],[37,52],[37,77],[37,103],[37,127],[37,154],[38,1],[38,17],[38,27],[38,43],[38,62],[38,84],[39,6],[39,11],[39,22],[39,32],[39,41],[39,48],[39,57],[39,68],[39,75],[40,8],[40,17],[40,26],[40,34],[40,41],[40,50],[40,59],[40,67],[40,78],[41,1],[41,12],[41,21],[41,30],[41,39],[41,47],[42,1],[42,11],[42,16],[42,23],[42,32],[42,45],[42,52],[43,11],[43,23],[43,34],[43,48],[43,61],[43,74],[44,1],[44,19],[44,40],[45,1],[45,14],[45,23],[45,33],[46,6],[46,15],[46,21],[46,29],[47,1],[47,12],[47,20],[47,30],[48,1],[48,10],[48,16],[48,24],[48,29],[49,5],[49,12],[50,1],[50,16],[50,36],[51,7],[51,31],[51,52],[52,15],[52,32],[53,1],[53,27],[53,45],[54,7],[54,28],[54,50],[55,17],[55,41],[55,68],[56,17],[56,51],[56,77],[57,4],[57,12],[57,19],[57,25],[58,1],[58,7],[58,12],[58,22],[59,4],[59,10],[59,17],[60,1],[60,6],[60,12],[61,6],[62,1],[62,9],[63,5],[64,1],[64,10],[65,1],[65,6],[66,1],[66,8],[67,1],[67,13],[67,27],[68,16],[68,43],[69,9],[69,35],[70,11],[70,40],[71,11],[72,1],[72,14],[73,1],[73,20],[74,18],[74,48],[75,20],[76,6],[76,26],[77,20],[78,1],[78,31],[79,16],[80,1],[81,1],[82,1],[83,7],[83,35],[85,1],[86,1],[87,16],[89,1],[89,24],[91,1],[92,15],[95,1],[97,1],[98,8],[100,10],[103,1],[106,1],[109,1],[112,1]];
const MU_THEMES = {
  creme:  { fr:'Crème',        ar:'كريمي',  bg:'#fbf3df', ink:'#1d1a14', frame:'#b48a3c', tone:'light' },
  medine: { fr:'Médine',       ar:'المدينة', bg:'#fdfaf0', ink:'#14201a', frame:'#2f6b4f', tone:'light' },
  sepia:  { fr:'Sépia',        ar:'بنّي',    bg:'#efdfbd', ink:'#3a2914', frame:'#8a5a2b', tone:'light' },
  blanc:  { fr:'Blanc',        ar:'أبيض',   bg:'#ffffff', ink:'#000000', frame:'#8c8c8c', tone:'light' },
  bleu:   { fr:'Bleu',         ar:'أزرق',   bg:'#eef4fb', ink:'#0f2238', frame:'#2b5c9a', tone:'light' },
  rose:   { fr:'Rose',         ar:'وردي',   bg:'#fbefef', ink:'#2b1a1d', frame:'#a14d68', tone:'light' },
  nuit:   { fr:'Nuit',         ar:'ليلي',   bg:'#12201b', ink:'#e7efe9', frame:'#c9a85c', tone:'dark' },
  noir:   { fr:'Noir',         ar:'أسود',   bg:'#000000', ink:'#d9d9d9', frame:'#7a6a45', tone:'dark' },
  auto:   { fr:'Comme l\'app', ar:'كالتطبيق' },
  custom: { fr:'Mes couleurs', ar:'ألواني' },
};
const MU_DEF = { theme:'creme', frame:'orne', nav:'flip', fit:true, anim:'slide', head:true, lh:2.1, font:'', size:28, spread:true, custom:{ bg:'#fbf3df', ink:'#1d1a14', frame:'#b48a3c' } };
const MUS = () => { S.mu = Object.assign({}, MU_DEF, S.mu || {}); S.mu.custom = Object.assign({}, MU_DEF.custom, S.mu.custom || {}); return S.mu; };
const MU = { p:1, tok:null, focus:null, lo:1, hi:1, loading:false };
const muOn = () => VIEW().classList.contains('mu-mode');

function pageOf(s, a = 1) {
  let lo = 0, hi = 603;
  while (lo < hi) { const m = (lo + hi + 1) >> 1, [ps, pa] = PAGE_START[m]; if (ps < s || (ps === s && pa <= a)) lo = m; else hi = m - 1; }
  return lo + 1;
}
function pageRange(p) {
  const from = PAGE_START[p - 1]; let to;
  if (p === 604) to = [114, 6];
  else { const [ns, na] = PAGE_START[p]; to = na > 1 ? [ns, na - 1] : [ns - 1, SURAHS[ns - 2]?.count || 286]; }
  return { from, to };
}
async function pageData(p) {
  const { from, to } = pageRange(p); const ss = [];
  for (let s = from[0]; s <= to[0]; s++) ss.push(s);
  const ds = await Promise.all(ss.map(s => api.surah(s)));
  const out = [];
  ds.forEach((d, k) => { const s = ss[k], a0 = s === from[0] ? from[1] : 1, a1 = s === to[0] ? to[1] : d.count; for (let a = a0; a <= a1; a++) if (d.ayahs[a - 1]) out.push({ s, d, a:d.ayahs[a - 1] }); });
  return out;
}
const muSuraName = d => String(d.ar || '').replace(/^سُورَةُ\s*/, '');

function muPageHtml(p, items) {
  const m = MUS(); let html = '', buf = '';
  const flush = () => { if (buf) { html += `<div class="mp-text">${buf}</div>`; buf = ''; } };
  for (const { s, d, a } of items) {
    if (a.n === 1) {
      flush();
      html += `<div class="mp-sura"><span class="mp-sura-in">${esc(d.ar)}</span></div>`;
      if (s !== 1 && s !== 9) html += `<div class="mp-bism">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>`;
    }
    const segs = stripBasmala(parseTajweed(a.raw), s, a.n);
    buf += `<span class="quran mp-a" id="a-${s}-${a.n}" data-s="${s}" data-a="${a.n}">${renderWords(segsToWords(segs), { tajweed: S.tajweed && isHafs() })}<span class="end-mark mp-end" data-act="muAyah" data-ref="${s}:${a.n}">﴿${AR_DIGITS(a.n)}﴾</span></span> `;
  }
  flush();
  const names = [...new Set(items.map(x => x.s))].map(s => muSuraName(items.find(x => x.s === s).d)).join(' · ');
  const juz = items[0]?.a.juz || '';
  return `<div class="mp ${p <= 2 ? 'mp-open' : ''} ${p % 2 ? 'odd' : 'even'}" data-p="${p}"><div class="mp-frame">
    ${m.head ? `<div class="mp-head"><span>${names}</span><span>الجزء ${AR_DIGITS(juz)}</span></div>` : ''}
    <div class="mp-body">${html}</div>
    <div class="mp-foot"><span>${AR_DIGITS(p)}</span></div></div></div>`;
}

/* ---------- habillage (couleurs, cadre, police) ---------- */
function muTheme(root) {
  const m = MUS(); if (!root) return;
  let t = MU_THEMES[m.theme] || MU_THEMES.creme;
  if (m.theme === 'custom') { const c = m.custom; t = { ...c, tone: muLum(c.bg) < .45 ? 'dark' : 'light' }; }
  if (m.theme === 'auto') { root.style.removeProperty('--mp-bg'); root.style.removeProperty('--mp-ink'); root.style.removeProperty('--mp-frame'); root.dataset.tone = S.theme === 'dark' ? 'dark' : 'light'; root.dataset.auto = '1'; }
  else { root.style.setProperty('--mp-bg', t.bg); root.style.setProperty('--mp-ink', t.ink); root.style.setProperty('--mp-frame', t.frame); root.dataset.tone = t.tone; delete root.dataset.auto; }
  root.dataset.frame = m.frame; root.dataset.nav = m.nav; root.dataset.fit = m.fit && m.nav === 'flip' ? '1' : '0';
  root.style.setProperty('--mp-lh', m.lh);
  root.style.setProperty('--mp-size', m.size + 'px');
  if (m.font) root.style.setProperty('--font-quran', `'${m.font}','Scheherazade New','Amiri Quran',serif`); else root.style.removeProperty('--font-quran');
}
function muLum(hex) { const n = parseInt(String(hex).slice(1), 16); if (isNaN(n)) return 1; const r = n >> 16 & 255, g = n >> 8 & 255, b = n & 255; return (0.299 * r + 0.587 * g + 0.114 * b) / 255; }

/* ---------- vue ---------- */
async function viewMushaf(el, args = []) {
  const m = MUS();
  let p = +args[0] || P.lastPage || (P.lastRead ? pageOf(P.lastRead.s, P.lastRead.a) : 1);
  p = Math.max(1, Math.min(604, p));
  MU.focus = args[1] ? String(args[1]) : null;
  el.classList.add('mu-mode');
  el.innerHTML = `<div class="mu" id="mu">
    <div class="mu-bar">
      <div class="seg"><button class="on">${ic('book')}<span class="lbl"> ${T('Mushaf','المصحف')}</span></button><button data-act="muView" title="${T('Verset par verset','آية آية')}">${ic('list')}<span class="lbl"> ${T('Versets','آيات')}</span></button></div>
      <button class="mu-where" data-act="muJump" id="mu-where"><b id="mu-w-s">…</b><span id="mu-w-p" class="muted"></span>${ic('chev')}</button>
      <div style="flex:1"></div>
      <button class="btn icon" data-act="muLibre" title="${T('Réciter cette page de mémoire','سمّع هذه الصفحة من حفظك')}">${ic('mic')}</button>
      <button class="btn icon" data-act="muPlayPage" title="${T('Écouter cette page','استمع إلى هذه الصفحة')}">${ic('play')}</button>
      <button class="btn icon mu-aa" data-act="muStyle" title="${T('Style de la page','مظهر الصفحة')}">Aa</button>
    </div>
    <div class="mu-stage" id="mu-stage"></div>
    <div class="mu-nav" id="mu-nav">
      <button class="btn icon ghost" data-act="muNext" title="${T('Page suivante','الصفحة التالية')}">${ic('back')}</button>
      <input type="range" id="mu-range" min="1" max="604" value="${p}" dir="rtl" aria-label="Page">
      <button class="btn icon ghost" data-act="muPrev" title="${T('Page précédente','الصفحة السابقة')}">${ic('arrow')}</button>
    </div></div>`;
  muTheme($('#mu'));
  const rg = $('#mu-range');
  rg.oninput = () => { $('#mu-w-p').textContent = ` · ${T('p.','ص')} ${rg.value}`; };
  rg.onchange = () => muGo(+rg.value);
  muSwipe($('#mu-stage'));
  await muStart(p);
}
async function muStart(p) {
  const st = $('#mu-stage'); if (!st) return;
  muTheme($('#mu'));
  if (MUS().nav === 'scroll') return muScrollInit(p);
  st.onscroll = null; return muShow(p, 0);
}
function muSpread() { const st = $('#mu-stage'); return MUS().spread && st && st.clientWidth >= 980 && st.clientWidth > st.clientHeight * 1.2; }

/* mode « tourner les pages » */
async function muShow(p, dir) {
  const st = $('#mu-stage'); if (!st) return;
  p = Math.max(1, Math.min(604, p | 0));
  const two = muSpread(); if (two && p % 2 === 0) p -= 1;
  MU.p = p; const tok = MU.tok = Symbol();
  const ps = two ? [p, p + 1].filter(x => x <= 604) : [p];
  if (!st.children.length) st.innerHTML = '<div class="spinner"></div>';
  let items;
  try { items = await Promise.all(ps.map(pageData)); } catch (e) { if (MU.tok === tok) st.innerHTML = errorBox(e); return; }
  if (MU.tok !== tok || !$('#mu-stage')) return;
  const an = MUS().anim;
  st.innerHTML = `<div class="mu-book ${two ? 'two' : ''} ${dir && an !== 'none' ? `in-${an}-${dir > 0 ? 'next' : 'prev'}` : ''}">${ps.map((x, i) => muPageHtml(x, items[i])).join('')}</div>`;
  muLayout(); muFitAll();
  muAfter(items[0][0], p);
  [p + ps.length, p - (two ? 2 : 1)].filter(x => x >= 1 && x <= 604).forEach(x => pageData(x).catch(() => {}));
}
function muLayout() {
  const st = $('#mu-stage'); if (!st || MUS().nav !== 'flip') return;
  const pages = $$('.mp', st); if (!pages.length) return;
  const W = st.clientWidth - 16, H = st.clientHeight - 14, two = pages.length > 1, mob = W < 620;
  let pw = mob ? W : Math.min(two ? (W - 14) / 2 : W, H * 0.7);
  pages.forEach(pg => { pg.style.width = pw + 'px'; pg.style.height = H + 'px'; });
}
function muFit(pg) {
  const body = $('.mp-body', pg); if (!body) return;
  if (!(MUS().fit && MUS().nav === 'flip')) { body.style.fontSize = ''; return; }
  let lo = 12, hi = 72;
  for (let k = 0; k < 9; k++) { const mid = (lo + hi) / 2; body.style.fontSize = mid + 'px'; if (body.scrollHeight <= body.clientHeight + 1) lo = mid; else hi = mid; }
  body.style.fontSize = Math.floor(lo * 10) / 10 + 'px';
}
function muFitAll() { $$('#mu-stage .mp').forEach(muFit); }
document.fonts && document.fonts.ready.then(() => { if ($('#mu-stage')) { muLayout(); muFitAll(); } });
let muRsz; window.addEventListener('resize', () => { clearTimeout(muRsz); muRsz = setTimeout(() => { if (!$('#mu-stage')) return; if (MUS().nav === 'flip') { const two = muSpread(); if (two !== !!$('.mu-book.two')) muShow(MU.p, 0); else { muLayout(); muFitAll(); } } }, 160); });

function muAfter(items0, p) {
  const f = items0; MU.p = p;
  const w = $('#mu-w-s'); if (w && f) w.textContent = surahName(f.s);
  const wp = $('#mu-w-p'); if (wp) wp.textContent = ` · ${T('p.','ص')} ${p} · ${T('Juz','جزء')} ${f?.a.juz || ''}`;
  const rg = $('#mu-range'); if (rg) rg.value = p;
  if (f) { P.lastRead = { s:f.s, a:f.a.n }; P.lastPage = p; saveP(); }
  if (location.hash.startsWith('#/mushaf') || location.hash.startsWith('#/read')) history.replaceState(null, '', `#/mushaf/${p}`);
  if (MU.focus) { const el = document.getElementById(`a-${MU.focus.replace(':', '-')}`); if (el) { el.classList.add('mp-focus'); if (MUS().nav === 'scroll') el.scrollIntoView({ block:'center' }); setTimeout(() => el.classList.remove('mp-focus'), 2600); } MU.focus = null; }
  if (PL.surah != null && !PL.single && !PL.surahMode) { const el = document.getElementById(`a-${PL.surah}-${PL.idx + 1}`); el && el.classList.add('playing'); }
}
function muGo(p, dir) {
  p = Math.max(1, Math.min(604, p));
  if (MUS().nav === 'scroll') return muScrollInit(p);
  return muShow(p, dir ?? (p > MU.p ? 1 : -1));
}
function muStep(d) { const n = muSpread() ? 2 : 1; const t = MU.p + d * n; if (t < 1 || t > 604) return; closePop(); muGo(t, d); }

/* glisser du doigt : vers la droite = page suivante (sens du Mushaf) */
function muSwipe(st) {
  let x0 = 0, y0 = 0, t0 = 0;
  st.addEventListener('touchstart', e => { const t = e.touches[0]; x0 = t.clientX; y0 = t.clientY; t0 = Date.now(); }, { passive:true });
  st.addEventListener('touchend', e => {
    if (MUS().nav !== 'flip') return;
    const t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4 && Date.now() - t0 < 700) muStep(dx > 0 ? 1 : -1);
  }, { passive:true });
}
document.addEventListener('keydown', e => {
  if (!$('#mu-stage') || e.target.matches('input,textarea,select') || MUS().nav !== 'flip') return;
  if (e.key === 'ArrowLeft' || e.key === 'PageDown') { e.preventDefault(); e.stopImmediatePropagation(); muStep(1); }
  else if (e.key === 'ArrowRight' || e.key === 'PageUp') { e.preventDefault(); e.stopImmediatePropagation(); muStep(-1); }
}, true);

/* mode « défiler » : pages les unes sous les autres, chargées au fil du défilement */
async function muScrollInit(p) {
  const st = $('#mu-stage'); if (!st) return;
  const tok = MU.tok = Symbol(); MU.loading = true;
  st.innerHTML = '<div class="mu-col" id="mu-col"><div class="spinner"></div></div>';
  let items; try { items = await pageData(p); } catch (e) { if (MU.tok === tok) st.innerHTML = errorBox(e); MU.loading = false; return; }
  if (MU.tok !== tok) return;
  $('#mu-col').innerHTML = muPageHtml(p, items);
  MU.lo = MU.hi = p; MU.p = p; st.scrollTop = 0;
  muAfter(items[0], p); MU.loading = false;
  st.onscroll = muOnScroll; muOnScroll();
}
async function muAdd(top) {
  const st = $('#mu-stage'), col = $('#mu-col'); if (!col || MU.loading) return;
  const p = top ? MU.lo - 1 : MU.hi + 1; if (p < 1 || p > 604) return;
  MU.loading = true; const tok = MU.tok;
  try {
    const items = await pageData(p); if (MU.tok !== tok || !$('#mu-col')) return;
    const h0 = st.scrollHeight;
    col.insertAdjacentHTML(top ? 'afterbegin' : 'beforeend', muPageHtml(p, items));
    if (top) { st.scrollTop += st.scrollHeight - h0; MU.lo = p; } else MU.hi = p;
    if (PL.surah != null && !PL.single) { const el = document.getElementById(`a-${PL.surah}-${PL.idx + 1}`); el && el.classList.add('playing'); }
  } catch {} finally { MU.loading = false; }
  if (MU.tok === tok) muOnScroll();
}
let muScT;
function muOnScroll() {
  const st = $('#mu-stage'); if (!st) return;
  if (st.scrollTop + st.clientHeight > st.scrollHeight - 1400) muAdd(false);
  else if (st.scrollTop < 500 && MU.lo > 1) muAdd(true);
  clearTimeout(muScT);
  muScT = setTimeout(() => {
    const y = st.getBoundingClientRect().top + st.clientHeight * 0.35;
    const pg = $$('.mp', st).find(x => { const r = x.getBoundingClientRect(); return r.top <= y && r.bottom >= y; });
    if (!pg || +pg.dataset.p === MU.p) return;
    const p = +pg.dataset.p, a = $('.mp-a', pg);
    MU.p = p; const s = +a?.dataset.s;
    pageData(p).then(it => { if (MU.p === p) muAfter(it[0], p); }).catch(() => {});
  }, 180);
}

/* l'audio suit les pages : retourne la page quand le verset récité n'est pas affiché */
function muFollow(s, a, el) {
  if (!$('#mu-stage')) return false;
  if (el) { el.classList.add('playing'); if (MUS().nav === 'scroll' && S.autoscroll) el.scrollIntoView({ behavior:'smooth', block:'center' }); return true; }
  const p = pageOf(s, a);
  if (MUS().nav === 'scroll' && p >= MU.lo && p <= MU.hi) return true;
  muGo(p, 1); return true;
}

/* ---------- fiches : aller à, verset, style ---------- */
function muSheet(title, html, onMount) {
  $('.mu-sheet-bg')?.remove();
  const bg = document.createElement('div'); bg.className = 'mu-sheet-bg';
  bg.innerHTML = `<div class="mu-sheet"><div class="mu-sheet-h"><b>${title}</b><button class="btn icon ghost" data-act="muClose">${ic('x')}</button></div><div class="mu-sheet-b">${html}</div></div>`;
  bg.addEventListener('click', e => { if (e.target === bg) bg.remove(); });
  document.body.appendChild(bg); onMount && onMount(bg);
  return bg;
}
function muJumpSheet() {
  const juz = JUZ_START.map(([s, a], i) => `<option value="${pageOf(s, a)}">${T('Juz','الجزء')} ${i + 1} — ${T('page','صفحة')} ${pageOf(s, a)}</option>`).join('');
  muSheet(T('Aller à…','انتقل إلى…'), `
    <label class="mu-lab">${T('Sourate','السورة')}</label><select class="select" id="mj-s" style="width:100%">${surahOptions(+(P.lastRead?.s || 1))}</select>
    <label class="mu-lab">${T('Juz','الجزء')}</label><select class="select" id="mj-j" style="width:100%"><option value="">—</option>${juz}</select>
    <label class="mu-lab">${T('Page (1 à 604)','الصفحة (١–٦٠٤)')}</label>
    <div class="row"><input class="input" id="mj-p" type="number" min="1" max="604" value="${MU.p}" style="flex:1"><button class="btn primary" id="mj-go">${T('Aller','انتقل')}</button></div>
    ${P.bookmarks.length ? `<label class="mu-lab">${T('Favoris','المفضلة')}</label><div class="row wrap">${P.bookmarks.slice(0, 12).map(r => `<button class="chip" data-act="muGoRef" data-ref="${r}">${r}</button>`).join('')}</div>` : ''}`,
    bg => {
      $('#mj-s', bg).onchange = e => { bg.remove(); MU.focus = `${e.target.value}:1`; muGo(pageOf(+e.target.value, 1)); };
      $('#mj-j', bg).onchange = e => { if (!e.target.value) return; bg.remove(); muGo(+e.target.value); };
      $('#mj-go', bg).onclick = () => { bg.remove(); muGo(+$('#mj-p', bg).value || 1); };
      $('#mj-p', bg).onkeydown = e => { if (e.key === 'Enter') $('#mj-go', bg).click(); };
    });
}
function muStyleSheet() {
  const m = MUS();
  const seg = (k, opts) => `<div class="mu-seg">${opts.map(([v, l]) => `<button class="${String(m[k]) === String(v) ? 'on' : ''}" data-act="muSet" data-k="${k}" data-v="${v}">${l}</button>`).join('')}</div>`;
  const sw = Object.entries(MU_THEMES).map(([k, t]) => {
    const st = k === 'auto' ? 'background:var(--card);color:var(--text);border-color:var(--gold)' : k === 'custom' ? `background:${m.custom.bg};color:${m.custom.ink};border-color:${m.custom.frame}` : `background:${t.bg};color:${t.ink};border-color:${t.frame}`;
    return `<button class="mu-sw ${m.theme === k ? 'on' : ''}" data-act="muSet" data-k="theme" data-v="${k}"><span class="mu-sw-p" style="${st}">بِسْمِ</span><span class="tiny">${S.lang === 'ar' ? t.ar : t.fr}</span></button>`;
  }).join('');
  const tog = (k, label, on) => `<label class="mu-tog"><span>${label}</span><input type="checkbox" data-k="${k}" ${on ? 'checked' : ''}></label>`;
  muSheet(T('Style de la page','مظهر الصفحة'), `
    <div class="mu-lab">${T('Navigation','التصفح')}</div>${seg('nav', [['flip', T('Tourner les pages','تقليب الصفحات')], ['scroll', T('Défiler','التمرير')]])}
    <div class="mu-lab">${T('Couleur de la page','لون الصفحة')}</div><div class="mu-sws">${sw}</div>
    ${m.theme === 'custom' ? `<div class="mu-cols">
      <label>${T('Papier','الورق')}<input type="color" data-c="bg" value="${m.custom.bg}"></label>
      <label>${T('Texte','النص')}<input type="color" data-c="ink" value="${m.custom.ink}"></label>
      <label>${T('Cadre','الإطار')}<input type="color" data-c="frame" value="${m.custom.frame}"></label></div>` : ''}
    <div class="mu-lab">${T('Cadre','الإطار')}</div>${seg('frame', [['orne', T('Orné','مزخرف')], ['simple', T('Simple','بسيط')], ['none', T('Aucun','بدون')]])}
    <div class="mu-lab">${T('Police','الخط')}</div>
    <select class="select" id="ms-font" style="width:100%"><option value="">${T('Comme dans les réglages','حسب الإعدادات')} (${esc(S.font)})</option>${['Amiri Quran','Scheherazade New','Noto Naskh Arabic','Amiri'].map(f => `<option value="${f}" ${m.font === f ? 'selected' : ''}>${f}</option>`).join('')}</select>
    ${m.nav === 'flip' ? tog('fit', T('Ajuster le texte à la page','ملاءمة النص للصفحة'), m.fit) : ''}
    <div class="mu-lab">${T('Taille du texte','حجم الخط')} <span class="faint tiny">${m.nav === 'flip' && m.fit ? T('(désactive « ajuster » pour la choisir)','(أوقف «الملاءمة» لاختياره)') : ''}</span></div>
    <input type="range" id="ms-size" min="16" max="60" step="1" value="${m.size}" ${m.nav === 'flip' && m.fit ? 'disabled' : ''} style="width:100%">
    <div class="mu-lab">${T('Interligne','تباعد الأسطر')}</div>
    <input type="range" id="ms-lh" min="1.6" max="2.9" step="0.05" value="${m.lh}" style="width:100%">
    ${isHafs() ? tog('tajweed', T('Couleurs du tajweed','ألوان التجويد'), S.tajweed) : ''}
    ${tog('head', T('En-tête (sourate, juz)','الترويسة (السورة، الجزء)'), m.head)}
    ${m.nav === 'flip' ? tog('spread', T('Deux pages côte à côte (grand écran)','صفحتان متقابلتان (شاشة كبيرة)'), m.spread) : ''}
    ${m.nav === 'flip' ? `<div class="mu-lab">${T('Animation','الحركة')}</div>${seg('anim', [['slide', T('Glisser','انزلاق')], ['leaf', T('Feuille','ورقة')], ['none', T('Aucune','بدون')]])}` : ''}
    <button class="btn" style="margin-top:18px;width:100%" data-act="muReset">${T('Rétablir le style par défaut','استعادة المظهر الافتراضي')}</button>`,
    bg => {
      $('#ms-font', bg).onchange = e => { m.font = e.target.value; saveS(); muRefresh(); if (m.font && document.fonts) document.fonts.load(`30px "${m.font}"`).then(() => { muLayout(); muFitAll(); }); };
      $('#ms-size', bg).oninput = e => { m.size = +e.target.value; saveS(); muTheme($('#mu')); };
      $('#ms-lh', bg).oninput = e => { m.lh = +e.target.value; saveS(); muTheme($('#mu')); clearTimeout(muRsz); muRsz = setTimeout(muFitAll, 120); };
      $$('.mu-tog input', bg).forEach(i => i.onchange = () => { const k = i.dataset.k; if (k === 'tajweed') S.tajweed = i.checked; else m[k] = i.checked; saveS(); muRefresh(); if (k === 'fit') muStyleSheet(); });
      $$('.mu-cols input', bg).forEach(i => i.oninput = () => { m.custom[i.dataset.c] = i.value; saveS(); muTheme($('#mu')); });
    });
}
function muRefresh() { if (!$('#mu-stage')) return; muTheme($('#mu')); if (MUS().nav === 'flip') muShow(MU.p, 0); else { const st = $('#mu-stage'), top = st.scrollTop; $$('.mp', st).length ? muRerenderCol(top) : muScrollInit(MU.p); } }
async function muRerenderCol(top) {
  const col = $('#mu-col'); if (!col) return;
  const ps = $$('.mp', col).map(x => +x.dataset.p); const its = await Promise.all(ps.map(pageData));
  col.innerHTML = ps.map((p, i) => muPageHtml(p, its[i])).join(''); $('#mu-stage').scrollTop = top;
}
function muAyahMenu(ref, x, y) {
  const [s, a] = ref.split(':').map(Number);
  $$('.mp-a.sel').forEach(e => e.classList.remove('sel')); document.getElementById(`a-${s}-${a}`)?.classList.add('sel');
  const b = (act, icon, label, extra = '') => `<button class="mu-mi" data-act="${act}" ${extra}>${ic(icon)}<span>${label}</span></button>`;
  showPop(`<div class="row" style="margin-bottom:10px"><span class="ayah-ref">${ref}</span><b>${esc(surahName(s))}</b></div>
    <div class="mu-menu">
      ${b('muPlay', 'play', T('Écouter à partir d\'ici','استمع من هنا'), `data-ref="${ref}"`)}
      ${b('muLoop', 'repeat', T('Répéter ce verset','كرّر الآية'), `data-ref="${ref}"`)}
      ${b('go', 'file', T('Tafsir et mots','التفسير والكلمات'), `data-href="#/study/${s}/${a}"`)}
      ${b('bookmark', 'bookmark', P.bookmarks.includes(ref) ? T('Retirer des favoris','أزل من المفضلة') : T('Favori','المفضلة'), `data-ref="${ref}"`)}
      ${b('addHifz', 'plus', T('Mémoriser','احفظ'), `data-ref="${ref}"`)}
      ${b('go', 'mic', T('Réciter d\'ici','سمّع من هنا'), `data-href="#/recite/${s}/${a}"`)}
      ${isHafs() ? b('go', 'spark', T('Tajweed IA','التجويد بالذكاء'), `data-href="#/tajia/train/${s}/${a}"`) : ''}
      ${b('muCopy', 'copy', T('Copier','نسخ'), `data-ref="${ref}"`)}
    </div>`, x, y, true);
}

Object.assign(ACT, {
  muView: () => { S.readView = 'ayah'; saveS(); const a = $(`#mu-stage .mp[data-p="${MU.p}"] .mp-a`) || $('#mu-stage .mp-a'); location.hash = a ? `#/read/${a.dataset.s}/${a.dataset.a}` : '#/read'; },
  muRead: () => { S.readView = 'mushaf'; saveS(); const top = $$('.ayah', VIEW()).find(x => x.getBoundingClientRect().top > 60); const a = top ? +top.dataset.a : 1; location.hash = `#/mushaf/${pageOf(R.s, a)}/${R.s}:${a}`; },
  muLibre: () => { location.hash = `#/hifz/libre/${MU.p}`; },
  muNext: () => muStep(1), muPrev: () => muStep(-1),
  muJump: () => muJumpSheet(), muStyle: () => muStyleSheet(), muClose: () => $('.mu-sheet-bg')?.remove(),
  muGoRef: t => { $('.mu-sheet-bg')?.remove(); const [s, a] = t.dataset.ref.split(':').map(Number); MU.focus = t.dataset.ref; muGo(pageOf(s, a)); },
  muSet: t => { const m = MUS(), k = t.dataset.k, v = t.dataset.v; m[k] = v; saveS(); if (k === 'nav') muStart(MU.p); else muRefresh(); muStyleSheet(); },
  muReset: () => { S.mu = JSON.parse(JSON.stringify(MU_DEF)); saveS(); muStart(MU.p); muStyleSheet(); },
  muAyah: (t, e) => muAyahMenu(t.dataset.ref, e.clientX, e.clientY),
  muPlay: t => { closePop(); const [s, a] = t.dataset.ref.split(':').map(Number); if (S.repeat === 0) { S.repeat = 1; saveS(); $('#pl-rep').value = '1'; } player.playSurah(s, a); },
  muLoop: t => { closePop(); const [s, a] = t.dataset.ref.split(':').map(Number); S.repeat = 0; saveS(); $('#pl-rep').value = '0'; player.playSurah(s, a, a); toast(T('Répétition en boucle de ce verset','تكرار هذه الآية')); },
  muPlayPage: () => { const a = $(`#mu-stage .mp[data-p="${MU.p}"] .mp-a`) || $('#mu-stage .mp-a'); if (!a) return; if (S.repeat === 0) { S.repeat = 1; saveS(); $('#pl-rep').value = '1'; } player.playSurah(+a.dataset.s, +a.dataset.a); },
  muCopy: async t => { closePop(); const [s, a] = t.dataset.ref.split(':').map(Number); try { const d = await api.surah(s), ay = d.ayahs[a - 1]; const txt = engWordsFrom(ay.raw, s, a).map(w => w.t).join(' '); await navigator.clipboard.writeText(`${txt}\n${ay.tr || ''}\n— ${surahName(s)} ${s}:${a}`); toast(T('Verset copié','نُسخت الآية')); } catch { toast(T('Copie impossible','تعذّر النسخ')); } },
});
