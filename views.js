/* ============ NOUR — vues ============ */
const VIEW = () => $('#view');
const TITLES = () => ({
  home:[T('Accueil','الرئيسية'), T('Ta progression du jour','تقدّمك اليوم')],
  mushaf:[T('Mushaf','المصحف'), T('Le Coran page par page','القرآن صفحةً صفحة')],
  read:[T('Lecture','القراءة'), T('Coran avec tajweed coloré','المصحف بأحكام التجويد الملونة')],
  ijaz:[T('I\'jâz & récits','الإعجاز والقصص'), T('Les miracles du Coran et ses récits, par les grands commentateurs','مظاهر الإعجاز وقصص القرآن من كتب التفسير')],
  study:[T('Tafsir','التفسير'), T('Étudier le sens, verset par verset et mot par mot','فهم المعاني آيةً آية وكلمةً كلمة')],
  tajweed:[T('Tajweed','التجويد'), T('Cours, quiz et règles','دروس واختبارات وأحكام')],
  hifz:[T('Mémorisation','الحفظ'), T('Répétition espacée et récitation au micro','المراجعة المتباعدة والتسميع بالصوت')],
  recite:[T('Réciter','التسميع'), T('Ta récitation vérifiée mot par mot','تلاوتك تُصحَّح كلمةً كلمة')],
  search:[T('Recherche','البحث'), T('Dans le texte et la traduction','في النص والترجمة')],
  tajia:[T('Tajweed IA','التجويد بالذكاء الاصطناعي'), T('Ta prononciation corrigée par l\'IA','نطقك يصحّحه الذكاء الاصطناعي')],
});
const parseQuoted = text => { const out = []; String(text || '').split(/\n+/).forEach(line => { const m = line.match(/^\s*[•\-]?\s*﴿([^﴾]+)﴾\s*:?\s*(.*)$/); if (m) out.push({ k:m[1], v:m[2] }); else if (out.length && line.trim()) out[out.length-1].v += ' ' + line.trim(); }); return out; };
const parseTahlil = text => String(text || '').split(/\n+/).filter(l => l.trim().startsWith('•')).map(l => ({ parts:[...l.matchAll(/﴿([^﴾]+)﴾/g)].map(m => m[1]), text:l.replace(/^\s*•\s*/, '') }));
const fmtTafsir = text => esc(text).replace(/﴿([^﴾]+)﴾/g, '<b class="qw">﴿$1﴾</b>').replace(/\{([^}]+)\}/g, '<b class="qw">{$1}</b>');
const tafsirLang = id => (TAFSIRS.find(t => t.id === id) || {}).lang;
async function wbwFr() { return cached('wbwfr', async () => null).catch(() => null); }

/* ================= ACCUEIL ================= */
async function viewHome(el) {
  const st = streak(), due = Object.values(P.srs).filter(c => c.due <= today()).length;
  const mem = Object.values(P.srs).filter(c => c.reps >= 1).length, total = Object.keys(P.srs).length;
  const acc = P.quiz.total ? Math.round(P.quiz.ok / P.quiz.total * 100) : 0;
  const h = new Date().getHours();
  const greet = h < 5 ? T('Bonne nuit','تصبح على خير') : h < 12 ? T('Sabâh al-khayr','صباح الخير') : h < 18 ? T('Bon après-midi','طاب يومك') : T('Masâ\' al-khayr','مساء الخير');
  const dayIdx = Math.floor((Date.now() - new Date(new Date().getFullYear(),0,0)) / 864e5) % DAILY_AYAHS.length;
  const [ds, da] = DAILY_AYAHS[dayIdx], dref = ds + ':' + da;
  const lr = P.lastRead; const nDays = Object.keys(P.days).length;
  const cells = []; for (let i = 62; i >= 0; i--) { const v = P.days[addDays(today(), -i)] || 0; cells.push(`<i class="${v>20?'l3':v>5?'l2':v>0?'l1':''}" title="${addDays(today(), -i)} : ${v}"></i>`); }
  const stat = (icon, color, v, l) => `<div class="card stat"><div class="ic" style="background:color-mix(in srgb,${color} 15%,transparent);color:${color}">${ic(icon)}</div><div class="v">${v}</div><div class="l">${l}</div></div>`;
  const card = (i, t, d, href) => `<button class="card hover qa" data-act="go" data-href="${href}"><div class="stat"><div class="ic" style="background:var(--accent-soft);color:var(--accent)">${ic(i)}</div></div><div class="h3">${t}</div><div class="small muted" style="margin-top:4px">${d}</div></button>`;
  /* ---- plan du jour : ce qu'il reste à faire aujourd'hui, dans l'ordre ---- */
  const plan = [];
  if (P.goal) { const t = goalToday(); if (t && !t.finished) plan.push({ ic:'target', c:'var(--accent)', t:T('Apprendre','الحفظ') + ' · ' + unitsLabel(t.u0, t.u1), d: t.done ? T('Objectif atteint','تحقق الهدف') : `${t.learned}/${t.total} ${T('versets','آية')}`, done:t.done, pct:t.total ? t.learned / t.total : 0, href:'#/hifz/goal' }); }
  else plan.push({ ic:'target', c:'var(--accent)', t:T('Fixe-toi un objectif quotidien','حدّد هدفًا يوميًا'), d:T('Par exemple 1 ou 2 pages par jour','مثلًا صفحة أو صفحتان يوميًا'), done:false, act:'goalSet', opt:true });
  if (total) plan.push({ ic:'mic', c:'#6aa8ff', t:T('Réviser au micro','التسميع'), d: due ? T(`${due} verset${due > 1 ? 's' : ''} à réciter`, `${due} آية للتسميع`) : T('Tout est à jour','كل شيء محدَّث'), done:!due, href:'#/hifz/flow' });
  const fc = fcSession(); const fcn = fc.due.length + fc.fresh;
  if (fc.pool.length) plan.push({ ic:'layers', c:'var(--gold)', t:T('Cartes de récitation','بطاقات التسميع'), d: fcn ? T(`${fcn} carte${fcn > 1 ? 's' : ''} à compléter au micro`, `${fcn} بطاقة للتسميع`) : T('Toutes faites','أُنجزت كلها'), done:!fcn, href:'#/hifz/cards' });
  const tjd = Object.values(P.tjProg || {}).filter(v => v.due <= today()).length;
  if (Object.keys(P.tjProg || {}).length) plan.push({ ic:'award', c:'#c77dff', t:T('Révision tajweed (IA)','مراجعة التجويد'), d: tjd ? T(`${tjd} verset${tjd > 1 ? 's' : ''}`, `${tjd} آية`) : T('À jour','محدَّث'), done:!tjd, href:'#/tajia/review' });
  const nextL = LESSONS.find(l => !P.lessonsDone.includes(l.id));
  if (nextL) plan.push({ ic:'spark', c:'#ff9b4a', t:T('Leçon de tajweed','درس التجويد'), d:lessonTitle(nextL), done:false, href:'#/tajweed/cours/' + nextL.id, opt:true });
  const req = plan.filter(x => !x.opt || x.done), nDone = req.filter(x => x.done).length;
  const ring = req.length ? nDone / req.length : 0;
  const planRow = x => `<button class="plan-row ${x.done ? 'done' : ''}" ${x.act ? `data-act="${x.act}"` : `data-act="go" data-href="${x.href}"`}>
      <span class="plan-ic" style="--c:${x.c}">${x.done ? ic('check') : ic(x.ic)}</span>
      <span class="plan-txt"><b>${x.t}</b><span class="small muted">${esc(x.d)}</span>${x.pct != null && !x.done ? `<span class="plan-bar"><i style="width:${Math.round(x.pct * 100)}%"></i></span>` : ''}</span>
      ${ic('arrow', 'flip plan-go')}</button>`;
  const lastP = P.lastPage || (lr ? pageOf(lr.s, lr.a) : 0);
  const tool = (i, t, href, c) => `<button class="tool" data-act="go" data-href="${href}"><span class="tool-ic" style="--c:${c}">${ic(i)}</span><span>${t}</span></button>`;
  el.innerHTML = `<div class="view-inner fade home">
    <div class="home-hero">
      <div class="hh-top"><div style="min-width:0"><div class="greet">${greet}${S.name ? (S.lang==='ar'?'، ':', ') + esc(S.name) : ''}</div>
        <h2>${T('Que veux-tu apprendre aujourd\'hui ?','ماذا تريد أن تتعلم اليوم؟')}</h2></div>
        <div class="hh-streak ${st ? 'on' : ''}" title="${T('Jours d\'affilée','أيام متتالية')}">${ic('flame')}<b>${st}</b><small>${T(st > 1 ? 'jours' : 'jour','يوم')}</small></div></div>
      <button class="continue" data-act="go" data-href="${lastP ? '#/mushaf/' + lastP : '#/read/1'}">
        <span class="cont-ic">${ic('book')}</span>
        <span class="cont-txt"><span class="tiny">${lastP ? T('Reprendre la lecture','متابعة القراءة') : T('Commencer la lecture','ابدأ القراءة')}</span><b>${lr ? esc(surahName(lr.s)) + ' · ' + T('page','صفحة') + ' ' + lastP : T('Al-Fâtiha · page 1','الفاتحة · صفحة ١')}</b></span>
        <span class="cont-go">${ic('arrow','flip')}</span></button>
    </div>
    <div class="home-grid">
      <div>
        <div class="section-title"><div class="h3">${T('Mon plan du jour','خطتي اليوم')}</div>${req.length ? `<span class="plan-ring" style="--p:${ring}"><span>${nDone}/${req.length}</span></span>` : ''}</div>
        <div class="card plan">${plan.map(planRow).join('')}
          ${req.length && nDone === req.length ? `<div class="plan-done">✨ ${T('Plan du jour terminé, bârak Allâhu fîk !','أتممت خطة اليوم، بارك الله فيك!')}</div>` : ''}</div>
        <div class="stat-strip">
          <div><b style="color:var(--accent)">${mem}</b><span>${T('mémorisés','محفوظة')}</span></div>
          <div><b style="color:#6aa8ff">${Object.values(P.srs).filter(c => c.int >= 21).length}</b><span>${T('maîtrisés','متقنة')}</span></div>
          <div><b style="color:var(--gold)">${LESSONS.filter(l => P.lessonsDone.includes(l.id)).length}/${LESSONS.length}</b><span>${T('leçons','دروس')}</span></div>
          <div><b style="color:#ff7aa8">${P.quiz.total ? acc + '%' : '—'}</b><span>${T('quiz','اختبار')}</span></div>
        </div>
      </div>
      <div>
        <div class="section-title"><div class="h3">${T('Verset du jour','آية اليوم')}</div><span class="small muted" id="daily-ref">${dref}</span></div>
        <div class="card daily-card">
          <div class="daily-ayah" id="daily"><span class="skel" style="width:80%"></span><span class="skel" style="width:55%"></span></div>
          <div class="translation" id="daily-tr" dir="auto"></div>
          <div class="row" style="margin-top:14px;gap:8px"><button class="btn sm" data-act="playRef" data-ref="${dref}">${ic('volume')} ${T('Écouter','استمع')}</button><button class="btn sm" data-act="go" data-href="#/study/${ds}/${da}">${ic('file')} ${T('Tafsir','التفسير')}</button><button class="btn sm ghost" data-act="go" data-href="#/read/${ds}/${da}">${ic('book')} ${T('Dans le Mushaf','في المصحف')}</button></div>
        </div>
        <div class="section-title"><div class="h3">${T('Outils','الأدوات')}</div></div>
        <div class="tools">
          ${tool('book', T('Mushaf','المصحف'), '#/read', 'var(--accent)')}
          ${tool('file', T('Tafsir','التفسير'), '#/study/' + (lr ? lr.s : 1), '#6aa8ff')}
          ${tool('mic', T('Réciter','التسميع'), '#/recite', '#ff7aa8')}
          ${tool('award', T('Tajweed IA','التجويد الذكي'), '#/tajia', '#c77dff')}
          ${tool('target', T('Quiz','اختبار'), '#/tajweed/quiz', '#ff9b4a')}
          ${tool('spark', T('I\'jâz & récits','الإعجاز والقصص'), '#/ijaz', 'var(--gold)')}
        </div>
      </div>
    </div>
    <div class="grid g2" style="margin-top:18px">
      <div class="card"><div class="row" style="justify-content:space-between;margin-bottom:14px"><div class="h3">${T('Activité · 9 dernières semaines','النشاط · آخر ٩ أسابيع')}</div><span class="small muted">${nDays} ${T(nDays > 1 ? 'jours actifs' : 'jour actif','يوم نشاط')}</span></div><div class="heat">${cells.join('')}</div>
        <div class="row" style="margin-top:16px;gap:20px"><div><div class="h3">${LESSONS.filter(l=>P.lessonsDone.includes(l.id)).length}/${LESSONS.length}</div><div class="tiny muted">${T('leçons terminées','دروس مكتملة')}</div></div><div><div class="h3">${P.recite.words ? Math.round(P.recite.ok/P.recite.words*100)+'%' : '—'}</div><div class="tiny muted">${T('justesse en récitation','دقة التلاوة')}</div></div><div><div class="h3">${P.bookmarks.length}</div><div class="tiny muted">${T('favoris','المفضلة')}</div></div></div></div>
      <div class="card"><div class="h3" style="margin-bottom:12px">${T('Favoris & notes','المفضلة والملاحظات')}</div>${favList()}</div>
    </div>
  </div>`;
  api.dailyAyah(dref).then(d => { if (!$('#daily')) return; $('#daily').innerHTML = renderWords(segsToWords(stripBasmala(parseTajweed(d.raw), d.s, d.n)), {tajweed:S.tajweed}) + endMark(d.n); if (S.lang !== 'ar') $('#daily-tr').textContent = d.tr; $('#daily-ref').textContent = `${surahName(d.s)} ${dref}`; }).catch(() => { $('#daily') && ($('#daily').innerHTML = `<span class="small muted" dir="auto" style="font-family:var(--font-ui);display:block;text-align:center">${T('Connexion requise pour le verset du jour.','يلزم الاتصال لعرض آية اليوم.')}</span>`); });
}
function favList() {
  const items = [...P.bookmarks.map(r => ({ r, note:P.notes[r] })), ...Object.keys(P.notes).filter(r => !P.bookmarks.includes(r)).map(r => ({ r, note:P.notes[r] }))];
  if (!items.length) return `<div class="small muted">${T('Aucun favori pour l\'instant. Utilise l\'icône signet à côté d\'un verset.','لا توجد مفضلة بعد. استخدم أيقونة العلامة بجانب الآية.')}</div>`;
  return `<div style="display:flex;flex-direction:column;gap:8px;max-height:220px;overflow:auto">${items.slice(0,30).map(({r,note}) => { const [s,a] = r.split(':'); return `<button class="result" style="padding:10px 14px;text-align:start" data-act="go" data-href="#/read/${s}/${a}"><div class="row"><span class="ayah-ref">${r}</span><b class="small">${esc(surahName(+s))}</b>${P.bookmarks.includes(r)?`<span style="color:var(--gold);margin-inline-start:auto">★</span>`:''}</div>${note?`<div class="small muted" dir="auto" style="margin-top:4px">${esc(note.slice(0,120))}</div>`:''}</button>`; }).join('')}</div>`;
}

/* ================= LECTURE / TAFSIR ================= */
const R = { s:1, data:null, wbw:null, tafsir:null, panel:null, panelTab:'tafsir', study:false, obs:null };
async function viewRead(el, args, study = false) {
  const s = Math.min(114, Math.max(1, +args[0] || (P.lastRead?.s) || 1)); const focusA = +args[1] || null;
  if (!study && (S.readView || 'mushaf') === 'mushaf') return viewMushaf(el, [pageOf(s, focusA || 1), focusA ? `${s}:${focusA}` : '']);
  R.s = s; R.study = study; R.panel = null;
  loading(el);
  try {
    R.data = await api.surah(s);
    R.wbw = S.wbw && isHafs() ? await api.wbw(s).catch(() => null) : null;
    R.tafsir = study ? await api.tafsir(S.tafsir, s).catch(() => null) : null;
  } catch (e) { el.innerHTML = errorBox(e); return; }
  renderReader(el);
  if (focusA) requestAnimationFrame(() => { const a = document.getElementById(`a-${s}-${focusA}`); if (a) { a.scrollIntoView({block:'center'}); a.classList.add('focus'); setTimeout(() => a.classList.remove('focus'), 2200); } });
  else el.scrollTop = 0;
}
function tafsirBlock(a) {
  const id = S.tafsir, lang = tafsirLang(id);
  const txt = R.tafsir ? R.tafsir[a] : null;
  return `<div class="card tafsir-inline"><div class="tiny tlabel">${esc(tafsirName(id))}</div><div class="tafsir-text ${lang==='ar'?'ar':''}" dir="${lang==='ar'?'rtl':'ltr'}">${R.tafsir ? (txt ? fmtTafsir(txt) : `<span class="muted" dir="auto">${T('Pas de commentaire spécifique pour ce verset (voir le verset précédent).','لا يوجد تعليق خاص بهذه الآية (انظر الآية السابقة).')}</span>`) : `<span class="muted">${T('Tafsir indisponible (connexion ?)','التفسير غير متاح (تحقق من الاتصال)')}</span>`}</div></div>`;
}
function renderReader(el = VIEW()) {
  const d = R.data, s = d.n, path = R.study ? 'study' : 'read';
  const juzSel = JUZ_START.map(([js, ja], i) => `<option value="${js}:${ja}">${T('Juz','الجزء')} ${i+1}</option>`).join('');
  const chip = (key, label) => `<button class="chip ${S[key] ? 'on' : ''}" data-act="toggle" data-key="${key}">${label}</button>`;
  const ayahsHtml = d.ayahs.map(a => {
    const segs = stripBasmala(parseTajweed(a.raw), s, a.n); const ref = `${s}:${a.n}`;
    let body;
    if (isHafs() && S.wbw && R.wbw && R.wbw[a.n]) body = `<div class="wbw">${R.wbw[a.n].map((w, i) => `<div class="wbw-w" data-act="wordPop" data-s="${s}" data-a="${a.n}" data-i="${i}"><span class="a">${esc(w.a)}</span><span class="t">${esc(w.t)}</span><span class="m">${esc(w.m)}</span></div>`).join('')}<div class="wbw-w">${endMark(a.n)}</div></div>`;
    else body = `<div class="quran ${S.tajweed ? '' : 'no-tajweed'}" data-s="${s}" data-a="${a.n}">${renderWords(segsToWords(segs), {tajweed:S.tajweed})}${endMark(a.n)}</div>`;
    return `<div class="ayah" id="a-${s}-${a.n}" data-a="${a.n}">
      <div class="ayah-tools"><span class="ayah-ref">${ref}</span>
        <button class="btn ghost" title="${T('Écouter à partir d\'ici','استمع من هنا')}" data-act="playFrom" data-a="${a.n}">${ic('play')}</button>
        <button class="btn ghost" title="${T('Répéter ce verset','كرّر هذه الآية')}" data-act="loopAyah" data-a="${a.n}">${ic('repeat')}</button>
        <button class="btn ghost ${P.bookmarks.includes(ref)?'on':''}" title="${T('Favori','المفضلة')}" data-act="bookmark" data-ref="${ref}">${ic('bookmark')}</button>
        <button class="btn ghost" title="${T('Tafsir, mots et notes','التفسير والكلمات والملاحظات')}" data-act="panel" data-a="${a.n}">${ic('file')}</button>
        <button class="btn ghost" title="${T('Ajouter à la mémorisation','أضف إلى الحفظ')}" data-act="addHifz" data-ref="${ref}">${ic('plus')}</button>
        <button class="btn ghost" title="${T('Réciter à partir d\'ici','سمّع من هنا')}" data-act="go" data-href="#/recite/${s}/${a.n}">${ic('mic')}</button>
        <button class="btn ghost" title="${T('Copier','نسخ')}" data-act="copy" data-a="${a.n}">${ic('copy')}</button>
        ${a.sajda ? `<span class="tag">${T('Sajda','سجدة')} ۩</span>` : ''}${P.notes[ref] ? `<span class="tag" style="background:var(--accent-soft);color:var(--accent)">${T('note','ملاحظة')}</span>` : ''}
      </div>
      ${body}
      ${S.translit ? `<div class="translit" dir="ltr">${esc(a.tl)}</div>` : ''}
      ${S.showTr && a.tr ? `<div class="translation" dir="auto">${esc(a.tr)}</div>` : ''}
      ${R.study ? tafsirBlock(a.n) : ''}
    </div>`;
  }).join('');
  const optGroup = kind => TAFSIRS.filter(t => t.kind === kind).map(t => `<option value="${t.id}" ${t.id===S.tafsir?'selected':''}>${S.lang==='ar'?t.ar:t.fr}</option>`).join('');
  el.innerHTML = `<div class="view-inner fade">
    <div class="reader-head">
      <select class="select" id="surah-sel" style="max-width:280px">${surahOptions(s)}</select>
      <select class="select" id="juz-sel"><option value="">${T('Aller au juz…','انتقل إلى جزء…')}</option>${juzSel}</select>
      ${R.study ? `<select class="select" id="tafsir-sel" style="max-width:300px"><optgroup label="${T('Commentaire du verset','تفسير الآية')}">${optGroup('verse')}</optgroup><optgroup label="${T('Mot par mot','كلمة كلمة')}">${optGroup('word')}</optgroup></select>` : ''}
      <div style="flex:1"></div>
      ${R.study ? `<button class="btn" data-act="go" data-href="#/ijaz" title="${T('Manifestations de l\'i\'jâz et récits du Coran','مظاهر الإعجاز وقصص القرآن')}">${ic('spark')}<span class="lbl"> ${T('I\'jâz & récits','الإعجاز والقصص')}</span></button>` : `<button class="btn" data-act="muRead" title="${T('Afficher en pages de Mushaf','عرض صفحات المصحف')}">${ic('book')} ${T('Mushaf','المصحف')}</button>`}
      <button class="btn icon" title="${T('Réduire le texte','تصغير الخط')}" data-act="size" data-d="-2">A−</button>
      <button class="btn icon" title="${T('Agrandir le texte','تكبير الخط')}" data-act="size" data-d="2">A+</button>
      <button class="btn primary" data-act="playFrom" data-a="1" title="${T('Écouter la sourate','استمع إلى السورة')}">${ic('play')}<span class="lbl"> ${T('Écouter la sourate','استمع إلى السورة')}</span></button>
    </div>
    ${isHafs() ? '' : `<div class="card rw-note"><b>${T('Lecture','الرواية')} : ${riwayaName(riwaya())}</b> <span class="small muted">— ${T('texte du Complexe du Roi Fahd. Les couleurs de tajweed, la translittération et le mot à mot existent seulement pour Hafs.','نص مجمع الملك فهد. ألوان التجويد والنطق اللاتيني وترجمة الكلمات متاحة لرواية حفص فقط.')}</span> <button class="chip" data-act="settings">${T('Changer','تغيير')}</button></div>`}
    <div class="chip-row" style="margin-bottom:16px">${isHafs() ? chip('tajweed',T('Tajweed coloré','التجويد الملون')) : ''}${chip('showTr',T('Traduction','الترجمة'))}${isHafs() ? chip('translit',T('Translittération','النطق اللاتيني')) + chip('wbw',T('Mot à mot','كلمة كلمة')) : ''}
      <button class="chip ${R.study?'on':''}" data-act="go" data-href="#/${R.study?'read':'study'}/${s}">${T('Tafsir sous chaque verset','التفسير تحت كل آية')}</button>
      <button class="chip" data-act="legend">${T('Légende des couleurs','دليل الألوان')}</button></div>
    <div id="legend-box"></div>
    ${(S.tipN || 0) < 4 ? (S.tipN = (S.tipN || 0) + 1, saveS(), '') : ''}<p class="tiny faint" style="margin:-6px 0 14px;${(S.tipN || 0) > 3 ? 'display:none' : ''}">${T('Astuce : clique sur un mot pour l\'écouter et voir son sens, ou sur une lettre colorée pour sa règle de tajweed.','نصيحة: اضغط على كلمة لتسمعها وتعرف معناها، أو على حرف ملوّن لتعرف حكمه.')}</p>
    <div class="reader-layout" id="reader-layout">
      <div>
        <div class="surah-banner">
          <div class="tiny muted" style="letter-spacing:2px;text-transform:uppercase">${T('Sourate','سورة')} ${s} · ${d.type === 'Meccan' ? T('Mecquoise','مكية') : T('Médinoise','مدنية')} · ${d.count} ${T('versets','آية')}</div>
          <div class="ar-title">${d.ar}</div>
          ${S.lang === 'ar' ? '' : `<div class="muted">${esc(d.en)} — ${esc(d.trName)}</div>`}
          ${s !== 1 && s !== 9 ? `<div class="bism">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>` : ''}
        </div>
        ${ayahsHtml}
        <div class="row" style="justify-content:space-between;margin-top:24px">
          ${s > 1 ? `<button class="btn" data-act="go" data-href="#/${path}/${s-1}">${ic('back','flip')} ${esc(surahName(s-1))}</button>` : '<span></span>'}
          ${s < 114 ? `<button class="btn" data-act="go" data-href="#/${path}/${s+1}">${esc(surahName(s+1))} ${ic('arrow','flip')}</button>` : ''}
        </div>
      </div>
      <div id="side"></div>
    </div></div>`;
  $('#surah-sel').onchange = e => location.hash = `#/${path}/${e.target.value}`;
  $('#juz-sel').onchange = e => { if (!e.target.value) return; const [js, ja] = e.target.value.split(':'); location.hash = `#/${path}/${js}/${ja}`; };
  if ($('#tafsir-sel')) $('#tafsir-sel').onchange = async e => { S.tafsir = e.target.value; saveS(); R.tafsir = await api.tafsir(S.tafsir, R.s).catch(() => null); rerenderKeep(); };
  if (PL.surah === s) player.highlight();
  R.obs && R.obs.disconnect();
  let tmr;
  R.obs = new IntersectionObserver(ents => { const vis = ents.filter(e => e.isIntersecting).map(e => +e.target.dataset.a); if (!vis.length) return; clearTimeout(tmr); tmr = setTimeout(() => { P.lastRead = { s, a:Math.min(...vis) }; saveP(); }, 600); }, { root:VIEW(), rootMargin:'-20% 0px -60% 0px' });
  $$('.ayah', el).forEach(a => R.obs.observe(a));
}
function rerenderKeep() {
  const v = VIEW(); const top = $$('.ayah', v).find(a => a.getBoundingClientRect().top > 60);
  const id = top?.id; renderReader(v);
  if (id) { const n = document.getElementById(id); n && n.scrollIntoView({block:'start'}); v.scrollTop -= 90; }
  if (R.panel) openPanel(R.panel);
}
async function openPanel(a, tab) {
  if (tab) R.panelTab = tab;
  R.panel = a; const s = R.s, ref = `${s}:${a}`;
  $('#reader-layout').classList.add('with-panel');
  const tabs = [['tafsir',T('Tafsir','التفسير')],['words',T('Mot par mot','كلمة كلمة')],['note',T('Ma note','ملاحظتي')]];
  $('#side').innerHTML = `<div class="side-panel fade">
    <div class="row" style="justify-content:space-between"><div class="row"><span class="ayah-ref">${ref}</span><b>${esc(surahName(s))}</b></div><button class="btn icon ghost" data-act="closePanel">${ic('x')}</button></div>
    <div class="tabs" style="margin:14px 0;width:100%">${tabs.map(([k,l]) => `<button class="tab ${R.panelTab===k?'on':''}" style="flex:1" data-act="panelTab" data-tab="${k}">${l}</button>`).join('')}</div>
    <div id="panel-body"><div class="spinner" style="margin:30px auto"></div></div></div>`;
  const body = $('#panel-body');
  if (R.panelTab === 'note') {
    body.innerHTML = `<textarea class="input" id="panel-note" dir="auto" style="min-height:160px" placeholder="${T('Ce que ce verset m\'inspire, une leçon, un rappel…','ما تلهمني هذه الآية، فائدة، تذكير…')}">${esc(P.notes[ref]||'')}</textarea>
      <div class="row" style="margin-top:10px"><button class="btn sm primary" data-act="saveNote" data-ref="${ref}">${ic('check')} ${T('Enregistrer','حفظ')}</button><button class="btn sm" data-act="addHifz" data-ref="${ref}">${ic('plus')} ${T('Mémoriser','احفظ')}</button></div>`;
    return;
  }
  if (R.panelTab === 'tafsir') {
    const verseT = TAFSIRS.filter(t => t.kind === 'verse');
    const cur = verseT.find(t => t.id === S.tafsir) ? S.tafsir : (S.lang === 'ar' ? 'ar-tafsir-muyassar' : 'french-mokhtasar');
    body.innerHTML = `<select class="select" id="panel-tafsir" style="width:100%;margin-bottom:14px">${verseT.map(x => `<option value="${x.id}" ${x.id===cur?'selected':''}>${S.lang==='ar'?x.ar:x.fr}</option>`).join('')}</select><div id="ptt" class="tafsir-text ${tafsirLang(cur)==='ar'?'ar':''}" dir="${tafsirLang(cur)==='ar'?'rtl':'ltr'}"><div class="spinner" style="margin:20px auto"></div></div>`;
    $('#panel-tafsir').onchange = e => { S.tafsir = e.target.value; saveS(); openPanel(a); };
    try {
      const m = await api.tafsir(cur, s); let txt = m[a], from = a;
      if (!txt) for (let k = a - 1; k >= 1; k--) if (m[k]) { txt = m[k]; from = k; break; }
      $('#ptt').innerHTML = txt ? (from !== a ? `<div class="tiny muted" style="margin-bottom:6px;font-family:var(--font-ui)" dir="auto">${T('Commentaire groupé à partir du verset','تفسير مجمّع ابتداءً من الآية')} ${from}</div>` : '') + fmtTafsir(txt) : `<span class="muted">${T('Pas de commentaire pour ce verset.','لا يوجد تفسير لهذه الآية.')}</span>`;
    } catch { $('#ptt').innerHTML = `<span class="muted">${T('Tafsir indisponible (connexion ?)','التفسير غير متاح')}</span>`; }
    return;
  }
  // mot par mot
  const [wbw, gh, th, ir, fr] = await Promise.all([api.wbw(s).catch(() => null), api.tafsir('al-muyassar-fi-al-gharib', s).catch(() => null), api.tafsir('tahlil-kalimat-al-qur-an', s).catch(() => null), api.tafsir('al-i-rab-al-muyassar', s).catch(() => null), wbwFr()]);
  if (R.panel !== a || R.panelTab !== 'words') return;
  const words = wbw?.[a] || []; const frw = fr?.[ref] || [];
  const ghs = parseQuoted(gh?.[a]); const ths = parseTahlil(th?.[a]);
  body.innerHTML = `
    ${words.length ? `<div class="tiny tlabel">${T('Mot à mot','ترجمة الكلمات')} <span class="faint">· Quran.com${frw.length ? ' + ' + T('ton fichier FR','ملفك الفرنسي') : ' (EN)'}</span></div>
    <div class="wlist">${words.map((w, i) => `<div class="wl" data-act="wordAudio" data-path="${esc(w.au || wordAudioPath(s, a, i))}"><span class="a">${esc(w.a)}</span><span class="g"><b dir="ltr">${esc(frw[i] || w.m)}</b><span class="faint" dir="ltr">${esc(w.t)}</span></span>${ic('volume')}</div>`).join('')}</div>` : ''}
    ${!frw.length && S.lang !== 'ar' ? `<p class="tiny faint" style="margin:8px 0 0">${T('Aucune source ouverte ne fournit le mot à mot en français : le sens de chaque mot est donné ici en anglais (Quran.com) et en arabe ci-dessous. Tu peux importer un fichier français dans les Réglages.','')}</p>` : ''}
    <div class="divider"></div>
    <div class="tiny tlabel">${tafsirName('al-muyassar-fi-al-gharib')}</div>
    ${ghs.length ? `<div class="gh">${ghs.map(g => `<div class="ghi"><span class="k">﴿${esc(g.k)}﴾</span><span class="v">${esc(g.v)}</span></div>`).join('')}</div>` : `<div class="small muted">${T('Aucun mot difficile expliqué dans ce verset.','لا توجد كلمات غريبة مشروحة في هذه الآية.')}</div>`}
    <div class="divider"></div>
    <div class="tiny tlabel">${tafsirName('tahlil-kalimat-al-qur-an')}</div>
    ${ths.length ? `<div class="gh">${ths.map(t => `<div class="ghi"><span class="v">${fmtTafsir(t.text)}</span></div>`).join('')}</div>` : `<div class="small muted">—</div>`}
    ${ir?.[a] ? `<div class="divider"></div><details><summary class="tiny tlabel" style="cursor:pointer">${tafsirName('al-i-rab-al-muyassar')}</summary><div class="tafsir-text ar" dir="rtl" style="margin-top:8px">${fmtTafsir(ir[a])}</div></details>` : ''}`;
}
async function wordPop(s, a, i, x, y, wordText) {
  if (isHafs()) playWord(wordAudioPath(s, a, i));
  const tok = Symbol(); wordPop.tok = tok;
  showPop(`<div class="wp-ar">${esc(wordText || '')}</div><div class="spinner" style="margin:14px auto;width:22px;height:22px"></div>`, x, y, true);
  const [wbw, gh, th, fr] = await Promise.all([isHafs() ? api.wbw(s).catch(() => null) : null, api.tafsir('al-muyassar-fi-al-gharib', s).catch(() => null), api.tafsir('tahlil-kalimat-al-qur-an', s).catch(() => null), wbwFr()]);
  if (wordPop.tok !== tok || !popEl) return;
  const w = wbw?.[a]?.[i]; const word = wordText || w?.a || ''; const nw = norm(word).replace(/\s/g, '');
  const frg = fr?.[`${s}:${a}`]?.[i];
  const ghm = parseQuoted(gh?.[a]).filter(g => norm(g.k).split(' ').some(k => k && sim(k, nw) >= .8));
  const thm = parseTahlil(th?.[a]).map(t => ({ ...t, sc: sim(norm(t.parts.join('')).replace(/\s/g, ''), nw) })).filter(t => t.sc >= .7).sort((p, q) => q.sc - p.sc)[0];
  const segs = (() => { const ay = R.data?.n === s ? R.data.ayahs[a-1] : null; if (!ay) return null; return segsToWords(stripBasmala(parseTajweed(ay.raw), s, a))[i]; })();
  const rs = rulesOfWord({ segs });
  setPopContent(`<div class="wp-ar">${segs ? segs.map(p => p.r ? `<span class="tj-${p.r}">${esc(p.t)}</span>` : esc(p.t)).join('') : esc(word)}</div>
    ${w ? `<div class="wp-tl" dir="ltr">${esc(w.t)}</div>` : ''}
    ${frg ? `<div class="wp-row"><span class="tiny muted">FR</span><b dir="ltr">${esc(frg)}</b></div>` : ''}
    ${w?.m ? `<div class="wp-row"><span class="tiny muted">EN · Quran.com</span><b dir="ltr">${esc(w.m)}</b></div>` : ''}
    ${ghm.length ? `<div class="wp-row ar-block"><span class="tiny muted">${tafsirName('al-muyassar-fi-al-gharib')}</span>${ghm.map(g => `<div><b class="qw">﴿${esc(g.k)}﴾</b> ${esc(g.v)}</div>`).join('')}</div>` : ''}
    ${thm ? `<div class="wp-row ar-block"><span class="tiny muted">${tafsirName('tahlil-kalimat-al-qur-an')}</span><div>${fmtTafsir(thm.text)}</div></div>` : ''}
    ${rs.length ? `<div class="row wrap" style="gap:6px;margin-top:10px">${ruleChips(rs)}</div>` : ''}
    <div class="row wrap" style="margin-top:12px">${isHafs() ? `<button class="btn sm" data-act="wordAudio" data-path="${wordAudioPath(s, a, i)}">${ic('volume')} ${T('Réécouter','أعد الاستماع')}</button>` : ''}<button class="btn sm" data-act="panelWords" data-a="${a}">${T('Tout le verset mot par mot','الآية كلمةً كلمة')}</button></div>`);
}

/* ================= TAJWEED ================= */
const Q = { cur:null, answered:false, session:{ok:0,total:0}, cats:new Set(Object.keys(RULE_CATS)) };
const QUIZ_POOL = [1,36,55,56,67,...Array.from({length:37},(_, i) => 78+i)];
async function viewTajweed(el, args) {
  const tab = args[0] || 'cours';
  const tabs = `<div class="tabs" style="margin-bottom:20px">${[['cours',T('Cours','الدروس')],['pratique',T('Pratique ciblée','تدريب موجَّه')],['quiz',T('Quiz','الاختبار')],['legend',T('Règles & couleurs','الأحكام والألوان')]].map(([k,l]) => `<button class="tab ${tab===k?'on':''}" data-act="go" data-href="#/tajweed/${k}">${l}</button>`).join('')}<button class="tab" data-act="go" data-href="#/tajia">🎓 ${T('Correcteur IA','المصحِّح الذكي')}</button></div>`;
  if (tab === 'legend') {
    el.innerHTML = `<div class="view-inner fade">${tabs}<p class="muted" style="margin-bottom:18px;max-width:760px">${T('Ces couleurs sont celles du <b>Mushaf tajweed</b>. Dans le lecteur, clique sur une lettre colorée pour afficher sa règle. Les lettres sans couleur suivent la prononciation normale (dont l\'izhâr).','هذه ألوان <b>مصحف التجويد</b>. اضغط في القارئ على أي حرف ملوّن لتعرف حكمه، والحروف غير الملونة تُقرأ على الأصل (ومنها الإظهار).')}</p>
      ${Object.keys(RULE_CATS).map(c => `<div class="section-title" style="margin-top:20px"><div class="h3">${catName(c)}</div></div><div class="grid g3">${RULE_ORDER.filter(r => RULES[r].cat === c).map(r => { const st = P.quiz.byRule[r]; return `<div class="card" style="border-inline-start:4px solid var(--tj-${r})"><div class="row" style="justify-content:space-between"><b style="color:var(--tj-${r})">${ruleName(r)}</b>${S.lang==='ar'?'':`<span class="ar" style="font-size:18px;color:var(--muted)">${RULES[r].ar}</span>`}</div><div class="small" style="color:var(--gold);margin:4px 0 8px">${ruleShort(r)}</div><div class="small muted">${ruleDesc(r)}</div>${st ? `<div class="tiny faint" style="margin-top:8px">${T('Quiz','الاختبار')} : ${st.ok}/${st.total}</div>` : ''}</div>`; }).join('')}</div>`).join('')}</div>`;
    return;
  }
  if (tab === 'pratique') {
    const chosen = args[1] && RULES[args[1]] ? [args[1]] : weakestRules(3);
    el.innerHTML = `<div class="view-inner fade">${tabs}
      <div class="grid side-grid">
        <div class="card" id="practice-box"></div>
        <div class="card"><div class="h3" style="margin-bottom:4px">${T('Ta carte de maîtrise','خريطة إتقانك')}</div><p class="tiny muted" style="margin-bottom:12px">${T('Calculée à partir du quiz et de tes entraînements. Clique sur une règle pour la travailler.','تُحسب من الاختبار ومن تدريباتك. اضغط على حكم للتدرّب عليه.')}</p>${masteryMapHtml()}</div>
      </div>
      <p class="small muted" style="margin-top:14px">${args[1] ? '' : T('Nour a choisi pour toi les règles les moins maîtrisées ou pas encore travaillées.','اختار «نور» لك الأحكام الأقل إتقانًا أو التي لم تُجرَّب بعد.')}</p></div>`;
    mountPractice($('#practice-box'), chosen);
    return;
  }
  if (tab === 'quiz') {
    const weak = Object.entries(P.quiz.byRule).filter(([, v]) => v.total >= 3).map(([r, v]) => [r, v.ok / v.total]).sort((a, b) => a[1] - b[1]).slice(0, 3);
    el.innerHTML = `<div class="view-inner fade">${tabs}
      <div class="grid side-grid" id="quiz-grid">
        <div class="card" id="quiz-card"><div class="spinner"></div></div>
        <div style="display:flex;flex-direction:column;gap:14px">
          <div class="card"><div class="h3">${T('Session','الجلسة')}</div><div class="stat" style="margin-top:8px"><div class="v" id="q-score">${Q.session.ok} / ${Q.session.total}</div><div class="l">${T('bonnes réponses','إجابات صحيحة')} · ${T('total','المجموع')} ${P.quiz.ok}/${P.quiz.total}</div></div></div>
          <div class="card"><div class="h3" style="margin-bottom:10px">${T('Catégories','الأبواب')}</div><div class="row wrap">${Object.keys(RULE_CATS).map(c => `<button class="chip ${Q.cats.has(c)?'on':''}" data-act="qcat" data-c="${c}">${catName(c)}</button>`).join('')}</div></div>
          ${weak.length ? `<div class="card"><div class="h3" style="margin-bottom:8px">${T('À retravailler','يحتاج إلى مراجعة')}</div>${weak.map(([r, p]) => `<div class="row" style="justify-content:space-between;padding:4px 0"><span style="color:var(--tj-${r})">${ruleName(r)}</span><span class="small muted">${Math.round(p*100)}%</span></div>`).join('')}</div>` : ''}
        </div>
      </div></div>`;
    nextQuestion();
    return;
  }
  const lid = args[1] || LESSONS[0].id; const L = LESSONS.find(l => l.id === lid) || LESSONS[0]; const li = LESSONS.indexOf(L);
  const done = P.lessonsDone.includes(L.id);
  el.innerHTML = `<div class="view-inner fade">${tabs}
    <div class="grid lesson-grid">
      <div class="lesson-list">${LESSONS.map((l, i) => `<button class="lesson-btn ${l.id===L.id?'active':''} ${P.lessonsDone.includes(l.id)?'done':''}" data-act="go" data-href="#/tajweed/cours/${l.id}"><span class="n">${P.lessonsDone.includes(l.id) ? '✓' : i+1}</span><span class="small" style="font-weight:550">${lessonTitle(l)}</span></button>`).join('')}
        <div class="card" style="margin-top:8px;padding:16px"><div class="small muted">${T('Progression','التقدّم')}</div><div class="progress" style="margin-top:8px"><i style="width:${P.lessonsDone.length/LESSONS.length*100}%"></i></div><div class="tiny faint" style="margin-top:6px">${P.lessonsDone.length} / ${LESSONS.length}</div></div></div>
      <div class="card lesson-body"><div class="tiny" style="color:var(--gold);font-weight:600;letter-spacing:1px;text-transform:uppercase">${T('Leçon','الدرس')} ${li+1}</div><h3>${L.icon} ${lessonTitle(L)}</h3>${lessonBody(L)}
        <div class="divider" style="margin-top:24px"></div>
        <div class="row wrap" style="justify-content:space-between">
          <button class="btn ${done?'':'primary'}" data-act="lessonDone" data-id="${L.id}">${ic('check')} ${done ? T('Leçon terminée','تم الدرس') : T('Marquer comme terminée','تحديد كمكتمل')}</button>
          <div class="row"><button class="btn" data-act="go" data-href="#/tajweed/quiz">${ic('spark')} ${T('Quiz','اختبار')}</button>${li < LESSONS.length-1 ? `<button class="btn" data-act="go" data-href="#/tajweed/cours/${LESSONS[li+1].id}">${T('Suivante','التالي')} ${ic('arrow','flip')}</button>` : ''}</div>
        </div></div>
    </div>
    <div class="card" id="practice-box" style="margin-top:18px"></div></div>`;
  const exs = [...lessonBody(L).matchAll(/data-ref="([\d:]+)"><span class="ex-ar">([^<]+)<\/span>/g)].map(m => ({ ref:m[1], text:m[2] }));
  mountPractice($('#practice-box'), LESSON_RULES[L.id] || [], exs);
  $$('.example[data-ref]', el).forEach(ex => ex.insertAdjacentHTML('beforeend', `<div class="row" style="gap:6px"><button class="btn sm" data-act="playRef" data-hafs="1" data-ref="${ex.dataset.ref}">${ic('volume')} ${ex.dataset.ref}</button><button class="btn sm" data-act="go" data-href="#/recite/${ex.dataset.ref.replace(':','/')}" title="${T('Réciter ce verset','سمّع هذه الآية')}">${ic('mic')}</button></div>`));
}
async function nextQuestion() {
  const card = $('#quiz-card'); if (!card) return;
  Q.answered = false;
  const allowed = RULE_ORDER.filter(r => r !== 's' && Q.cats.has(RULES[r].cat));
  if (!allowed.length) { card.innerHTML = `<div class="empty">${T('Sélectionne au moins une catégorie.','اختر بابًا واحدًا على الأقل.')}</div>`; return; }
  card.innerHTML = '<div class="spinner"></div>';
  try {
    let tries = 0, q = null;
    while (!q && tries++ < 12) {
      const s = rand(QUIZ_POOL); const d = await api.surah(s, undefined, 'hafs');
      const a = rand(d.ayahs); const segs = stripBasmala(parseTajweed(a.raw), s, a.n);
      const cand = segs.map((sg, i) => [sg, i]).filter(([sg]) => sg.r && allowed.includes(sg.r));
      if (!cand.length) continue;
      const [sg, ti] = rand(cand);
      q = { s, a:a.n, segs, ti, r:sg.r, tr:a.tr };
    }
    if (!q) throw new Error('—');
    const sameCat = shuffle(allowed.filter(r => r !== q.r && RULES[r].cat === RULES[q.r].cat));
    const others = shuffle(RULE_ORDER.filter(r => r !== q.r && r !== 's' && !sameCat.includes(r)));
    q.opts = shuffle([q.r, ...[...sameCat.slice(0, 2), ...others].slice(0, 3)]);
    Q.cur = q;
    const txt = q.segs.map((sg, i) => i === q.ti ? `<span class="target">${esc(sg.t)}</span>` : esc(sg.t)).join('');
    card.innerHTML = `<div class="row" style="justify-content:space-between"><span class="small muted">${T('Quelle règle s\'applique à la partie soulignée ?','ما الحكم في الجزء المحدَّد؟')}</span><span class="ayah-ref">${q.s}:${q.a}</span></div>
      <div class="quiz-ayah">${txt}</div>
      <div class="opts">${q.opts.map(r => `<button class="opt" data-act="answer" data-r="${r}">${ruleName(r)} <span class="small muted">· ${ruleShort(r)}</span></button>`).join('')}</div>
      <div id="q-feedback"></div>`;
  } catch (e) { card.innerHTML = errorBox(e); }
}
function answerQuiz(r) {
  if (Q.answered) return; Q.answered = true;
  const q = Q.cur, ok = r === q.r;
  $$('.opt').forEach(b => { if (b.dataset.r === q.r) b.classList.add('ok'); else if (b.dataset.r === r) b.classList.add('ko'); });
  Q.session.total++; P.quiz.total++; if (ok) { Q.session.ok++; P.quiz.ok++; }
  const br = P.quiz.byRule[q.r] = P.quiz.byRule[q.r] || { ok:0, total:0 }; br.total++; if (ok) br.ok++;
  saveP(); logActivity(); beep(ok ? 'fix' : 'err');
  $('#q-score').textContent = `${Q.session.ok} / ${Q.session.total}`;
  $('.quiz-ayah .target').style.color = `var(--tj-${q.r})`;
  $('#q-feedback').innerHTML = `<div class="rule-box fade" style="--c:var(--tj-${q.r});margin-top:18px"><div class="rn">${ok ? '✅ ' + T('Exact !','أحسنت!') : '❌ ' + T('Pas tout à fait.','ليس تمامًا.')} ${T('C\'est','الحكم:')} <span style="color:var(--tj-${q.r})">${ruleName(q.r)}</span></div><p class="small" style="margin-top:6px">${ruleDesc(q.r)}</p></div>
    ${q.tr && S.lang !== 'ar' ? `<div class="small muted" style="margin-top:10px" dir="auto">${esc(q.tr)}</div>` : ''}
    <div class="row wrap" style="margin-top:16px;justify-content:flex-end"><button class="btn" data-act="playRef" data-hafs="1" data-ref="${q.s}:${q.a}">${ic('volume')} ${T('Écouter','استمع')}</button><button class="btn" data-act="go" data-href="#/recite/${q.s}/${q.a}">${ic('mic')} ${T('Réciter','سمّع')}</button><button class="btn primary" data-act="nextQ">${T('Question suivante','السؤال التالي')} ${ic('arrow','flip')}</button></div>`;
}

/* ================= MÉMORISATION (SRS + voix) ================= */
const H = { queue:[], cur:null, revealed:false, learn:null, res:null };
function addCards(s, from, to) {
  let n = 0; for (let a = from; a <= to; a++) { const k = `${s}:${a}`; if (!P.srs[k]) { P.srs[k] = { ef:2.5, int:0, reps:0, due:today(), lapses:0, added:today() }; n++; } }
  saveP(); return n;
}
function nextInterval(c, g) { if (g === 0) return 0; const r = c.reps + 1; const i = r === 1 ? [0, 1, 1, 4][g] : r === 2 ? [0, 2, 3, 6][g] : Math.round(c.int * c.ef * [0, 0.6, 1, 1.3][g]); return Math.max(1, i); }
function gradeCard(k, g) {
  const c = P.srs[k]; const q = [1, 3, 4, 5][g];
  if (q < 3) { c.reps = 0; c.int = 0; c.lapses++; c.due = today(); }
  else { c.int = nextInterval(c, g); c.reps++; c.due = addDays(today(), c.int); }
  c.ef = Math.max(1.3, c.ef + 0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)); c.last = today();
  saveP(); logActivity();
}
const engWordsFrom = (raw, s, a) => segsToWords(stripBasmala(parseTajweed(raw), s, a)).map(w => ({ t:w.map(p => p.t).join(''), segs:w }));
async function viewHifz(el, args) {
  const mode = args[0];
  if (mode === 'libre') return hifzLibre(el, args[1]);
  if (mode === 'review') return hifzReview(el);
  if (mode === 'flow') return hifzFlow(el);
  if (mode === 'goal') return hifzGoal(el);
  if (mode === 'cards') return hifzCards(el);
  if (mode === 'learn') return hifzLearn(el, +args[1] || 1, +args[2] || 1, +args[3] || null);
  const cards = Object.entries(P.srs); const due = cards.filter(([, c]) => c.due <= today()).length;
  const mastered = cards.filter(([, c]) => c.int >= 21).length, learning = cards.filter(([, c]) => c.reps >= 1 && c.int < 21).length;
  const bySurah = {}; cards.forEach(([k, c]) => { const s = +k.split(':')[0]; (bySurah[s] = bySurah[s] || []).push(c); });
  const lr = P.lastRead?.s || 1;
  el.innerHTML = `<div class="view-inner fade">
    ${hifzGoalHtml()}
    <button class="card lb-card" data-act="go" data-href="#/hifz/libre/${P.libreLast || P.lastPage || 1}">
      <span class="lb-card-ic">${ic('book')}</span>
      <span style="flex:1;min-width:0;text-align:start"><b class="h3" style="display:block">${T('Révision libre sur le Mushaf','مراجعة حرّة على المصحف')}</b>
      <span class="small muted">${T('Une page vide : commence à réciter où tu veux, les mots s\'écrivent au fil de ta voix et les fautes sont signalées. Tu peux afficher ou masquer les versets à tout moment.','صفحة فارغة: ابدأ التلاوة من أي موضع فتظهر الكلمات مع صوتك وتُنبَّه على الأخطاء. يمكنك إظهار الآيات أو إخفاؤها في أي وقت.')}</span></span>
      <span class="btn primary">${ic('mic')}<span class="lbl"> ${T('Commencer','ابدأ')}</span></span></button>
    <div class="grid g4" style="margin-top:18px">
      <div class="card stat"><div class="v">${cards.length}</div><div class="l">${T('versets dans ton programme','آية في برنامجك')}</div></div>
      <div class="card stat"><div class="v" style="color:#6aa8ff">${due}</div><div class="l">${T('à réviser aujourd\'hui','للمراجعة اليوم')}</div></div>
      <div class="card stat"><div class="v" style="color:var(--gold)">${learning}</div><div class="l">${T('en cours d\'ancrage','قيد التثبيت')}</div></div>
      <div class="card stat"><div class="v" style="color:var(--accent)">${mastered}</div><div class="l">${T('maîtrisés (intervalle ≥ 21 j)','متقنة (فاصل ≥ ٢١ يومًا)')}</div></div>
    </div>
    <div class="grid g2" style="margin-top:18px">
      <div class="card"><div class="h3">${T('Révision du jour','مراجعة اليوم')}</div><p class="small muted" style="margin:8px 0 16px">${T('Récite chaque verset de mémoire au micro : les mots apparaissent au fur et à mesure, les fautes sonnent et s\'affichent en rouge. L\'application te propose ensuite une note.','سمّع كل آية من حفظك بالميكروفون: تظهر الكلمات تباعًا، ويُنبَّه على الخطأ بصوت ويظهر بالأحمر، ثم يقترح التطبيق تقييمًا.')}</p>
        <div class="row wrap"><button class="btn primary" data-act="go" data-href="#/hifz/flow" ${due ? '' : 'disabled'}>${ic('mic')} ${T('En continu','تسميع متصل')}${due ? ' · ' + due : ''}</button><button class="btn" data-act="go" data-href="#/hifz/review" ${due ? '' : 'disabled'}>${T('Verset par verset','آيةً آية')}</button></div>
        ${due ? '' : `<p class="tiny muted" style="margin-top:8px">${T('Tout est à jour ✓','كل شيء محدَّث ✓')}</p>`}
        <p class="tiny faint" style="margin-top:8px">${T('En continu : tu récites tout le passage d\'une traite, les fautes sont signalées au fil de l\'eau et chaque verset reçoit sa note à la fin.','المتصل: تسمّع المقطع كله دفعةً واحدة، ويُنبَّه على الأخطاء أولًا بأول، ثم تُقيَّم كل آية في النهاية.')}</p></div>
      <div class="card"><div class="h3">${T('Apprendre un nouveau passage','حفظ مقطع جديد')}</div><p class="small muted" style="margin:8px 0 12px">${T('Écoute, répète au micro, puis masque progressivement le texte jusqu\'à le réciter seul.','استمع، ثم ردّد بالميكروفون، ثم أخفِ النص تدريجيًا حتى تسمّعه وحدك.')}</p>
        <div class="row wrap"><select class="select" id="h-s" style="flex:1;min-width:180px">${surahOptions(lr)}</select><input class="input" id="h-from" type="number" min="1" value="1" style="width:76px" title="${T('Du verset','من الآية')}"><input class="input" id="h-to" type="number" min="1" value="5" style="width:76px" title="${T('Au verset','إلى الآية')}"></div>
        <div class="row wrap" style="margin-top:12px"><button class="btn primary" data-act="hLearn">${ic('layers')} ${T('Apprendre','احفظ')}</button><button class="btn" data-act="hAdd">${T('Ajouter directement aux révisions','أضف مباشرة إلى المراجعة')}</button></div></div>
    </div>
    <div style="margin-top:18px">${hifzCardsHtml()}</div>
    ${weakWordsHtml()}
    <div class="section-title"><div class="h3">${T('Mon programme par sourate','برنامجي حسب السور')}</div></div>
    ${Object.keys(bySurah).length ? `<div class="surah-grid">${Object.entries(bySurah).sort((a,b)=>a[0]-b[0]).map(([s, cs]) => { const m = cs.filter(c => c.int >= 21).length, l = cs.filter(c => c.reps >= 1).length; return `<div class="surah-item"><div class="surah-num"><span>${s}</span></div><div class="surah-meta"><b>${esc(surahName(+s))}</b><div class="progress" style="margin:6px 0 4px"><i style="width:${l/cs.length*100}%"></i></div><span class="tiny muted">${cs.length} ${T('versets','آية')} · ${l} ${T('appris','محفوظة')} · ${m} ${T('maîtrisés','متقنة')}</span></div><button class="btn sm ghost" title="${T('Retirer','إزالة')}" data-act="hRemove" data-s="${s}">${ic('x')}</button></div>`; }).join('')}</div>` : `<div class="card empty"><div class="big">🌱</div>${T('Ton programme est vide. Commence par une petite sourate (ex. Al-Ikhlâs, 112) ou ajoute des versets depuis le lecteur.','برنامجك فارغ. ابدأ بسورة قصيرة (مثل الإخلاص) أو أضف آيات من القارئ.')}</div>`}
  </div>`;
  const syncTo = () => { const s = SURAHS[$('#h-s').value - 1]; if (s) { $('#h-to').max = s.count; $('#h-from').max = s.count; $('#h-to').value = Math.min(s.count, +$('#h-from').value + 4); } };
  $('#h-s').onchange = syncTo; syncTo();
}
function weakWordsHtml() {
  const list = Object.entries(P.weak || {}).map(([k, v]) => ({ k, ...v, score: v.err * 2 - v.ok })).filter(x => x.score > 0).sort((a, b) => b.score - a.score).slice(0, 24);
  if (!list.length) return '';
  return `<div class="section-title"><div class="h3">${T('Mes mots difficiles','كلماتي الصعبة')}</div><span class="small muted">${T('Les mots où tu t\'es trompé le plus souvent. Clique pour t\'entraîner sur le verset.','الكلمات التي أخطأتَ فيها أكثر. اضغط للتدرّب على الآية.')}</span></div>
    <div class="card"><div class="weak-list">${list.map(x => { const [s, a] = x.k.split(':'); return `<button class="weak" data-act="go" data-href="#/recite/${s}/${a}" title="${x.said ? T('Tu as dit : ','قلتَ: ') + esc(x.said) : ''}"><span class="a">${esc(x.t)}</span><span class="ayah-ref">${s}:${a}</span><span class="n">×${x.err}</span></button>`; }).join('')}</div></div>`;
}
async function hifzReview(el) {
  H.queue = Object.entries(P.srs).filter(([, c]) => c.due <= today()).sort((a, b) => a[1].due.localeCompare(b[1].due) || (+a[0].split(':')[0] - +b[0].split(':')[0]) || (+a[0].split(':')[1] - +b[0].split(':')[1])).map(([k]) => k);
  H.done = 0; H.total = H.queue.length;
  showReviewCard(el);
}
function suggestGrade(res) { if (!res) return null; if (!res.err && !res.fixed && !res.hints) return 3; if (!res.err && res.hints <= 1) return 2; if (res.err <= Math.max(1, Math.round(res.total * 0.15))) return 1; return 0; }
function drawReviewWords() { const z = $('#hz'); if (!z) return; setWordsHtml(z, engWordsHtml(H.revealed ? 'none' : (H.hintMode ? 'hint' : 'blind'), H.revealed) + endMark(+H.cur.split(':')[1])); followNext(z); const nr = $('#hz-rules'); if (nr) nr.innerHTML = nextRulesHtml(); }
async function showReviewCard(el = VIEW()) {
  if (!H.queue.length) { if (ENG.active) ENG.stop(); el.innerHTML = `<div class="view-inner fade"><div class="card empty"><div class="big">🎉</div><div class="h2">${T('Révision terminée !','انتهت المراجعة!')}</div><p class="muted" style="margin:8px 0 18px">${H.total} ${T('verset(s) révisé(s). Qu\'Allah t\'en facilite la mémorisation.','آية روجعت. يسّر الله لك الحفظ.')}</p><button class="btn primary" data-act="go" data-href="#/hifz">${T('Retour','رجوع')}</button></div></div>`; return; }
  const k = H.queue[0]; const [s, a] = k.split(':').map(Number); H.cur = k; H.revealed = false; H.hintMode = false; H.res = null;
  let d; try { d = await api.surah(s); } catch (e) { el.innerHTML = errorBox(e); return; }
  const prev = a > 1 ? engWordsFrom(d.ayahs[a-2].raw, s, a-1).map(w => w.t).join(' ') : null;
  const c = P.srs[k];
  if (!$('#hz-stage')) el.innerHTML = `<div class="view-inner fade" style="max-width:920px" id="hz-stage"></div>`;
  $('#hz-stage').innerHTML = `
    <div class="row" style="justify-content:space-between;margin-bottom:12px"><button class="btn ghost" data-act="go" data-href="#/hifz">${ic('back','flip')} ${T('Quitter','خروج')}</button><span class="small muted">${H.done} ${T('faits','تمت')} · ${H.queue.length} ${T('restants','متبقية')}</span></div>
    <div id="mic-warn"></div>
    <div class="progress" style="margin-bottom:18px"><i style="width:${H.total ? H.done/H.total*100 : 0}%"></i></div>
    <div class="card hifz-stage">
      <div class="row" style="justify-content:center;margin-bottom:14px"><span class="ayah-ref">${k}</span><b>${esc(surahName(s))}</b>${c.lapses ? `<span class="tag">${c.lapses} ${T('oubli(s)','نسيان')}</span>` : ''}</div>
      ${prev ? `<div class="context">… ${esc(prev.split(' ').slice(-8).join(' '))}</div>` : `<div class="small muted">${T('Début de la sourate','بداية السورة')}</div>`}
      <div class="rec-text ${hideStyleClass()}" id="hz" style="margin-top:14px"></div>
      ${recLegendHtml()}
      <p class="small muted" id="hz-help">${T('Appuie sur le micro et récite le verset de mémoire. Tu peux aussi le révéler sans micro.','اضغط على الميكروفون وسمّع الآية من حفظك، أو اكشفها دون ميكروفون.')}</p>
      <div class="dock"><div class="dock-rules" id="hz-rules"></div><div class="dock-heard" id="dock-heard"></div><div class="dock-row"><div class="acts" id="hz-actions">
        <button class="btn" data-act="hHint">${ic('bulb')} ${T('Indice (1ʳᵉ lettre)','تلميح (الحرف الأول)')}</button>
        <button class="btn" data-act="hWord">${T('Mot suivant','الكلمة التالية')}</button>
        <button class="btn primary" data-act="hReveal">${ic('eye')} ${T('Révéler','اكشف')}</button>
      </div>${micBtnHtml()}</div></div>
      <div id="hz-res"></div>
      <div id="hz-grade"></div>
    </div>`;
  micWarning(false);
  ENG.revealIdx = new Set();
  ENG.setWords(engWordsFrom(d.ayahs[a-1].raw, s, a), { ctx:{ s, a }, first: a === 1, onRender: drawReviewWords, onComplete: res => { H.res = res; revealReview(res); } });
  requestAnimationFrame(() => fitToScreen($('#hz'), 40));
}
function revealReview(res) {
  H.revealed = true; drawReviewWords();
  const c = P.srs[H.cur]; const sug = suggestGrade(res);
  const lbl = g => g === 0 ? T('à revoir','أعد') : nextInterval(c, g) + T(' j',' ي');
  $('#hz-actions').innerHTML = `<button class="btn" data-act="playRef" data-ref="${H.cur}">${ic('volume')} ${T('Écouter le récitateur','استمع للقارئ')}</button>`;
  $('#hz-help').textContent = res ? (res.err ? T('Des fautes ont été repérées. Note ta révision :','وُجدت أخطاء. قيّم مراجعتك:') : T('Bravo ! Note ta révision :','أحسنت! قيّم مراجعتك:')) : T('Comment s\'est passée ta récitation ?','كيف كانت تلاوتك؟');
  $('#hz-res').innerHTML = res ? `<div style="margin-top:12px">${resultSummary(res)}</div>` : '';
  $('#hz-grade').innerHTML = `<div class="grade fade">${[[0,T('Oublié','نسيت')],[1,T('Difficile','صعب')],[2,T('Bien','جيد')],[3,T('Facile','سهل')]].map(([g, l]) => `<button class="g${g} ${sug === g ? 'sugg' : ''}" data-act="hGrade" data-g="${g}">${l}<small>${lbl(g)}${sug === g ? ' · ' + T('suggéré','مقترح') : ''}</small></button>`).join('')}</div>`;
}
async function hifzLearn(el, s, from, to) {
  loading(el);
  let d; try { d = await api.surah(s); } catch (e) { el.innerHTML = errorBox(e); return; }
  from = Math.max(1, Math.min(from, d.count)); to = Math.max(from, Math.min(to || from + 4, d.count));
  H.learn = { s, from, to, a:from, level:0, d, revealed:false, res:null };
  renderLearn(el);
}
function learnHide() { const L = H.learn; if (L.revealed || L.level === 0) return 'none'; if (L.level === 2) return 'hint'; if (L.level === 3) return 'blind'; const set = new Set(); ENG.words.forEach((w, i) => { if (((i * 31 + L.a * 7) % 5) < 2 || i === ENG.words.length - 1) set.add(i); }); return set; }
function drawLearnWords() { const z = $('#hz'); if (!z) return; setWordsHtml(z, engWordsHtml(learnHide(), H.learn.revealed) + endMark(H.learn.a)); followNext(z); const nr = $('#hz-rules'); if (nr) nr.innerHTML = nextRulesHtml(); }
function renderLearn(el = VIEW()) {
  const L = H.learn, ay = L.d.ayahs[L.a-1];
  const levels = [T('Lecture','القراءة'), T('Partiel','إخفاء جزئي'), T('Premières lettres','الحروف الأولى'), T('De mémoire','من الحفظ')];
  const n = L.to - L.from + 1, i = L.a - L.from;
  el.innerHTML = `<div class="view-inner fade" style="max-width:940px">
    <div class="row" style="justify-content:space-between;margin-bottom:12px"><button class="btn ghost" data-act="go" data-href="#/hifz">${ic('back','flip')} ${T('Quitter','خروج')}</button><span class="small muted">${L.goal ? `🎯 ${T('Objectif du jour','هدف اليوم')} ${L.goal.learned}/${L.goal.total} · ` : ''}${esc(surahName(L.s))} · ${L.from}–${L.to}</span></div>
    <div id="mic-warn"></div>
    <div class="progress" style="margin-bottom:18px"><i style="width:${(i + L.level/4) / n * 100}%"></i></div>
    <div class="card hifz-stage">
      <div class="row wrap" style="justify-content:center;gap:6px;margin-bottom:18px">${levels.map((l, k) => `<button class="chip ${k===L.level?'on':''}" data-act="lLevel" data-l="${k}">${k+1}. ${l}</button>`).join('')}</div>
      <div class="row" style="justify-content:center;margin-bottom:6px"><span class="ayah-ref">${L.s}:${L.a}</span></div>
      <div class="rec-text ${hideStyleClass()}" id="hz"></div>
      ${recLegendHtml()}
      ${S.showTr && ay.tr && L.level < 3 ? `<div class="translation" dir="auto" style="margin:14px auto 0">${esc(ay.tr)}</div>` : ''}
      <p class="small muted" style="margin-top:14px">${[T('Écoute le verset, puis lis-le à voix haute au micro en suivant le texte.','استمع إلى الآية، ثم اقرأها بصوت مسموع بالميكروفون متابعًا النص.'),T('Récite au micro en complétant les mots masqués.','سمّع بالميكروفون مكمِّلًا الكلمات المخفية.'),T('Récite en t\'aidant seulement de la première lettre de chaque mot.','سمّع مستعينًا بالحرف الأول من كل كلمة فقط.'),T('Récite entièrement de mémoire : les mots apparaissent quand tu les dis.','سمّع من حفظك كاملًا: تظهر الكلمات عند نطقها.')][L.level]}</p>
      <div id="hz-res"></div>
      <div class="dock"><div class="dock-rules" id="hz-rules"></div><div class="dock-heard" id="dock-heard"></div><div class="dock-row"><div class="acts">
        <button class="btn" data-act="lListen">${ic('repeat')} ${T('Écouter ×3','استمع ×٣')}</button>
        <button class="btn" data-act="lRetry">${ic('repeat')} ${T('Recommencer','أعد')}</button>
        ${L.level > 0 ? `<button class="btn" data-act="lReveal">${ic(L.revealed?'eyeoff':'eye')} ${L.revealed?T('Masquer','أخفِ'):T('Vérifier','تحقق')}</button>` : ''}
        ${L.level < 3 ? `<button class="btn primary" data-act="lLevel" data-l="${L.level+1}">${T('Étape suivante','المرحلة التالية')} ${ic('arrow','flip')}</button>` : (L.a < L.to ? `<button class="btn primary" data-act="lNext">${T('Verset suivant','الآية التالية')} ${ic('arrow','flip')}</button>` : `<button class="btn primary" data-act="lFinish">${ic('check')} ${T('Terminer et programmer les révisions','إنهاء وجدولة المراجعة')}</button>`)}
      </div>${micBtnHtml()}</div></div>
      ${L.a > L.from ? `<div style="margin-top:14px"><button class="btn sm ghost" data-act="lChain">${ic('layers')} ${T('Enchaîner les versets','ربط الآيات')} ${L.from}–${L.a}</button></div>` : ''}
    </div></div>`;
  micWarning(false);
  ENG.revealIdx = new Set();
  ENG.setWords(engWordsFrom(ay.raw, L.s, L.a), { ctx:{ s:L.s, a:L.a }, first: L.a === 1, onRender: drawLearnWords, onComplete: res => {
    L.res = res; L.revealed = true; drawLearnWords();
    $('#hz-res').innerHTML = `<div style="margin-top:12px">${resultSummary(res)}</div>${!res.err ? `<p class="small" style="color:var(--accent);margin-top:8px">${L.level < 3 ? T('Parfait ! Passe à l\'étape suivante.','ممتاز! انتقل إلى المرحلة التالية.') : T('Parfait, ce verset est su !','ممتاز، حفظتَ هذه الآية!')}</p>` : ''}`;
  } });
  requestAnimationFrame(() => fitToScreen($('#hz'), 40));
}

/* ---------- révision en continu ---------- */
const FLOW = { blocks:[], bi:0, res:null, show:false, grades:{}, total:0, done:0 };
/* passages = versets consécutifs d'une même page du Mushaf (max 20) : une « page » s'affiche en entier */
async function buildBlocks(keys) {
  const list = keys.map(k => k.split(':').map(Number)).sort((x, y) => x[0] - y[0] || x[1] - y[1]);
  const blocks = []; const pages = {};
  for (const s of [...new Set(list.map(x => x[0]))]) { try { const d = await api.surah(s); pages[s] = d.ayahs.map(a => a.page); } catch { pages[s] = []; } }
  for (const [s, a] of list) {
    const b = blocks[blocks.length - 1], pg = pages[s][a-1];
    if (b && b.s === s && a === b.to + 1 && b.to - b.from < 19 && pg === b.page) b.to = a;
    else blocks.push({ s, from:a, to:a, page:pg });
  }
  return blocks;
}
async function hifzFlow(el) {
  const keys = Object.entries(P.srs).filter(([, c]) => c.due <= today()).map(([k]) => k);
  loading(el);
  Object.assign(FLOW, { blocks: await buildBlocks(keys), bi:0, res:null, total:keys.length, done:0 });
  el.innerHTML = `<div class="view-inner fade page-mode" style="max-width:980px" id="fz-stage"></div>`;
  showFlowBlock();
}
/* téléphone : ajuste la taille du texte pour que tout le passage tienne à l'écran, sans défilement */
function fitToScreen(el, max = 34, min = 14) {
  if (!el) return;
  if (window.innerWidth > 820) { el.style.fontSize = ''; return; }
  const v = VIEW(); if (v) v.scrollTop = 0;
  const dock = document.querySelector('.dock');
  const bottom = dock ? dock.getBoundingClientRect().top : window.innerHeight - 70;
  const avail = bottom - el.getBoundingClientRect().top - 10;
  let lo = min, hi = Math.min(max, S.quranSize), best = min;
  for (let k = 0; k < 9; k++) { const mid = (lo + hi) / 2; el.style.fontSize = mid + 'px'; if (el.scrollHeight <= avail) { best = mid; lo = mid; } else hi = mid; }
  el.style.fontSize = best + 'px';
}
const hideStyleClass = () => (S.hideStyle || 'page') === 'pills' ? '' : 'style-page';
/* défilement automatique : garde le mot attendu visible (au-dessus de la barre du micro) */
function followNext(root) {
  if (!root || !ENG.active) return;
  const nx = root.querySelector('.rw.next'); if (!nx) return;
  const v = VIEW(), vr = v.getBoundingClientRect(), r = nx.getBoundingClientRect();
  const dock = document.querySelector('.dock');
  const bottom = dock && getComputedStyle(dock).position === 'fixed' ? dock.getBoundingClientRect().top : vr.bottom;
  const top = vr.top, h = bottom - top;
  if (r.top < top + 16 || r.bottom > bottom - 16) v.scrollBy({ top: r.top - top - h * 0.3, behavior:'smooth' });
}
let _fitTimer; window.addEventListener('resize', () => { clearTimeout(_fitTimer); _fitTimer = setTimeout(() => ['#fz', '#hz', '#r-text', '#tj-text'].forEach(id => { const e = document.querySelector(id); if (e) fitToScreen(e); }), 200); });
function drawFlow() {
  const z = $('#fz'); if (!z) return;
  setWordsHtml(z, engWordsHtml(FLOW.show || FLOW.res ? 'none' : 'blind', !!FLOW.res));
  const nr = $('#fz-rules'); if (nr) nr.innerHTML = nextRulesHtml();
  followNext(z);
  const st = $('#fz-status'); if (st) st.textContent = ENG.active ? T('J\'écoute… récite tout le passage sans t\'arrêter.','أستمع… سمّع المقطع كله دون توقف.') : T('Appuie sur le micro pour commencer.','اضغط على الميكروفون للبدء.');
}
async function showFlowBlock() {
  const stage = $('#fz-stage'); if (!stage) return;
  if (FLOW.bi >= FLOW.blocks.length) { if (ENG.active) ENG.stop(); stage.innerHTML = `<div class="card empty"><div class="big">🎉</div><div class="h2">${T('Révision terminée !','انتهت المراجعة!')}</div><p class="muted" style="margin:8px 0 18px">${FLOW.done} ${T('verset(s) révisé(s) en continu.','آية روجعت تسميعًا متصلًا.')}</p><button class="btn primary" data-act="go" data-href="#/hifz">${T('Retour','رجوع')}</button></div>`; return; }
  const b = FLOW.blocks[FLOW.bi]; FLOW.res = null; FLOW.show = false;
  let d; try { d = await api.surah(b.s); } catch (e) { stage.innerHTML = errorBox(e); return; }
  const words = []; for (let a = b.from; a <= b.to; a++) engWordsFrom(d.ayahs[a-1].raw, b.s, a).forEach((w, wi) => words.push({ ...w, ay:a, wi }));
  const prev = b.from > 1 ? engWordsFrom(d.ayahs[b.from-2].raw, b.s, b.from-1).map(w => w.t).join(' ') : null;
  stage.innerHTML = `
    <div class="row" style="justify-content:space-between;margin-bottom:12px"><button class="btn ghost" data-act="go" data-href="#/hifz">${ic('back','flip')} ${T('Quitter','خروج')}</button><span class="small muted">${T('Passage','مقطع')} ${FLOW.bi + 1}/${FLOW.blocks.length} · ${FLOW.done}/${FLOW.total} ${T('versets','آية')}</span></div>
    <div id="mic-warn"></div>
    <div class="progress" style="margin-bottom:18px"><i style="width:${FLOW.total ? FLOW.done / FLOW.total * 100 : 0}%"></i></div>
    <div class="card hifz-stage">
      <div class="row wrap" style="justify-content:center;margin-bottom:10px"><b>${esc(surahName(b.s))}</b><span class="ayah-ref">${b.s}:${b.from}${b.to > b.from ? '–' + b.to : ''}</span><button class="chip" data-act="fzShow">${T('Afficher le texte','إظهار النص')}</button></div>
      ${prev ? `<div class="context">… ${esc(prev.split(' ').slice(-8).join(' '))}</div>` : `<div class="small muted">${T('Début de la sourate','بداية السورة')}</div>`}
      <div class="rec-text flow-box ${hideStyleClass()}" id="fz"></div>
      ${recLegendHtml()}
      <div class="small muted" id="fz-status"></div>
      <div class="dock"><div class="dock-rules" id="fz-rules"></div><div class="dock-heard" id="dock-heard"></div><div class="dock-row"><div class="acts" id="fz-actions">
        <button class="btn" data-act="fzHint">${ic('bulb')} ${T('Mot suivant','الكلمة التالية')}</button>
        <button class="btn" data-act="fzEnd">${ic('eye')} ${T('Terminer et noter','إنهاء وتقييم')}</button>
      </div>${micBtnHtml()}</div></div>
      <div id="fz-res"></div>
    </div>`;
  micWarning(false);
  ENG.revealIdx = new Set();
  ENG.setWords(words, { ctx:{ s:b.s, a:b.from, flow:true }, keepOffset:true, onRender: drawFlow, onComplete: res => flowDone(res) });
  requestAnimationFrame(() => fitToScreen($('#fz')));
}
function flowDone(res) {
  const b = FLOW.blocks[FLOW.bi]; FLOW.res = res; drawFlow();
  FLOW.grades = {};
  const rows = [];
  for (let a = b.from; a <= b.to; a++) {
    const idx = res.words.map((w, i) => w.ay === a ? i : -1).filter(i => i >= 0);
    const sub = { err: idx.filter(i => res.info[i].st === 2).length, fixed: idx.filter(i => res.info[i].st === 3).length, untouched: idx.filter(i => res.info[i].st === 0).length, hints: idx.filter(i => ENG.revealIdx.has(i)).length, total: idx.length };
    const g = sub.untouched === sub.total ? null : suggestGrade({ ...sub, err: sub.err + sub.untouched });
    FLOW.grades[a] = g ?? 2;
    rows.push({ a, sub, g });
  }
  const c = a => P.srs[`${b.s}:${a}`];
  $('#fz-actions').innerHTML = `<button class="btn" data-act="playRef" data-ref="${b.s}:${b.from}">${ic('volume')} ${T('Écouter le début','استمع إلى البداية')}</button>`;
  $('#fz-res').innerHTML = `<div class="fade" style="margin-top:14px">${resultSummary(res)}
    <div class="flow-grades">${rows.map(({ a, sub, g }) => `<div class="fg-row"><span class="ayah-ref">${b.s}:${a}</span><span class="small ${sub.err ? '' : 'muted'}" style="${sub.err ? 'color:var(--danger)' : ''}">${sub.err ? `${sub.err} ✖` : sub.fixed ? `↺ ${sub.fixed}` : '✔'}</span>
      <div class="fg-btns">${[[0,T('Oublié','نسيت')],[1,T('Difficile','صعب')],[2,T('Bien','جيد')],[3,T('Facile','سهل')]].map(([k, l]) => `<button class="g${k} ${(FLOW.grades[a]) === k ? 'on' : ''}" data-act="fzGrade" data-a="${a}" data-g="${k}" title="${k ? nextInterval(c(a), k) + ' j' : ''}">${l}</button>`).join('')}</div></div>`).join('')}</div>
    <button class="btn primary" style="margin-top:14px" data-act="fzCommit">${ic('check')} ${T('Valider les notes et continuer','اعتمد التقييمات وتابع')}</button></div>`;
}

/* rafraîchir les écrans après « ce n'est pas une faute » */
OVR.hooks.push((fix, sameCtx) => {
  if (H.res && sameCtx(H.res)) { fix(H.res); if (H.revealed && $('#hz-res')) revealReview(H.res); }
  if (H.learn?.res && sameCtx(H.learn.res)) { fix(H.learn.res); if ($('#hz-res')) $('#hz-res').innerHTML = `<div style="margin-top:12px">${resultSummary(H.learn.res)}</div>`; }
  REC.results.forEach(r => { if (sameCtx(r) && r === OVR.src) fix(r); });
  if (OVR.src && REC.results.includes(OVR.src) && $('#r-results')) { drawRecResults(); $('#r-last').innerHTML = `<div style="margin-top:14px">${resultSummary(REC.results[REC.results.length - 1])}</div>`; }
  if (FLOW.res && (OVR.src === FLOW.res || OVR.src === ENG) && ENG.ctx?.flow) { fix(FLOW.res); flowDone(FLOW.res); }
  if (PR.res && sameCtx(PR.res)) fix(PR.res);
});

/* ================= RÉCITATION ================= */
const REC = { s:1, a:1, d:null, blind:false, results:[], auto:true };
async function viewRecite(el, args) {
  const s = +args[0] || P.lastRead?.s || 1, a = +args[1] || 1;
  loading(el);
  let d; try { d = await api.surah(s); } catch (e) { el.innerHTML = errorBox(e); return; }
  Object.assign(REC, { s, a:Math.min(a, d.count), d, results:[] });
  el.innerHTML = `<div class="view-inner fade" style="max-width:980px">
    <div id="mic-warn"></div>
    <div class="row wrap" style="margin-bottom:16px">
      <select class="select" id="r-s" style="max-width:280px">${surahOptions(s)}</select>
      <span class="small muted r-from-l">${T('à partir du verset','من الآية')}</span><input class="input" id="r-a" title="${T('À partir du verset','من الآية')}" aria-label="${T('À partir du verset','من الآية')}" type="number" min="1" max="${d.count}" value="${REC.a}" style="width:80px">
      <div style="flex:1"></div>
      <button class="chip ${REC.blind?'on':''}" data-act="rBlind">${T('Mode de mémoire (texte caché)','وضع الحفظ (إخفاء النص)')}</button>
      <button class="chip ${REC.auto?'on':''}" data-act="rAuto">${T('Verset suivant automatique','الانتقال التلقائي')}</button>
    </div>
    <div class="card" style="text-align:center;padding:30px 24px">
      <div class="row" style="justify-content:center;margin-bottom:10px"><span class="ayah-ref" id="r-ref"></span><b>${esc(surahName(s))}</b></div>
      <div class="rec-text ${hideStyleClass()}" id="r-text"></div>
      ${recLegendHtml()}
      <div class="heard" id="r-heard" style="margin-top:12px"></div>
      <div class="small muted" id="r-status">${T('Appuie sur le micro et commence à réciter. En cas de faute, un son retentit : redis le mot pour corriger, ou continue.','اضغط على الميكروفون وابدأ التلاوة. عند الخطأ يُسمع تنبيه: أعد الكلمة لتصحيحها، أو تابع.')}</div>
      <div id="r-last"></div>
      <div class="dock"><div class="dock-rules" id="r-rules"></div><div class="dock-heard" id="dock-heard"></div><div class="dock-row"><div class="acts">
        <button class="btn sm" data-act="rListen">${ic('volume')} ${T('Écouter le verset','استمع إلى الآية')}</button>
        <button class="btn sm" data-act="rHint">${ic('bulb')} ${T('Mot suivant','الكلمة التالية')}</button>
        <button class="btn sm" data-act="rRetry">${ic('repeat')} ${T('Recommencer le verset','أعد الآية')}</button>
        <button class="btn sm" data-act="rSkip">${T('Verset suivant','الآية التالية')} ${ic('arrow','flip')}</button>
      </div>${micBtnHtml()}</div></div>
    </div>
    <div class="card" style="margin-top:16px"><div class="row" style="justify-content:space-between"><div class="h3">${T('Résultats de la session','نتائج الجلسة')}</div><span class="small muted" id="r-total"></span></div><div id="r-results" class="small muted" style="margin-top:10px">${T('Aucun verset récité pour l\'instant.','لم تُسمَّع أي آية بعد.')}</div></div>
    <details class="card honest"><summary><b>${ic('info')} ${T('Ce que le micro vérifie — et ce qu\'il ne vérifie pas','ما يتحقق منه الميكروفون وما لا يتحقق منه')}</b></summary><p class="small muted">${T('La reconnaissance vocale repère les <b>mots</b> faux, oubliés, inversés ou sautés. Elle ne peut pas juger la <b>finesse du tajweed</b> (durée des madd, ghunna, qalqala), car elle transcrit le texte sans voyelles. Pour cela, Nour te montre la règle à respecter sur chaque mot et <b>enregistre ta voix</b> : compare « Ma récitation » avec le récitateur. Fais aussi vérifier ta récitation par un enseignant.','التعرف على الصوت يكتشف <b>الكلمات</b> الخاطئة أو المتروكة أو المقدَّمة والمؤخَّرة، لكنه لا يستطيع الحكم على <b>دقائق التجويد</b> (مقادير المدود، والغنة، والقلقلة)، لأنه يكتب النص دون تشكيل. لذلك يعرض «نور» الحكم الواجب في كل كلمة، <b>ويسجّل صوتك</b> لتقارن «تلاوتي» بتلاوة القارئ. واعرض تلاوتك على شيخ متقن.')}</p></details>
  </div>`;
  $('#r-s').onchange = e => location.hash = `#/recite/${e.target.value}/1`;
  $('#r-a').onchange = e => { REC.a = Math.max(1, Math.min(d.count, +e.target.value || 1)); loadRecAyah(); };
  micWarning(false);
  loadRecAyah();
}
function drawRec() {
  const t = $('#r-text'); if (!t) return;
  setWordsHtml(t, engWordsHtml(REC.blind ? 'blind' : 'none') + endMark(REC.a)); followNext(t);
  $('#r-rules').innerHTML = nextRulesHtml();
  $('#r-heard').textContent = ENG.active ? (ENG.lastHeard || '') : '';
  $('#r-status').textContent = ENG.active ? T('J\'écoute… récite à ton rythme.','أستمع… اقرأ على مهل.') : T('Micro en pause. Appuie pour reprendre.','الميكروفون متوقف. اضغط للمتابعة.');
}
function loadRecAyah(keepOffset) {
  $('#r-ref') && ($('#r-ref').textContent = `${REC.s}:${REC.a}`);
  $('#r-a') && ($('#r-a').value = REC.a);
  ENG.revealIdx = new Set();
  ENG.setWords(engWordsFrom(REC.d.ayahs[REC.a-1].raw, REC.s, REC.a), { ctx:{ s:REC.s, a:REC.a }, first: REC.a === 1, keepOffset, onRender: drawRec, onComplete: res => {
    REC.results.push(res);
    if (!res.skipped) { P.recite.words += res.total; P.recite.ok += res.ok + res.fixed; saveP(); }
    drawRecResults();
    $('#r-last').innerHTML = `<div class="fade" style="margin-top:14px">${resultSummary(res)}</div>`;
    if (REC.a < REC.d.count && REC.auto) setTimeout(() => { if ($('#r-text') && REC.results[REC.results.length-1] === res) { REC.a++; loadRecAyah(true); } }, res.err ? 1600 : 800);
    else if (REC.a >= REC.d.count) { ENG.stop(); $('#r-status').textContent = T('Sourate terminée — bârak Allâhu fîk !','انتهت السورة — بارك الله فيك!'); }
  } });
  requestAnimationFrame(() => fitToScreen($('#r-text'), 40));
}
function drawRecResults() {
  const T2 = REC.results.filter(r => !r.skipped); const tw = T2.reduce((x, r) => x + r.total, 0), to = T2.reduce((x, r) => x + r.ok + r.fixed, 0);
  $('#r-total').textContent = tw ? `${Math.round(to/tw*100)}% ${T('de justesse','دقة')}` : '';
  $('#r-results').innerHTML = `<div class="row wrap">${REC.results.map((r, i) => `<button class="chip" data-act="rDetail" data-i="${i}" style="${r.skipped?'':r.err?'color:var(--danger)':r.fixed?'color:var(--gold)':'color:var(--accent)'}">${r.ctx.s}:${r.ctx.a} · ${r.skipped ? T('passé','متروكة') : (r.ok + r.fixed) + '/' + r.total}${r.err ? ` · ${r.err} ✖` : ''}</button>`).join('')}</div>`;
}
function showRecDetail(i) {
  const r = REC.results[i]; if (!r) return;
  modal(`<div class="row" style="justify-content:space-between;margin-bottom:10px"><div class="h3">${surahName(r.ctx.s)} ${r.ctx.s}:${r.ctx.a}</div><button class="btn icon ghost" data-close>${ic('x')}</button></div>
    <div class="rec-text" id="det-words" style="font-size:calc(var(--quran-size)*.85)">${r.words.map((w, k) => { const inf = r.info[k]; return `<span class="rw ${inf.st===1?'ok':inf.st===2?'err':inf.st===3?'fixed':''}" data-det="${i}" data-wi="${k}">${esc(w.t)}</span>`; }).join(' ')}</div>
    <div style="margin-top:14px">${resultSummary(r)}</div>`);
}

/* ================= RECHERCHE ================= */
async function viewSearch(el, args) {
  const q = decodeURIComponent(args.join('/') || '');
  const ex = S.lang === 'ar' ? ['صبر','رحمة','الجنة','الصلاة','الوالدين','2:255','36:1'] : ['patience','miséricorde','pardon','paradis','prière','parents','صبر','رحمة','2:255','36:1'];
  el.innerHTML = `<div class="view-inner fade" style="max-width:900px">
    <form id="sf" class="row"><input class="input lg" id="sq" dir="auto" style="flex:1" placeholder="${T('Un mot en français (patience…), en arabe (صبر) ou une référence (2:255)','كلمة بالعربية (صبر) أو بالفرنسية، أو مرجع (2:255)')}" value="${esc(q)}"><button class="btn primary" style="padding:14px 20px">${ic('search')}</button></form>
    <div class="row wrap" style="margin-top:12px">${ex.map(x => `<button class="chip" data-act="go" data-href="#/search/${encodeURIComponent(x)}">${x}</button>`).join('')}</div>
    <div id="sr" style="margin-top:22px;display:flex;flex-direction:column;gap:10px"></div></div>`;
  $('#sf').onsubmit = e => { e.preventDefault(); const v = $('#sq').value.trim(); if (v) location.hash = '#/search/' + encodeURIComponent(v); };
  if (!q) { $('#sq').focus(); return; }
  const m = q.match(/^(\d{1,3})\s*[:.\s]\s*(\d{1,3})$/); if (m) { location.hash = `#/read/${m[1]}/${m[2]}`; return; }
  const box = $('#sr'); loading(box);
  try {
    const res = await api.search(q);
    if (!res.length) { box.innerHTML = `<div class="empty">${T('Aucun résultat. Essaie un autre mot ou une forme plus courte.','لا توجد نتائج. جرّب كلمة أخرى أو صيغة أقصر.')}</div>`; return; }
    const re = new RegExp('(' + q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi');
    box.innerHTML = `<div class="small muted">${res.length} ${T('résultat(s)','نتيجة')}</div>` + res.slice(0, 200).map(r => `<div class="result" data-act="go" data-href="#/read/${r.s}/${r.a}"><div class="row" style="margin-bottom:6px"><span class="ayah-ref">${r.s}:${r.a}</span><b class="small">${esc(surahName(r.s))}</b></div><div class="${r.isAr?'ar':''}" dir="auto" style="${r.isAr?'font-size:22px;line-height:2':''}">${esc(r.text).replace(re, '<mark>$1</mark>')}</div></div>`).join('');
  } catch (e) { box.innerHTML = errorBox(e); }
}

/* ================= RÉGLAGES ================= */
function normalizeWbwFr(j) {
  const out = {};
  if (Array.isArray(j)) j.forEach(x => { const s = x.s ?? x.surah ?? x.sura, a = x.a ?? x.ayah ?? x.aya, w = x.w ?? x.word ?? x.position, t = x.t ?? x.text ?? x.translation; if (s && a && w && t) { (out[`${s}:${a}`] = out[`${s}:${a}`] || [])[w-1] = t; } });
  else Object.entries(j || {}).forEach(([k, v]) => { const p = k.split(':'); if (p.length === 2 && Array.isArray(v)) out[k] = v; else if (p.length === 3 && typeof v === 'string') { (out[`${p[0]}:${p[1]}`] = out[`${p[0]}:${p[1]}`] || [])[p[2]-1] = v; } });
  return out;
}
function openSettings() {
  const opt = (v, cur, l) => `<option value="${v}" ${cur===v?'selected':''}>${l}</option>`;
  modal(`<div class="row" style="justify-content:space-between;margin-bottom:10px"><div class="h2">${T('Réglages','الإعدادات')}</div><button class="btn icon ghost" data-close>${ic('x')}</button></div>
    <div class="setting-row"><div><b>${T('Langue de l\'application','لغة التطبيق')}</b></div><div class="tabs"><button class="tab ${S.lang==='fr'?'on':''}" data-act="setLang" data-l="fr">Français</button><button class="tab ${S.lang==='ar'?'on':''}" data-act="setLang" data-l="ar">العربية</button></div></div>
    <div class="setting-row"><div><b>${T('Ton prénom','اسمك')}</b></div><input class="input" id="st-name" dir="auto" value="${esc(S.name)}" style="width:160px"></div>
    <div class="setting-row"><div><b>${T('Thème','المظهر')}</b></div><select class="select" id="st-theme">${opt('dark',S.theme,T('Nuit','ليلي'))}${opt('light',S.theme,T('Parchemin','ورقي'))}</select></div>
    <div class="setting-row"><div><b>${T('Police du Coran','خط المصحف')}</b></div><select class="select" id="st-font">${['Amiri Quran','Scheherazade New','Noto Naskh Arabic','Amiri'].map(f => opt(f, S.font, f)).join('')}</select></div>
    <div class="setting-row"><div><b>${T('Taille du texte','حجم الخط')}</b><div class="small muted" id="st-size-v">${S.quranSize}px</div></div><input type="range" id="st-size" min="22" max="56" value="${S.quranSize}"></div>
    <div class="setting-row"><div><b>${T('Lecture (riwâya)','الرواية')}</b><div class="small muted" style="max-width:300px">${T('Les lectures sont transmises par des chaînes de récitateurs, indépendamment des écoles de fiqh (madhhab).','القراءات تُنقل بالأسانيد، وهي مستقلة عن المذاهب الفقهية.')}</div></div><select class="select" id="st-rw" style="max-width:260px">${RIWAYAT.map(r => opt(r.id, S.riwaya || 'hafs', riwayaName(r) + (r.where ? ' — ' + r.where[S.lang==='ar'?1:0] : ''))).join('')}</select></div>
    <div class="setting-row"><div><b>${T('Récitateur','القارئ')}</b><div class="small muted" id="st-rec-note"></div></div><select class="select" id="st-rec" style="max-width:260px"></select></div>
    <div class="setting-row"><div><b>${T('Traduction','الترجمة')}</b></div><select class="select" id="st-tr">${TRANSLATIONS.map(t => opt(t.id, S.translation, S.lang==='ar'?t.ar:t.fr)).join('')}</select></div>
    <div class="h3" style="margin:18px 0 4px">${T('Récitation au micro','التسميع بالميكروفون')}</div>
    <div class="setting-row"><div><b>${T('Sons (faute, correction, réussite)','الأصوات (خطأ، تصحيح، نجاح)')}</b></div><button class="toggle ${S.sounds?'on':''}" data-act="stToggle" data-key="sounds"></button></div>
    <div class="setting-row"><div><b>${T('Enregistrer ma voix pour comparer','تسجيل صوتي للمقارنة')}</b><div class="small muted">${T('Reste sur ton appareil','يبقى على جهازك')}</div></div><button class="toggle ${S.record?'on':''}" data-act="stToggle" data-key="record"></button></div>
    <div class="setting-row"><div><b>${T('Affichage des mots cachés','عرض الكلمات المخفية')}</b><div class="small muted">${T('Page : les mots apparaissent sur des lignes, comme dans un Mushaf','الصفحة: تظهر الكلمات على أسطر كالمصحف')}</div></div><select class="select" id="st-hide">${opt('page', S.hideStyle || 'page', T('Page (style Mushaf)','صفحة (نمط المصحف)'))}${opt('pills', S.hideStyle || 'page', T('Pastilles','أقراص'))}</select></div>
    <div class="setting-row"><div><b>${T('Corrections apprises','التصحيحات المحفوظة')}</b><div class="small muted">${Object.keys(P.aliases || {}).length} ${T('mot(s) où tu as indiqué « ce n\'est pas une faute »','كلمة أشرتَ فيها إلى «ليس هذا خطأً»')}</div></div><button class="btn sm" data-act="clearAliases">${T('Réinitialiser','إعادة الضبط')}</button></div>
    <div class="setting-row"><div><b>${T('Exigence','درجة التدقيق')}</b><div class="small muted">${T('Souple = tolère les approximations de la reconnaissance vocale','المرن = يتسامح مع أخطاء التعرف الصوتي')}</div></div><select class="select" id="st-tol">${opt('strict',S.tolerance,T('Stricte','صارمة'))}${opt('normal',S.tolerance,T('Normale','عادية'))}${opt('souple',S.tolerance,T('Souple','مرنة'))}</select></div>
    <div class="h3" style="margin:18px 0 4px">${T('Lecture','القراءة')}</div>
    <div class="setting-row"><div><b>${T('Défilement automatique','التمرير التلقائي')}</b></div><button class="toggle ${S.autoscroll?'on':''}" data-act="stToggle" data-key="autoscroll"></button></div>
    <div class="setting-row"><div><b>${T('Mot à mot en français (fichier)','ترجمة الكلمات بالفرنسية (ملف)')}</b><div class="small muted">${T('Importe un JSON : {"1:1": ["Au nom", "d\'Allah", …]}','استورد ملف JSON بالصيغة: {"1:1": ["…", "…"]}')}</div></div><label class="btn sm">${ic('upload')} ${T('Importer','استيراد')}<input type="file" id="st-wbw" accept=".json" hidden></label></div>
    <div class="h3" style="margin:18px 0 4px">${T('Mes données','بياناتي')}</div>
    <div class="setting-row"><div><b>${T('Sauvegarde','النسخ الاحتياطي')}</b><div class="small muted">${T('Tout reste sur cet appareil','كل شيء يبقى على هذا الجهاز')}</div></div><div class="row"><button class="btn sm" data-act="export">${ic('download')} ${T('Exporter','تصدير')}</button><label class="btn sm">${ic('upload')} ${T('Importer','استيراد')}<input type="file" id="st-import" accept=".json" hidden></label></div></div>
    <div class="setting-row"><div><b>${T('Mise à jour de l\'application','تحديث التطبيق')}</b><div class="small muted">${T('Force le téléchargement de la dernière version (ta progression est conservée)','يفرض تنزيل آخر إصدار (يُحفظ تقدّمك)')}</div></div><button class="btn sm" data-act="forceUpdate">${ic('download')} ${T('Mettre à jour','تحديث')}</button></div>
    <div class="setting-row"><div><b>${T('Réinitialiser','إعادة الضبط')}</b></div><button class="btn sm danger" data-act="reset">${T('Effacer ma progression','مسح تقدّمي')}</button></div>
    <p class="tiny faint" style="margin-top:14px">${T('Sources','المصادر')} : <a href="https://alquran.cloud" target="_blank">Al Quran Cloud</a> · <a href="https://quran.com" target="_blank">Quran.com</a> · <a href="https://github.com/spa5k/tafsir_api" target="_blank">Tafsir API</a></p>`,
  bg => {
    const re = () => { saveS(); applyTheme(); };
    $('#st-name', bg).oninput = e => { S.name = e.target.value; saveS(); };
    $('#st-theme', bg).onchange = e => { S.theme = e.target.value; re(); };
    $('#st-font', bg).onchange = e => { S.font = e.target.value; re(); };
    $('#st-size', bg).oninput = e => { S.quranSize = +e.target.value; $('#st-size-v', bg).textContent = S.quranSize + 'px'; re(); };
    $('#st-rec', bg).onchange = e => { setReciter(e.target.value); if (PL.surah) player.playSurah(PL.surah, PL.idx+1); };
    $('#st-rw', bg).onchange = async e => { S.riwaya = e.target.value; saveS(); applyTheme(); await fillReciterSelects(); route(); };
    fillReciterSelects();
    $('#st-tr', bg).onchange = e => { S.translation = e.target.value; saveS(); route(); };
    $('#st-tol', bg).onchange = e => { S.tolerance = e.target.value; saveS(); };
    $('#st-hide', bg).onchange = e => { S.hideStyle = e.target.value; saveS(); $$('.rec-text').forEach(x => { x.classList.toggle('style-page', S.hideStyle !== 'pills'); }); };
    $('#st-wbw', bg).onchange = async e => { try { const m = normalizeWbwFr(JSON.parse(await e.target.files[0].text())); const n = Object.keys(m).length; if (!n) throw 0; await idb.set('wbwfr', m); mem.set('wbwfr', Promise.resolve(m)); toast(T(`${n} versets importés`,`تم استيراد ${n} آية`)); } catch { toast(T('Fichier invalide','ملف غير صالح')); } };
    $('#st-import', bg).onchange = async e => { try { const j = JSON.parse(await e.target.files[0].text()); if (j.settings) Object.assign(S, j.settings); if (j.progress) Object.assign(P, j.progress); saveS(); saveP(); toast(T('Données importées','تم الاستيراد')); bg.remove(); applyTheme(); translateShell(); route(); } catch { toast(T('Fichier invalide','ملف غير صالح')); } };
  });
}
function setReciter(id) { if (isHafs()) S.reciter = id; else { S.recBy = S.recBy || {}; S.recBy[S.riwaya] = id; } saveS(); $$('#pl-rec, #st-rec').forEach(x => x.value = id); player.ui(); }
async function fillReciterSelects() {
  const sels = $$('#pl-rec, #st-rec'); const note = $('#st-rec-note');
  if (isHafs()) { const html = RECITERS.map(r => `<option value="${r.id}">${S.lang==='ar'?r.ar:r.name}</option>`).join(''); sels.forEach(x => { x.innerHTML = html; x.value = S.reciter; }); note && (note.textContent = ''); return; }
  const ea = EA_RECITERS[S.riwaya] || [];
  const loadingHtml = ea.map(r => `<option value="${r.id}">${S.lang==='ar'?r.ar:r.name}</option>`).join('') + `<option disabled>…</option>`;
  sels.forEach(x => x.innerHTML = loadingHtml);
  let mq = []; try { mq = await api.mqReciters(riwaya().mq); } catch {}
  const html = (ea.length ? `<optgroup label="${T('Verset par verset','آية آية')}">${ea.map(r => `<option value="${r.id}">${S.lang==='ar'?r.ar:r.name}</option>`).join('')}</optgroup>` : '')
    + (mq.length ? `<optgroup label="${T('Sourate entière (mp3quran)','السورة كاملة (mp3quran)')}">${mq.map(r => `<option value="${r.id}">${esc(r.name)}</option>`).join('')}</optgroup>` : '');
  const cur = curRec() || ea[0]?.id || mq[0]?.id;
  if (cur && !(S.recBy || {})[S.riwaya]) { S.recBy = S.recBy || {}; S.recBy[S.riwaya] = cur; saveS(); }
  $$('#pl-rec, #st-rec').forEach(x => { x.innerHTML = html || `<option>${T('Aucun récitateur disponible','لا يوجد قارئ متاح')}</option>`; if (cur) x.value = cur; });
  const n = $('#st-rec-note'); if (n) n.textContent = ea.length ? '' : T('Pour cette lecture, l\'audio est disponible par sourate entière seulement.','في هذه الرواية يتوفر الصوت للسورة كاملة فقط.');
  player.ui();
}
function translateShell() {
  $$('[data-i18n]').forEach(el => { const [fr, ar] = el.dataset.i18n.split('|'); el.textContent = S.lang === 'ar' ? ar : fr; });
  fillReciterSelects();
  document.title = T('Nour · Apprendre le Coran','نور · تعلّم القرآن');
}

/* ================= ROUTEUR & ACTIONS ================= */
function route() {
  closePop(); if (ENG.active) ENG.stop();
  const [, name = 'home', ...args] = (location.hash || '#/home').split('/');
  const v = VIEW(); v.classList.remove('mu-mode'); clearInterval(LB.timer); if (ENG.onState && !location.hash.startsWith('#/hifz/libre')) ENG.onState = null; $('.mu-sheet-bg')?.remove(); v.scrollTop = 0; window.scrollTo(0, 0);
  const TT = TITLES(); const key = TT[name] ? name : 'home';
  $('#page-title').textContent = TT[key][0]; $('#page-sub').textContent = TT[key][1];
  $$('[data-nav]').forEach(b => b.classList.toggle('active', b.dataset.nav === (key === 'mushaf' ? 'read' : key)));
  const due = Object.values(P.srs).filter(c => c.due <= today()).length;
  $$('.due-badge').forEach(b => { b.textContent = due; b.style.display = due ? '' : 'none'; });
  ({ home:viewHome, read:(el,a)=>viewRead(el,a,false), study:(el,a)=>viewRead(el,a,true), tajweed:viewTajweed, hifz:viewHifz, recite:viewRecite, search:viewSearch, tajia:viewTajIA, mushaf:viewMushaf, ijaz:viewIjaz })[key](v, args);
}
const ACT = {
  go: t => { location.hash = t.dataset.href; },
  reload: () => route(),
  theme: () => { S.theme = S.theme === 'dark' ? 'light' : 'dark'; saveS(); applyTheme(); },
  settings: () => openSettings(),
  setLang: t => { S.lang = t.dataset.l; if (S.lang === 'ar' && S.tafsir === 'french-mokhtasar') S.tafsir = 'ar-tafsir-muyassar'; if (S.lang === 'fr' && S.tafsir === 'ar-tafsir-muyassar') S.tafsir = 'french-mokhtasar'; saveS(); applyTheme(); translateShell(); $('.modal-bg')?.remove(); route(); openSettings(); },
  clearAliases: () => { P.aliases = {}; saveP(); toast(T('Corrections réinitialisées','تمت إعادة الضبط')); $('.modal-bg')?.remove(); openSettings(); },
  stToggle: t => { const k = t.dataset.key; S[k] = !S[k]; t.classList.toggle('on', S[k]); saveS(); },
  playRef: t => player.playRef(t.dataset.ref, t.dataset.hafs === '1'),
  notFault: t => overrideWord(+t.dataset.i),
  playMine: t => playMine(t.dataset.url),
  wordAudio: t => { wordAudio.playbackRate = 1; playWord(t.dataset.path); },
  playFrom: t => { const a = +t.dataset.a; if (S.repeat === 0) { S.repeat = 1; saveS(); $('#pl-rep').value = '1'; } player.playSurah(R.s, a); },
  loopAyah: t => { const a = +t.dataset.a; S.repeat = 0; saveS(); $('#pl-rep').value = '0'; player.playSurah(R.s, a, a); toast(T('Répétition en boucle de ce verset','تكرار هذه الآية')); },
  bookmark: t => { const r = t.dataset.ref, i = P.bookmarks.indexOf(r); i >= 0 ? P.bookmarks.splice(i, 1) : P.bookmarks.unshift(r); saveP(); t.classList.toggle('on', i < 0); toast(i < 0 ? T('Ajouté aux favoris','أضيفت إلى المفضلة') : T('Retiré des favoris','أزيلت من المفضلة')); },
  panel: t => openPanel(+t.dataset.a),
  panelTab: t => openPanel(R.panel, t.dataset.tab),
  panelWords: t => { closePop(); openPanel(+t.dataset.a, 'words'); },
  closePanel: () => { R.panel = null; $('#side').innerHTML = ''; $('#reader-layout').classList.remove('with-panel'); },
  saveNote: t => { const v = $('#panel-note').value.trim(); if (v) P.notes[t.dataset.ref] = v; else delete P.notes[t.dataset.ref]; saveP(); toast(T('Note enregistrée','حُفظت الملاحظة')); },
  addHifz: t => { const [s, a] = t.dataset.ref.split(':').map(Number); const n = addCards(s, a, a); toast(n ? T('Ajouté à ta mémorisation','أضيفت إلى الحفظ') : T('Déjà dans ton programme','موجودة في برنامجك')); },
  copy: async t => { const a = R.data.ayahs[+t.dataset.a - 1]; const txt = engWordsFrom(a.raw, R.s, a.n).map(w => w.t).join(' '); try { await navigator.clipboard.writeText(`${txt}\n${a.tr}\n— ${surahName(R.s)} ${R.s}:${a.n}`); toast(T('Verset copié','نُسخت الآية')); } catch { toast(T('Copie impossible','تعذّر النسخ')); } },
  toggle: async t => { const k = t.dataset.key; S[k] = !S[k]; saveS(); if (k === 'wbw' && S.wbw && !R.wbw) { R.wbw = await api.wbw(R.s).catch(() => { toast(T('Mot à mot indisponible','غير متاح')); return null; }); } rerenderKeep(); },
  size: t => { S.quranSize = Math.max(20, Math.min(60, S.quranSize + +t.dataset.d)); saveS(); applyTheme(); },
  legend: () => { const b = $('#legend-box'); if (b.innerHTML) { b.innerHTML = ''; return; } b.innerHTML = `<div class="card fade" style="margin-bottom:16px;padding:16px"><div class="legend">${RULE_ORDER.map(r => `<span class="li" data-act="rulePop" data-r="${r}"><span class="dot" style="background:var(--tj-${r})"></span>${ruleName(r)}</span>`).join('')}</div></div>`; },
  rulePop: (t, e) => showRulePop(t.dataset.r, e.clientX, e.clientY),
  wordPop: (t, e) => wordPop(+t.dataset.s, +t.dataset.a, +t.dataset.i, e.clientX, e.clientY, $('.a', t)?.textContent),
  lessonDone: t => { const id = t.dataset.id; if (!P.lessonsDone.includes(id)) { P.lessonsDone.push(id); logActivity(); } else P.lessonsDone = P.lessonsDone.filter(x => x !== id); saveP(); route(); },
  qcat: t => { const c = t.dataset.c; Q.cats.has(c) ? Q.cats.delete(c) : Q.cats.add(c); t.classList.toggle('on', Q.cats.has(c)); nextQuestion(); },
  answer: t => answerQuiz(t.dataset.r),
  nextQ: () => nextQuestion(),
  engMic: () => { ENG.toggle(); const b = $('#eng-mic'); b && b.classList.toggle('on', ENG.active); },
  hLearn: () => { location.hash = `#/hifz/learn/${$('#h-s').value}/${$('#h-from').value}/${$('#h-to').value}`; },
  hAdd: () => { const s = +$('#h-s').value, f = +$('#h-from').value, to = +$('#h-to').value; const n = addCards(s, Math.min(f, to), Math.max(f, to)); toast(T(`${n} verset(s) ajouté(s)`,`أضيفت ${n} آية`)); route(); },
  hRemove: t => { const s = t.dataset.s; if (!confirm(T(`Retirer ${surahName(+s)} de ton programme ?`,`إزالة سورة ${surahName(+s)} من برنامجك؟`))) return; Object.keys(P.srs).forEach(k => { if (k.split(':')[0] === s) delete P.srs[k]; }); saveP(); route(); },
  hHint: () => { H.hintMode = true; ENG.hints++; drawReviewWords(); },
  hWord: () => { const i = ENG.hint(); if (i != null) { ENG.revealIdx.add(i); drawReviewWords(); } },
  hReveal: () => { if (ENG.active) ENG.stop(); revealReview(H.res); },
  hGrade: t => { const g = +t.dataset.g; gradeCard(H.cur, g); H.queue.shift(); if (g === 0) H.queue.push(H.cur); else H.done++; showReviewCard(); },
  lLevel: t => { H.learn.level = +t.dataset.l; H.learn.revealed = false; renderLearn(); },
  lReveal: () => { H.learn.revealed = !H.learn.revealed; drawLearnWords(); const b = $('[data-act=lReveal]'); if (b) b.innerHTML = `${ic(H.learn.revealed?'eyeoff':'eye')} ${H.learn.revealed?T('Masquer','أخفِ'):T('Vérifier','تحقق')}`; },
  lRetry: () => { H.learn.revealed = false; renderLearn(); },
  lListen: () => { const L = H.learn; if (ENG.active) ENG.stop(); const old = S.repeat; S.repeat = 3; player.playSurah(L.s, L.a, L.a).then(() => { S.repeat = old; }); },
  lNext: () => { H.learn.a++; H.learn.level = 0; H.learn.revealed = false; renderLearn(); },
  lChain: () => { const L = H.learn; if (ENG.active) ENG.stop(); player.playSurah(L.s, L.from, L.a); toast(T(`Récite les versets ${L.from} à ${L.a} avec le récitateur`,`ردّد الآيات ${L.from}–${L.a} مع القارئ`)); },
  lFinish: () => { const L = H.learn; const n = addCards(L.s, L.from, L.to); logActivity(3); if (L.goal) return goalAfterChunk(); toast(T(`Passage ajouté · ${n} verset(s) en révision`,`أضيف المقطع · ${n} آية للمراجعة`)); location.hash = '#/hifz'; },
  prMore: async () => { const list = $('#pr-list'); loading(list); const more = await findExamples(PR.rules); PR.exs = [...PR.exs.filter(e => e.src === 'lesson'), ...more]; PR.cur = null; $('#pr-stage').innerHTML = ''; drawExList(); },
  prWord: t => playWordsSeq(exPaths(PR.exs[+t.dataset.k])),
  prStart: t => { if (ENG.active) ENG.stop(); startPractice(+t.dataset.k); },
  prMode: t => { if (ENG.active) ENG.stop(); startPractice(PR.cur, t.dataset.m); },
  prClose: () => { if (ENG.active) ENG.stop(); PR.cur = null; $('#pr-stage').innerHTML = ''; drawExList(); },
  prListen: () => { const ex = PR.exs[PR.cur]; if (!ex) return; if (ENG.active) ENG.stop(); wordAudio.playbackRate = 1; if (PR.mode === 'word') playWordsSeq(exPaths(ex)); else { audio.playbackRate = S.speed; player.playRef(`${ex.s}:${ex.a}`); } },
  prSlow: () => { const ex = PR.exs[PR.cur]; if (!ex) return; if (ENG.active) ENG.stop(); if (PR.mode === 'word') { wordAudio.playbackRate = 0.6; wordAudio.preservesPitch = true; playWordsSeq(exPaths(ex)); setTimeout(() => {}, 0); } else { player.playRef(`${ex.s}:${ex.a}`).then(() => { audio.playbackRate = 0.7; }); } },
  prRetry: () => { if (PR.cur != null) startPractice(PR.cur); },
  prSelf: t => prSelf(t.dataset.ok === '1'),
  prRule: t => { location.hash = '#/tajweed/pratique/' + t.dataset.r; },
  fzShow: t => { FLOW.show = !FLOW.show; t.classList.toggle('on', FLOW.show); drawFlow(); },
  fzHint: () => { const i = ENG.hint(); if (i != null) { ENG.revealIdx.add(i); drawFlow(); } },
  fzEnd: () => { if (ENG.active) ENG.stop(); const info = ENG.info.map(x => ({ ...x, heard:[...x.heard] })); const words = ENG.words.map(w => ({ ...w })); flowDone({ ctx:ENG.ctx, words, info, total: words.filter(w => w.n).length, ok: info.filter(x => x.st === 1).length, fixed: info.filter(x => x.st === 3).length, err: info.filter(x => x.st === 2).length, hints:ENG.hints }); },
  fzGrade: t => { FLOW.grades[+t.dataset.a] = +t.dataset.g; $$(`[data-act=fzGrade][data-a="${t.dataset.a}"]`).forEach(x => x.classList.toggle('on', x === t)); },
  fzCommit: () => { const b = FLOW.blocks[FLOW.bi]; for (let a = b.from; a <= b.to; a++) { const k = `${b.s}:${a}`; if (P.srs[k]) gradeCard(k, FLOW.grades[a] ?? 2); } FLOW.done += b.to - b.from + 1; FLOW.bi++; showFlowBlock(); },
  closePop: () => closePop(),
  tjRec: () => tjToggleRec(),
  tjMine: () => TJV.url && playMine(TJV.url),
  tjNext: () => tjGoNext(),
  tjAuto: t => { S.tjAuto = S.tjAuto === false; saveS(); t.classList.toggle('on', S.tjAuto !== false); },
  tjAdd: () => { const s = +$('#tja-s').value, f = +$('#tja-from').value, to = +$('#tja-to').value; const n = tjAddRange(s, Math.min(f, to), Math.max(f, to)); toast(T(`${n} verset(s) ajouté(s) à ta révision tajweed`, `أضيفت ${n} آية إلى مراجعة التجويد`)); route(); },
  tjAddOne: (t, e) => { e.stopPropagation(); const [s, a] = t.dataset.k.split(':').map(Number); tjAddRange(s, a, a); toast(T('Ajouté à ta révision tajweed','أضيفت إلى مراجعة التجويد')); route(); },
  tjAddCur: t => { const k = tjKey(TJV.s, TJV.a); if (tjProg()[k]) { delete tjProg()[k]; saveP(); t.innerHTML = ic('plus') + '<span class="lbl"> ' + T('Ajouter','أضف') + '</span>'; toast(T('Retiré de ta révision tajweed','أزيلت من مراجعة التجويد')); } else { tjAddRange(TJV.s, TJV.a, TJV.a); if (TJV.res) tjGradeProg(k, !tjNotes().length); t.innerHTML = ic('check') + '<span class="lbl"> ' + T('Dans ma révision','في مراجعتي') + '</span>'; toast(T('Ajouté à ta révision tajweed','أضيفت إلى مراجعة التجويد')); } },
  tjRemove: t => { const s = t.dataset.s; if (!confirm(T(`Retirer ${surahName(+s)} de ta révision tajweed ?`, `إزالة ${surahName(+s)} من مراجعة التجويد؟`))) return; Object.keys(tjProg()).forEach(k => { if (k.split(':')[0] === s) delete tjProg()[k]; }); saveP(); route(); },
  tjWord: (t, e) => tjWordPop(+t.dataset.i, e.clientX, e.clientY),
  tjIgnore: t => { P.tjIgnore = P.tjIgnore || {}; P.tjIgnore[`${TJV.s}:${TJV.a}:${t.dataset.i}:${t.dataset.rule}`] = 1; saveP(); closePop(); tjSave(); tjDraw(); tjSummary(); toast(T('Remarque retirée','أزيلت الملاحظة')); },
  tjLoad: async t => { t.disabled = true; try { await TJ.load(p => { const b = $('#tj-prog'); if (b) b.style.width = p * 100 + '%'; }); $('#tj-model')?.remove(); toast(T('Modèle prêt ✓','النموذج جاهز ✓')); } catch (e) { t.disabled = false; toast(T('Téléchargement impossible : ','تعذّر التحميل: ') + (e.message || e)); } },
  forceUpdate: async () => { toast(T('Mise à jour…','جارٍ التحديث…')); try { const r = await navigator.serviceWorker?.getRegistration(); if (r) { r.active?.postMessage('clear'); await r.update(); } if (window.caches) { const ks = await caches.keys(); await Promise.all(ks.filter(k => k.startsWith('nour-v')).map(k => caches.delete(k))); } } catch {} setTimeout(() => location.reload(), 600); },
  install: async () => { const p = window._installPrompt; if (!p) { toast(T('Sur iPhone : bouton Partager puis « Sur l\'écran d\'accueil »','على iPhone: زر المشاركة ثم «إضافة إلى الشاشة الرئيسية»')); return; } p.prompt(); await p.userChoice; window._installPrompt = null; $$('.install-btn').forEach(b => b.hidden = true); },
  rBlind: t => { REC.blind = !REC.blind; t.classList.toggle('on', REC.blind); drawRec(); },
  rAuto: t => { REC.auto = !REC.auto; t.classList.toggle('on', REC.auto); },
  rListen: () => { if (ENG.active) ENG.stop(); player.playRef(`${REC.s}:${REC.a}`); },
  rHint: () => { const i = ENG.hint(); if (i != null) { ENG.revealIdx.add(i); drawRec(); const w = $$('#r-text .rw')[i]; if (w) w.classList.add('hinted'); } },
  rRetry: () => loadRecAyah(),
  rSkip: () => { if (REC.a < REC.d.count) { REC.a++; loadRecAyah(); } },
  rDetail: t => showRecDetail(+t.dataset.i),
  export: () => { const b = new Blob([JSON.stringify({ settings:S, progress:P, exported:new Date().toISOString() }, null, 2)], { type:'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `nour-sauvegarde-${today()}.json`; a.click(); },
  reset: () => { if (!confirm(T('Effacer toute ta progression ? Cette action est définitive.','مسح كل تقدّمك؟ لا يمكن التراجع.'))) return; localStorage.removeItem('nour:progress'); location.reload(); },
  plPlay: () => player.toggle(), plPrev: () => player.prev(), plNext: () => player.next(), plClose: () => player.stop(),
  plSeek: (t, e) => { const r = t.getBoundingClientRect(); if (audio.duration) audio.currentTime = (S.lang === 'ar' ? r.right - e.clientX : e.clientX - r.left) / r.width * audio.duration; },
};
document.addEventListener('click', e => {
  const rEl = e.target.closest('.quran [data-r]');
  if (rEl) { showRulePop(rEl.dataset.r, e.clientX, e.clientY); return; }
  const wEl = e.target.closest('.quran .w');
  if (wEl) { const q = wEl.closest('.quran'); $$('.quran .w.cur').forEach(x => x.classList.remove('cur')); wEl.classList.add('cur'); wordPop(+q.dataset.s, +q.dataset.a, +wEl.dataset.wi, e.clientX, e.clientY, wEl.textContent); return; }
  const det = e.target.closest('.rw[data-det]');
  if (det) { const r = REC.results[+det.dataset.det]; if (r) showWordResult(+det.dataset.wi, e.clientX, e.clientY, r); return; }
  const tw = e.target.closest('#tj-text .tw'); if (tw && TJV.res) { tjWordPop(+tw.dataset.i, e.clientX, e.clientY); return; }
  const rw = e.target.closest('#r-text .rw, #hz .rw, #fz .rw, #pr-text .rw, #fc-z .rw');
  if (rw && (rw.classList.contains('err') || rw.classList.contains('fixed') || rw.classList.contains('ok'))) { showWordResult(+rw.dataset.wi, e.clientX, e.clientY); return; }
  if (rw && rw.classList.contains('hid')) { ENG.revealIdx.add(+rw.dataset.wi); ENG.hints++; ENG.render(); return; }
  if (!e.target.closest('.popover')) closePop();
  const t = e.target.closest('[data-act]'); if (t && ACT[t.dataset.act]) { e.preventDefault(); ACT[t.dataset.act](t, e); }
});
document.addEventListener('keydown', e => {
  if (e.target.matches('input,textarea,select')) return;
  if (e.code === 'Space' && audio.src) { e.preventDefault(); player.toggle(); }
  else if (e.key === 'ArrowRight' && audio.src) S.lang === 'ar' ? player.prev() : player.next();
  else if (e.key === 'ArrowLeft' && audio.src) S.lang === 'ar' ? player.next() : player.prev();
  else if (e.key === '/') { e.preventDefault(); location.hash = '#/search'; }
  else if ((e.key === 'm' || e.key === 'M') && $('#eng-mic')) { e.preventDefault(); ACT.engMic(); }
  else if (['1','2','3','4'].includes(e.key) && $(`[data-act=hGrade][data-g="${+e.key - 1}"]`)) $(`[data-act=hGrade][data-g="${+e.key - 1}"]`).click();
  else if (e.key === 'Enter' && $('[data-act=fzCommit]')) $('[data-act=fzCommit]').click();
  else if ((e.key === 'r' || e.key === 'R') && $('[data-act=hReveal]')) $('[data-act=hReveal]').click();
});
window.addEventListener('hashchange', route);

/* accessibilité : tout bouton à icône seule reçoit un nom lisible par les lecteurs d'écran */
new MutationObserver(ms => { for (const m of ms) m.addedNodes.forEach(n => { if (n.nodeType !== 1) return; const list = n.matches('button[title]') ? [n] : []; n.querySelectorAll('button[title]:not([aria-label])').forEach(b => list.push(b)); list.forEach(b => { if (!b.hasAttribute('aria-label')) b.setAttribute('aria-label', b.title); }); }); }).observe(document.body, { childList:true, subtree:true });
async function init() {
  applyTheme(); translateShell();
  $('#pl-rep').value = String(S.repeat); $('#pl-speed').value = String(S.speed);
  $('#pl-rep').onchange = e => { S.repeat = +e.target.value; PL.left = S.repeat; saveS(); player.ui(); };
  $('#pl-speed').onchange = e => { S.speed = +e.target.value; audio.playbackRate = S.speed; saveS(); };
  $('#pl-rec').onchange = e => { setReciter(e.target.value); if (PL.surah && !PL.single) player.playSurah(PL.surah, PL.surahMode ? 1 : PL.idx+1); };
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    const hadController = !!navigator.serviceWorker.controller; let reloaded = false;
    navigator.serviceWorker.register('sw.js').then(reg => { reg.update().catch(() => {}); setInterval(() => reg.update().catch(() => {}), 30 * 60 * 1000); }).catch(() => {});
    /* nouvelle version installée → rechargement automatique (une seule fois) */
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadController && !reloaded && !ENG.active) { reloaded = true; location.reload(); } });
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') navigator.serviceWorker.getRegistration().then(r => r && r.update()).catch(() => {}); });
  }
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); window._installPrompt = e; $$('.install-btn').forEach(b => b.hidden = false); });
  try { SURAHS = await api.surahList(); } catch (e) { VIEW().innerHTML = errorBox(e); $('#page-title').textContent = 'Nour'; return; }
  route();
}
init();
