/* ================= HIFZ : objectif quotidien d'apprentissage + flashcards ================= */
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
    <p class="small muted" style="margin-top:6px">${T('Choisis la page où tu commences à apprendre (par exemple juste après ce que tu révises déjà) et ton rythme, par exemple 2 pages par jour. Chaque jour, Nour te prépare ta portion, te guide pour l\'apprendre, puis la met en révision et en flashcards.','اختر الصفحة التي تبدأ منها الحفظ (مثلًا بعد ما تراجعه) وإيقاعك، مثلًا صفحتين يوميًا. كل يوم يحضّر لك نور حصّتك ويرشدك لحفظها ثم يضعها في المراجعة والبطاقات.')}</p></div>
    <button class="btn primary" data-act="goalSet">${ic('target')} ${T('Définir mon objectif','حدّد هدفي')}</button></div>`;
  const t = goalToday();
  if (t.finished) return `<div class="card goal-card"><div class="goal-ic">🏆</div><div style="flex:1"><div class="h3">${T('Objectif terminé, mâ shâ\' Allâh !','اكتمل الهدف، ما شاء الله!')}</div><p class="small muted">${T('Tu as parcouru toute la portion prévue. Continue de réviser en flashcards et au micro.','أتممت الحصّة المقررة. واصل المراجعة بالبطاقات والميكروفون.')}</p></div><button class="btn" data-act="goalSet">${ic('target')} ${T('Nouvel objectif','هدف جديد')}</button></div>`;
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
    <p class="tiny muted" style="margin-bottom:8px">${T('Ces pages seront ajoutées à tes révisions et à tes flashcards, réparties sur deux semaines pour ne pas tout avoir le même jour.','ستُضاف هذه الصفحات إلى مراجعتك وبطاقاتك موزّعةً على أسبوعين.')}</p>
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
    <p class="small muted" style="margin:14px 0 18px">${T('Ces versets sont maintenant dans tes révisions. Pour bien les ancrer, passe-les en flashcards.','هذه الآيات الآن في مراجعتك. لتثبيتها راجعها بالبطاقات.')}</p>
    <div class="row wrap" style="justify-content:center"><button class="btn primary" data-act="go" data-href="#/hifz/cards">🃏 ${T('Flashcards','البطاقات')}${fresh ? ' · ' + fresh : ''}</button><button class="btn" data-act="goalBonus">${ic('plus')} ${T('Apprendre la suite (bonus)','احفظ المزيد')}</button><button class="btn ghost" data-act="go" data-href="#/hifz">${T('Retour','رجوع')}</button></div>
  </div></div>`;
}

/* ================= FLASHCARDS ================= */
const FC_TYPES = {
  suite: { fr:'Suite du verset', ar:'تكملة الآية', q:['Comment continue ce verset ?','كيف تُكمل هذه الآية؟'] },
  next:  { fr:'Verset suivant', ar:'الآية التالية', q:['Quel est le verset suivant ?','ما الآية التالية؟'] },
  where: { fr:'Situer le verset', ar:'موضع الآية', q:['De quelle sourate ? Quel verset ?','من أي سورة؟ وأي آية؟'] },
  page:  { fr:'Début de page', ar:'بداية الصفحة', q:['Comment commence cette page ?','بماذا تبدأ هذه الصفحة؟'] },
  sens:  { fr:'Sens du verset', ar:'معنى الآية', q:['Que signifie ce verset ?','ما معنى هذه الآية؟'] },
};
const fcTypes = () => (S.fcTypes && S.fcTypes.length ? S.fcTypes : ['suite','next','where','page']);
function fcPool() {
  const types = new Set(fcTypes()), out = [];
  const keys = Object.keys(P.srs).map(k => k.split(':').map(Number)).sort((x, y) => x[0] - y[0] || x[1] - y[1]);
  const pages = new Set();
  for (const [s, a] of keys) {
    const k = `${s}:${a}`;
    if (types.has('suite')) out.push('suite|' + k);
    if (types.has('next') && P.srs[`${s}:${a + 1}`]) out.push('next|' + k);
    if (types.has('where')) out.push('where|' + k);
    if (types.has('sens')) out.push('sens|' + k);
    if (types.has('page')) { const p = pageOf(s, a); const [ps, pa] = PAGE_START[p - 1]; if (ps === s && pa === a) pages.add(p); }
  }
  pages.forEach(p => out.push('page|' + p));
  return out;
}
function fcSession() {
  P.fc = P.fc || {};
  const pool = fcPool();
  const due = pool.filter(id => P.fc[id] && P.fc[id].due <= today());
  const newToday = Object.values(P.fc).filter(c => c.added === today()).length;
  const quota = Math.max(0, (S.fcNew || 20) - newToday);
  const freshAll = pool.filter(id => !P.fc[id]);
  return { due, fresh: Math.min(quota, freshAll.length), freshAll, pool };
}
function hifzCardsHtml() {
  const f = fcSession(), types = fcTypes();
  const n = f.due.length + f.fresh;
  return `<div class="card fc-dash"><div class="row" style="justify-content:space-between;gap:10px;flex-wrap:wrap"><div><div class="h3">🃏 ${T('Flashcards','البطاقات')}</div>
      <div class="small muted" style="margin-top:4px">${T('Révise ce que tu as appris : retourne la carte, vérifie, note-toi. Les cartes reviennent au bon moment (répétition espacée).','راجع ما حفظته: اقلب البطاقة وتحقق وقيّم نفسك. تعود البطاقات في الوقت المناسب (التكرار المتباعد).')}</div></div>
    <div class="row" style="gap:14px"><div class="fc-num"><b style="color:#6aa8ff">${f.due.length}</b><span class="tiny muted">${T('à revoir','للمراجعة')}</span></div><div class="fc-num"><b style="color:var(--gold)">${f.fresh}</b><span class="tiny muted">${T('nouvelles','جديدة')}</span></div></div></div>
    <div class="row wrap" style="margin:14px 0 4px;gap:6px">${Object.entries(FC_TYPES).map(([k, t]) => `<button class="chip ${types.includes(k) ? 'on' : ''}" data-act="fcType" data-k="${k}">${S.lang === 'ar' ? t.ar : t.fr}</button>`).join('')}</div>
    <div class="row wrap" style="margin-top:12px;justify-content:space-between">
      <button class="btn primary" data-act="go" data-href="#/hifz/cards" ${n ? '' : 'disabled'}>🃏 ${T('Réviser','راجع')}${n ? ' · ' + n : ''}</button>
      <label class="small muted row" style="gap:6px">${T('Nouvelles cartes / jour','بطاقات جديدة / يوم')}<select class="select" id="fc-new" style="padding:6px 8px">${[10, 20, 30, 50, 100].map(x => `<option ${x === (S.fcNew || 20) ? 'selected' : ''}>${x}</option>`).join('')}</select></label></div>
    ${!f.pool.length ? `<p class="tiny muted" style="margin-top:8px">${T('Les cartes sont créées à partir des versets de ton programme : apprends ou ajoute des versets pour en avoir.','تُنشأ البطاقات من آيات برنامجك: احفظ أو أضف آيات لتظهر.')}</p>` : ''}
  </div>`;
}
const FC = { queue:[], cur:null, flipped:false, done:0, total:0, stats:[0, 0, 0, 0] };
async function hifzCards(el) {
  const f = fcSession();
  FC.queue = [...shuffle(f.due), ...shuffle(f.freshAll).slice(0, f.fresh)];
  FC.done = 0; FC.total = FC.queue.length; FC.stats = [0, 0, 0, 0];
  if (!FC.total) { el.innerHTML = `<div class="view-inner fade"><div class="card empty"><div class="big">🃏</div><div class="h3">${T('Aucune carte pour aujourd\'hui','لا بطاقات اليوم')}</div><p class="muted" style="margin:8px 0 16px">${T('Tout est à jour. Reviens demain, ou apprends de nouveaux versets.','كل شيء محدَّث. عد غدًا أو احفظ آيات جديدة.')}</p><button class="btn primary" data-act="go" data-href="#/hifz">${T('Retour','رجوع')}</button></div></div>`; return; }
  el.innerHTML = `<div class="view-inner fade fc-wrap" id="fc-stage"></div>`;
  fcShow();
}
const fcText = (raw, s, a, opts = {}) => { let w = engWordsFrom(raw, s, a); if (opts.first) w = w.slice(0, opts.first); return w.map(x => `<span class="w">${x.segs.map(p => p.r && S.tajweed && isHafs() ? `<span class="tj-${p.r}">${esc(p.t)}</span>` : esc(p.t)).join('')}</span>`).join(' '); };
async function fcShow() {
  const st = $('#fc-stage'); if (!st) return;
  if (!FC.queue.length) return fcEnd(st);
  const id = FC.cur = FC.queue[0]; FC.flipped = false;
  const [type, key] = id.split('|');
  let front = '', back = '', ref = key;
  try {
    if (type === 'page') {
      const p = +key, [s, a] = PAGE_START[p - 1], d = await api.surah(s), ay = d.ayahs[a - 1]; ref = `${s}:${a}`;
      front = `<div class="fc-big">${T('Page','الصفحة')} ${p}</div><div class="small muted">${T('Juz','الجزء')} ${ay.juz}</div>`;
      back = `<div class="fc-q">${fcText(ay.raw, s, a)} ${endMark(a)}</div><div class="fc-ref">${esc(surahName(s))} ${ref}</div>`;
    } else {
      const [s, a] = key.split(':').map(Number), d = await api.surah(s), ay = d.ayahs[a - 1];
      const nw = engWordsFrom(ay.raw, s, a).length;
      const refHtml = `<div class="fc-ref">${esc(surahName(s))} ${key}</div>`;
      if (type === 'suite') {
        front = refHtml + `<div class="fc-q">${fcText(ay.raw, s, a, { first: Math.min(3, Math.max(1, Math.floor(nw / 3))) })} <span class="faint">…</span></div>`;
        back = `<div class="fc-q">${fcText(ay.raw, s, a)} ${endMark(a)}</div>` + refHtml;
      } else if (type === 'next') {
        const nx = d.ayahs[a]; ref = `${s}:${a + 1}`;
        front = refHtml + `<div class="fc-q">${fcText(ay.raw, s, a)} ${endMark(a)}</div>`;
        back = `<div class="fc-q">${fcText(nx.raw, s, a + 1)} ${endMark(a + 1)}</div><div class="fc-ref">${esc(surahName(s))} ${s}:${a + 1}</div>`;
      } else if (type === 'where') {
        front = `<div class="fc-q">${fcText(ay.raw, s, a)}</div>`;
        back = `<div class="fc-big">${esc(surahName(s))}</div><div class="fc-ans">${T('Sourate','سورة')} ${s} · ${T('verset','آية')} ${a} · ${T('page','صفحة')} ${pageOf(s, a)} · ${T('juz','جزء')} ${ay.juz}</div><div class="fc-q sm">${fcText(ay.raw, s, a)} ${endMark(a)}</div>`;
      } else if (type === 'sens') {
        front = refHtml + `<div class="fc-q">${fcText(ay.raw, s, a)} ${endMark(a)}</div>`;
        back = ay.tr ? `<div class="fc-tr" dir="auto">${esc(ay.tr)}</div>${refHtml}` : `<div class="muted">${T('Choisis une traduction dans les réglages.','اختر ترجمة في الإعدادات.')}</div>`;
      }
    }
  } catch (e) { st.innerHTML = errorBox(e); return; }
  const c = P.fc[id], fake = c || { ef:2.5, int:0, reps:0 };
  const lbl = g => g === 0 ? T('dans quelques minutes','بعد قليل') : nextInterval(fake, g) + T(' j',' ي');
  const t = FC_TYPES[type];
  st.innerHTML = `
    <div class="row" style="justify-content:space-between;margin-bottom:10px"><button class="btn ghost" data-act="go" data-href="#/hifz">${ic('back','flip')} ${T('Quitter','خروج')}</button><span class="small muted">${FC.done} / ${FC.total}</span></div>
    <div class="progress" style="margin-bottom:16px"><i style="width:${FC.done / FC.total * 100}%"></i></div>
    <div class="fc-card ${c ? '' : 'new'}" id="fc-card" data-act="fcFlip"><div class="fc-in">
      <div class="fc-face fc-front"><div class="fc-type">${S.lang === 'ar' ? t.ar : t.fr}${c ? '' : ` · <b>${T('nouvelle','جديدة')}</b>`}</div><div class="fc-qt">${T(...t.q)}</div>${front}<div class="fc-tap tiny faint">${T('Touche la carte pour voir la réponse','المس البطاقة لرؤية الجواب')}</div></div>
      <div class="fc-face fc-back"><div class="fc-type">${T('Réponse','الجواب')}</div>${back}<button class="btn sm" data-act="playRef" data-ref="${ref}" style="margin-top:14px">${ic('volume')} ${T('Écouter','استمع')}</button></div>
    </div></div>
    <div class="grade fc-grade" id="fc-grade">${[[0, T('À revoir','أعد')], [1, T('Difficile','صعب')], [2, T('Bien','جيد')], [3, T('Facile','سهل')]].map(([g, l]) => `<button class="g${g}" data-act="fcGrade" data-g="${g}">${l}<small>${lbl(g)}</small></button>`).join('')}</div>`;
  const nx = FC.queue[1]; if (nx) { const k = nx.split('|')[1]; const s = nx.startsWith('page|') ? PAGE_START[+k - 1][0] : +k.split(':')[0]; api.surah(s).catch(() => {}); }
}
function fcFlip() { const c = $('#fc-card'); if (!c) return; FC.flipped = !FC.flipped; c.classList.toggle('flipped', FC.flipped); $('#fc-grade')?.classList.toggle('show', true); }
function fcGrade(g) {
  if (!FC.cur) return; P.fc = P.fc || {};
  const id = FC.cur; const c = P.fc[id] || (P.fc[id] = { ef:2.5, int:0, reps:0, lapses:0, added:today() });
  const q = [1, 3, 4, 5][g];
  if (q < 3) { c.reps = 0; c.int = 0; c.lapses++; c.due = today(); }
  else { c.int = nextInterval(c, g); c.reps++; c.due = addDays(today(), c.int); }
  c.ef = Math.max(1.3, c.ef + 0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)); c.last = today();
  saveP(); logActivity();
  FC.stats[g]++; FC.queue.shift();
  if (g === 0) FC.queue.splice(Math.min(FC.queue.length, 4), 0, id); else FC.done++;
  if (g === 0) FC.total = Math.max(FC.total, FC.done + FC.queue.length);
  fcShow();
}
function fcEnd(st) {
  const [a, b, c, d] = FC.stats;
  st.innerHTML = `<div class="card empty"><div class="big">🌟</div><div class="h2">${T('Session terminée !','انتهت الجلسة!')}</div>
    <div class="row" style="justify-content:center;gap:18px;margin:16px 0"><div class="fc-num"><b style="color:var(--danger)">${a}</b><span class="tiny muted">${T('à revoir','أعد')}</span></div><div class="fc-num"><b style="color:var(--gold)">${b}</b><span class="tiny muted">${T('difficiles','صعبة')}</span></div><div class="fc-num"><b style="color:var(--accent)">${c}</b><span class="tiny muted">${T('bien','جيدة')}</span></div><div class="fc-num"><b style="color:#6aa8ff">${d}</b><span class="tiny muted">${T('faciles','سهلة')}</span></div></div>
    <p class="muted" style="margin-bottom:16px">${T('Les cartes reviendront au bon moment. Qu\'Allah t\'en facilite la mémorisation.','ستعود البطاقات في وقتها. يسّر الله لك الحفظ.')}</p>
    <div class="row wrap" style="justify-content:center"><button class="btn primary" data-act="go" data-href="#/hifz">${T('Retour','رجوع')}</button></div></div>`;
}
document.addEventListener('keydown', e => {
  if (!$('#fc-card') || e.target.matches('input,textarea,select')) return;
  if (e.code === 'Space' || e.key === 'Enter') { e.preventDefault(); e.stopImmediatePropagation(); fcFlip(); }
  else if (['1', '2', '3', '4'].includes(e.key) && FC.flipped) { e.preventDefault(); e.stopImmediatePropagation(); fcGrade(+e.key - 1); }
}, true);
document.addEventListener('change', e => { if (e.target.id === 'fc-new') { S.fcNew = +e.target.value; saveS(); route(); } });

Object.assign(ACT, {
  goalSet: () => goalSheet(),
  goalDel: () => { if (!confirm(T('Supprimer ton objectif ? Tes versets appris restent dans tes révisions.','حذف الهدف؟ تبقى آياتك المحفوظة في المراجعة.'))) return; delete P.goal; saveP(); $('.mu-sheet-bg')?.remove(); route(); },
  goalKnown: () => { const t = goalToday(); if (!t || t.finished) return; let n = 0; t.refs.forEach(([s, a]) => { n += addCards(s, a, a); }); toast(T(`${n} verset(s) ajouté(s) à tes révisions`,`أضيفت ${n} آية إلى المراجعة`)); route(); },
  goalBonus: () => { const g = P.goal, d = g?.days?.[today()]; if (!g || !d || goalFinished(g)) return; const [u0, u1] = goalSpan(g, g.ptr); g.days[today()] = { u0, u1, done:false, extra:(d.extra || 0) + 1 }; saveP(); location.hash = '#/hifz/goal'; },
  fcFlip: () => fcFlip(),
  fcGrade: t => fcGrade(+t.dataset.g),
  fcType: t => { const k = t.dataset.k; let ts = [...fcTypes()]; ts = ts.includes(k) ? ts.filter(x => x !== k) : [...ts, k]; if (!ts.length) return toast(T('Garde au moins un type de carte','أبقِ نوعًا واحدًا على الأقل')); S.fcTypes = ts; saveS(); route(); },
});
