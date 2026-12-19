/* ================= RÉVISION LIBRE SUR LE MUSHAF =================
   Une page de Mushaf « vide » (seuls les numéros de versets restent) : on commence à réciter où l'on veut,
   la page retrouve l'endroit, écrit les mots au fil de la voix, signale les fautes, tourne la page à la fin. */
const LB = { p:1, words:[], items:[], t0:0, timer:null, pageErr:0, pages:0, startedAt:0 };
const LB_HIDE = [['hide', 'Masqué', 'مخفي', 'eyeoff'], ['faint', 'Estompé', 'باهت', 'eye'], ['show', 'Visible', 'ظاهر', 'book']];
const lbHide = () => S.lbHide || 'hide';

async function hifzLibre(el, p) {
  p = Math.max(1, Math.min(604, +p || P.libreLast || P.lastPage || 1));
  el.classList.add('mu-mode');
  const hm = LB_HIDE.find(h => h[0] === lbHide());
  el.innerHTML = `<div class="mu lb" id="lb-root" data-nav="flip" data-fit="1">
    <div class="mu-bar">
      <button class="btn icon ghost" data-act="go" data-href="#/hifz" title="${T('Quitter','خروج')}">${ic('back','flip')}</button>
      <button class="mu-where" data-act="lbJump" id="lb-where"><b id="lb-w-s">…</b><span id="lb-w-p" class="muted"></span>${ic('chev')}</button>
      <div style="flex:1"></div>
      <span class="lb-timer" id="lb-timer" hidden><i></i><span>0:00</span></span>
      <button class="btn lb-hide" data-act="lbHide" id="lb-hide" title="${T('Afficher / masquer les versets','إظهار / إخفاء الآيات')}">${ic(hm[3])}<span class="lbl"> ${T(hm[1], hm[2])}</span></button>
    </div>
    <div class="mu-stage" id="lb-stage"><div class="spinner"></div></div>
    <div class="lb-dock">
      <div class="lb-status" id="lb-status"></div>
      <div class="dock-heard" id="dock-heard"></div>
      <div class="lb-row">
        <div class="lb-acts">
          <button class="btn icon" data-act="lbPage" data-d="-1" title="${T('Page précédente','الصفحة السابقة')}">${ic('arrow')}</button>
          <button class="btn icon" data-act="lbPage" data-d="1" title="${T('Page suivante','الصفحة التالية')}">${ic('back')}</button>
          <button class="btn icon" data-act="lbHint" title="${T('Mot suivant','الكلمة التالية')}">${ic('bulb')}</button>
          <button class="btn icon" data-act="lbRelocate" title="${T('Repartir d\'un autre endroit','ابدأ من موضع آخر')}">${ic('target')}</button>
          <button class="btn icon" data-act="lbReset" title="${T('Effacer la page','امسح الصفحة')}">${ic('repeat')}</button>
        </div>
        <button class="mic ${ENG.active ? 'on' : ''}" id="eng-mic" data-act="lbMic" ${SR ? '' : 'disabled'} title="${T('Réciter au micro','التلاوة بالميكروفون')}">${ic('mic')}</button>
      </div>
    </div></div>`;
  muTheme($('#lb-root')); $('#lb-root').dataset.hide = lbHide(); $('#lb-root').dataset.nav = 'flip'; $('#lb-root').dataset.fit = '1';
  micWarning(false);
  LB.pages = 0; LB.startedAt = 0;
  await lbLoad(p, false);
}

async function lbLoad(p, keepListening) {
  const st = $('#lb-stage'); if (!st) return;
  p = Math.max(1, Math.min(604, p));
  let items; try { items = await pageData(p); } catch (e) { st.innerHTML = errorBox(e); return; }
  if (!$('#lb-stage')) return;
  LB.p = p; LB.items = items; LB.pageErr = 0; P.libreLast = p; saveP();
  const words = [];
  items.forEach(({ s, a }) => engWordsFrom(a.raw, s, a.n).forEach((w, wi) => words.push({ ...w, s, ay:a.n, wi })));
  LB.words = words;
  const f = items[0];
  $('#lb-w-s').textContent = surahName(f.s);
  $('#lb-w-p').textContent = ` · ${T('p.','ص')} ${p} · ${T('Juz','جزء')} ${f.a.juz}`;
  ENG.revealIdx = new Set();
  ENG.setWords(words, { ctx:{ s:f.s, a:f.a.n, libre:true }, locate: !keepListening, onLocate: () => { beep('fix'); lbStatus(); }, onRender: lbDraw, onComplete: lbDone });
  ENG.onState = () => { const b = $('#eng-mic'); b && b.classList.toggle('on', ENG.active); lbTimer(); lbStatus(); };
  lbBuild(); lbStatus();
  [p + 1].filter(x => x <= 604).forEach(x => pageData(x).catch(() => {}));
}

/* page : même habillage que le Mushaf (thème, cadre, police du panneau Aa) */
function lbBuild() {
  const st = $('#lb-stage'); if (!st) return;
  let html = '', buf = '', prevAy = null;
  const flush = () => { if (buf) { html += `<div class="mp-text">${buf}</div>`; buf = ''; } };
  ENG.words.forEach((w, i) => {
    const key = w.s + ':' + w.ay;
    if (key !== prevAy && w.ay === 1 && w.wi === 0) {
      flush();
      const d = LB.items.find(x => x.s === w.s)?.d;
      html += `<div class="mp-sura"><span class="mp-sura-in">${esc(d?.ar || surahName(w.s))}</span></div>`;
      if (w.s !== 1 && w.s !== 9) html += `<div class="mp-bism">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>`;
    }
    prevAy = key;
    const last = i === ENG.words.length - 1 || ENG.words[i + 1].ay !== w.ay || ENG.words[i + 1].s !== w.s;
    buf += `<span class="rw" data-wi="${i}">${esc(w.t)}</span>${last ? `<span class="end-mark mp-end" data-act="lbAyah" data-ref="${w.s}:${w.ay}">﴿${AR_DIGITS(w.ay)}﴾</span>` : ''} `;
  });
  flush();
  st.innerHTML = `<div class="mu-book"><div class="mp ${LB.p <= 2 ? 'mp-open' : ''}" data-p="${LB.p}"><div class="mp-frame">
    <div class="mp-body" id="lb-body">${html}</div><div class="mp-foot"><span>${AR_DIGITS(LB.p)}</span></div></div></div></div>`;
  lbSize(); lbDraw();
  requestAnimationFrame(lbSize); document.fonts && document.fonts.ready.then(() => $('#lb-body') && lbSize());
}
function lbSize() {
  const st = $('#lb-stage'), pg = st && $('.mp', st); if (!pg) return;
  const W = st.clientWidth - 12, H = st.clientHeight - 10;
  pg.style.width = (W < 620 ? W : Math.min(W, H * .7)) + 'px'; pg.style.height = H + 'px';
  const body = $('#lb-body'); let lo = 12, hi = 64;
  for (let k = 0; k < 9; k++) { const mid = (lo + hi) / 2; body.style.fontSize = mid + 'px'; if (body.scrollHeight <= body.clientHeight + 1) lo = mid; else hi = mid; }
  body.style.fontSize = Math.floor(lo * 10) / 10 + 'px';
}
/* mise à jour des états mot par mot, sans tout redessiner (pas de clignotement) */
function lbDraw() {
  const spans = $$('#lb-body .rw'); if (!spans.length) return;
  ENG.info.forEach((inf, i) => {
    const sp = spans[i]; if (!sp) return;
    const c = 'rw' + (inf.st === 1 ? ' ok' : inf.st === 2 ? ' err' : inf.st === 3 ? ' fixed' : ' hid') + (ENG.revealIdx.has(i) && inf.st === 0 ? ' rev' : '') + (i === ENG.ptr && ENG.active && !ENG.needLocate ? ' next' : '') + (i === ENG.startIdx ? ' start' : '');
    if (sp.className !== c) sp.className = c;
  });
  const errs = ENG.info.filter(x => x.st === 2).length; LB.pageErr = errs;
  lbStatus();
}
function lbStatus() {
  const el = $('#lb-status'); if (!el) return;
  const fixed = ENG.info.filter(x => x.st === 3).length, err = ENG.info.filter(x => x.st === 2).length;
  const done = ENG.info.filter((x, i) => x.st && ENG.words[i].n).length;
  let msg;
  if (!ENG.active) msg = `${ic('mic')} ${T('Appuie sur le micro et commence où tu veux sur la page','اضغط على الميكروفون وابدأ من أي موضع في الصفحة')} <span class="faint">· ${T('ou touche un mot pour partir de là','أو المس كلمة لتبدأ منها')}</span>`;
  else if (ENG.needLocate) msg = `<span class="dot-live"></span> ${T('Je cherche où tu en es…','أبحث عن موضعك…')}`;
  else { const w = ENG.words[Math.min(ENG.ptr, ENG.words.length - 1)]; msg = `<span class="dot-live"></span> ${esc(surahName(w.s))} · ${T('verset','آية')} ${w.ay}`; }
  el.innerHTML = `<span class="lb-msg">${msg}</span>${done ? `<span class="lb-score"><b style="color:var(--accent)">${done - err - fixed}</b> ✓ ${err ? `<b style="color:var(--danger)">${err}</b> ✗` : ''} ${fixed ? `<b style="color:var(--gold)">${fixed}</b> ↺` : ''}</span>` : ''}`;
}
function lbTimer() {
  const t = $('#lb-timer'); if (!t) return;
  clearInterval(LB.timer);
  if (!ENG.active) { t.classList.remove('on'); return; }
  if (!LB.startedAt) LB.startedAt = Date.now();
  t.hidden = false; t.classList.add('on');
  const tick = () => { const s = Math.floor((Date.now() - LB.startedAt) / 1000); const sp = $('#lb-timer span'); if (!sp) return clearInterval(LB.timer); sp.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  tick(); LB.timer = setInterval(tick, 1000);
}
/* fin de page : bilan rapide, puis page suivante sans couper le micro */
function lbDone(res) {
  LB.pages++;
  const err = res.err, fx = res.fixed;
  toast(err || fx ? T(`Page ${LB.p} : ${err} faute(s)${fx ? `, ${fx} corrigée(s)` : ''}`, `الصفحة ${LB.p}: ${err} خطأ`) : T(`Page ${LB.p} sans faute, mâ shâ' Allâh !`, `الصفحة ${LB.p} بلا خطأ، ما شاء الله!`));
  logActivity(2);
  /* les versets de la page qui sont dans le programme comptent comme révisés */
  if (!err) LB.items.forEach(({ s, a }) => { const k = `${s}:${a.n}`, c = P.srs[k]; if (c && c.due <= today()) { c.int = nextInterval(c, 2); c.reps++; c.due = addDays(today(), c.int); c.last = today(); } });
  saveP();
  if (LB.p >= 604) { ENG.stop(); return; }
  setTimeout(() => { if ($('#lb-stage')) lbLoad(LB.p + 1, true); }, 900);
}
function lbJumpSheet() {
  muSheet(T('Aller à…','انتقل إلى…'), `
    <label class="mu-lab">${T('Sourate','السورة')}</label><select class="select" id="lj-s" style="width:100%"><option value="">—</option>${surahOptions(0)}</select>
    <label class="mu-lab">${T('Juz','الجزء')}</label><select class="select" id="lj-j" style="width:100%"><option value="">—</option>${JUZ_START.map(([s, a], i) => `<option value="${pageOf(s, a)}">${T('Juz','الجزء')} ${i + 1}</option>`).join('')}</select>
    <label class="mu-lab">${T('Page (1 à 604)','الصفحة (١–٦٠٤)')}</label>
    <div class="row"><input class="input" id="lj-p" type="number" min="1" max="604" value="${LB.p}" style="flex:1"><button class="btn primary" id="lj-go">${T('Aller','انتقل')}</button></div>`,
    bg => {
      const go = p => { bg.remove(); if (ENG.active) ENG.stop(); LB.startedAt = 0; lbLoad(p, false); };
      $('#lj-s', bg).onchange = e => e.target.value && go(pageOf(+e.target.value, 1));
      $('#lj-j', bg).onchange = e => e.target.value && go(+e.target.value);
      $('#lj-go', bg).onclick = () => go(+$('#lj-p', bg).value || 1);
    });
}
/* toucher un mot : s'il n'est pas encore récité, on part de là ; sinon on voit ce qui a été dit */
document.addEventListener('click', e => {
  const w = e.target.closest('#lb-body .rw'); if (!w) return;
  e.stopPropagation(); e.preventDefault();
  const i = +w.dataset.wi, inf = ENG.info[i];
  if (inf && inf.st !== 0) { const r = w.getBoundingClientRect(); return showWordResult(i, r.left + r.width / 2, r.bottom); }
  closePop(); ENG.startAt(i); lbDraw();
  if (!ENG.active) { ENG.start(); }
  toast(T('Récite à partir de ce mot','سمّع من هذه الكلمة'));
}, true);
window.addEventListener('resize', () => { if ($('#lb-body')) { clearTimeout(LB.rz); LB.rz = setTimeout(lbSize, 150); } });

Object.assign(ACT, {
  lbMic: () => { ENG.toggle(); const b = $('#eng-mic'); b && b.classList.toggle('on', ENG.active); lbTimer(); lbStatus(); },
  lbHide: () => { const i = LB_HIDE.findIndex(h => h[0] === lbHide()); const n = LB_HIDE[(i + 1) % LB_HIDE.length]; S.lbHide = n[0]; saveS(); $('#lb-root').dataset.hide = n[0]; $('#lb-hide').innerHTML = `${ic(n[3])}<span class="lbl"> ${T(n[1], n[2])}</span>`; },
  lbPage: t => { const d = +t.dataset.d; if (ENG.active) ENG.stop(); LB.startedAt = 0; lbLoad(LB.p + d, false); },
  lbJump: () => lbJumpSheet(),
  lbHint: () => { if (ENG.needLocate) return toast(T('Commence d\'abord à réciter, ou touche un mot','ابدأ التلاوة أولًا أو المس كلمة')); const i = ENG.hint(); if (i != null) { ENG.revealIdx.add(i); lbDraw(); } },
  lbRelocate: () => { ENG.relocate(); lbDraw(); toast(T('Récite d\'où tu veux : je retrouve l\'endroit','سمّع من حيث شئت: سأجد الموضع')); if (!ENG.active) ACT.lbMic(); },
  lbReset: () => { const on = ENG.active; if (on) ENG.stop(); LB.startedAt = 0; lbLoad(LB.p, false); },
  lbAyah: t => { const [s, a] = t.dataset.ref.split(':').map(Number); const idx = ENG.words.map((w, i) => w.s === s && w.ay === a ? i : -1).filter(i => i >= 0); const show = idx.some(i => !ENG.revealIdx.has(i)); idx.forEach(i => show ? ENG.revealIdx.add(i) : ENG.revealIdx.delete(i)); lbDraw(); },
});
