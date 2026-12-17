/* ================= HIFZ : objectif quotidien d'apprentissage + cartes de récitation ================= */
/* unités = demi-pages du Mushaf de Médine (0 = 1re moitié de la page 1 … 1207 = 2de moitié de la page 604) */
const GOAL_MAX_U = 1207;
function pageRefs(p) {
  const { from, to } = pageRange(p); const out = [];
  for (let s = from[0]; s <= to[0]; s++) { const a0 = s === from[0] ? from[1] : 1, a1 = s === to[0] ? to[1] : (SURAHS[s - 1]?.count || 0); for (let a = a0; a <= a1; a++) out.push([s, a]); }
  return out;
}
function unitRefs(u) { const r = pageRefs((u >> 1) + 1), m = Math.ceil(r.length / 2); return u & 1 ? r.slice(m) : r.slice(0, m); }
const unitsRefs = (u0, u1) => { const out = []; for (let u = u0; u <= u1; u++) out.push(...unitRefs(u)); return out; };
const goalN = g => Math.max(1, Math.round((g.pages || 1) * 2));
const goalFinished = g => g.dir === 'back' ? g.ptr < 0 : g.ptr > GOAL_MAX_U;
function goalSpan(g, ptr) {
  const n = goalN(g);
  return g.dir === 'back' ? [Math.max(0, ptr - n + 1), ptr] : [ptr, Math.min(GOAL_MAX_U, ptr + n - 1)];
}
function goalToday() {
  const g = P.goal; if (!g) return null;
  g.days = g.days || {};
  let d = g.days[today()];
  if (!d) {
    if (goalFinished(g)) return { finished:true };
    const [u0, u1] = goalSpan(g, g.ptr);
    d = g.days[today()] = { u0, u1, done:false, extra:0 };
    const ks = Object.keys(g.days).sort(); while (ks.length > 90) delete g.days[ks.shift()];
    saveP();
  }
  const refs = unitsRefs(d.u0, d.u1);
  const learned = refs.filter(([s, a]) => P.srs[`${s}:${a}`]).length;
  if (!d.done && learned >= refs.length) {
    d.done = true; g.ptr = g.dir === 'back' ? d.u0 - 1 : d.u1 + 1; g.total = (g.total || 0) + (d.u1 - d.u0 + 1); saveP();
  }
  return { ...d, refs, learned, total:refs.length };
}
function goalStreak() {
  const days = P.goal?.days || {}; let n = 0, d = today();
  if (!days[d]?.done) d = addDays(d, -1);
  while (days[d]?.done) { n++; d = addDays(d, -1); }
  return n;
}
function unitsLabel(u0, u1) {
  const p0 = (u0 >> 1) + 1, p1 = (u1 >> 1) + 1;
  const half = (u0 & 1) || !(u1 & 1);
  return `${p0 === p1 ? T('Page','الصفحة') + ' ' + p0 : T('Pages','الصفحات') + ' ' + p0 + '–' + p1}${half ? ' (' + (u0 === u1 ? (u0 & 1 ? T('2ᵉ moitié','النصف الثاني') : T('1ʳᵉ moitié','النصف الأول')) : T('demi-pages','أنصاف صفحات')) + ')' : ''}`;
}
function refsLabel(refs) {
  const g = []; refs.forEach(([s, a]) => { const l = g[g.length - 1]; if (l && l.s === s) l.to = a; else g.push({ s, from:a, to:a }); });
  return g.map(x => `${esc(surahName(x.s))} ${x.from}${x.to !== x.from ? '–' + x.to : ''}`).join(' · ');
}
function goalEta(g) {
  const left = g.dir === 'back' ? g.ptr + 1 : GOAL_MAX_U - g.ptr + 1;
  const days = Math.ceil(Math.max(0, left) / goalN(g));
  return { days, date: addDays(today(), Math.max(0, days - 1)) };
}
const fmtDate = ds => new Date(ds + 'T12:00:00').toLocaleDateString(S.lang === 'ar' ? 'ar' : 'fr-FR', { day:'numeric', month:'long', year:'numeric' });

/* ---------- carte « Objectif du jour » (tableau de bord Hifz) ---------- */
function hifzGoalHtml() {
  const g = P.goal;
  if (!g) return `<div class="card goal-card goal-empty"><div class="goal-ic">🎯</div><div style="flex:1;min-width:220px"><div class="h3">${T('Objectif quotidien d\'apprentissage','هدف الحفظ اليومي')}</div>
    <p class="small muted" style="margin-top:6px">${T('Choisis la page où tu commences à apprendre (par exemple juste après ce que tu révises déjà) et ton rythme, par exemple 2 pages par jour. Chaque jour, Nour te prépare ta portion, te guide pour l\'apprendre, puis la met en révision et dans tes cartes de récitation.','اختر الصفحة التي تبدأ منها الحفظ (مثلًا بعد ما تراجعه) وإيقاعك، مثلًا صفحتين يوميًا. كل يوم يحضّر لك نور حصّتك ويرشدك لحفظها ثم يضعها في المراجعة والبطاقات.')}</p></div>
    <button class="btn primary" data-act="goalSet">${ic('target')} ${T('Définir mon objectif','حدّد هدفي')}</button></div>`;
  const t = goalToday();
  if (t.finished) return `<div class="card goal-card"><div class="goal-ic">🏆</div><div style="flex:1"><div class="h3">${T('Objectif terminé, mâ shâ\' Allâh !','اكتمل الهدف، ما شاء الله!')}</div><p class="small muted">${T('Tu as parcouru toute la portion prévue. Continue de réviser au micro et avec tes cartes de récitation.','أتممت الحصّة المقررة. واصل المراجعة بالبطاقات والميكروفون.')}</p></div><button class="btn" data-act="goalSet">${ic('target')} ${T('Nouvel objectif','هدف جديد')}</button></div>`;
  const pct = t.total ? Math.round(t.learned / t.total * 100) : 0, st = goalStreak(), eta = goalEta(g);
  const p0 = (t.u0 >> 1) + 1;
  const hist = Array.from({ length:14 }, (_, i) => { const d = addDays(today(), i - 13); const x = g.days[d]; return `<i class="${x?.done ? 'ok' : x ? 'part' : ''} ${d === today() ? 'td' : ''}" title="${d}"></i>`; }).join('');
  return `<div class="card goal-card ${t.done ? 'done' : ''}">
    <div class="goal-top"><div class="goal-ic">${t.done ? '✅' : '🎯'}</div>
      <div style="flex:1;min-width:0"><div class="tiny muted goal-k">${T('Objectif du jour','هدف اليوم')}${t.extra ? ' · ' + T('bonus','إضافي') + ' ' + t.extra : ''}</div>
        <div class="h3">${unitsLabel(t.u0, t.u1)}</div><div class="small muted" dir="auto">${refsLabel(t.refs)}</div></div>
      ${st ? `<span class="goal-streak" title="${T('jours d\'affilée','أيام متتالية')}">🔥 ${st}</span>` : ''}
      <button class="btn icon ghost" data-act="goalSet" title="${T('Modifier l\'objectif','تعديل الهدف')}">${ic('sliders')}</button></div>
    <div class="row" style="gap:10px;margin:12px 0 6px"><div class="progress" style="flex:1"><i style="width:${pct}%"></i></div><b class="small">${t.learned}/${t.total} ${T('versets','آية')}</b></div>
    <div class="row wrap" style="margin-top:12px">
      ${t.done ? `<span class="goal-ok">${ic('check')} ${T('Objectif atteint, bârak Allâhu fîk !','تحقق الهدف، بارك الله فيك!')}</span><button class="btn" data-act="goalBonus">${ic('plus')} ${T('Apprendre la suite (bonus)','احفظ المزيد (إضافي)')}</button>`
        : `<button class="btn primary" data-act="go" data-href="#/hifz/goal">${ic('layers')} ${t.learned ? T('Continuer','تابع') : T('Apprendre ma portion','احفظ حصّتي')}</button><button class="btn" data-act="goalKnown" title="${T('Tu l\'as appris autrement (avec ton professeur…)','حفظتها بطريقة أخرى (مع شيخك…)')}">${ic('check')} ${T('Je la connais déjà','أحفظها مسبقًا')}</button>`}
      <button class="btn ghost" data-act="go" data-href="#/mushaf/${p0}">${ic('book')} ${T('Voir dans le Mushaf','في المصحف')}</button>
    </div>
    <div class="goal-foot"><div class="goal-hist" title="${T('14 derniers jours','آخر ١٤ يومًا')}">${hist}</div>
      <span class="tiny muted">${T('Rythme','الإيقاع')} : ${g.pages} ${T(g.pages > 1 ? 'pages/jour' : 'page/jour','صفحة/يوم')} · ${T('fin prévue','الختم المتوقع')} : ${fmtDate(eta.date)} (${eta.days} ${T('j','ي')})</span></div>
  </div>`;
}

/* ---------- réglage de l'objectif ---------- */
function srsPages() { const ps = new Set(); Object.keys(P.srs).forEach(k => { const [s, a] = k.split(':').map(Number); ps.add(pageOf(s, a)); }); return [...ps].sort((a, b) => a - b); }
function goalSheet() {
  const g = P.goal || { pages:2, dir:'fwd' };
  const ps = srsPages();
  const sugF = ps.length ? Math.min(604, ps[ps.length - 1] + 1) : 1, sugB = ps.length ? Math.max(1, ps[0] - 1) : 604;
  const curPage = P.goal ? (Math.max(0, Math.min(GOAL_MAX_U, P.goal.ptr)) >> 1) + 1 : (P.lastRead ? pageOf(P.lastRead.s, P.lastRead.a) : 1);
  const rates = [0.5, 1, 2, 3, 5];
  muSheet(T('Mon objectif d\'apprentissage','هدف الحفظ'), `
    <label class="mu-lab">${T('Je commence à apprendre à partir de','أبدأ الحفظ من')}</label>
    <div class="row"><span class="small muted">${T('Page','الصفحة')}</span><input class="input" id="gs-p" type="number" min="1" max="604" value="${curPage}" style="width:96px"><select class="select" id="gs-s" style="flex:1;min-width:0"><option value="">${T('ou choisir une sourate…','أو اختر سورة…')}</option>${surahOptions(0)}</select></div>
    <div class="small muted" id="gs-pinfo" style="margin-top:6px" dir="auto"></div>
    ${ps.length ? `<div class="row wrap" style="margin-top:8px"><button class="chip" data-gs="${sugF}">${T('Juste après ce que je révise','بعد ما أراجعه مباشرة')} · p. ${sugF}</button></div>` : ''}
    <label class="mu-lab">${T('Sens','الاتجاه')}</label>
    <div class="mu-seg" id="gs-dir"><button data-v="fwd" class="${g.dir !== 'back' ? 'on' : ''}">${T('Vers la fin (pages croissantes)','نحو آخر المصحف')}</button><button data-v="back" class="${g.dir === 'back' ? 'on' : ''}">${T('Vers le début (ex. Juz ʿAmma)','نحو أوله (مثل جزء عمّ)')}</button></div>
    <label class="mu-lab">${T('Rythme : pages par jour','الإيقاع: صفحات في اليوم')}</label>
    <div class="mu-seg" id="gs-rate">${rates.map(r => `<button data-v="${r}" class="${+g.pages === r ? 'on' : ''}">${r === 0.5 ? '½' : r}</button>`).join('')}</div>
    <div class="row" style="margin-top:8px"><span class="small muted">${T('Autre','غير ذلك')}</span><input class="input" id="gs-n" type="number" min="0.5" max="20" step="0.5" value="${g.pages}" style="width:96px"><span class="small muted">${T('pages / jour','صفحات / يوم')}</span></div>
    <div class="goal-est" id="gs-est"></div>
    <label class="mu-lab">${T('Ce que je connais déjà (facultatif)','ما أحفظه مسبقًا (اختياري)')}</label>
    <p class="tiny muted" style="margin-bottom:8px">${T('Ces pages seront ajoutées à tes révisions et à tes cartes de récitation, réparties sur deux semaines pour ne pas tout avoir le même jour.','ستُضاف هذه الصفحات إلى مراجعتك وبطاقاتك موزّعةً على أسبوعين.')}</p>
    <div class="row"><span class="small muted">${T('de la page','من الصفحة')}</span><input class="input" id="gs-k0" type="number" min="1" max="604" placeholder="—" style="width:84px"><span class="small muted">${T('à','إلى')}</span><input class="input" id="gs-k1" type="number" min="1" max="604" placeholder="—" style="width:84px"></div>
    <button class="btn primary" id="gs-save" style="width:100%;margin-top:20px">${ic('check')} ${T('Enregistrer mon objectif','احفظ هدفي')}</button>
    ${P.goal ? `<button class="btn ghost" data-act="goalDel" style="width:100%;margin-top:8px;color:var(--danger)">${T('Supprimer l\'objectif','حذف الهدف')}</button>` : ''}`,
    bg => {
      let dir = g.dir === 'back' ? 'back' : 'fwd';
      const pIn = $('#gs-p', bg), nIn = $('#gs-n', bg);
      const upd = () => {
        const p = Math.max(1, Math.min(604, +pIn.value || 1)), n = Math.max(0.5, Math.min(20, +nIn.value || 1));
        const r = pageRefs(p); $('#gs-pinfo', bg).textContent = r.length ? refsLabel([r[0], r[r.length - 1]]).replace(/ · /, ' → ') : '';
        const tmp = { pages:n, dir, ptr: dir === 'back' ? (p - 1) * 2 + 1 : (p - 1) * 2 }; const e = goalEta(tmp);
        $('#gs-est', bg).innerHTML = `${ic('clock')} ${T(`À ce rythme : ${e.days} jours, jusqu'au ${fmtDate(e.date)}`, `بهذا الإيقاع: ${e.days} يومًا، حتى ${fmtDate(e.date)}`)} ${T(dir === 'back' ? '(page 1)' : '(fin du Coran)', dir === 'back' ? '(الصفحة ١)' : '(ختم المصحف)')}`;
        $$('#gs-rate button', bg).forEach(b => b.classList.toggle('on', +b.dataset.v === n));
      };
      pIn.oninput = upd; nIn.oninput = upd;
      $('#gs-s', bg).onchange = e => { if (e.target.value) { pIn.value = pageOf(+e.target.value, 1); upd(); } };
      $$('[data-gs]', bg).forEach(b => b.onclick = () => { pIn.value = b.dataset.gs; upd(); });
      $$('#gs-dir button', bg).forEach(b => b.onclick = () => { dir = b.dataset.v; $$('#gs-dir button', bg).forEach(x => x.classList.toggle('on', x === b)); upd(); });
      $$('#gs-rate button', bg).forEach(b => b.onclick = () => { nIn.value = b.dataset.v; upd(); });
      $('#gs-save', bg).onclick = () => {
        const p = Math.max(1, Math.min(604, +pIn.value || 1)), n = Math.max(0.5, Math.min(20, Math.round((+nIn.value || 1) * 2) / 2));
        const old = P.goal || {};
        const days = old.days || {}; if (days[today()] && !days[today()].done) delete days[today()];
        P.goal = { pages:n, dir, ptr: dir === 'back' ? (p - 1) * 2 + 1 : (p - 1) * 2, start:p, days, total: old.total || 0, since: old.since || today() };
        const k0 = +$('#gs-k0', bg).value, k1 = +$('#gs-k1', bg).value; let added = 0;
        if (k0 && k1) added = addKnownPages(Math.min(k0, k1), Math.max(k0, k1));
        saveP(); bg.remove();
        toast(T('Objectif enregistré','حُفظ الهدف') + (added ? ` · ${added} ${T('versets ajoutés aux révisions','آية أضيفت إلى المراجعة')}` : ''));
        route();
      };
      upd();
    });
}
function addKnownPages(p0, p1) {
  let n = 0, i = 0;
  for (let p = Math.max(1, p0); p <= Math.min(604, p1); p++) for (const [s, a] of pageRefs(p)) {
    const k = `${s}:${a}`; if (P.srs[k]) continue;
    P.srs[k] = { ef:2.5, int:4, reps:1, due:addDays(today(), 1 + (i++ % 14)), lapses:0, added:today(), known:true }; n++;
  }
  saveP(); return n;
}

/* ---------- apprendre la portion du jour : par morceaux de 8 versets max ---------- */
async function hifzGoal(el) {
  const t = goalToday();
  if (!t || t.finished) { location.hash = '#/hifz'; return; }
  const miss = t.refs.filter(([s, a]) => !P.srs[`${s}:${a}`]);
  if (!miss.length) return goalDoneView(el, t);
  const [s, a0] = miss[0]; let a1 = a0;
  for (let i = 1; i < miss.length && miss[i][0] === s && miss[i][1] === a1 + 1 && a1 - a0 < 7; i++) a1 = miss[i][1];
  await hifzLearn(el, s, a0, a1);
  if (H.learn) { H.learn.goal = { learned:t.learned, total:t.total }; renderLearn(); }
}
function goalAfterChunk() {
  const t = goalToday();
  if (t && t.done) { location.hash = '#/hifz/goal'; route(); return; }
  toast(T('Partie apprise ✓ On continue…','أُنجز جزء ✓ نواصل…'));
  hifzGoal(VIEW());
}
function goalDoneView(el, t) {
  const fresh = fcSession().fresh;
  el.innerHTML = `<div class="view-inner fade" style="max-width:720px"><div class="card empty goal-done">
    <div class="big">🎉</div><div class="h2">${T('Objectif du jour atteint !','تحقق هدف اليوم!')}</div>
    <p class="muted" style="margin:8px 0 4px">${unitsLabel(t.u0, t.u1)} · ${t.total} ${T('versets','آية')}</p><p class="small muted" dir="auto">${refsLabel(t.refs)}</p>
    ${goalStreak() > 1 ? `<p style="margin-top:10px">🔥 ${goalStreak()} ${T('jours d\'affilée','أيام متتالية')}</p>` : ''}
    <p class="small muted" style="margin:14px 0 18px">${T('Ces versets sont maintenant dans tes révisions. Pour bien les ancrer, récite-les avec les cartes de récitation.','هذه الآيات الآن في مراجعتك. لتثبيتها راجعها بالبطاقات.')}</p>
    <div class="row wrap" style="justify-content:center"><button class="btn primary" data-act="go" data-href="#/hifz/cards">${ic('mic')} ${T('Cartes de récitation','بطاقات التسميع')}${fresh ? ' · ' + fresh : ''}</button><button class="btn" data-act="goalBonus">${ic('plus')} ${T('Apprendre la suite (bonus)','احفظ المزيد')}</button><button class="btn ghost" data-act="go" data-href="#/hifz">${T('Retour','رجوع')}</button></div>
  </div></div>`;
}

/* ================= CARTES DE RÉCITATION : on voit le début, on complète à voix haute ================= */
const FC_TYPES = {
  err:   { fr:'Mes erreurs', ar:'أخطائي', q:['Reprends là où tu t\'étais trompé','استأنف من موضع خطئك'] },
  suite: { fr:'Compléter le verset', ar:'أكمل الآية', q:['Complète le verset à voix haute','أكمل الآية بصوتك'] },
  next:  { fr:'Verset suivant', ar:'الآية التالية', q:['Récite le verset qui suit','سمّع الآية التالية'] },
  page:  { fr:'Début de page', ar:'بداية الصفحة', q:['Récite le premier verset de cette page','سمّع أول آية في هذه الصفحة'] },
};
const fcTypes = () => { const t = (S.fcTypes || []).filter(k => FC_TYPES[k]); return t.length ? t : ['err','suite','next','page']; };
/* versets où une faute a été enregistrée (révision, récitation, cartes) : mot fautif le plus ancien de chaque verset */
function fcErrAyahs() {
  const m = {};
  Object.entries(P.weak || {}).forEach(([k, v]) => { if (v.err * 2 - v.ok <= 0) return; const [s, a, wi] = k.split(':').map(Number); const key = `${s}:${a}`; if (!m[key] || wi < m[key].wi) m[key] = { wi, score:(m[key]?.score || 0) + v.err * 2 - v.ok }; else m[key].score += v.err * 2 - v.ok; });
  return m;
}
const FC_GIVEN = { one:['1er mot','الكلمة الأولى'], few:['Quelques mots','بضع كلمات'], half:['La moitié','النصف'], mix:['Mélangé','متنوّع'] };
function fcGivenN(nw) {
  let g = S.fcGiven || 'mix'; if (g === 'mix') g = ['one', 'few', 'few', 'half'][Math.floor(Math.random() * 4)];
  if (nw <= 2) return 1;
  return g === 'one' ? 1 : g === 'half' ? Math.max(1, Math.floor(nw / 2)) : Math.min(4, Math.max(2, Math.round(nw / 4)));
}
function fcPool() {
  const types = new Set(fcTypes()), out = [], pages = new Set();
  const keys = Object.keys(P.srs).map(k => k.split(':').map(Number)).sort((x, y) => x[0] - y[0] || x[1] - y[1]);
  if (types.has('err')) Object.keys(fcErrAyahs()).forEach(k => out.push('err|' + k));
  for (const [s, a] of keys) {
    const k = `${s}:${a}`;
    if (types.has('suite')) out.push('suite|' + k);
    if (types.has('next') && P.srs[`${s}:${a + 1}`]) out.push('next|' + k);
    if (types.has('page')) { const p = pageOf(s, a); const [ps, pa] = PAGE_START[p - 1]; if (ps === s && pa === a) pages.add(p); }
  }
  pages.forEach(p => out.push('page|' + p));
  return out;
}
function fcSession() {
  P.fc = P.fc || {};
  const pool = fcPool();
  const errs = fcErrAyahs();
  /* une carte « erreur » est due tant que la faute n'est pas corrigée (une fois par jour au plus) */
  const due = pool.filter(id => id.startsWith('err|') ? P.fc[id]?.last !== today() : (P.fc[id] && P.fc[id].due <= today()))
    .sort((x, y) => (y.startsWith('err|') - x.startsWith('err|')) || ((errs[y.split('|')[1]]?.score || 0) - (errs[x.split('|')[1]]?.score || 0)) || ((P.srs[y.split('|')[1]]?.lapses || 0) - (P.srs[x.split('|')[1]]?.lapses || 0)));
  const newToday = Object.entries(P.fc).filter(([id, c]) => c.added === today() && FC_TYPES[id.split('|')[0]]).length;
  const quota = Math.max(0, (S.fcNew || 20) - newToday);
  const freshAll = pool.filter(id => !P.fc[id] && !id.startsWith('err|'));
  return { due, fresh: Math.min(quota, freshAll.length), freshAll, pool };
}
function hifzCardsHtml() {
  const f = fcSession(), types = fcTypes();
  const n = f.due.length + f.fresh;
  return `<div class="card fc-dash"><div class="row" style="justify-content:space-between;gap:10px;flex-wrap:wrap"><div style="flex:1;min-width:220px"><div class="h3">🎙️ ${T('Cartes de récitation','بطاقات التسميع')}</div>
      <div class="small muted" style="margin-top:4px">${T('La carte te donne le début (d\'un verset, du verset précédent ou d\'une page) : tu complètes à voix haute, le micro vérifie. Les cartes reviennent au bon moment.','تعطيك البطاقة البداية (آية أو الآية السابقة أو صفحة) فتكمل بصوتك ويتحقق الميكروفون. تعود البطاقات في الوقت المناسب.')}</div></div>
    <div class="row" style="gap:14px"><div class="fc-num"><b style="color:#6aa8ff">${f.due.length}</b><span class="tiny muted">${T('à revoir','للمراجعة')}</span></div><div class="fc-num"><b style="color:var(--gold)">${f.fresh}</b><span class="tiny muted">${T('nouvelles','جديدة')}</span></div></div></div>
    ${Object.keys(fcErrAyahs()).length ? `<div class="fc-errnote">${ic('alert')} ${T(`${Object.keys(fcErrAyahs()).length} verset(s) avec des fautes : ils passent en premier`, `${Object.keys(fcErrAyahs()).length} آية فيها أخطاء: تأتي أولًا`)}</div>` : ''}
    <div class="row wrap" style="margin:14px 0 4px;gap:6px">${Object.entries(FC_TYPES).map(([k, t]) => `<button class="chip ${types.includes(k) ? 'on' : ''}" data-act="fcType" data-k="${k}">${S.lang === 'ar' ? t.ar : t.fr}</button>`).join('')}</div>
    <div class="row wrap" style="margin-top:10px;gap:6px"><span class="small muted">${T('Début donné','البداية المعطاة')} :</span>${Object.entries(FC_GIVEN).map(([k, l]) => `<button class="chip ${(S.fcGiven || 'mix') === k ? 'on' : ''}" data-act="fcGiven" data-k="${k}">${T(...l)}</button>`).join('')}</div>
    <div class="row wrap" style="margin-top:12px;justify-content:space-between">
      <button class="btn primary" data-act="go" data-href="#/hifz/cards" ${n ? '' : 'disabled'}>${ic('mic')} ${T('Commencer','ابدأ')}${n ? ' · ' + n : ''}</button>
      <label class="small muted row" style="gap:6px">${T('Nouvelles cartes / jour','بطاقات جديدة / يوم')}<select class="select" id="fc-new" style="padding:6px 8px">${[10, 20, 30, 50, 100].map(x => `<option ${x === (S.fcNew || 20) ? 'selected' : ''}>${x}</option>`).join('')}</select></label></div>
    ${!f.pool.length ? `<p class="tiny muted" style="margin-top:8px">${T('Les cartes sont créées à partir des versets de ton programme : apprends ou ajoute des versets pour en avoir.','تُنشأ البطاقات من آيات برنامجك: احفظ أو أضف آيات لتظهر.')}</p>` : ''}
  </div>`;
}
const FC = { queue:[], cur:null, done:0, total:0, stats:[0, 0, 0, 0], revealed:false, hintMode:false, res:null, endA:0, ref:'' };
async function hifzCards(el) {
  const f = fcSession();
  const errQ = f.due.filter(id => id.startsWith('err|')), dueQ = f.due.filter(id => !id.startsWith('err|'));
  FC.queue = [...errQ, ...shuffle(dueQ), ...shuffle(f.freshAll).slice(0, f.fresh)];
  FC.done = 0; FC.total = FC.queue.length; FC.stats = [0, 0, 0, 0];
  if (!FC.total) { el.innerHTML = `<div class="view-inner fade"><div class="card empty"><div class="big">🎙️</div><div class="h3">${T('Aucune carte pour aujourd\'hui','لا بطاقات اليوم')}</div><p class="muted" style="margin:8px 0 16px">${T('Tout est à jour. Reviens demain, ou apprends de nouveaux versets.','كل شيء محدَّث. عد غدًا أو احفظ آيات جديدة.')}</p><button class="btn primary" data-act="go" data-href="#/hifz">${T('Retour','رجوع')}</button></div></div>`; return; }
  el.innerHTML = `<div class="view-inner fade" style="max-width:920px" id="fc-stage"></div>`;
  fcShow();
}
const fcPlain = (raw, s, a, n) => { let w = engWordsFrom(raw, s, a); if (n) w = w.slice(-n); return w.map(x => esc(x.t)).join(' '); };
function fcDraw() {
  const z = $('#fc-z'); if (!z) return;
  setWordsHtml(z, engWordsHtml(FC.revealed ? 'none' : (FC.hintMode ? 'hint' : 'blind'), FC.revealed) + endMark(FC.endA));
  $$('.rw', z).forEach((w, i) => w.classList.toggle('given', i < (FC.given || 0)));
  followNext(z); const nr = $('#fc-rules'); if (nr) nr.innerHTML = nextRulesHtml();
}
async function fcShow() {
  const st = $('#fc-stage'); if (!st) return;
  if (!FC.queue.length) { if (ENG.active) ENG.stop(); return fcEnd(st); }
  const id = FC.cur = FC.queue[0]; FC.revealed = false; FC.hintMode = false; FC.res = null; FC.given = 0;
  const [type, key] = id.split('|');
  let s, a, prompt = '', given = 0;
  try {
    if (type === 'page') {
      const p = +key; [s, a] = PAGE_START[p - 1];
      const d = await api.surah(s); FC.words = engWordsFrom(d.ayahs[a - 1].raw, s, a);
      prompt = `<div class="fc-big">${T('Page','الصفحة')} ${p}</div><div class="small muted">${T('Juz','الجزء')} ${d.ayahs[a - 1].juz}${a === 1 ? ' · ' + T('début de','بداية') + ' ' + esc(surahName(s)) : ''}</div>`;
    } else {
      const [s0, a0] = key.split(':').map(Number); const d = await api.surah(s0);
      if (type === 'err') {
        s = s0; a = a0; FC.words = engWordsFrom(d.ayahs[a - 1].raw, s, a);
        const e = fcErrAyahs()[key]; given = Math.max(0, Math.min(FC.words.length - 1, (e?.wi || 1) - 1));
        const bad = e ? P.weak[`${key}:${e.wi}`] : null;
        prompt = `<div class="fc-ref">${esc(surahName(s))} ${key}</div>` + (bad ? `<div class="fc-errnote">${ic('alert')} ${T('Faute enregistrée sur','خطأ مسجَّل في')} <b class="ar-inline">${esc(bad.t)}</b>${bad.said ? ` · ${T('tu avais dit','قلتَ')} <span class="ar-inline">${esc(bad.said)}</span>` : ''}</div>` : '') + (!given && a > 1 ? `<div class="context">… ${fcPlain(d.ayahs[a - 2].raw, s, a - 1, 6)}</div>` : '');
      } else if (type === 'next') {
        s = s0; a = a0 + 1; FC.words = engWordsFrom(d.ayahs[a - 1].raw, s, a);
        prompt = `<div class="fc-ref">${esc(surahName(s0))} ${key}</div><div class="fc-q">${fcPlain(d.ayahs[a0 - 1].raw, s0, a0)} ${endMark(a0)}</div>`;
      } else {
        s = s0; a = a0; FC.words = engWordsFrom(d.ayahs[a - 1].raw, s, a);
        given = fcGivenN(FC.words.length);
        prompt = `<div class="fc-ref">${esc(surahName(s))} ${key}</div>` + (a > 1 ? `<div class="context">… ${fcPlain(d.ayahs[a - 2].raw, s, a - 1, 6)}</div>` : '');
      }
    }
  } catch (e) { st.innerHTML = errorBox(e); return; }
  FC.endA = a; FC.ref = `${s}:${a}`;
  const t = FC_TYPES[type], isNew = !P.fc[id];
  st.innerHTML = `
    <div class="row" style="justify-content:space-between;margin-bottom:12px"><button class="btn ghost" data-act="go" data-href="#/hifz">${ic('back','flip')} ${T('Quitter','خروج')}</button><span class="small muted">${FC.done} ${T('faites','تمت')} · ${FC.queue.length} ${T('restantes','متبقية')}</span></div>
    <div id="mic-warn"></div>
    <div class="progress" style="margin-bottom:16px"><i style="width:${FC.total ? FC.done / FC.total * 100 : 0}%"></i></div>
    <div class="card hifz-stage fc-voice ${isNew ? 'new' : ''}">
      <div class="fc-type">${S.lang === 'ar' ? t.ar : t.fr}${isNew ? ` · <b>${T('nouvelle','جديدة')}</b>` : ''}</div>
      <div class="fc-qt">${T(...t.q)}</div>
      <div class="fc-prompt">${prompt}</div>
      <div class="rec-text ${hideStyleClass()}" id="fc-z" style="margin-top:12px"></div>
      ${recLegendHtml()}
      <p class="small muted" id="fc-help">${given ? T('Le début est affiché : appuie sur le micro et continue (tu peux reprendre depuis le début).','البداية ظاهرة: اضغط على الميكروفون وأكمل (يمكنك البدء من أول الآية).') : T('Appuie sur le micro et récite de mémoire.','اضغط على الميكروفون وسمّع من حفظك.')}</p>
      <div class="dock"><div class="dock-rules" id="fc-rules"></div><div class="dock-heard" id="dock-heard"></div><div class="dock-row"><div class="acts" id="fc-actions">
        <button class="btn" data-act="fcHint" title="${T('Indice (1ʳᵉ lettre)','تلميح (الحرف الأول)')}">${ic('bulb')}<span class="lbl"> ${T('Indice','تلميح')}</span></button>
        <button class="btn" data-act="fcWord">${T('Mot suivant','الكلمة التالية')}</button>
        <button class="btn primary" data-act="fcReveal">${ic('eye')} ${T('Révéler','اكشف')}</button>
      </div>${micBtnHtml()}</div></div>
      <div id="fc-res"></div><div id="fc-grade"></div>
    </div>`;
  micWarning(false);
  ENG.revealIdx = new Set();
  ENG.setWords(FC.words, { ctx:{ s, a }, first: a === 1, onRender: fcDraw, onComplete: res => { FC.res = res; fcResult(res); } });
  if (given) {   /* les premiers mots sont donnés : ils comptent comme déjà dits */
    for (let i = 0; i < given && i < ENG.info.length; i++) { ENG.info[i] = { st:1, heard:[] }; ENG.revealIdx.add(i); }
    FC.given = given;
    ENG.ptr = given; while (ENG.ptr < ENG.words.length && !ENG.words[ENG.ptr].n) ENG.ptr++;
    ENG.base = cloneInfo(ENG.info); ENG.basePtr = ENG.ptr; ENG.render();
  }
  requestAnimationFrame(() => fitToScreen($('#fc-z'), 40));
  const nx = FC.queue[1]; if (nx) { const k = nx.split('|')[1]; const s2 = nx.startsWith('page|') ? PAGE_START[+k - 1][0] : +k.split(':')[0]; api.surah(s2).catch(() => {}); }
}
function fcResult(res) {
  FC.revealed = true; if (ENG.active) ENG.stop(); fcDraw();
  const c = P.fc[FC.cur] || { ef:2.5, int:0, reps:0 }, sug = suggestGrade(res);
  const lbl = g => g === 0 ? T('bientôt','قريبًا') : nextInterval(c, g) + T(' j',' ي');
  $('#fc-actions').innerHTML = `<button class="btn" data-act="fcRetry">${ic('repeat')} ${T('Recommencer','أعد')}</button><button class="btn" data-act="playRef" data-ref="${FC.ref}">${ic('volume')} ${T('Écouter','استمع')}</button>`;
  $('#fc-help').textContent = res ? (res.err ? T('Des fautes ont été repérées. Note-toi :','وُجدت أخطاء. قيّم نفسك:') : T('Bravo ! Note-toi :','أحسنت! قيّم نفسك:')) : T('Comment ça s\'est passé ?','كيف كان الأداء؟');
  $('#fc-res').innerHTML = res ? `<div style="margin-top:12px">${resultSummary(res)}</div>${res.err || res.fixed ? `<p class="tiny muted" style="margin-top:6px">${T('Les fautes sont gardées : ce verset reviendra dans « Mes erreurs » jusqu\'à ce qu\'il soit juste.','الأخطاء محفوظة: ستعود هذه الآية في «أخطائي» حتى تصحّ.')}</p>` : ''}` : '';
  $('#fc-grade').innerHTML = `<div class="grade fade">${[[0, T('Oublié','نسيت')], [1, T('Difficile','صعب')], [2, T('Bien','جيد')], [3, T('Facile','سهل')]].map(([g, l]) => `<button class="g${g} ${sug === g ? 'sugg' : ''}" data-act="fcGrade" data-g="${g}">${l}<small>${lbl(g)}${sug === g ? ' · ' + T('suggéré','مقترح') : ''}</small></button>`).join('')}</div>`;
}
function fcGrade(g) {
  if (!FC.cur) return; P.fc = P.fc || {};
  const id = FC.cur; const c = P.fc[id] || (P.fc[id] = { ef:2.5, int:0, reps:0, lapses:0, added:today() });
  const q = [1, 3, 4, 5][g];
  if (q < 3) { c.reps = 0; c.int = 0; c.lapses++; c.due = today(); }
  else { c.int = nextInterval(c, g); c.reps++; c.due = addDays(today(), c.int); }
  c.ef = Math.max(1.3, c.ef + 0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)); c.last = today();
  saveP(); logActivity();
  FC.stats[g]++; FC.queue.shift();
  if (id.startsWith('err|') && g > 0) c.due = today();
  if (g === 0) FC.queue.splice(Math.min(FC.queue.length, 4), 0, id); else FC.done++;
  fcShow();
}
function fcEnd(st) {
  const [a, b, c, d] = FC.stats;
  st.innerHTML = `<div class="card empty"><div class="big">🌟</div><div class="h2">${T('Session terminée !','انتهت الجلسة!')}</div>
    <div class="row" style="justify-content:center;gap:18px;margin:16px 0"><div class="fc-num"><b style="color:var(--danger)">${a}</b><span class="tiny muted">${T('oubliées','منسية')}</span></div><div class="fc-num"><b style="color:var(--gold)">${b}</b><span class="tiny muted">${T('difficiles','صعبة')}</span></div><div class="fc-num"><b style="color:var(--accent)">${c}</b><span class="tiny muted">${T('bien','جيدة')}</span></div><div class="fc-num"><b style="color:#6aa8ff">${d}</b><span class="tiny muted">${T('faciles','سهلة')}</span></div></div>
    <p class="muted" style="margin-bottom:16px">${T('Les cartes reviendront au bon moment. Qu\'Allah t\'en facilite la mémorisation.','ستعود البطاقات في وقتها. يسّر الله لك الحفظ.')}</p>
    <div class="row wrap" style="justify-content:center"><button class="btn primary" data-act="go" data-href="#/hifz">${T('Retour','رجوع')}</button></div></div>`;
}
document.addEventListener('change', e => { if (e.target.id === 'fc-new') { S.fcNew = +e.target.value; saveS(); route(); } });

Object.assign(ACT, {
  goalSet: () => goalSheet(),
  goalDel: () => { if (!confirm(T('Supprimer ton objectif ? Tes versets appris restent dans tes révisions.','حذف الهدف؟ تبقى آياتك المحفوظة في المراجعة.'))) return; delete P.goal; saveP(); $('.mu-sheet-bg')?.remove(); route(); },
  goalKnown: () => { const t = goalToday(); if (!t || t.finished) return; let n = 0; t.refs.forEach(([s, a]) => { n += addCards(s, a, a); }); toast(T(`${n} verset(s) ajouté(s) à tes révisions`,`أضيفت ${n} آية إلى المراجعة`)); route(); },
  goalBonus: () => { const g = P.goal, d = g?.days?.[today()]; if (!g || !d || goalFinished(g)) return; const [u0, u1] = goalSpan(g, g.ptr); g.days[today()] = { u0, u1, done:false, extra:(d.extra || 0) + 1 }; saveP(); location.hash = '#/hifz/goal'; },
  fcHint: () => { FC.hintMode = true; ENG.hints++; fcDraw(); },
  fcWord: () => { const i = ENG.hint(); if (i != null) { ENG.revealIdx.add(i); fcDraw(); } },
  fcReveal: () => { if (ENG.active) ENG.stop(); fcResult(FC.res); },
  fcGrade: t => fcGrade(+t.dataset.g),
  fcRetry: () => { if (ENG.active) ENG.stop(); fcShow(); },
  fcGiven: t => { S.fcGiven = t.dataset.k; saveS(); route(); },
  fcType: t => { const k = t.dataset.k; let ts = [...fcTypes()]; ts = ts.includes(k) ? ts.filter(x => x !== k) : [...ts, k]; if (!ts.length) return toast(T('Garde au moins un type de carte','أبقِ نوعًا واحدًا على الأقل')); S.fcTypes = ts; saveS(); route(); },
});
