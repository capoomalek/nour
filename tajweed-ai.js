/* ============ NOUR — Correcteur de tajweed par IA (prototype) ============
   Modèle : HisnLabs Tajweed v2 (Apache-2.0) — https://huggingface.co/HisnLabs/tajweed-v2
   Moteur de règles : traduction en JavaScript de imam.py (HisnLabs, Apache-2.0)
   Références phonétiques : quran-transcript (MIT), précalculées dans tajweed-ref/{sourate}.json
   Tout s'exécute dans le navigateur : la voix ne quitte jamais l'appareil. */
const TJ = (() => {
  // 1.31+ : nécessaire pour ConvInteger avec poids int8 (absent des versions ≤ 1.22)
  const ORT_URL = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/ort.wasm.min.js';
  const ORT_BASE = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/';
  const MODEL_URL = 'https://huggingface.co/HisnLabs/tajweed-v2/resolve/main/onnx/model-int8.onnx';
  const MODEL_CACHE = 'nour-models-v1';
  const REF_BASES = ['tajweed-ref/', 'https://capoomalek.github.io/nour/tajweed-ref/'];
  const VOCAB = ["ء","ب","ت","ث","ج","ح","خ","د","ذ","ر","ز","س","ش","ص","ض","ط","ظ","ع","غ","ف","ق","ك","ل","م","ن","ه","و","ي","ا","ۦ","ۥ","َ","ُ","ِ","۪","ـ","ٲ","ڇ","ں","۾","ۜ","ؙ"];
  const SR = 16000, N_FFT = 400, HOP = 160, LEAD = Math.round(SR * 0.4);

  /* ---------- log-mel de Whisper (identique à faster-whisper FeatureExtractor) ---------- */
  let MELF = null, COS = null, SIN = null, WIN = null;
  function initMel() {
    if (MELF) return;
    const nb = N_FFT / 2 + 1, nMels = 80;
    const fft = Array.from({ length: nb }, (_, k) => k * SR / N_FFT);
    const mels = Array.from({ length: nMels + 2 }, (_, i) => 45.245640471924965 * i / (nMels + 1));
    const fsp = 200 / 3, minLogHz = 1000, minLogMel = minLogHz / fsp, logstep = Math.log(6.4) / 27;
    const freqs = mels.map(m => m >= minLogMel ? minLogHz * Math.exp(logstep * (m - minLogMel)) : fsp * m);
    MELF = new Float32Array(nMels * nb);
    for (let m = 0; m < nMels; m++) {
      const enorm = 2 / (freqs[m + 2] - freqs[m]);
      for (let k = 0; k < nb; k++) {
        const lower = -(freqs[m] - fft[k]) / (freqs[m + 1] - freqs[m]);
        const upper = (freqs[m + 2] - fft[k]) / (freqs[m + 2] - freqs[m + 1]);
        MELF[m * nb + k] = Math.max(0, Math.min(lower, upper)) * enorm;
      }
    }
    COS = new Float32Array(nb * N_FFT); SIN = new Float32Array(nb * N_FFT);
    for (let k = 0; k < nb; k++) for (let n = 0; n < N_FFT; n++) { const a = 2 * Math.PI * k * n / N_FFT; COS[k * N_FFT + n] = Math.cos(a); SIN[k * N_FFT + n] = Math.sin(a); }
    WIN = new Float32Array(N_FFT); for (let n = 0; n < N_FFT; n++) WIN[n] = 0.5 - 0.5 * Math.cos(2 * Math.PI * n / N_FFT);
  }
  function logMel(x) {
    initMel();
    const pad = N_FFT / 2, n = x.length, L = n + 2 * pad, y = new Float32Array(L);
    y.set(x, pad);
    for (let j = 1; j <= pad; j++) { y[pad - j] = x[Math.min(j, n - 1)]; y[pad + n - 1 + j] = x[Math.max(0, n - 1 - j)]; }
    const nFrames = 1 + Math.floor((L - N_FFT) / HOP) - 1; // la dernière trame est retirée (stft[..., :-1])
    const nb = N_FFT / 2 + 1, frame = new Float32Array(N_FFT), pw = new Float32Array(nb);
    const out = new Float32Array(80 * nFrames); let mx = -Infinity;
    for (let f = 0; f < nFrames; f++) {
      const o = f * HOP;
      for (let i = 0; i < N_FFT; i++) frame[i] = y[o + i] * WIN[i];
      for (let k = 0; k < nb; k++) {
        let re = 0, im = 0; const base = k * N_FFT;
        for (let i = 0; i < N_FFT; i++) { re += frame[i] * COS[base + i]; im -= frame[i] * SIN[base + i]; }
        pw[k] = re * re + im * im;
      }
      for (let m = 0; m < 80; m++) {
        let s = 0; const mb = m * nb;
        for (let k = 0; k < nb; k++) s += MELF[mb + k] * pw[k];
        const v = Math.log10(Math.max(s, 1e-10)); out[m * nFrames + f] = v; if (v > mx) mx = v;
      }
    }
    for (let i = 0; i < out.length; i++) out[i] = (Math.max(out[i], mx - 8) + 4) / 4;
    return { data: out, frames: nFrames };
  }

  /* ---------- modèle ONNX ---------- */
  let session = null, loadingP = null;
  function loadScript(src) { return new Promise((res, rej) => { if (window.ort) return res(); const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('onnxruntime')); document.head.appendChild(s); }); }
  async function fetchModel(onProgress) {
    let cache = null; try { cache = await caches.open(MODEL_CACHE); const hit = await cache.match(MODEL_URL); if (hit) return new Uint8Array(await hit.arrayBuffer()); } catch {}
    const r = await fetch(MODEL_URL); if (!r.ok) throw new Error('modèle HTTP ' + r.status);
    const total = +r.headers.get('content-length') || 23e6; const reader = r.body.getReader(); const chunks = []; let got = 0;
    for (;;) { const { done, value } = await reader.read(); if (done) break; chunks.push(value); got += value.length; onProgress && onProgress(Math.min(1, got / total)); }
    const buf = new Uint8Array(got); let o = 0; for (const c of chunks) { buf.set(c, o); o += c.length; }
    try { cache && await cache.put(MODEL_URL, new Response(buf.slice(), { headers: { 'content-type': 'application/octet-stream' } })); } catch {}
    return buf;
  }
  async function load(onProgress) {
    if (session) return session;
    if (!loadingP) loadingP = (async () => {
      await loadScript(ORT_URL);
      ort.env.wasm.wasmPaths = ORT_BASE; ort.env.wasm.numThreads = 1;
      const bytes = await fetchModel(onProgress);
      session = await ort.InferenceSession.create(bytes, { executionProviders: ['wasm'] });
      return session;
    })().catch(e => { loadingP = null; throw e; });
    return loadingP;
  }
  async function isCached() { try { const c = await caches.open(MODEL_CACHE); return !!(await c.match(MODEL_URL)); } catch { return false; } }

  /* audio 16 kHz → script phonétique, probabilités, temps (CTC best path, comme inference.py) */
  async function hear(audio, riwaya = 0) {
    const sess = await load();
    const x = new Float32Array(audio.length + 2 * LEAD); x.set(audio, LEAD);
    const mel = logMel(x);
    const F = Math.min(3000, Math.floor(mel.frames / 2) * 2);
    const m = new Float32Array(80 * F);
    for (let r = 0; r < 80; r++) m.set(mel.data.subarray(r * mel.frames, r * mel.frames + F), r * F);
    const feeds = { mel: new ort.Tensor('float32', m, [1, 80, F]), riwaya: new ort.Tensor('int64', BigInt64Array.from([BigInt(riwaya)]), [1]) };
    const outp = await sess.run(feeds); const lp = outp[Object.keys(outp)[0]];
    const T = lp.dims[1], V = lp.dims[2], d = lp.data, step = x.length / SR / T;
    let out = '', probs = [], times = [], prev = 0, last = -1;
    for (let t = 0; t < T; t++) {
      let bi = 0, bv = -Infinity; for (let v = 0; v < V; v++) { const z = d[t * V + v]; if (z > bv) { bv = z; bi = v; } }
      if (bi !== 0) last = t;
      if (bi !== prev && bi !== 0) { out += VOCAB[bi - 1]; probs.push(Math.exp(bv)); times.push((t + 0.5) * step - LEAD / SR); }
      prev = bi;
    }
    times.push(last >= 0 ? (last + 1) * step - LEAD / SR : 0);
    return { heard: out, probs, times, seconds: audio.length / SR };
  }

  /* ---------- références phonétiques précalculées ---------- */
  const refCache = {};
  async function refs(s) {
    if (refCache[s]) return refCache[s];
    let err; for (const b of REF_BASES) { try { const r = await fetch(b + s + '.json'); if (r.ok) return (refCache[s] = await r.json()); } catch (e) { err = e; } }
    throw err || new Error('ref');
  }
  const KIND = { m:'madd', q:'qalqalah', f:'ikhfa', i:'iqlab', g:'ghunnah', a:'idgham_ghunnah', d:'idgham', s:'shadda' };
  function toRef(j) {
    return { words: j.w, phonemes: j.p, spans: j.sp, ends: [j.w.length - 1],
      units: j.u.map(([s, e, k, word, golden, allowed, rule, char]) => ({ s, e, kind: KIND[k], word, golden, allowed: allowed.slice().sort((a, b) => a - b), rule, char })) };
  }

  /* ---------- Levenshtein : opcodes (comme python-Levenshtein) ---------- */
  function opcodes(a, b) {
    // préfixe et suffixe communs retirés, puis reconstruction de l'alignement comme rapidfuzz (recover_alignment)
    let pre = 0; while (pre < a.length && pre < b.length && a[pre] === b[pre]) pre++;
    let suf = 0; while (suf < a.length - pre && suf < b.length - pre && a[a.length - 1 - suf] === b[b.length - 1 - suf]) suf++;
    const A = a.slice(pre, a.length - suf), B = b.slice(pre, b.length - suf), n = A.length, m = B.length, W = m + 1;
    const D = new Int32Array((n + 1) * W);
    for (let i = 0; i <= n; i++) D[i * W] = i; for (let j = 0; j <= m; j++) D[j] = j;
    for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) D[i * W + j] = Math.min(D[(i - 1) * W + j] + 1, D[i * W + j - 1] + 1, D[(i - 1) * W + j - 1] + (A[i - 1] === B[j - 1] ? 0 : 1));
    const ops = []; let col = n, row = m;  // col : position dans a, row : position dans b
    while (row && col) {
      if (D[col * W + row] - D[(col - 1) * W + row] === 1) { col--; ops.push(['delete', col, row]); }
      else {
        row--;
        if (row && D[col * W + row] - D[(col - 1) * W + row] === -1) ops.push(['insert', col, row]);
        else { col--; if (A[col] !== B[row]) ops.push(['replace', col, row]); }
      }
    }
    while (col) { col--; ops.push(['delete', col, row]); }
    while (row) { row--; ops.push(['insert', col, row]); }
    ops.reverse();
    // editops → opcodes (blocs « equal » intercalés, opérations consécutives fusionnées)
    const blocks = []; let i = 0, j = 0;
    for (const [t, x0, y0] of ops) {
      const x = x0 + pre, y = y0 + pre;
      if (x > i || y > j) { blocks.push(['equal', i, x, j, y]); i = x; j = y; }
      const L = blocks[blocks.length - 1], i2 = x + (t === 'insert' ? 0 : 1), j2 = y + (t === 'delete' ? 0 : 1);
      if (L && L[0] === t && L[2] === x && L[4] === y) { L[2] = i2; L[4] = j2; } else blocks.push([t, x, i2, y, j2]);
      i = i2; j = j2;
    }
    if (i < a.length || j < b.length) blocks.push(['equal', i, a.length, j, b.length]);
    return blocks;
  }
  const pyRound = x => { const f = Math.floor(x), r = x - f; return r > 0.5 ? f + 1 : r < 0.5 ? f : (f % 2 === 0 ? f : f + 1); };

  /* ---------- moteur de règles (traduction de imam.py) ---------- */
  const LONG = new Set(['ا', 'ۥ', 'ۦ']), HARAKAT = new Set(['َ', 'ُ', 'ِ']), ONSET = 3;
  const MADD = {
    NormalMaddRule: ['المد الطبيعي', 'natural madd', 'madd naturel'], MonfaselMaddRule: ['المد المنفصل', 'separated madd (munfasil)', 'madd munfasil'],
    MottaselMaddRule: ['المد المتصل', 'joined madd (muttasil)', 'madd muttasil'], MottaselMaddPauseRule: ['المد المتصل وقفا', 'joined madd at a stop', 'madd muttasil à l’arrêt'],
    LazemMaddRule: ['المد اللازم', 'necessary madd (lazim)', 'madd lazim'], AaredMaddRule: ['المد العارض للسكون', 'madd before a stop (ʿarid)', 'madd ʿarid (à l’arrêt)'],
    LeenMaddRule: ['مد اللين', 'soft madd (lin)', 'madd lin'], BadalMadd: ['مد البدل', 'madd after a hamza (badal)', 'madd badal'], LeenHamzaMadd: ['مد اللين المهموز', 'soft madd before a hamza (lin)', 'madd lin devant une hamza'],
  };
  const LI = { ar: 0, en: 1, fr: 2 };
  const AR_COUNTS = { 2: 'حركتان', 3: 'ثلاث حركات', 4: 'أربع حركات', 5: 'خمس حركات', 6: 'ست حركات' };
  const counts = (n, l) => l === 'ar' ? (n ? (AR_COUNTS[n] || n + ' حركات') : 'بلا مد') : `${n} ${l === 'en' ? 'counts' : 'temps'}`;
  const MSG = {
    madd_short: ['{name}: {heard} بدل {want}', '{name} too short: {heard} instead of {want}', '{name} trop court : {heard} au lieu de {want}'],
    madd_long: ['{name}: {heard} بدل {want}', '{name} too long: {heard} instead of {want}', '{name} trop long : {heard} au lieu de {want}'],
    madd_missing: ['{name}: المد محذوف', '{name} dropped: the vowel must be lengthened', '{name} oublié : la voyelle doit être allongée'],
    madd_added: ['مد زائد في غير موضعه', 'a vowel lengthened where there is no madd', 'une voyelle allongée là où il n’y a pas de madd'],
    madd_uneven: ['{name}: سوِّ بين المدود ({lens})', '{name}: keep the same length every time ({lens})', '{name} : garde la même longueur à chaque fois ({lens})'],
    ghunnah_short: ['الغنة ناقصة: أطِل الغنة حركتين', 'ghunnah too short: hold the nasal sound for 2 counts', 'ghunna trop courte : tiens le son nasal 2 temps'],
    ikhfa_izhar: ['إخفاء: أظهرتَ النون، والصواب إخفاؤها مع الغنة', 'ikhfaʾ: the nun was pronounced clearly; hide it with ghunnah', 'ikhfaʾ : le noun a été prononcé clairement ; il faut le cacher avec la ghunna'],
    ikhfa_short: ['إخفاء: الغنة قصيرة', 'ikhfaʾ: the ghunnah is too short', 'ikhfaʾ : la ghunna est trop courte'],
    iqlab_missed: ['إقلاب: تُقلب النون ميمًا مخفاة مع الغنة', 'iqlab: the nun becomes a hidden mim with ghunnah before ب', 'iqlab : le noun devient un mim caché avec ghunna devant ب'],
    idgham_missed: ['إدغام: أظهرتَ النون، والصواب إدغامها في {letter}', 'idgham: the nun was pronounced; merge it into {letter}', 'idgham : le noun a été prononcé ; il faut le fondre dans {letter}'],
    idgham_ghunnah_short: ['إدغام بغنة: الغنة ناقصة', 'idgham with ghunnah: the ghunnah is missing', 'idgham avec ghunna : la ghunna manque'],
    shadda_missing: ['الشدة على {letter} غير ظاهرة', 'the shadda on {letter} was not pronounced', 'la chadda sur {letter} n’a pas été prononcée'],
    qalqalah_missing: ['القلقلة غير ظاهرة على {letter}', 'qalqalah missing on {letter}: let it bounce', 'qalqala absente sur {letter} : fais-la rebondir'],
    letter: ['نطقتَ {heard} بدل {want}', 'pronounced {heard} instead of {want}', '{heard} prononcé au lieu de {want}'],
    vowel: ['الحركة: {heard} بدل {want}', 'wrong vowel: {heard} instead of {want}', 'mauvaise voyelle : {heard} au lieu de {want}'],
    dropped: ['سقط حرف: {want}', 'a sound was dropped: {want}', 'un son a été omis : {want}'],
    added: ['زيادة: {heard}', 'an extra sound: {heard}', 'un son en trop : {heard}'],
    word_missing: ['لم تُقرأ هذه الكلمة', 'this word was not heard', 'ce mot n’a pas été entendu'],
  };
  const VOWEL_NAME = { 'َ': ['فتحة', 'a (fatha)', 'a (fatha)'], 'ُ': ['ضمة', 'u (damma)', 'ou (damma)'], 'ِ': ['كسرة', 'i (kasra)', 'i (kasra)'] };
  const msg = (kind, l, k = {}) => MSG[kind][LI[l]].replace(/\{(\w+)\}/g, (_, x) => { const v = k[x]; return v && typeof v === 'object' ? v[l] : (v ?? ''); });
  const nameL = (rule, l) => MADD[rule][LI[l]];
  const setOf = s => new Set([...s]);
  const subset = (a, b) => [...a].every(c => b.has(c));
  const stripLen = s => { let o = ''; for (const c of s) if (!o.length || o[o.length - 1] !== c) o += c; return [...o].filter(c => !LONG.has(c) && !'ںڇ۾'.includes(c)).join(''); };
  function boundaries(ref, heard) {
    const b = new Array(ref.length + 1).fill(0);
    for (const [, i1, i2, j1, j2] of opcodes(ref, heard)) for (let k = i1; k <= i2; k++) b[k] = j1 + (i2 > i1 ? pyRound((k - i1) * (j2 - j1) / (i2 - i1)) : 0);
    b[ref.length] = heard.length; return b;
  }
  function run(heard, a, b, c) {
    let k = -1; for (let x = a; x < b; x++) if (heard[x] === c) { k = x; break; }
    if (k < 0) return [0, a, a];
    let s = k, e = k; while (s > 0 && heard[s - 1] === c) s--; while (e < heard.length && heard[e] === c) e++;
    return [e - s, s, e];
  }
  const dur = (heard, times, s, e) => { const a = s && HARAKAT.has(heard[s - 1]) ? times[s - 1] : times[s]; return Math.max(0, times[Math.min(e, times.length - 1)] - a); };
  const TEMPO = [];
  function tempoOf(ref, heard, b, times, session) {
    if (!times || times.length !== heard.length + 1) return null;
    const ends = new Set(ref.ends); let nat = [];
    for (const u of ref.units) if (u.kind === 'madd' && u.rule === 'NormalMaddRule' && !ends.has(u.word)) {
      const [n, s, e] = run(heard, Math.max(0, b[u.s] - 1), Math.min(heard.length, b[u.e] + 1), u.char);
      if (n >= 1 && n <= 3) nat.push(dur(heard, times, s, e));
    }
    nat = nat.filter(d => d > 0.08 && d < 2.0);
    if (session) { TEMPO.push(...nat); TEMPO.splice(0, Math.max(0, TEMPO.length - 40)); }
    const src = nat.length >= 2 ? nat : session && TEMPO.length >= 3 ? TEMPO : [];
    if (!src.length) return null;
    const srt = [...src].sort((x, y) => x - y); return srt[Math.floor(srt.length / 2)] / 2;
  }
  function listen(ref, heard, { probs = null, times = null, minProb = 0.3, minProbJali = 0.7, langs = ['fr', 'ar', 'en'], session = true } = {}) {
    heard = heard.replace(/ /g, '');
    const P = ref.phonemes, b = boundaries(P, heard);
    const notes = ref.words.map(() => []), covered = new Array(P.length).fill(false);
    let span = [0, 0];
    const unsure = (hs, he, thr) => { if (!probs) return false; const seg = probs.slice(Math.max(0, hs - 1), Math.min(probs.length, he + 1)); return seg.length > 0 && Math.min(...seg) < (thr ?? minProb); };
    const L = o => Object.fromEntries(langs.map(l => [l, o(l)]));
    const add = (w, rule, sev, exp, got, kind, k = {}) => { if (unsure(...span)) return; notes[w].push({ rule, severity: sev, expected: exp, heard: got, msg: L(l => msg(kind, l, k)) }); };
    const moreNun = (u, hs, he) => (heard.slice(Math.max(0, hs - 2), he).split('ن').length - 1) > (P.slice(Math.max(0, u.s - 2), u.e).split('ن').length - 1);
    const maddSeen = {}, maddHeard = ref.words.map(() => []);
    const unit = tempoOf(ref, heard, b, times, session);
    for (const u of ref.units) {
      for (let x = u.s; x < u.e; x++) covered[x] = true;
      const hs = b[u.s], he = b[u.e]; span = [hs, he];
      if (u.kind === 'madd') {
        let [n, rs, re] = run(heard, Math.max(0, hs - 1), Math.min(heard.length, he + 1), u.char);
        if (u.rule.startsWith('Leen') && n > 0) n += 1;
        const sym = n; const allowed = u.allowed; let shown = n ? (n <= 3 ? 2 : n <= 5 ? 4 : 6) : 0;
        if (unit && (n === 4 || n === 5)) { const tc = dur(heard, times, rs, re) / unit; n = tc >= 8.3 ? 6 : tc >= 7.0 ? 5 : 4; shown = tc >= 8.3 ? 6 : 4; }
        const near = allowed.reduce((best, a) => Math.abs(a - n) < Math.abs(best - n) ? a : best, allowed[0]);
        (maddSeen[u.rule] = maddSeen[u.rule] || []).push([u.word, sym]);
        if (shown && u.rule !== 'NormalMaddRule') maddHeard[u.word].push({ rule: u.rule, heard: shown, name: L(l => nameL(u.rule, l)) });
        if (n === 0 && !u.rule.startsWith('Leen')) add(u.word, u.rule, 'jali', u.golden, 0, 'madd_missing', { name: L(l => nameL(u.rule, l)) });
        else if (Math.abs(n - near) > 1 && !unsure(hs, he)) {
          const want = allowed.includes(u.golden) ? u.golden : near;
          notes[u.word].push({ rule: u.rule, severity: 'khafi', expected: allowed, heard: n, msg: L(l => msg(n > near ? 'madd_long' : 'madd_short', l, { name: nameL(u.rule, l), heard: counts(n, l), want: counts(want, l) })) });
        }
      } else if (u.kind === 'qalqalah') {
        if (!heard.slice(Math.max(0, hs - 1), he + 1).includes('ڇ')) add(u.word, 'qalqalah', 'khafi', 'ڇ', '', 'qalqalah_missing', { letter: u.s ? P[u.s - 1] : '' });
      } else if (u.kind === 'ikhfa') {
        const [n] = run(heard, hs, Math.max(he, hs + 1), 'ں');
        if (n === 0 && heard.slice(hs, he + 1).includes('ن')) add(u.word, 'ikhfa', 'khafi', u.golden, 0, 'ikhfa_izhar');
        else if (n && n < u.golden - 1) add(u.word, 'ikhfa', 'khafi', u.golden, n, 'ikhfa_short');
      } else if (u.kind === 'iqlab') {
        if (!heard.slice(Math.max(0, hs - 1), he + 1).includes('۾')) add(u.word, 'iqlab', 'khafi', u.golden, 0, 'iqlab_missed');
      } else if (u.kind === 'ghunnah' || u.kind === 'idgham_ghunnah') {
        const [n] = run(heard, Math.max(0, hs - 1), Math.min(heard.length, he + 1), u.char);
        if (u.kind === 'idgham_ghunnah' && u.char !== 'ن' && moreNun(u, hs, he)) add(u.word, 'idgham', 'khafi', u.golden, n, 'idgham_missed', { letter: u.char });
        else if (n < u.golden) add(u.word, u.kind, 'khafi', u.golden, n, u.kind === 'ghunnah' ? 'ghunnah_short' : 'idgham_ghunnah_short');
      } else if (u.kind === 'shadda' || u.kind === 'idgham') {
        const [n] = run(heard, Math.max(0, hs - 1), Math.min(heard.length, he + 1), u.char);
        if (u.kind === 'idgham' && moreNun(u, hs, he)) add(u.word, 'idgham', 'khafi', 2, n, 'idgham_missed', { letter: u.char });
        else if (n === 1) add(u.word, 'shadda', 'jali', 2, 1, 'shadda_missing', { letter: u.char });
      }
    }
    const okSet = new Set([...LONG, 'ڇ', 'ں', '۾', 'ن', 'م']);
    for (const [tag, i1, i2, j1, j2] of opcodes(P, heard)) {
      if (tag === 'equal') continue;
      const exp = P.slice(i1, i2), got = heard.slice(j1, j2);
      if (i2 > i1 && covered.slice(i1, i2).every(Boolean) && (!got || subset(setOf(got), new Set([...setOf(exp), ...okSet])))) continue;
      if (tag === 'insert' && ref.units.some(u => u.kind === 'madd' && u.s <= i1 && i1 <= u.e && subset(setOf(got), new Set([u.char])))) continue;
      let w = ref.spans.findIndex(([a, z]) => a <= i1 && i1 < z); if (w < 0) w = ref.words.length - 1;
      span = [j1, j2];
      if (i1 < ONSET) continue;
      const ec = stripLen(exp), gc = stripLen(got); if (ec === gc) continue;
      if (unsure(j1, j2, minProbJali)) continue;
      if (tag === 'replace' && ec.length === 1 && gc.length === 1 && HARAKAT.has(ec) && HARAKAT.has(gc))
        notes[w].push({ rule: 'vowel', severity: 'jali', expected: exp, heard: got, msg: L(l => msg('vowel', l, { want: VOWEL_NAME[ec][LI[l]], heard: VOWEL_NAME[gc][LI[l]] })) });
      else if (tag === 'replace') add(w, 'letter', 'jali', exp, got, 'letter', { want: exp, heard: got });
      else if (tag === 'delete') { if (exp.length === 1 && (LONG.has(exp) || HARAKAT.has(exp))) continue; add(w, 'dropped', 'jali', exp, '', 'dropped', { want: exp }); }
      else if (tag === 'insert') {
        if (i1 === 0 || i1 === P.length) continue;
        if (subset(setOf(got), LONG)) { if (got.length >= 2) add(w, 'madd_added', 'khafi', '', got, 'madd_added'); continue; }
        if (got.length === 1 && HARAKAT.has(got)) continue;
        add(w, 'added', 'jali', '', got, 'added', { heard: got });
      }
    }
    ref.spans.forEach(([a, z], k) => { if (z > a && b[z] - b[a] <= Math.max(0, Math.floor((z - a) / 4))) notes[k] = [{ rule: 'word', severity: 'jali', expected: P.slice(a, z), heard: heard.slice(b[a], b[z]), msg: L(l => msg('word_missing', l)) }]; });
    for (const [rule, seen] of Object.entries(maddSeen)) {
      if (!['MonfaselMaddRule', 'MottaselMaddRule', 'AaredMaddRule', 'BadalMadd'].includes(rule) || seen.length < 2) continue;
      const lens = seen.map(x => x[1]).filter(Boolean);
      if (lens.length && Math.max(...lens) - Math.min(...lens) >= 2) {
        const avg = pyRound(lens.reduce((x, y) => x + y, 0) / lens.length);
        let best = seen[0]; for (const x of seen) if (Math.abs(x[1] - avg) > Math.abs(best[1] - avg)) best = x;
        notes[best[0]].push({ rule: rule + ':uneven', severity: 'khafi', expected: 'same', heard: lens, msg: L(l => msg('madd_uneven', l, { name: nameL(rule, l), lens: lens.join(' / ') })) });
      }
    }
    return ref.words.map((w, k) => ({ word: w, index: k, ok: !notes[k].length, notes: notes[k], madd: maddHeard[k] }));
  }

  /* ---------- enregistrement → 16 kHz mono ---------- */
  async function toMono16k(blob) {
    const ab = await blob.arrayBuffer();
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const buf = await ctx.decodeAudioData(ab); ctx.close && ctx.close();
    const len = Math.ceil(buf.duration * SR);
    const off = new OfflineAudioContext(1, len, SR);
    const src = off.createBufferSource(); src.buffer = buf; src.connect(off.destination); src.start();
    const r = await off.startRendering(); return trimSilence(r.getChannelData(0).slice());
  }
  function trimSilence(x) {
    const win = 320; let mx = 0; const rms = [];
    for (let i = 0; i + win <= x.length; i += win) { let s = 0; for (let j = i; j < i + win; j++) s += x[j] * x[j]; const v = Math.sqrt(s / win); rms.push(v); if (v > mx) mx = v; }
    const th = Math.max(0.01, mx * 0.06); let a = rms.findIndex(v => v > th), z = rms.length - 1; while (z > 0 && rms[z] <= th) z--;
    if (a < 0) return x;
    const keep = Math.round(SR * 0.25 / win);
    return x.slice(Math.max(0, (a - keep) * win), Math.min(x.length, (z + 1 + keep) * win));
  }

  return { load, isCached, hear, refs, toRef, listen, toMono16k, logMel, opcodes, _pyRound: pyRound };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = TJ;

/* ================= Écran « Tajweed IA » (séparé de la récitation et de la révision classiques) ================= */
const TJV = { s:1, a:1, d:null, ref:null, words:[], res:null, heard:null, rec:null, chunks:[], stream:null, t0:0, timer:null, url:null, analyser:null, busy:false };
const TJ_LESSON = r => /Madd/.test(r) ? 'madd' : r === 'qalqalah' || r === 'ghunnah' ? 'ghunna' : ['ikhfa','iqlab','idgham','idgham_ghunnah'].includes(r) ? 'nun' : r === 'shadda' ? 'bases' : 'makharij';
const TJ_COLOR = r => ({ NormalMaddRule:'n', MonfaselMaddRule:'p', MottaselMaddRule:'o', MottaselMaddPauseRule:'o', LazemMaddRule:'m', AaredMaddRule:'p', LeenMaddRule:'p', qalqalah:'q', ikhfa:'f', iqlab:'i', ghunnah:'g', idgham_ghunnah:'a', idgham:'u' })[String(r).split(':')[0]] || null;
const tjKey = (s, a) => `${s}:${a}`;
const tjLang = () => S.lang === 'ar' ? 'ar' : 'fr';

/* Module Tajweed IA : #/tajia (accueil) · #/tajia/train/s/a (verset libre) · #/tajia/surah/s/a (sourate en continu)
   · #/tajia/review (révision du programme) · #/tajia/about */
async function viewTajIA(el, args) {
  const [mode, s, a] = args;
  if (mode === 'train' || mode === 'surah') return tjTrainer(el, +s || TJV.s || 1, +a || 1, mode);
  if (!isNaN(+mode) && mode) return tjTrainer(el, +mode, +s || 1, 'train');
  if (mode === 'review') return tjStartReview(el);
  if (mode === 'about') return tjAbout(el);
  return tjHub(el);
}
function tjTabs(cur) {
  const tabs = [['home', T('Accueil','الرئيسية'), '#/tajia'], ['train', T('Verset','آية'), `#/tajia/train/${TJV.s || 1}/${TJV.a || 1}`], ['surah', T('Sourate en continu','سورة متصلة'), `#/tajia/surah/${TJV.s || 1}/1`], ['review', T('Révision','المراجعة'), '#/tajia/review'], ['about', T('Aide','مساعدة'), '#/tajia/about']];
  return `<div class="tj-head"><div class="tj-brand"><span class="tj-logo">🎓</span><div><b>${T('Tajweed IA','التجويد الذكي')}</b><div class="tiny muted">${T('Ta prononciation corrigée sur ton appareil','نطقك يُصحَّح على جهازك')}</div></div><span class="tag">${T('Bêta','تجريبي')}</span></div>
    <div class="tabs tj-tabs">${tabs.map(([k, l, h]) => `<button class="tab ${cur === k ? 'on' : ''}" data-act="go" data-href="${h}">${l}</button>`).join('')}</div></div>`;
}
/* ---------- programme de révision tajweed (répétition espacée simple) ---------- */
const tjProg = () => (P.tjProg = P.tjProg || {});
function tjAddRange(s, from, to) {
  let n = 0; for (let a = from; a <= to; a++) { const k = tjKey(s, a); if (!tjProg()[k]) { tjProg()[k] = { due: today(), int: 0, added: today() }; n++; } }
  saveP(); return n;
}
const tjDueKeys = () => Object.entries(tjProg()).filter(([, v]) => v.due <= today()).sort((x, y) => x[1].due.localeCompare(y[1].due) || x[0].localeCompare(y[0], undefined, { numeric:true })).map(([k]) => k);
function tjGradeProg(key, clean) {
  const it = tjProg()[key]; if (!it) return;
  if (clean) { it.int = it.int ? Math.min(60, Math.round(it.int * 2.2)) : 2; it.due = addDays(today(), it.int); it.streak = (it.streak || 0) + 1; }
  else { it.int = 0; it.due = today(); it.streak = 0; }
  it.last = today(); saveP();
}
/* les résultats alimentent aussi la carte de maîtrise des règles (onglet Tajweed → Pratique ciblée) */
const UNIT_RULE = u => u.kind === 'madd' ? ({ NormalMaddRule:'n', MonfaselMaddRule:'p', MottaselMaddRule:'o', MottaselMaddPauseRule:'o', LazemMaddRule:'m', AaredMaddRule:'p', LeenMaddRule:'p' })[u.rule] : ({ qalqalah:'q', ikhfa:'f', iqlab:'i', ghunnah:'g', idgham_ghunnah:'a', idgham:'u' })[u.kind];
function tjFeedMastery() {
  P.ruleSkill = P.ruleSkill || {};
  const notes = tjNotes();
  TJV.ref.units.forEach(u => {
    const r = UNIT_RULE(u); if (!r) return;
    const bad = notes.some(x => x.i === u.word && (x.n.rule === u.rule || x.n.rule === u.kind || (u.kind === 'idgham_ghunnah' && x.n.rule === 'idgham')));
    const st = P.ruleSkill[r] = P.ruleSkill[r] || { ok:0, total:0 }; st.total++; if (!bad) st.ok++; st.last = today();
  });
  saveP();
}
async function tjHub(el) {
  const hist = P.tj || {}, keys = Object.keys(hist), due = tjDueKeys(), prog = Object.keys(tjProg());
  const avg = keys.length ? Math.round(keys.reduce((x, k) => x + hist[k].score, 0) / keys.length) : null;
  const ruleCount = {}; keys.forEach(k => hist[k].rules.forEach(r => ruleCount[r] = (ruleCount[r] || 0) + 1));
  const topRules = Object.entries(ruleCount).sort((a, b) => b[1] - a[1]).slice(0, 4);
  const toWork = keys.filter(k => hist[k].n > 0).sort((a, b) => hist[b].jali - hist[a].jali || hist[b].n - hist[a].n).slice(0, 8);
  const last = P.tjLast || { s:1, a:1 };
  const RN = r => r.includes('Madd') ? MADD_NAME(r) : ({ qalqalah:T('Qalqala','القلقلة'), ikhfa:T('Ikhfâ\'','الإخفاء'), iqlab:T('Iqlâb','الإقلاب'), ghunnah:T('Ghunna','الغنة'), idgham:T('Idghâm','الإدغام'), idgham_ghunnah:T('Idghâm avec ghunna','الإدغام بغنة'), shadda:T('Chadda','الشدة'), letter:T('Lettre','الحرف'), vowel:T('Voyelle','الحركة'), dropped:T('Son omis','حذف صوت'), added:T('Son ajouté','زيادة صوت'), word:T('Mot sauté','ترك كلمة'), madd_added:T('Madd en trop','مد زائد') })[r] || r;
  el.innerHTML = `<div class="view-inner fade">${tjTabs('home')}
    ${await tjModelBox()}
    <div class="grid g4">
      <div class="card stat"><div class="v">${keys.length}</div><div class="l">${T('versets analysés','آية حُلّلت')}</div></div>
      <div class="card stat"><div class="v" style="color:var(--accent)">${avg == null ? '—' : avg + '%'}</div><div class="l">${T('mots sans remarque (moyenne)','كلمات بلا ملاحظة (متوسط)')}</div></div>
      <div class="card stat"><div class="v" style="color:#6aa8ff">${due.length}</div><div class="l">${T('à réviser aujourd\'hui','للمراجعة اليوم')}</div></div>
      <div class="card stat"><div class="v" style="color:var(--gold)">${prog.length}</div><div class="l">${T('versets dans mon programme','آية في برنامجي')}</div></div>
    </div>
    <div class="grid g3" style="margin-top:18px">
      <button class="card hover qa tj-mode" data-act="go" data-href="#/tajia/train/${last.s}/${last.a}"><div class="tj-mode-ic">🎯</div><div class="h3">${T('Verset par verset','آيةً آية')}</div><div class="small muted">${T('Choisis un verset, récite-le, l\'IA corrige chaque mot.','اختر آية واقرأها، ويصحّح الذكاء الاصطناعي كل كلمة.')}</div></button>
      <button class="card hover qa tj-mode" data-act="go" data-href="#/tajia/surah/${last.s}/1"><div class="tj-mode-ic">📖</div><div class="h3">${T('Sourate en continu','سورة متصلة')}</div><div class="small muted">${T('Enchaîne les versets d\'une sourate : analyse, puis verset suivant automatiquement.','تتابع آيات السورة: تحليل ثم الانتقال تلقائيًا.')}</div></button>
      <button class="card hover qa tj-mode" data-act="go" data-href="#/tajia/review" ${due.length ? '' : 'disabled'}><div class="tj-mode-ic">🔁</div><div class="h3">${T('Révision tajweed','مراجعة التجويد')}${due.length ? ` · ${due.length}` : ''}</div><div class="small muted">${due.length ? T('Les versets de ton programme qui reviennent aujourd\'hui.','آيات برنامجك المستحقة اليوم.') : T('Rien à réviser aujourd\'hui. Ajoute des versets à ton programme ci-dessous.','لا شيء للمراجعة اليوم. أضف آيات إلى برنامجك أدناه.')}</div></button>
    </div>
    <div class="grid g2" style="margin-top:18px">
      <div class="card">
        <div class="row" style="justify-content:space-between;margin-bottom:10px"><div class="h3">${T('Mon programme tajweed','برنامجي في التجويد')}</div></div>
        <p class="small muted" style="margin-bottom:12px">${T('Ajoute un passage : chaque verset revient tant qu\'il reste des remarques, puis de plus en plus espacé quand il est récité sans faute.','أضف مقطعًا: تعود كل آية ما دامت فيها ملاحظات، ثم تتباعد مراجعتها حين تُقرأ بلا خطأ.')}</p>
        <div class="tj-add">
          <select class="select" id="tja-s">${surahOptions(last.s)}</select>
          <div class="row"><span class="small muted">${T('du','من')}</span><input class="input" id="tja-from" type="number" min="1" value="1"><span class="small muted">${T('au','إلى')}</span><input class="input" id="tja-to" type="number" min="1" value="7"></div>
          <button class="btn primary" data-act="tjAdd">${ic('plus')} ${T('Ajouter','أضف')}</button>
        </div>
        ${prog.length ? `<div class="tj-prog">${tjProgSummary()}</div>` : ''}
      </div>
      <div class="card">
        <div class="h3" style="margin-bottom:10px">${T('Mes points faibles','نقاط ضعفي')}</div>
        ${topRules.length ? topRules.map(([r, n]) => `<div class="row" style="justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--border)"><span><i class="dot" style="display:inline-block;width:9px;height:9px;border-radius:50%;margin-inline-end:8px;background:var(--tj-${TJ_COLOR(r) || 'd'})"></i>${esc(RN(r))}</span><span class="small muted">${n} ${T('verset(s)','آية')}</span></div>`).join('') + `<button class="btn sm" style="margin-top:12px" data-act="go" data-href="#/tajweed/pratique">${ic('spark')} ${T('Voir ma carte de maîtrise','خريطة إتقاني')}</button>` : `<div class="small muted">${T('Tes règles les plus souvent corrigées apparaîtront ici.','ستظهر هنا الأحكام التي تُصحَّح لك أكثر.')}</div>`}
      </div>
    </div>
    ${toWork.length ? `<div class="section-title"><div class="h3">${T('Versets à perfectionner','آيات تحتاج إلى تحسين')}</div></div><div class="surah-grid">${toWork.map(k => { const v = hist[k]; const [ss, aa] = k.split(':'); return `<button class="surah-item" data-act="go" data-href="#/tajia/train/${ss}/${aa}"><div class="surah-num"><span>${v.score}</span></div><div class="surah-meta"><b>${esc(surahName(+ss))} ${k}</b><span class="tiny muted">${v.n} ${T('remarque(s)','ملاحظة')} · ${v.tries} ${T('essai(s)','محاولة')}</span></div>${tjProg()[k] ? '' : `<span class="btn sm ghost" data-act="tjAddOne" data-k="${k}" title="${T('Ajouter à mon programme','أضف إلى برنامجي')}">${ic('plus')}</span>`}</button>`; }).join('')}</div>` : ''}
  </div>`;
  const sync = () => { const S2 = SURAHS[$('#tja-s').value - 1]; if (S2) { $('#tja-to').max = S2.count; $('#tja-from').max = S2.count; $('#tja-to').value = Math.min(S2.count, +$('#tja-from').value + 6); } };
  $('#tja-s').onchange = sync; sync();
}
const MADD_NAME = r => (({ NormalMaddRule:['Madd naturel','المد الطبيعي'], MonfaselMaddRule:['Madd munfasil','المد المنفصل'], MottaselMaddRule:['Madd muttasil','المد المتصل'], MottaselMaddPauseRule:['Madd muttasil','المد المتصل'], LazemMaddRule:['Madd lâzim','المد اللازم'], AaredMaddRule:['Madd \'âridh','المد العارض'], LeenMaddRule:['Madd lîn','مد اللين'] })[r.split(':')[0]] || [r, r])[S.lang === 'ar' ? 1 : 0];
function tjProgSummary() {
  const by = {}; Object.entries(tjProg()).forEach(([k, v]) => { const s = +k.split(':')[0]; (by[s] = by[s] || []).push(v); });
  return Object.entries(by).sort((a, b) => a[0] - b[0]).map(([s, vs]) => { const ok = vs.filter(v => v.int >= 2).length; return `<div class="row" style="justify-content:space-between;padding:6px 0"><span class="small"><b>${esc(surahName(+s))}</b> · ${vs.length} ${T('versets','آية')}</span><span class="row" style="gap:6px"><span class="progress" style="width:90px"><i style="width:${ok / vs.length * 100}%"></i></span><button class="btn sm ghost" data-act="tjRemove" data-s="${s}" title="${T('Retirer','إزالة')}">${ic('x')}</button></span></div>`; }).join('');
}
async function tjStartReview(el) {
  const q = tjDueKeys();
  if (!q.length) { el.innerHTML = `<div class="view-inner fade">${tjTabs('review')}<div class="card empty"><div class="big">🎉</div><div class="h2">${T('Rien à réviser aujourd\'hui','لا شيء للمراجعة اليوم')}</div><p class="muted" style="margin:8px 0 18px">${T('Ajoute des versets à ton programme depuis l\'accueil du module.','أضف آيات إلى برنامجك من الصفحة الرئيسية للوحدة.')}</p><button class="btn primary" data-act="go" data-href="#/tajia">${T('Accueil Tajweed IA','الرئيسية')}</button></div></div>`; return; }
  TJV.queue = q; TJV.qDone = 0; TJV.qTotal = q.length;
  const [s, a] = q[0].split(':').map(Number);
  return tjTrainer(el, s, a, 'review');
}
async function tjModelBox() {
  const ok = await TJ.isCached();
  return ok ? '' : `<div class="card warn" id="tj-model"><b>${T('Modèle d\'IA à télécharger une seule fois (environ 40 Mo)','نموذج الذكاء الاصطناعي يُحمَّل مرة واحدة (نحو ٤٠ ميغابايت)')}</b><p class="small muted">${T('Il reste ensuite sur ton appareil et fonctionne hors ligne. Ta voix n\'est jamais envoyée sur internet.','يبقى بعدها على جهازك ويعمل دون اتصال، ولا يُرسَل صوتك إلى الإنترنت.')}</p><div class="row" style="margin-top:10px"><button class="btn sm primary" data-act="tjLoad">${ic('download')} ${T('Télécharger maintenant','حمّل الآن')}</button><div class="progress" style="flex:1"><i id="tj-prog" style="width:0%"></i></div></div></div>`;
}
async function tjTrainer(el, s, a, mode = 'train') {
  loading(el);
  let d, R;
  try { [d, R] = await Promise.all([api.surah(s, undefined, 'hafs'), TJ.refs(s)]); } catch (e) { el.innerHTML = errorBox(e); return; }
  a = Math.max(1, Math.min(a, R.length));
  Object.assign(TJV, { s, a, d, mode, count: R.length, ref: TJ.toRef(R[a-1]), res: null, heard: null, url: null }); P.tjLast = { s, a }; saveP();
  // affichage : texte tajweed coloré quand le découpage en mots correspond à la référence
  const segW = segsToWords(stripBasmala(parseTajweed(d.ayahs[a-1].raw), s, a));
  TJV.words = segW.length === TJV.ref.words.length ? segW : TJV.ref.words.map(w => [{ t:w, r:null }]);
  const modeBar = mode === 'review' ? `<div class="tj-modebar"><span>🔁 ${T('Révision tajweed','مراجعة التجويد')}</span><span class="small muted">${TJV.qDone + 1} / ${TJV.qTotal}</span><div class="progress" style="flex:1"><i style="width:${TJV.qDone / TJV.qTotal * 100}%"></i></div></div>`
    : mode === 'surah' ? `<div class="tj-modebar"><span>📖 ${esc(surahName(s))}</span><span class="small muted">${a} / ${R.length}</span><div class="progress" style="flex:1"><i style="width:${(a - 1) / R.length * 100}%"></i></div><button class="chip ${S.tjAuto !== false ? 'on' : ''}" data-act="tjAuto">${T('Suivant auto','انتقال تلقائي')}</button></div>`
    : `<div class="row wrap tj-pick"><select class="select" id="tj-s">${surahOptions(s)}</select><span class="small muted">${T('verset','الآية')}</span><input class="input" id="tj-a" type="number" min="1" max="${R.length}" value="${a}" style="width:80px"></div>`;
  el.innerHTML = `<div class="view-inner fade" style="max-width:980px">${tjTabs(mode)}
    ${await tjModelBox()}
    ${modeBar}
    <div class="card hifz-stage tj-stage">
      <div class="row" style="justify-content:center;margin-bottom:8px"><span class="ayah-ref">${s}:${a}</span><b>${esc(surahName(s))}</b></div>
      <div class="rec-text tj-text" id="tj-text"></div>
      <div id="tj-sum"></div>
      <div class="dock"><div class="dock-rules" id="tj-hint"></div><div class="dock-heard" id="dock-heard"></div><div class="dock-row"><div class="acts">
        <button class="btn" data-act="playRef" data-hafs="1" data-ref="${s}:${a}" title="${T('Récitateur','القارئ')}">${ic('volume')}<span class="lbl"> ${T('Récitateur','القارئ')}</span></button>
        <button class="btn" data-act="tjMine" id="tj-mine" disabled title="${T('Ma voix','صوتي')}">${ic('play')}<span class="lbl"> ${T('Ma voix','صوتي')}</span></button>
        <button class="btn" data-act="tjAddCur" id="tj-addcur" title="${T('Ajouter à ma révision tajweed','أضف إلى مراجعة التجويد')}">${tjProg()[tjKey(s, a)] ? ic('check') + '<span class="lbl"> ' + T('Dans ma révision','في مراجعتي') + '</span>' : ic('plus') + '<span class="lbl"> ' + T('Ajouter','أضف') + '</span>'}</button>
        <button class="btn" data-act="tjNext" title="${T('Suivant','التالي')}"><span class="lbl">${mode === 'review' ? T('Suivant','التالي') : T('Verset suivant','الآية التالية')} </span>${ic('arrow','flip')}</button>
      </div><button class="mic" id="tj-rec" data-act="tjRec" title="${T('Enregistrer','سجّل')}">${ic('mic')}</button></div></div>
      <div id="tj-list"></div>
    </div>
    <p class="tiny faint" style="margin-top:12px">${T('Récite le verset en entier, d\'une traite (30 s maximum), puis appuie à nouveau pour l\'analyser. L\'IA peut se tromper : c\'est une aide à l\'auto-apprentissage, pas un enseignant.','اقرأ الآية كاملة دفعةً واحدة (٣٠ ثانية كحد أقصى)، ثم اضغط مرة أخرى لتحليلها. قد يخطئ الذكاء الاصطناعي: هو عون على التعلّم الذاتي لا شيخ.')}</p>
  </div>`;
  if ($('#tj-s')) { $('#tj-s').onchange = e => location.hash = `#/tajia/train/${e.target.value}/1`; $('#tj-a').onchange = e => location.hash = `#/tajia/train/${s}/${Math.max(1, Math.min(R.length, +e.target.value || 1))}`; }
  tjDraw(); tjStatus(T('Appuie sur le micro et récite le verset.','اضغط على الميكروفون واقرأ الآية.'));
  requestAnimationFrame(() => fitToScreen($('#tj-text'), 40));
}
function tjStatus(t) { const d = $('#dock-heard'); if (d) { d.innerHTML = t; d.style.direction = S.lang === 'ar' ? 'rtl' : 'ltr'; d.style.whiteSpace = 'normal'; d.style.fontFamily = 'var(--font-ui)'; d.style.fontSize = '14px'; } }
function tjDraw() {
  const z = $('#tj-text'); if (!z) return;
  const res = TJV.res; const ign = P.tjIgnore || {};
  z.innerHTML = TJV.words.map((w, i) => {
    const notes = res ? res[i].notes.filter(n => !ign[`${TJV.s}:${TJV.a}:${i}:${n.rule}`]) : [];
    const cls = !res ? '' : !notes.length ? 'ok' : notes.some(n => n.severity === 'jali') ? 'ja' : 'kh';
    const madd = res && res[i].madd.length ? `<i class="tj-madd tj-${TJ_COLOR(res[i].madd[0].rule) || 'p'}">${res[i].madd.map(m => m.heard).join('·')}</i>` : '';
    return `<span class="tw ${cls}" data-i="${i}">${w.map(p => p.r ? `<span class="tj-${p.r}">${esc(p.t)}</span>` : esc(p.t)).join('')}${madd}</span>`;
  }).join(' ') + endMark(TJV.a);
}
async function tjToggleRec() {
  if (TJV.busy) return;
  if (TJV.rec && TJV.rec.state === 'recording') { TJV.rec.stop(); return; }
  try {
    TJV.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation:false, noiseSuppression:true, autoGainControl:true } });
  } catch { toast(T('Accès au micro refusé','تم رفض الوصول إلى الميكروفون')); return; }
  audio.pause();
  TJV.chunks = []; TJV.rec = new MediaRecorder(TJV.stream);
  TJV.rec.ondataavailable = e => e.data.size && TJV.chunks.push(e.data);
  TJV.rec.onstop = tjAnalyze;
  TJV.rec.start(); TJV.t0 = Date.now(); wakeLock(true);
  $('#tj-rec').classList.add('on');
  try { const ac = new (window.AudioContext || window.webkitAudioContext)(); const an = ac.createAnalyser(); an.fftSize = 512; ac.createMediaStreamSource(TJV.stream).connect(an); TJV.analyser = { ac, an, buf:new Uint8Array(512) }; } catch {}
  clearInterval(TJV.timer);
  TJV.timer = setInterval(() => {
    const sec = (Date.now() - TJV.t0) / 1000; let lvl = 0;
    if (TJV.analyser) { TJV.analyser.an.getByteTimeDomainData(TJV.analyser.buf); for (const v of TJV.analyser.buf) lvl = Math.max(lvl, Math.abs(v - 128)); }
    tjStatus(`<span class="dot-live"></span>${T('Enregistrement','تسجيل')} ${sec.toFixed(0)} s <span class="lvl"><i style="width:${Math.min(100, lvl / 1.2)}%"></i></span> · ${T('appuie pour analyser','اضغط للتحليل')}`);
    if (sec >= 29.5) TJV.rec.stop();
  }, 150);
}
async function tjAnalyze() {
  clearInterval(TJV.timer); wakeLock(false);
  $('#tj-rec')?.classList.remove('on');
  TJV.stream && TJV.stream.getTracks().forEach(t => t.stop());
  try { TJV.analyser && TJV.analyser.ac.close(); } catch {} TJV.analyser = null;
  const blob = new Blob(TJV.chunks, { type: TJV.rec.mimeType || 'audio/webm' });
  TJV.url = URL.createObjectURL(blob); const mb = $('#tj-mine'); if (mb) mb.disabled = false;
  TJV.busy = true;
  try {
    tjStatus(T('Préparation de l\'audio…','تجهيز الصوت…'));
    const x = await TJ.toMono16k(blob);
    if (x.length < 16000 * 0.6) { tjStatus(T('Enregistrement trop court ou silencieux. Réessaie.','التسجيل قصير جدًا أو صامت. أعد المحاولة.')); TJV.busy = false; return; }
    if (!(await TJ.isCached())) tjStatus(T('Téléchargement du modèle (23 Mo, une seule fois)…','تحميل النموذج (٢٣ ميغابايت، مرة واحدة)…'));
    await TJ.load(p => { tjStatus(`${T('Téléchargement du modèle','تحميل النموذج')} ${Math.round(p * 100)} %`); const b = $('#tj-prog'); if (b) b.style.width = p * 100 + '%'; });
    $('#tj-model')?.remove();
    tjStatus(T('Analyse du tajweed…','تحليل التجويد…'));
    const h = await TJ.hear(x, 0);
    TJV.heard = h;
    TJV.res = TJ.listen(TJV.ref, h.heard, { probs: h.probs, times: h.times, langs: ['fr', 'ar', 'en'] });
    tjSave(); tjDraw(); tjSummary(); tjFeedMastery();
    const clean = !tjNotes().length; if (tjProg()[tjKey(TJV.s, TJV.a)]) tjGradeProg(tjKey(TJV.s, TJV.a), clean);
    if (clean && TJV.mode === 'surah' && S.tjAuto !== false && TJV.a < TJV.count) setTimeout(() => { if ($('#tj-text') && !TJV.busy) tjGoNext(); }, 1800);
    const n = tjNotes().length;
    tjStatus(n ? T(`${n} remarque${n > 1 ? 's' : ''} : touche un mot coloré pour l'explication.`, `${n} ملاحظة: اضغط على كلمة ملوّنة لمعرفة التفصيل.`) : T('Aucune remarque — mâ shâ' + "'" + ' Allâh !','لا ملاحظات — ما شاء الله!'));
    beep(n ? 'err' : 'done'); logActivity();
  } catch (e) { console.error(e); tjStatus(`<span style="color:var(--danger)">${T('Analyse impossible : ','تعذّر التحليل: ')}${esc(e.message || e)}</span>`); }
  TJV.busy = false;
}
function tjNotes() { const ign = P.tjIgnore || {}; const out = []; (TJV.res || []).forEach((w, i) => w.notes.forEach(n => { if (!ign[`${TJV.s}:${TJV.a}:${i}:${n.rule}`]) out.push({ i, n }); })); return out; }
function tjSave() {
  const notes = tjNotes(); P.tj = P.tj || {};
  const total = TJV.ref.words.length, bad = new Set(notes.map(x => x.i)).size;
  P.tj[tjKey(TJV.s, TJV.a)] = { date: today(), score: Math.round((total - bad) / total * 100), n: notes.length, jali: notes.filter(x => x.n.severity === 'jali').length, rules: [...new Set(notes.map(x => x.n.rule.split(':')[0]))], tries: ((P.tj[tjKey(TJV.s, TJV.a)] || {}).tries || 0) + 1 };
  saveP();
}
function tjSummary() {
  const notes = tjNotes(), l = tjLang();
  const kh = notes.filter(x => x.n.severity === 'khafi').length, ja = notes.length - kh;
  const madds = (TJV.res || []).flatMap((w, i) => w.madd.map(m => ({ i, m })));
  $('#tj-sum').innerHTML = `<div class="row wrap" style="justify-content:center;gap:8px;margin-top:10px">
      <span class="chip" style="color:var(--accent)">✔ ${(TJV.res || []).filter((w, i) => !notes.some(x => x.i === i)).length}/${TJV.ref.words.length} ${T('mots sans remarque','كلمة بلا ملاحظة')}</span>
      ${kh ? `<span class="chip" style="color:var(--gold)">${kh} ${T('fine(s) — lahn khafî','خفي')}</span>` : ''}${ja ? `<span class="chip" style="color:var(--danger)">${ja} ${T('claire(s) — lahn jalî','جلي')}</span>` : ''}
    </div>
    ${madds.length ? `<div class="row wrap" style="justify-content:center;gap:6px;margin-top:8px">${madds.map(({ i, m }) => `<span class="rule-chip" style="--c:var(--tj-${TJ_COLOR(m.rule) || 'p'})"><i></i>${esc(TJV.ref.words[i])} · ${m.name[l]} : ${m.heard} ${T('temps','حركات')}</span>`).join('')}</div>` : ''}`;
  $('#tj-list').innerHTML = notes.length ? `<div class="tj-notes">${notes.map(({ i, n }) => `<div class="tj-note ${n.severity}" data-act="tjWord" data-i="${i}"><span class="w">${esc(TJV.ref.words[i])}</span><span class="m">${esc(n.msg[l])}</span>${TJ_COLOR(n.rule) ? `<i class="dot" style="background:var(--tj-${TJ_COLOR(n.rule)})"></i>` : ''}</div>`).join('')}</div>
    <details class="tj-tech"><summary class="tiny muted">${T('Détails techniques','تفاصيل تقنية')}</summary><div class="tiny muted" style="margin-top:6px">${T('Attendu','المتوقع')} :</div><div class="ph">${esc(TJV.ref.phonemes)}</div><div class="tiny muted">${T('Entendu','المسموع')} :</div><div class="ph">${esc(TJV.heard?.heard || '')}</div></details>` : '';
}
function tjWordPop(i, x, y) {
  const r = TJV.res?.[i]; if (!r) return; const l = tjLang(); const ign = P.tjIgnore || {};
  const notes = r.notes.filter(n => !ign[`${TJV.s}:${TJV.a}:${i}:${n.rule}`]);
  showPop(`<div class="wp-ar">${TJV.words[i].map(p => p.r ? `<span class="tj-${p.r}">${esc(p.t)}</span>` : esc(p.t)).join('')}</div>
    ${notes.length ? notes.map(n => `<div class="wp-row"><span class="tiny ${n.severity === 'jali' ? '' : ''}" style="color:${n.severity === 'jali' ? 'var(--danger)' : 'var(--gold)'}">${n.severity === 'jali' ? T('Faute claire (lahn jalî)','لحن جلي') : T('Faute fine (lahn khafî)','لحن خفي')}</span><b>${esc(n.msg[l])}</b>
      <div class="row wrap" style="margin-top:6px;gap:6px"><button class="btn sm" data-act="go" data-href="#/tajweed/cours/${TJ_LESSON(n.rule)}">${ic('book')} ${T('La leçon','الدرس')}</button><button class="btn sm ghost" data-act="tjIgnore" data-i="${i}" data-rule="${esc(n.rule)}">${ic('check')} ${T('Ce n\'est pas une erreur','ليس خطأً')}</button></div></div>`).join('') : `<div class="wp-row"><b style="color:var(--accent)">✔ ${T('Aucune remarque sur ce mot','لا ملاحظة على هذه الكلمة')}</b></div>`}
    ${r.madd.length ? `<div class="wp-row"><span class="tiny muted">${T('Allongements entendus','المدود المسموعة')}</span>${r.madd.map(m => `<div>${m.name[l]} : <b>${m.heard} ${T('temps','حركات')}</b></div>`).join('')}</div>` : ''}
    <div class="row wrap" style="margin-top:10px"><button class="btn sm" data-act="wordAudio" data-path="${wordAudioPath(TJV.s, TJV.a, i)}">${ic('volume')} ${T('Écouter le mot','استمع إلى الكلمة')}</button></div>`, x, y, true);
}
async function tjAbout(el) {
  el.innerHTML = `<div class="view-inner fade" style="max-width:860px">${tjTabs('about')}
    <div class="card lesson-body">
      <h3>🎓 ${T('Le correcteur de tajweed par IA','مصحِّح التجويد بالذكاء الاصطناعي')}</h3>
      <p>${T('Contrairement à la récitation classique (qui vérifie seulement les mots), ce correcteur écoute <b>comment</b> tu prononces : un modèle d\'IA transcrit ta voix dans une écriture phonétique du Coran qui note la durée des madd, la ghunna, l\'ikhfâ\', l\'iqlâb et la qalqala. Un moteur de règles compare ensuite cette transcription à la récitation correcte du verset (Hafs \'an \'Âsim).','بخلاف التسميع العادي الذي يتحقق من الكلمات فقط، يستمع هذا المصحِّح إلى <b>طريقة</b> نطقك: يكتب نموذج الذكاء الاصطناعي صوتك بخط صوتي قرآني يسجّل مقادير المدود والغنة والإخفاء والإقلاب والقلقلة، ثم يقارنه محرّك القواعد بالتلاوة الصحيحة للآية (حفص عن عاصم).')}</p>
      <div class="rule-box"><div class="rn">${T('Ce qui est vérifié','ما يُتحقَّق منه')}</div><ul><li>${T('Les allongements : madd naturel, munfasil, muttasil, lâzim, \'âridh, lîn (avec ± 1 temps de tolérance)','المدود: الطبيعي والمنفصل والمتصل واللازم والعارض واللين (بتسامح حركة واحدة)')}</li><li>${T('La ghunna, l\'ikhfâ\', l\'iqlâb, l\'idghâm, la qalqala, la chadda','الغنة والإخفاء والإقلاب والإدغام والقلقلة والشدة')}</li><li>${T('Les fautes claires : lettre ou voyelle changée, son omis ou ajouté, mot sauté','اللحن الجلي: تبديل حرف أو حركة، أو حذف صوت أو زيادته، أو ترك كلمة')}</li></ul></div>
      <div class="rule-box" style="--c:var(--gold)"><div class="rn">${T('Limites (à connaître)','حدود يجب معرفتها')}</div><ul><li>${T('Environ 4 à 9 % des mots justes reçoivent quand même une remarque : utilise « Ce n\'est pas une erreur ».','نحو ٤–٩٪ من الكلمات الصحيحة تتلقى ملاحظة رغم ذلك: استخدم «ليس خطأً».')}</li><li>${T('Non couverts : tarqîq du râ\', taghlîz du lâm, et les lectures autres que Hafs (Warsh viendra plus tard).','غير مشمول: ترقيق الراء وتغليظ اللام، والروايات غير حفص (ورش لاحقًا).')}</li><li>${T('Entraîné surtout sur des voix d\'hommes adultes : moins précis sur une voix de femme ou d\'enfant.','دُرِّب غالبًا على أصوات رجال بالغين: أقل دقة مع أصوات النساء والأطفال.')}</li><li>${T('Récite dans un endroit calme, un verset entier d\'une traite (30 s max).','اقرأ في مكان هادئ، آية كاملة دفعةً واحدة (٣٠ ثانية كحد أقصى).')}</li></ul></div>
      <p class="small muted">${T('C\'est une aide à l\'auto-apprentissage, pas un enseignant : fais valider ta récitation par un professeur.','هو عون على التعلّم الذاتي وليس شيخًا: اعرض تلاوتك على معلّم متقن.')}</p>
      <p class="tiny faint">${T('Modèle','النموذج')} : <a href="https://huggingface.co/HisnLabs/tajweed-v2" target="_blank">HisnLabs Tajweed v2</a> (Apache-2.0) · ${T('phonétiseur','المحوِّل الصوتي')} : <a href="https://github.com/obadx/quran-transcript" target="_blank">quran-transcript</a> (MIT) · ${T('tout fonctionne sur ton appareil','كل شيء يعمل على جهازك')}.</p>
    </div></div>`;
}

function tjGoNext() {
  if (TJV.mode === 'review') {
    TJV.queue.shift(); TJV.qDone++;
    if (!TJV.queue.length) { location.hash = '#/tajia'; toast(T('Révision tajweed terminée ✓','انتهت مراجعة التجويد ✓')); return; }
    const [s, a] = TJV.queue[0].split(':').map(Number); return tjTrainer(VIEW(), s, a, 'review');
  }
  if (TJV.a >= TJV.count) { toast(T('Fin de la sourate — bârak Allâhu fîk !','انتهت السورة — بارك الله فيك!')); location.hash = '#/tajia'; return; }
  location.hash = `#/tajia/${TJV.mode === 'surah' ? 'surah' : 'train'}/${TJV.s}/${TJV.a + 1}`;
}
