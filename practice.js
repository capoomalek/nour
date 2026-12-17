/* ============ NOUR — atelier pratique du tajweed ============ */
const LESSON_RULES = { bases:[], makharij:[], nun:['f','i','a','u'], mim:['c','w'], ghunna:['g','q'], madd:['n','p','o','m'], lam:['l','h'], tafkhim:[], idgham2:['d','b'], waqf:[] };
const MADD_RULES = ['n','p','o','m'];
const PRACTICE_POOL = [1,36,55,56,67,...Array.from({length:37},(_, i) => 78+i)];
const PR = { exs:[], cur:null, mode:'word', res:null, box:null, rules:[], refs:[], seen:new Set() };

/* score de maîtrise d'une règle : quiz + pratique (0–100) */
function ruleMastery(r) {
  const q = P.quiz.byRule[r] || { ok:0, total:0 }, p = (P.ruleSkill || {})[r] || { ok:0, total:0 };
  const tot = q.total + p.total * 2; if (!tot) return null;
  return Math.round((q.ok + p.ok * 2) / tot * 100);
}

/* ---------- recherche d'exemples réels dans le Coran ---------- */
function ayahWords(d, s, a) { return segsToWords(stripBasmala(parseTajweed(d.ayahs[a-1].raw), s, a)); }
function ruleRange(words, i, r) {
  // si la règle « déborde » sur le mot suivant (idghâm, iqlâb, ikhfâ' entre deux mots), on inclut ce mot
  const last = words[i][words[i].length - 1], next = words[i+1]?.[0];
  return (last?.r === r && next?.r === r) ? [i, i + 1] : [i, i];
}
async function exampleFromRef(ref, phrase, rules) {
  const [s, a] = ref.split(':').map(Number);
  const d = await api.surah(s, undefined, 'hafs'); const words = ayahWords(d, s, a);
  const target = norm(phrase || '').split(' ').filter(Boolean);
  let from = 0, to = words.length - 1;
  if (target.length) {
    const nw = words.map(w => norm(w.map(p => p.t).join('')).replace(/\s/g, ''));
    const k = nw.findIndex((w, i) => sim(w, target[0]) >= .75 && (target.length < 2 || sim(nw[i+1] || '', target[1]) >= .6));
    if (k >= 0) { from = k; to = Math.min(words.length - 1, k + target.length - 1); }
  }
  const r = words.slice(from, to + 1).flat().map(p => p.r).find(x => x && (!rules.length || rules.includes(x))) || null;
  return { s, a, from, to, r, words, tr:d.ayahs[a-1].tr, src:'lesson' };
}
async function findExamples(rules, perRule = 2) {
  const out = [];
  for (const r of rules) {
    let found = 0;
    for (const s of shuffle(PRACTICE_POOL)) {
      if (found >= perRule) break;
      let d; try { d = await api.surah(s, undefined, 'hafs'); } catch { continue; }
      for (const ay of shuffle(d.ayahs)) {
        const key = `${s}:${ay.n}:${r}`; if (PR.seen.has(key)) continue;
        const words = ayahWords(d, s, ay.n);
        const i = words.findIndex(w => w.some(p => p.r === r)); if (i < 0) continue;
        const [from, to] = ruleRange(words, i, r);
        PR.seen.add(key); out.push({ s, a:ay.n, from, to, r, words, tr:ay.tr, src:'auto' }); found++; break;
      }
    }
  }
  return out;
}

/* ---------- rendu ---------- */
function exTargetHtml(ex, big) {
  return ex.words.map((w, i) => {
    const inT = i >= ex.from && i <= ex.to;
    const inner = w.map(p => (inT && p.r) ? `<span class="tj-${p.r}">${esc(p.t)}</span>` : esc(p.t)).join('');
    return inT ? `<span class="ex-target">${inner}</span>` : (big ? `<span class="ex-ctx">${inner}</span>` : `<span class="ex-ctx">${inner}</span>`);
  }).join(' ');
}
async function mountPractice(box, rules, lessonExamples = []) {
  PR.box = box; PR.rules = rules; PR.cur = null; PR.res = null;
  box.innerHTML = `<div class="practice fade">
    <div class="row wrap" style="justify-content:space-between;gap:10px">
      <div><div class="h3">🎯 ${T('Atelier pratique','ورشة التطبيق')}</div><div class="small muted">${T('Écoute la règle dans de vrais versets, récite au micro, puis compare ta voix à celle du récitateur.','استمع إلى الحكم في آيات حقيقية، ثم سمّع بالميكروفون، وقارن صوتك بصوت القارئ.')}</div></div>
      ${rules.length ? `<button class="btn sm" data-act="prMore">${ic('repeat')} ${T('Autres exemples','أمثلة أخرى')}</button>` : ''}
    </div>
    ${rules.length ? `<div class="row wrap" style="margin-top:12px;gap:6px">${rules.map(r => { const m = ruleMastery(r); return `<span class="rule-chip" style="--c:var(--tj-${r})" data-act="rulePop" data-r="${r}"><i></i>${ruleName(r)}${m != null ? ` · ${m}%` : ''}</span>`; }).join('')}</div>` : ''}
    <div id="pr-stage"></div>
    <div class="ex-grid" id="pr-list"><div class="spinner" style="margin:30px auto"></div></div>
  </div>`;
  try {
    const fromLesson = [];
    for (const e of lessonExamples) { try { fromLesson.push(await exampleFromRef(e.ref, e.text, rules)); } catch {} }
    const auto = rules.length ? await findExamples(rules) : [];
    PR.exs = [...fromLesson, ...auto];
    drawExList();
  } catch (e) { $('#pr-list').innerHTML = errorBox(e); }
}
function drawExList() {
  const list = $('#pr-list'); if (!list) return;
  if (!PR.exs.length) { list.innerHTML = `<div class="small muted">${T('Aucun exemple trouvé (connexion ?)','لم يُعثر على أمثلة (تحقق من الاتصال)')}</div>`; return; }
  list.innerHTML = PR.exs.map((ex, k) => `<div class="ex-card ${PR.cur === k ? 'on' : ''}">
    <div class="row" style="justify-content:space-between"><span class="ayah-ref">${ex.s}:${ex.a}</span>${ex.r ? `<span class="rule-chip" style="--c:var(--tj-${ex.r})"><i></i>${ruleName(ex.r)}</span>` : `<span class="tag">${T('Exemple de la leçon','مثال الدرس')}</span>`}</div>
    <div class="ex-ar">${exTargetHtml(ex)}</div>
    <div class="row wrap" style="gap:6px">
      <button class="btn sm" data-act="prWord" data-k="${k}" title="${T('Écouter seulement la partie travaillée','استمع إلى موضع الحكم فقط')}">${ic('volume')} ${T('Le mot','الكلمة')}</button>
      <button class="btn sm" data-act="playRef" data-hafs="1" data-ref="${ex.s}:${ex.a}">${ic('play')} ${T('Le verset','الآية')}</button>
      <button class="btn sm primary" data-act="prStart" data-k="${k}">${ic('mic')} ${T('M\'entraîner','تدرّب')}</button>
      <button class="btn sm" data-act="go" data-href="#/tajia/train/${ex.s}/${ex.a}" title="${T('Analyse de ta prononciation par l\'IA','تحليل نطقك بالذكاء الاصطناعي')}">🎓 ${T('Correction IA','تصحيح ذكي')}</button>
    </div></div>`).join('');
}
function playWordsSeq(paths) {
  let i = 0; audio.pause();
  const next = () => { if (i >= paths.length) { wordAudio.onended = null; return; } const p = paths[i++]; let b = 0; const tryB = () => { if (b >= WBW_AUDIO.length) return next(); wordAudio.src = WBW_AUDIO[b++] + p; wordAudio.play().catch(() => {}); }; wordAudio.onerror = tryB; tryB(); };
  wordAudio.onended = next; next();
}
const exPaths = ex => Array.from({ length: ex.to - ex.from + 1 }, (_, j) => wordAudioPath(ex.s, ex.a, ex.from + j));
function startPractice(k, mode) {
  PR.cur = k; PR.mode = mode || PR.mode || 'word'; PR.res = null; drawExList();
  const ex = PR.exs[k]; const stage = $('#pr-stage');
  const [from, to] = PR.mode === 'word' ? [ex.from, ex.to] : [0, ex.words.length - 1];
  const rs = [...new Set(ex.words.slice(ex.from, ex.to + 1).flat().map(p => p.r).filter(r => r && r !== 's'))];
  stage.innerHTML = `<div class="pr-stage fade">
    <div class="row wrap" style="justify-content:space-between">
      <div class="tabs"><button class="tab ${PR.mode==='word'?'on':''}" data-act="prMode" data-m="word">${T('Le mot seul','الكلمة وحدها')}</button><button class="tab ${PR.mode==='verse'?'on':''}" data-act="prMode" data-m="verse">${T('Le verset entier','الآية كاملة')}</button></div>
      <button class="btn icon ghost" data-act="prClose">${ic('x')}</button>
    </div>
    ${rs.length ? `<div class="pr-rule">${rs.map(r => `<div><b style="color:var(--tj-${r})">${ruleName(r)}</b> — ${ruleShort(r)}<div class="small muted">${ruleDesc(r)}</div></div>`).join('')}</div>` : ''}
    <div class="steps"><span>1. ${T('Écoute','استمع')}</span><span>2. ${T('Récite au micro','سمّع بالميكروفون')}</span><span>3. ${T('Compare et évalue-toi','قارن وقيّم نفسك')}</span></div>
    <div class="rec-text" id="pr-text"></div>
    <div id="pr-rules"></div>
    <div class="row wrap" style="justify-content:center;gap:10px;margin-top:14px">
      <button class="btn" data-act="prListen">${ic('volume')} ${T('Écouter','استمع')}</button>
      <button class="btn" data-act="prSlow">${ic('clock')} ${T('Écouter lentement','استمع ببطء')}</button>
      ${micBtnHtml(false)}
      <button class="btn" data-act="prRetry">${ic('repeat')} ${T('Recommencer','أعد')}</button>
    </div>
    <div id="mic-warn" style="margin-top:12px"></div>
    <div id="pr-res"></div>
  </div>`;
  micWarning(false);
  const words = ex.words.slice(from, to + 1).map(w => ({ t:w.map(p => p.t).join(''), segs:w }));
  ENG.revealIdx = new Set();
  ENG.setWords(words, { ctx:{ s:ex.s, a:ex.a, offset:from, hafs:true }, first: ex.a === 1 && from === 0, onRender: () => { const z = $('#pr-text'); if (!z) return; setWordsHtml(z, engWordsHtml('none')); $('#pr-rules').innerHTML = nextRulesHtml(); }, onComplete: res => practiceDone(res, ex, rs) });
  stage.scrollIntoView({ behavior:'smooth', block:'nearest' });
}
async function practiceDone(res, ex, rs) {
  PR.res = res; if (ENG.active) ENG.stop();
  const box = $('#pr-res'); if (!box) return;
  box.innerHTML = `<div class="fade" style="margin-top:16px">${resultSummary(res)}
    <div class="ab"><button class="btn" data-act="playMine" data-url="${res.url || ''}" ${res.url ? '' : 'disabled'}>${ic('play')} ${T('Ma voix','صوتي')}</button><span class="faint">↔</span><button class="btn" data-act="prListen">${ic('volume')} ${T('Le récitateur','القارئ')}</button></div>
    <div id="pr-dur" class="small muted" style="margin-top:10px"></div>
    ${rs.length ? `<div class="selfcheck"><div class="small" style="margin-bottom:8px">${T('Après avoir comparé : as-tu bien appliqué','بعد المقارنة: هل طبّقتَ')} ${rs.map(r => `<b style="color:var(--tj-${r})">${ruleName(r)}</b>`).join(' + ')} ?</div>
      <div class="row wrap" style="justify-content:center"><button class="btn" data-act="prSelf" data-ok="1">✅ ${T('Oui, c\'était juste','نعم، كان صحيحًا')}</button><button class="btn" data-act="prSelf" data-ok="0">↺ ${T('Pas encore, je retravaille','ليس بعد، سأعيد')}</button></div></div>` : ''}
  </div>`;
  if (PR.mode === 'word' && res.url) compareDuration(res.url, ex, rs);
}
function prSelf(ok) {
  const ex = PR.exs[PR.cur]; if (!ex) return;
  const rs = [...new Set(ex.words.slice(ex.from, ex.to + 1).flat().map(p => p.r).filter(r => r && r !== 's'))];
  P.ruleSkill = P.ruleSkill || {};
  const wordOk = PR.res && !PR.res.err;
  rs.forEach(r => { const st = P.ruleSkill[r] = P.ruleSkill[r] || { ok:0, total:0 }; st.total++; if (ok && wordOk) st.ok++; st.last = today(); });
  saveP(); logActivity();
  $('.selfcheck').innerHTML = ok ? `<div class="small" style="color:var(--accent)">${wordOk ? T('Bien joué ! Passe à l\'exemple suivant.','أحسنت! انتقل إلى المثال التالي.') : T('Noté. Le micro a toutefois repéré une faute de mot : réessaie.','سُجّل. لكن الميكروفون اكتشف خطأً في الكلمة: أعد المحاولة.')}</div>${PR.cur < PR.exs.length - 1 ? `<button class="btn sm primary" style="margin-top:8px" data-act="prStart" data-k="${PR.cur + 1}">${T('Exemple suivant','المثال التالي')} ${ic('arrow','flip')}</button>` : ''}`
    : `<div class="small" style="color:var(--gold)">${T('Écoute lentement le récitateur, puis réessaie.','استمع ببطء إلى القارئ ثم أعد المحاولة.')}</div><button class="btn sm" style="margin-top:8px" data-act="prSlow">${ic('clock')} ${T('Écouter lentement','استمع ببطء')}</button>`;
}

/* ---------- comparaison de durée (indicative) ---------- */
function voicedSpan(buf) {
  const d = buf.getChannelData(0), sr = buf.sampleRate, win = Math.max(1, Math.floor(sr * 0.02)); const rms = [];
  for (let i = 0; i + win <= d.length; i += win) { let s = 0; for (let j = i; j < i + win; j++) s += d[j] * d[j]; rms.push(Math.sqrt(s / win)); }
  const max = Math.max(...rms, 1e-6), th = max * 0.12;
  const first = rms.findIndex(v => v > th); let last = rms.length - 1; while (last > 0 && rms[last] <= th) last--;
  return first < 0 ? 0 : (last - first + 1) * 0.02;
}
async function decodeUrl(url) { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); const ab = await (await fetch(url)).arrayBuffer(); return await actx.decodeAudioData(ab); }
async function compareDuration(myUrl, ex, rs) {
  const el = $('#pr-dur'); if (!el) return;
  try {
    const mine = voicedSpan(await decodeUrl(myUrl));
    let ref = 0;
    for (const p of exPaths(ex)) { let got = false; for (const b of WBW_AUDIO) { try { ref += voicedSpan(await decodeUrl(b + p)); got = true; break; } catch {} } if (!got) throw new Error('ref'); }
    if (!ref || !mine) throw new Error('empty');
    const ratio = mine / ref; const madd = rs.some(r => MADD_RULES.includes(r));
    let verdict = '';
    if (madd) verdict = ratio < 0.75 ? `<b style="color:var(--gold)">${T('Plutôt court : allonge davantage la lettre de madd.','قصير نسبيًا: أطِل حرف المد أكثر.')}</b>` : ratio > 1.6 ? `<b style="color:var(--gold)">${T('Plutôt long : attention à ne pas dépasser la durée.','طويل نسبيًا: انتبه لئلا تتجاوز المقدار.')}</b>` : `<b style="color:var(--accent)">${T('Durée proche de celle du récitateur ✓','المدة قريبة من مدة القارئ ✓')}</b>`;
    el.innerHTML = `${ic('clock').replace('<svg','<svg style="width:14px;height:14px;vertical-align:-2px"')} ${T('Durée','المدة')} : ${T('toi','أنت')} ${mine.toFixed(1)} s · ${T('récitateur','القارئ')} ${ref.toFixed(1)} s ${verdict ? '— ' + verdict : ''} <span class="faint">(${T('indicatif','تقريبي')})</span>`;
  } catch { el.innerHTML = ''; }
}

/* ---------- onglet « Pratique ciblée » ---------- */
function masteryMapHtml() {
  return `<div class="mastery">${Object.keys(RULE_CATS).map(c => `<div class="m-cat"><div class="tiny tlabel">${catName(c)}</div>${RULE_ORDER.filter(r => RULES[r].cat === c && r !== 's').map(r => { const m = ruleMastery(r); return `<button class="m-row" data-act="prRule" data-r="${r}"><span style="color:var(--tj-${r})">${ruleName(r)}</span><span class="progress"><i style="width:${m ?? 0}%;background:${m == null ? 'transparent' : m >= 80 ? 'var(--accent)' : m >= 50 ? 'var(--gold)' : 'var(--danger)'}"></i></span><span class="tiny muted">${m == null ? T('à découvrir','لم يُجرَّب') : m + '%'}</span></button>`; }).join('')}</div>`).join('')}</div>`;
}
function weakestRules(n = 3) {
  const all = RULE_ORDER.filter(r => r !== 's');
  const scored = all.map(r => [r, ruleMastery(r)]);
  const untried = scored.filter(([, m]) => m == null).map(([r]) => r);
  const weak = scored.filter(([, m]) => m != null).sort((a, b) => a[1] - b[1]).map(([r]) => r);
  return [...weak.filter(r => ruleMastery(r) < 80), ...untried, ...weak].filter((r, i, a) => a.indexOf(r) === i).slice(0, n);
}
