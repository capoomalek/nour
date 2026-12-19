/* ============ NOUR — moteur de récitation (reconnaissance vocale, fautes, sons, enregistrement) ============ */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const IS_MOBILE = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent));
const IS_IOS = /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent));
const IS_CHROME = /Chrome\//.test(navigator.userAgent) && !/Edg\/|OPR\/|Brave/.test(navigator.userAgent) && !navigator.brave;
const LETTER_NAMES = { 'ا':'الف','ل':'لام','م':'ميم','ر':'را','ك':'كاف','ه':'ها','ي':'يا','ع':'عين','ص':'صاد','ط':'طا','س':'سين','ح':'حا','ق':'قاف','ن':'نون' };
/* lettres que la reconnaissance vocale confond souvent (accent, emphase) */
const SKEL = { 'ص':'س','ث':'س','ض':'د','ظ':'ز','ذ':'ز','ط':'ت','ق':'ك','ح':'ه','ع':'ا','غ':'خ' };
const TOL = { strict:0.82, normal:0.7, souple:0.6 };
const pad3 = n => String(n).padStart(3, '0');
function lev(a, b) { const m = a.length, n = b.length; if (!m) return n; if (!n) return m; let p = Array.from({length:n+1}, (_, j) => j); for (let i = 1; i <= m; i++) { const c = [i]; for (let j = 1; j <= n; j++) c[j] = Math.min(p[j] + 1, c[j-1] + 1, p[j-1] + (a[i-1] === b[j-1] ? 0 : 1)); p = c; } return p[n]; }
const sim = (a, b) => a === b ? 1 : 1 - lev(a, b) / Math.max(a.length, b.length, 1);
const skel = w => [...w].map(c => SKEL[c] || c).join('');
const wordSim = (a, b) => Math.max(sim(a, b), sim(skel(a), skel(b)) * 0.97);
const tol = () => TOL[S.tolerance] || 0.7;
/* tolérance en nombre de lettres, calculée sur la longueur du mot attendu : un mot court doit être exact */
function wordOk(heard, exp, extra = 0) {
  if (heard === exp) return true;
  const d = Math.min(lev(heard, exp), lev(skel(heard), skel(exp)));
  return d <= Math.floor(exp.length * (1 - tol() - extra));
}
const cloneInfo = arr => arr.map(x => ({ st:x.st, heard:[...x.heard], prov:x.prov }));

/* ---------- sons ---------- */
let actx;
function beep(kind) {
  if (!S.sounds) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const t = actx.currentTime;
    const tone = (f, st, d, type = 'sine', vol = .16) => { const o = actx.createOscillator(), g = actx.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t + st); g.gain.linearRampToValueAtTime(vol, t + st + .015); g.gain.exponentialRampToValueAtTime(.0001, t + st + d); o.connect(g).connect(actx.destination); o.start(t + st); o.stop(t + st + d + .05); };
    if (kind === 'err') { tone(233, 0, .16, 'square', .06); tone(175, .15, .26, 'square', .06); }
    else if (kind === 'fix') { tone(660, 0, .1); tone(880, .09, .16); }
    else if (kind === 'done') { tone(523, 0, .14); tone(659, .11, .14); tone(784, .22, .3); }
  } catch {}
}

/* ---------- enregistrement de ta voix (pour comparer ton tajweed) ---------- */
const RECORD = { mr:null, chunks:[], stream:null };
async function recStart() {
  /* sur téléphone, le micro ne peut pas servir à la fois à l'enregistrement et à la reconnaissance vocale */
  if (!S.record || IS_MOBILE || !navigator.mediaDevices || !window.MediaRecorder) return;
  try {
    RECORD.stream = RECORD.stream || await navigator.mediaDevices.getUserMedia({ audio:true });
    if (RECORD.mr && RECORD.mr.state === 'recording') return;
    RECORD.chunks = []; RECORD.mr = new MediaRecorder(RECORD.stream);
    RECORD.mr.ondataavailable = e => e.data.size && RECORD.chunks.push(e.data);
    RECORD.mr.start();
  } catch {}
}
function recCut() {
  return new Promise(res => {
    const mr = RECORD.mr; if (!mr || mr.state !== 'recording') return res(null);
    mr.onstop = () => res(RECORD.chunks.length ? URL.createObjectURL(new Blob(RECORD.chunks, { type: mr.mimeType || 'audio/webm' })) : null);
    try { mr.stop(); } catch { res(null); }
  });
}
function recRelease() { try { RECORD.mr && RECORD.mr.state === 'recording' && RECORD.mr.stop(); } catch {} if (RECORD.stream) RECORD.stream.getTracks().forEach(t => t.stop()); RECORD.stream = null; RECORD.mr = null; }
const myAudio = new Audio();
function playMine(url) { if (!url) return; audio.pause(); myAudio.src = url; myAudio.play().catch(() => {}); }

/* ---------- moteur ---------- */
/* info[i].st : 0 = à venir · 1 = correct · 2 = faute · 3 = corrigé */
const ENG = {
  active:false, rec:null, words:[], info:[], ptr:0, base:[], basePtr:0, finals:[], interim:'', offset:0, used:0,
  completing:false, revealIdx:new Set(), errSeen:0, fixSeen:0, hints:0, ctx:null, onRender:null, onComplete:null, onState:null,
  setWords(words, opts = {}) {
    this.ctx = opts.ctx || null;
    this.words = words.map((w, i) => { const n = norm(w.t).replace(/\s/g, ''); const muq = (opts.first ? i === 0 : (w.ay === 1 && w.wi === 0)) && /\u0653/.test(w.t); return { t:w.t, segs:w.segs || [{ t:w.t, r:null }], n, ay:w.ay, wi:w.wi, s:w.s, alt: muq ? [...n].map(c => LETTER_NAMES[c] || c).join('') : null }; });
    this.info = this.words.map(w => ({ st: w.n ? 0 : 1, heard:[] }));
    this.ptr = 0; while (this.ptr < this.words.length && !this.words[this.ptr].n) this.ptr++;
    this.base = cloneInfo(this.info); this.basePtr = this.ptr;
    if (!this.active) { this.finals = []; this.interim = ''; this.offset = 0; }
    else if (!opts.keepOffset) this.offset = this.tokens().length;
    this.completing = false; this.errSeen = 0; this.fixSeen = 0; this.hints = 0;
    this.needLocate = !!opts.locate; this.onLocate = opts.onLocate || null; this.startIdx = this.needLocate ? -1 : this.ptr;
    this.onRender = opts.onRender || null; this.onComplete = opts.onComplete || null;
    if (this.active) { recStart(); this.align(); }
    this.render();
  },
  render() {
    this.onRender && this.onRender();
    const d = document.getElementById('dock-heard');
    if (d) d.innerHTML = this.active ? (this.lastError ? `<span style="color:var(--danger)">${esc(micErrorText(this.lastError))}</span>` : this.lastHeard ? `<span class="dot-live"></span>${esc(this.lastHeard)}` : `<span class="dot-live"></span>${T('J\'écoute… parle normalement','أستمع… تكلّم بشكل طبيعي')}`) : (this.lastError ? `<span style="color:var(--danger)">${esc(micErrorText(this.lastError))}</span>` : '');
  },
  tokens() {
    const f = this.finals.flatMap(x => norm(x).split(' ').filter(Boolean).map(t => ({ t, final:true })));
    const i = norm(this.interim).split(' ').filter(Boolean).map(t => ({ t, final:false }));
    return f.concat(i);
  },
  matchAt(p, toks, h) {
    const w = this.words[p]; if (!w || !w.n) return 0;
    if (wordOk(toks[h].t, w.n)) return 1;
    const al = P.aliases && P.aliases[w.n]; if (al && al.includes(toks[h].t)) return 1;
    if (h + 1 < toks.length && wordOk(toks[h].t + toks[h+1].t, w.n, .05)) return 2;
    if (w.alt) for (let n = 1; n <= 6 && h + n <= toks.length; n++) if (wordSim(toks.slice(h, h + n).map(x => x.t).join(''), w.alt) >= .7) return n;
    return 0;
  },
  /* Alignement non bloquant :
     - une faute est notée et la récitation continue (le mot suivant est reconnu même après une faute)
     - un mot oublié est noté quand on enchaîne sur la suite
     - « reprise » : si tu reviens quelques mots en arrière, rien n'est compté comme faute, et si tu redis
       correctement un mot faux, il passe en « corrigé » (la faute reste visible et enregistrée) */
  /* récitation libre : trouve sur la page l'endroit où l'on a commencé (3 premiers mots entendus) */
  locateIdx(toks) {
    const T3 = toks.slice(0, 3).map(x => x.t), idx = [];
    this.words.forEach((w, i) => { if (w.n) idx.push(i); });
    let best = -1, bs = 0, sec = 0;
    for (let k = 0; k + T3.length <= idx.length; k++) {
      let sc = 0;
      for (let j = 0; j < T3.length; j++) { const w = this.words[idx[k + j]]; sc += Math.max(wordSim(T3[j], w.n), w.alt ? wordSim(T3[j], w.alt) : 0, j + 1 < T3.length ? wordSim(T3[j], w.n + (this.words[idx[k + j + 1]]?.n || '')) * .95 : 0); }
      sc /= T3.length;
      if (sc > bs) { sec = bs; bs = sc; best = idx[k]; } else if (sc > sec) sec = sc;
    }
    return (bs >= .72 && bs - sec > .03) || bs >= .88 ? best : -1;
  },
  startAt(i) { this.needLocate = false; this.base = cloneInfo(this.info); this.basePtr = i; this.startIdx = i; this.offset = this.tokens().length; this.ptr = i; this.render(); },
  relocate() { this.base = cloneInfo(this.info); this.needLocate = true; this.offset = this.tokens().length; this.render(); },
  align() {
    if (this.completing || !this.words.length) return;
    if (this.needLocate) {
      const toks = this.tokens().slice(this.offset);
      this.lastHeard = toks.slice(-10).map(x => x.t).join(' ');
      if (toks.length < 3) { this.render(); return; }
      const i = this.locateIdx(toks);
      if (i < 0) { if (toks.filter(x => x.final).length >= 7) this.offset = this.tokens().length - 2; this.render(); return; }
      this.needLocate = false; this.basePtr = i; this.startIdx = i; this.base = cloneInfo(this.base.length ? this.base : this.info);
      this.onLocate && this.onLocate(i);
    }
    const toks = this.tokens().slice(this.offset);
    const info = cloneInfo(this.base); let p = this.basePtr, used = 0, replay = -1; const L = this.words.length;
    const adv = () => { while (p < L && !this.words[p].n) p++; };
    const nextReal = j => { while (j < p && !this.words[j].n) j++; return j; };
    for (let h = 0; h < toks.length && p < L; h++) {
      const fin = toks[h].final;
      if (replay >= 0) {
        const m = this.matchAt(replay, toks, h);
        if (m) { if (info[replay].st === 2) info[replay].st = 3; replay = nextReal(replay + 1); if (replay >= p) replay = -1; h += m - 1; used = h + 1; continue; }
        replay = -1;
      }
      const m = this.matchAt(p, toks, h);
      if (m) { info[p].st = info[p].st === 2 ? 3 : 1; p++; adv(); h += m - 1; used = h + 1; continue; }
      if (p + 1 < L && this.words[p+1].n && wordOk(toks[h].t, this.words[p].n + this.words[p+1].n)) { info[p].st = info[p].st === 2 ? 3 : 1; info[p+1].st = 1; p += 2; adv(); used = h + 1; continue; }
      let jumped = false;
      for (let k = 1; k <= 2 && p + k < L; k++) {
        const mm = this.matchAt(p + k, toks, h);
        if (mm) { for (let j = p; j < p + k; j++) if (info[j].st === 0 && this.words[j].n) { info[j].st = 2; info[j].heard.push('∅'); if (!fin) info[j].prov = true; } info[p+k].st = 1; p = p + k + 1; adv(); h += mm - 1; used = h + 1; jumped = true; break; }
      }
      if (jumped) continue;
      let back = -1;
      for (let j = p - 1; j >= Math.max(0, p - 8); j--) if (this.words[j].n && this.matchAt(j, toks, h)) { back = j; break; }
      if (back >= 0) { if (info[back].st === 2) info[back].st = 3; replay = nextReal(back + 1); if (replay >= p) replay = -1; used = h + 1; continue; }
      if (!fin) continue;
      if (info[p].st === 0 || info[p].st === 2) { info[p].st = 2; info[p].prov = false; info[p].heard.push(toks[h].t); }
      used = h + 1;
    }
    this.info = info; this.ptr = p; this.used = used; this.replay = replay;
    const errEvents = info.reduce((a, x) => a + (x.prov ? 0 : x.heard.length), 0), fixes = info.filter(x => x.st === 3).length;
    if (errEvents > this.errSeen) beep('err'); else if (fixes > this.fixSeen) beep('fix');
    this.errSeen = errEvents; this.fixSeen = fixes;
    this.lastHeard = toks.slice(-10).map(x => x.t).join(' ');
    this.render();
    if (p >= L) this.complete();
  },
  async complete() {
    this.completing = true;
    const info = cloneInfo(this.info), words = this.words.map(w => ({ ...w }));
    const res = { ctx:this.ctx, words, info, total: words.filter(w => w.n).length, ok: info.filter((x, i) => x.st === 1 && words[i].n).length, fixed: info.filter(x => x.st === 3).length, err: info.filter(x => x.st === 2).length, hints:this.hints };
    this.offset += this.used;
    recordWeakWords(res);
    if (!res.err && !res.fixed) beep('done');
    res.url = await recCut();
    this.onComplete && this.onComplete(res);
  },
  hint() { const w = this.words[this.ptr]; if (!w) return null; this.hints++; return this.ptr; },
  start() {
    if (!SR) return false;
    const rec = new SR(); rec.lang = 'ar-SA'; rec.continuous = true; rec.interimResults = true; rec.maxAlternatives = 1;
    /* on reconstruit tout à partir de e.results : sur Chrome Android, un résultat final répète souvent les précédents */
    rec.onresult = e => {
      const fin = []; let interim = '';
      for (let i = 0; i < e.results.length; i++) { const t = e.results[i][0].transcript; if (e.results[i].isFinal) fin.push(t); else interim += ' ' + t; }
      const ded = [];
      fin.forEach(t => { const n = norm(t), last = ded.length ? norm(ded[ded.length-1]) : ''; if (last && n.startsWith(last)) ded[ded.length-1] = t; else if (!(last && last.startsWith(n))) ded.push(t); });
      const lastF = ded.length ? norm(ded.join(' ')) : '', it = norm(interim);
      if (lastF && it.startsWith(lastF)) interim = it.slice(lastF.length);
      this.finals = ded; this.interim = interim; this.lastError = null; this.align();
    };
    rec.onstart = () => { this.lastError = null; this.render(); };
    rec.onerror = e => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { toast(T('Accès au micro refusé','تم رفض الوصول إلى الميكروفون')); this.stop(); }
      else if (e.error === 'network') { this.stop(); micWarning(true); }
      else if (e.error !== 'no-speech' && e.error !== 'aborted') { this.lastError = e.error; this.render(); if (e.error === 'audio-capture' || e.error === 'language-not-supported') this.stop(); }
    };
    rec.onend = () => { if (this.active) { this.sessions = (this.sessions || 0) + 1; this.base = cloneInfo(this.info); if (!this.needLocate) this.basePtr = this.ptr; this.finals = []; this.interim = ''; this.offset = 0; try { rec.start(); } catch {} } };
    this.rec = rec; this.active = true; this.finals = []; this.interim = ''; this.offset = 0; this.base = cloneInfo(this.info); this.basePtr = this.ptr;
    try { rec.start(); } catch { this.active = false; toast(T('Impossible de démarrer le micro','تعذّر تشغيل الميكروفون')); return false; }
    audio.pause(); recStart(); logActivity(); wakeLock(true);
    this.onState && this.onState(); this.render();
    return true;
  },
  stop() {
    this.active = false; try { this.rec && this.rec.stop(); } catch {} this.rec = null;
    recCut(); recRelease(); wakeLock(false);
    this.onState && this.onState(); this.render();
  },
  toggle() { this.active ? this.stop() : this.start(); },
};

/* ---------- rendu partagé ---------- */
/* hide : 'none' | 'blind' (caché jusqu'à récitation) | 'hint' (1ʳᵉ lettre) | Set d'index cachés */
function engWordsHtml(hide = 'none', showAll = false) {
  return ENG.words.map((w, i) => {
    const inf = ENG.info[i] || { st:0 };
    const cls = inf.st === 1 ? 'ok' : inf.st === 2 ? 'err' : inf.st === 3 ? 'fixed' : '';
    const isHidden = !showAll && inf.st === 0 && !(ENG.revealIdx && ENG.revealIdx.has(i)) && (hide === 'blind' || hide === 'hint' || (hide instanceof Set && hide.has(i)));
    const end = w.ay && (i === ENG.words.length - 1 || ENG.words[i+1].ay !== w.ay) ? endMark(w.ay) : '';
    return `<span class="rw ${cls} ${i === ENG.ptr && ENG.active ? 'next' : ''} ${isHidden ? 'hid' : ''} ${isHidden && hide === 'hint' ? 'hint' : ''}" data-wi="${i}" data-f="${esc(norm(w.t).charAt(0))}">${esc(w.t)}</span>${end}`;
  }).join(' ');
}
function rulesOfWord(w) { return [...new Set((w?.segs || []).map(p => p.r).filter(r => r && r !== 's'))]; }
function ruleChips(rules) { return rules.map(r => `<span class="rule-chip" style="--c:var(--tj-${r})" data-act="rulePop" data-r="${r}"><i></i>${ruleName(r)} · ${ruleShort(r)}</span>`).join(''); }
function nextRulesHtml() {
  if (!ENG.active || ENG.ptr >= ENG.words.length) return '';
  const rs = rulesOfWord(ENG.words[ENG.ptr]);
  return rs.length ? `<div class="next-rules fade"><span class="tiny muted">${T('Attention au mot suivant :','انتبه في الكلمة التالية:')}</span> ${ruleChips(rs)}</div>` : '';
}
function wordAudioPath(s, a, i) { return `wbw/${pad3(s)}_${pad3(a)}_${pad3(i + 1)}.mp3`; }
function showWordResult(i, x, y, src = ENG) {
  const w = src.words[i], inf = src.info[i]; if (!w) return;
  const heard = inf.heard.filter(h => h !== '∅');
  const skipped = inf.heard.includes('∅') && !heard.length;
  const rs = rulesOfWord(w); const ctx = src.ctx;
  const wa = w.ay || ctx?.a, widx = w.wi ?? (i + (ctx?.offset || 0)), canWord = ctx && (isHafs() || ctx.hafs);
  OVR.src = src;
  const status = inf.st === 3 ? `<span style="color:var(--gold)">↺ ${T('Faute corrigée — elle reste comptée dans ton historique','خطأ صُحِّح — يبقى محسوبًا في سجلّك')}</span>` : inf.st === 2 ? `<span style="color:var(--danger)">✖ ${T('Faute','خطأ')}</span>` : `<span style="color:var(--accent)">✔ ${T('Correct','صحيح')}</span>`;
  showPop(`<div class="pt">${status}</div>
    ${inf.heard.length ? `<div class="cmp"><div class="tiny muted">${T('Ce que tu as dit','ما قلتَه')}</div><div class="said">${skipped ? `<span class="small muted" style="font-family:var(--font-ui)">${T('(mot oublié)','(كلمة متروكة)')}</span>` : heard.map(esc).join(' <span class="faint">·</span> ')}</div></div>` : ''}
    <div class="cmp"><div class="tiny muted">${T('Le texte correct','النص الصحيح')}</div><div class="right">${w.segs.map(p => p.r ? `<span class="tj-${p.r}">${esc(p.t)}</span>` : esc(p.t)).join('')}</div></div>
    ${rs.length ? `<div class="tiny muted" style="margin:8px 0 4px">${T('Règles de tajweed dans ce mot','أحكام التجويد في هذه الكلمة')}</div><div class="row wrap" style="gap:6px">${ruleChips(rs)}</div>` : ''}
    ${ctx ? `<div class="row wrap" style="margin-top:12px">${canWord ? `<button class="btn sm" data-act="wordAudio" data-path="${wordAudioPath(ctx.s, wa, widx)}">${ic('volume')} ${T('Écouter le mot','استمع إلى الكلمة')}</button>` : ''}<button class="btn sm" data-act="playRef" data-ref="${ctx.s}:${wa}" ${ctx.hafs ? 'data-hafs="1"' : ''}>${ic('play')} ${T('Le verset','الآية')}</button></div>` : ''}
    ${inf.st === 2 || inf.st === 3 ? `<div class="notfault"><button class="btn sm" data-act="notFault" data-i="${i}">${ic('check')} ${T('Ce n\'est pas une faute','ليس هذا خطأً')}</button><div class="tiny faint">${T('La reconnaissance vocale s\'est trompée ? Nour retiendra cette variante pour ce mot.','أخطأ التعرف على الصوت؟ سيحفظ «نور» هذا النطق لهذه الكلمة.')}</div></div>` : ''}`, x, y, true);
}
function micWarning(failed) {
  const box = $('#mic-warn'); if (!box) { if (failed) toast(T('La reconnaissance vocale ne répond pas : utilise Google Chrome','التعرف على الصوت لا يستجيب: استخدم متصفح Google Chrome')); return; }
  const standaloneIOS = IS_IOS && (navigator.standalone || matchMedia('(display-mode: standalone)').matches);
  if (standaloneIOS) { box.innerHTML = `<div class="card warn"><b>${T('Sur iPhone, le micro ne fonctionne pas dans l\'application installée.','على iPhone لا يعمل الميكروفون داخل التطبيق المثبّت.')}</b><p class="small muted">${T('Ouvre Nour dans Safari (pas depuis l\'icône de l\'écran d\'accueil) et vérifie que Siri / Dictée est activé dans Réglages.','افتح «نور» من متصفح Safari، وتأكد من تفعيل Siri/الإملاء في الإعدادات.')}</p></div>`; return; }
  if (!failed && (IS_CHROME || (IS_IOS && SR)) && SR) { box.innerHTML = ''; return; }
  box.innerHTML = !SR ? `<div class="card warn" style="--w:var(--danger)"><b>${T('Reconnaissance vocale non disponible dans ce navigateur.','التعرف على الصوت غير متاح في هذا المتصفح.')}</b><p class="small muted">${T('Utilise Google Chrome sur ordinateur ou Android.','استخدم Google Chrome على الحاسوب أو أندرويد.')}</p></div>`
    : `<div class="card warn"><b>${failed ? T('Le service de reconnaissance vocale ne répond pas.','خدمة التعرف على الصوت لا تستجيب.') : T('Navigateur non recommandé pour le micro.','هذا المتصفح غير مناسب للميكروفون.')}</b><p class="small muted">${IS_CHROME ? T('Vérifie ta connexion, désactive un éventuel VPN ou bloqueur, puis réessaie.','تحقق من الاتصال، وعطّل أي VPN أو مانع إعلانات، ثم أعد المحاولة.') : T('La reconnaissance vocale fonctionne de façon fiable seulement dans <b>Google Chrome</b>. Edge, Brave et Opera renvoient souvent une erreur « network ».','التعرف على الصوت يعمل بشكل موثوق في <b>Google Chrome</b> فقط، أما Edge وBrave وOpera فكثيرًا ما تُظهر خطأ «network».')}</p></div>`;
}
function micBtnHtml(big = true) { return `<button class="mic ${big ? '' : 'sm'} ${ENG.active ? 'on' : ''}" id="eng-mic" data-act="engMic" ${SR ? '' : 'disabled'} title="${T('Réciter au micro','التلاوة بالميكروفون')}">${ic('mic')}</button>`; }
function resultSummary(res) {
  return `<div class="row wrap" style="justify-content:center;gap:8px">
    <span class="chip" style="color:var(--accent)">✔ ${res.ok} ${T('justes','صحيحة')}</span>
    ${res.fixed ? `<span class="chip" style="color:var(--gold)">↺ ${res.fixed} ${T('corrigés','مُصحَّحة')}</span>` : ''}
    ${res.err ? `<span class="chip" style="color:var(--danger)">✖ ${res.err} ${T('fautes','أخطاء')}</span>` : ''}
    ${res.url ? `<button class="chip" data-act="playMine" data-url="${res.url}">${ic('play').replace('<svg','<svg style="width:12px;height:12px"')} ${T('Ma récitation','تلاوتي')}</button>` : ''}
    ${res.ctx ? `<button class="chip" data-act="playRef" data-ref="${res.ctx.s}:${res.ctx.a}">${ic('volume').replace('<svg','<svg style="width:12px;height:12px"')} ${T('Le récitateur','القارئ')}</button>` : ''}
  </div>${res.err || res.fixed ? `<p class="tiny muted" style="margin-top:8px">${T('Clique sur un mot rouge ou orange pour voir ce que tu as dit et la bonne prononciation.','اضغط على كلمة حمراء أو برتقالية لترى ما قلتَه والنطق الصحيح.')}</p>` : ''}`;
}

/* ---------- « Ce n'est pas une faute » ---------- */
const OVR = { src:null, hooks:[] };
function overrideWord(i) {
  const src = OVR.src || ENG; const w = src.words?.[i], inf = src.info?.[i]; if (!w || !inf) return;
  const heard = inf.heard.filter(h => h && h !== '∅');
  if (heard.length) { P.aliases = P.aliases || {}; P.aliases[w.n] = [...new Set([...(P.aliases[w.n] || []), ...heard])]; saveP(); }
  const sameCtx = o => o && o.ctx && src.ctx && o.ctx.s === src.ctx.s && o.ctx.a === src.ctx.a;
  const fix = o => {
    if (!o || !o.info || !o.info[i] || o.words?.[i]?.n !== w.n) return;
    o.info[i] = { st:1, heard:[] };
    if (o.total != null) { o.ok = o.info.filter((x, k) => x.st === 1 && o.words[k].n).length; o.err = o.info.filter(x => x.st === 2).length; o.fixed = o.info.filter(x => x.st === 3).length; }
  };
  fix(src);
  const wk = wordKey(src, i); if (wk && P.weak && P.weak[wk]) { P.weak[wk].err = Math.max(0, P.weak[wk].err - 1); if (!P.weak[wk].err) delete P.weak[wk]; saveP(); }
  if (src === ENG || sameCtx(ENG)) { if (ENG.words[i]?.n === w.n) { ENG.info[i] = { st:1, heard:[] }; if (ENG.base[i]) ENG.base[i] = { st:1, heard:[] }; ENG.errSeen = ENG.info.reduce((a, x) => a + x.heard.length, 0); } }
  OVR.hooks.forEach(h => { try { h(fix, sameCtx); } catch {} });
  closePop();
  if (ENG.active && !ENG.completing) ENG.align(); else ENG.render();
  toast(T('Corrigé — Nour s\'en souviendra pour ce mot','تم التصحيح — سيتذكّر «نور» ذلك لهذه الكلمة'));
}

/* ---------- écran toujours allumé pendant la récitation ---------- */
let _wl = null;
async function wakeLock(on) { try { if (on && 'wakeLock' in navigator && !_wl) { _wl = await navigator.wakeLock.request('screen'); _wl.addEventListener('release', () => _wl = null); } else if (!on && _wl) { await _wl.release(); _wl = null; } } catch {} }

/* ---------- mots difficiles (historique des fautes par mot) ---------- */
function wordKey(src, i) { const w = src.words[i], c = src.ctx || {}; if (!c.s && !w.s) return null; return `${w.s || c.s}:${w.ay || c.a}:${(w.wi ?? (i + (c.offset || 0))) + 1}`; }
function recordWeakWords(res) {
  if (!res.ctx || (!res.ctx.s && !res.words.some(w => w.s))) return;
  P.weak = P.weak || {};
  res.words.forEach((w, i) => {
    if (!w.n) return; const k = wordKey(res, i); if (!k) return; const st = res.info[i].st;
    if (st === 2 || st === 3) { const e = P.weak[k] = P.weak[k] || { t:w.t, err:0, ok:0 }; e.err++; e.last = today(); e.said = res.info[i].heard.filter(h => h !== '∅').slice(-1)[0] || e.said; }
    else if (st === 1 && P.weak[k]) { P.weak[k].ok++; if (P.weak[k].ok >= P.weak[k].err * 2 + 1) delete P.weak[k]; }
  });
  saveP();
}

function recLegendHtml() { return `<div class="legend-rec"><span><i style="background:var(--accent)"></i>${T('juste','صحيح')}</span><span><i style="background:var(--danger)"></i>${T('faute','خطأ')}</span><span><i style="background:var(--gold)"></i>${T('faute corrigée','خطأ مُصحَّح')}</span><span>${T('Tu peux revenir quelques mots en arrière : ce n\'est pas compté comme faute.','يمكنك الرجوع بضع كلمات: لا يُحسب ذلك خطأً.')}</span></div>`; }

function micErrorText(code) {
  return ({ 'audio-capture': T('Micro introuvable ou utilisé par une autre application. Ferme les autres applis qui utilisent le micro.','الميكروفون غير متاح أو يستخدمه تطبيق آخر.'), 'not-allowed': T('Accès au micro refusé : autorise-le dans les réglages du navigateur.','تم رفض الوصول إلى الميكروفون: اسمح به من إعدادات المتصفح.'), 'service-not-allowed': T('La reconnaissance vocale est bloquée par le navigateur.','التعرف على الصوت محظور في المتصفح.'), 'language-not-supported': T('L\'arabe n\'est pas pris en charge par la reconnaissance vocale de cet appareil.','العربية غير مدعومة في التعرف على الصوت على هذا الجهاز.'), 'network': T('Pas de connexion au service de reconnaissance vocale.','لا اتصال بخدمة التعرف على الصوت.') })[code] || (T('Erreur micro : ','خطأ في الميكروفون: ') + code);
}

/* Met à jour les mots sans tout redessiner : seules les classes qui changent sont modifiées,
   donc seul le mot qui vient d'être reconnu s'anime (plus de clignotement de tout le texte). */
function setWordsHtml(el, html) {
  if (!el) return;
  const tmp = document.createElement('div'); tmp.innerHTML = html;
  const a = el.children, b = tmp.children;
  let same = a.length === b.length && a.length > 0;
  if (same) for (let i = 0; i < a.length; i++) if (a[i].tagName !== b[i].tagName || a[i].dataset.wi !== b[i].dataset.wi || a[i].textContent !== b[i].textContent) { same = false; break; }
  if (!same) { el.innerHTML = html; el.classList.add('no-anim'); requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove('no-anim'))); return; }
  for (let i = 0; i < a.length; i++) if (a[i].className !== b[i].className) a[i].className = b[i].className;
}
