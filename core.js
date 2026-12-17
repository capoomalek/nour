/* ============ NOUR — noyau ============ */
const AQ = 'https://api.alquran.cloud/v1';
const QC = 'https://api.quran.com/api/v4';
const RW_BASES = ['https://cdn.jsdelivr.net/gh/fawazahmed0/quran-api@1/editions','https://raw.githubusercontent.com/fawazahmed0/quran-api/1/editions'];
const EA_BASE = 'https://everyayah.com/data/';
const MQ = 'https://mp3quran.net/api/v3';
const p3 = n => String(n).padStart(3, '0');
const TAFSIR_BASES = ['https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@main/tafsir','https://raw.githubusercontent.com/spa5k/tafsir_api/main/tafsir'];
const WBW_AUDIO = ['https://audio.qurancdn.com/','https://verses.quran.com/'];

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today = () => { const d = new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); };
const addDays = (ds, n) => { const d = new Date(ds+'T12:00:00'); d.setDate(d.getDate()+n); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); };
const rand = a => a[Math.floor(Math.random()*a.length)];
const shuffle = a => { a = [...a]; for (let i = a.length-1; i > 0; i--) { const j = Math.floor(Math.random()*(i+1)); [a[i],a[j]] = [a[j],a[i]]; } return a; };

/* ---------- icônes ---------- */
const ICONS = {
  home:'<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
  book:'<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
  spark:'<path d="M12 3l1.9 5.8L20 10l-6.1 1.2L12 17l-1.9-5.8L4 10l6.1-1.2z"/><path d="M19 17v4M17 19h4"/>',
  layers:'<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/>',
  mic:'<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M19 10a7 7 0 0 1-14 0"/><path d="M12 19v3"/>',
  file:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M16 13H8"/><path d="M16 17H8"/>',
  search:'<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  sliders:'<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon:'<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z"/>',
  play:'<path d="M7 4l13 8-13 8z" fill="currentColor"/>',
  pause:'<rect x="6" y="4" width="4" height="16" rx="1" fill="currentColor"/><rect x="14" y="4" width="4" height="16" rx="1" fill="currentColor"/>',
  prev:'<path d="M19 20 9 12l10-8z" fill="currentColor"/><path d="M5 19V5"/>',
  next:'<path d="m5 4 10 8-10 8z" fill="currentColor"/><path d="M19 5v14"/>',
  bookmark:'<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>',
  pen:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  copy:'<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  x:'<path d="M18 6 6 18M6 6l12 12"/>',
  flame:'<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1.1-2.1-.2-4 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.2.4-2.3 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
  check:'<path d="M20 6 9 17l-5-5"/>',
  target:'<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  eye:'<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
  eyeoff:'<path d="M9.9 4.2A10 10 0 0 1 12 4c7 0 10 8 10 8a13 13 0 0 1-1.7 2.7"/><path d="M6.6 6.6A13 13 0 0 0 2 12s3 8 10 8a9 9 0 0 0 5.4-1.6"/><path d="m2 2 20 20"/>',
  volume:'<path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/>',
  alert:'<circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>',
  repeat:'<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
  award:'<circle cx="12" cy="8" r="6"/><path d="M15.5 13 17 22l-5-3-5 3 1.5-9"/>',
  download:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
  upload:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>',
  info:'<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
  list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  chev:'<path d="m6 9 6 6 6-6"/>',
  arrow:'<path d="M5 12h14M12 5l7 7-7 7"/>',
  back:'<path d="M19 12H5M12 19l-7-7 7-7"/>',
  clock:'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  bulb:'<path d="M9 18h6M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/>',
};
const ic = (n, cls='') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[n]||''}</svg>`;

/* ---------- stockage local ---------- */
const store = {
  get(k, d) { try { const v = localStorage.getItem('nour:'+k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('nour:'+k, JSON.stringify(v)); } catch {} },
};
const DEFAULT_SETTINGS = { riwaya:'hafs', recBy:{}, lang:'fr', sounds:true, tolerance:'normal', record:true, theme:'dark', reciter:'ar.alafasy', translation:'fr.hamidullah', tafsir:'french-mokhtasar', quranSize:34, font:'Amiri Quran', tajweed:true, showTr:true, translit:false, wbw:false, autoscroll:true, speed:1, repeat:1, name:'' };
const S = Object.assign({}, DEFAULT_SETTINGS, store.get('settings', {}));
const P = Object.assign({ lastRead:null, days:{}, bookmarks:[], notes:{}, quiz:{ok:0,total:0,byRule:{}}, ruleSkill:{}, lessonsDone:[], srs:{}, recite:{words:0,ok:0} }, store.get('progress', {}));
const saveS = () => store.set('settings', S);
const T = (fr, ar) => S.lang === 'ar' ? ar : fr;
function curRec(hafs) { if (hafs || isHafs()) return S.reciter; return (S.recBy || {})[S.riwaya] || EA_RECITERS[S.riwaya]?.[0]?.id || null; }
const saveP = () => store.set('progress', P);
function logActivity(n = 1) { const t = today(); P.days[t] = (P.days[t]||0) + n; saveP(); }
function streak() { let s = 0, d = today(); if (!P.days[d]) d = addDays(d, -1); while (P.days[d]) { s++; d = addDays(d, -1); } return s; }

/* ---------- cache IndexedDB ---------- */
const idb = (() => {
  let dbp;
  const db = () => dbp || (dbp = new Promise((res, rej) => { const r = indexedDB.open('nour', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }));
  return {
    async get(k) { try { const d = await db(); return await new Promise(res => { const q = d.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => res(q.result); q.onerror = () => res(undefined); }); } catch { return undefined; } },
    async set(k, v) { try { const d = await db(); d.transaction('kv','readwrite').objectStore('kv').put(v, k); } catch {} },
  };
})();
const mem = new Map();
async function cached(key, fn) {
  if (mem.has(key)) return mem.get(key);
  const p = (async () => { let v = await idb.get(key); if (v === undefined) { v = await fn(); idb.set(key, v); } return v; })();
  mem.set(key, p);
  try { return await p; } catch (e) { mem.delete(key); throw e; }
}
const cleanHtml = h => String(h || '').replace(/<sup[^>]*>.*?<\/sup>/g, '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
async function getJSON(url) { const r = await fetch(url); if (!r.ok) throw new Error('HTTP '+r.status+' — '+url); return r.json(); }

/* ---------- texte arabe ---------- */
const TJ_RE = /\[([a-z])(?::\d+)?\[([^\]]*)\]/g;
function parseTajweed(text) {
  const segs = []; let last = 0, m;
  TJ_RE.lastIndex = 0;
  while ((m = TJ_RE.exec(text))) {
    if (m.index > last) segs.push({ t:text.slice(last, m.index), r:null });
    segs.push({ t:m[2], r:m[1] });
    last = TJ_RE.lastIndex;
  }
  if (last < text.length) segs.push({ t:text.slice(last), r:null });
  return segs;
}
const AR_MARKS = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u08D3-\u08FF\u0640\u200c\u200d\u200e\u200f]/g;
function norm(s) {
  return String(s).replace(AR_MARKS, '').replace(/[ٱأإآٲٳ]/g, 'ا').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/ة/g, 'ه').replace(/ء/g, '').replace(/[^\u0621-\u064A\s]/g, '').replace(/\s+/g, ' ').trim();
}
const hasLetters = s => /[\u0621-\u064A\u0671-\u06D3]/.test(s);
function sliceSegs(segs, from) {
  const out = []; let pos = 0;
  for (const sg of segs) { const end = pos + sg.t.length; if (end > from) out.push({ t: sg.t.slice(Math.max(0, from - pos)), r: sg.r }); pos = end; }
  return out;
}
function stripBasmala(segs, surah, ayah) {
  if (ayah !== 1 || surah === 1 || surah === 9) return segs;
  const plain = segs.map(s => s.t).join('');
  if (!norm(plain).startsWith('بسم الله الرحمن الرحيم')) return segs;
  let spaces = 0, i = 0;
  for (; i < plain.length; i++) if (plain[i] === ' ' && ++spaces === 4) break;
  return i < plain.length ? sliceSegs(segs, i + 1) : segs;
}
/* découpe en mots : [[{t,r},...], ...] — les signes isolés (waqf) restent attachés au mot précédent */
function segsToWords(segs) {
  const words = [[]];
  for (const sg of segs) {
    const parts = sg.t.split(' ');
    parts.forEach((p, i) => { if (i > 0) words.push([]); if (p) words[words.length-1].push({ t:p, r:sg.r }); });
  }
  const out = [];
  for (const w of words) { if (!w.length) continue; const txt = w.map(x=>x.t).join(''); if (!hasLetters(txt) && out.length) out[out.length-1].push({t:' '+txt, r:null}); else out.push(w); }
  return out;
}
const AR_DIGITS = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const endMark = n => `<span class="end-mark">﴿${AR_DIGITS(n)}﴾</span>`;
function renderWords(words, { tajweed = true, clickable = true } = {}) {
  return words.map((w, i) => `<span class="w" data-wi="${i}">${w.map(p => p.r && tajweed ? `<span class="tj-${p.r}" data-r="${p.r}">${esc(p.t)}</span>` : esc(p.t)).join('')}</span>`).join(' ');
}

/* ---------- API ---------- */
const api = {
  surahList: () => cached('surahs', async () => (await getJSON(AQ+'/surah')).data.map(s => ({ n:s.number, ar:s.name, en:s.englishName, tr:s.englishNameTranslation, count:s.numberOfAyahs, type:s.revelationType }))),
  async surah(n, trans = S.translation, rw = S.riwaya || 'hafs') {
    if (rw !== 'hafs') return cached(`surah:${n}:${trans}:${rw}`, async () => {
      const base = await api.surah(n, trans, 'hafs');
      const ed = (RIWAYAT.find(r => r.id === rw) || {}).ed; let ch = null;
      for (const b of RW_BASES) { try { ch = (await getJSON(`${b}/${ed}/${n}.json`)).chapter; break; } catch {} }
      if (!ch) throw new Error('riwaya ' + rw);
      const m = {}; ch.forEach(v => m[v.verse] = String(v.text).replace(/([\u08F0-\u08F2])\s+(?=[\u0621-\u064A])/g, '$1').replace(/[\u200e\u200f]/g, '').trim());
      return { ...base, rw, ayahs: base.ayahs.map(a => ({ ...a, raw: m[a.n] ?? a.raw, tl:'' })) };
    });
    return cached(`surah:${n}:${trans}`, async () => {
      const isQC = trans.startsWith('qc:');
      const eds = ['quran-tajweed', 'en.transliteration']; if (trans !== 'none' && !isQC) eds.push(trans);
      const [d, qc] = await Promise.all([getJSON(`${AQ}/surah/${n}/editions/${eds.join(',')}`).then(r => r.data), isQC ? getJSON(`${QC}/quran/translations/${trans.slice(3)}?chapter_number=${n}`).catch(() => null) : null]);
      const tj = d[0], tl = d[1];
      const tr = isQC ? (qc ? { ayahs: qc.translations.map(x => ({ text: cleanHtml(x.text) })) } : null) : d[2];
      return { n:tj.number, ar:tj.name, en:tj.englishName, trName:tj.englishNameTranslation, type:tj.revelationType, count:tj.numberOfAyahs,
        ayahs: tj.ayahs.map((a, i) => ({ n:a.numberInSurah, g:a.number, juz:a.juz, page:a.page, sajda:!!a.sajda, raw:a.text, tr: tr && tr.ayahs[i] ? tr.ayahs[i].text : '', tl: tl.ayahs[i].text })) };
    });
  },
  audio: (n, rec = curRec()) => {
    if (!rec) return Promise.reject(new Error('no reciter'));
    if (rec.startsWith('ea:')) return Promise.resolve(Array.from({ length: SURAHS[n-1]?.count || 0 }, (_, i) => `${EA_BASE}${rec.slice(3)}/${p3(n)}${p3(i+1)}.mp3`));
    if (rec.startsWith('mq:')) return Promise.resolve([rec.slice(3) + p3(n) + '.mp3']);
    return cached(`audio:${n}:${rec}`, async () => (await getJSON(`${AQ}/surah/${n}/${rec}`)).data.ayahs.map(a => a.audio));
  },
  ayahAudio: (ref, rec = curRec()) => {
    if (!rec || rec.startsWith('mq:')) return Promise.reject(new Error('surah-only'));
    if (rec.startsWith('ea:')) { const [s, a] = ref.split(':'); return Promise.resolve(`${EA_BASE}${rec.slice(3)}/${p3(s)}${p3(a)}.mp3`); }
    return cached(`aaudio:${ref}:${rec}`, async () => (await getJSON(`${AQ}/ayah/${ref}/${rec}`)).data.audio);
  },
  mqReciters: rid => cached(`mq:${rid}:${S.lang}`, async () => {
    const d = await getJSON(`${MQ}/reciters?language=${S.lang === 'ar' ? 'ar' : 'fr'}&rewaya=${rid}`);
    return (d.reciters || []).flatMap(r => (r.moshaf || []).filter(m => +m.rewaya_id === +rid).map(m => ({ id:'mq:' + m.server, name:r.name, total:m.surah_total })));
  }).then(list => { list.forEach(x => MQ_NAMES[x.id] = x.name); return list; }),
  async tafsir(slug, n) {
    return cached(`tafsir:${slug}:${n}`, async () => {
      let err;
      for (const b of TAFSIR_BASES) { try { const arr = await getJSON(`${b}/${slug}/${n}.json`); const m = {}; (arr.ayahs || arr).forEach(x => m[x.ayah] = x.text); return m; } catch (e) { err = e; } }
      throw err;
    });
  },
  async wbw(n) {
    return cached(`wbw:${n}`, async () => {
      const url = p => `${QC}/verses/by_chapter/${n}?words=true&word_fields=text_uthmani&language=fr&word_translation_language=fr&per_page=50&page=${p}`;
      const first = await getJSON(url(1)); const pages = first.pagination?.total_pages || 1;
      const rest = await Promise.all(Array.from({length:pages-1}, (_, i) => getJSON(url(i+2))));
      const m = {};
      [first, ...rest].forEach(r => r.verses.forEach(v => m[v.verse_number] = v.words.filter(w => w.char_type_name === 'word').map(w => ({ a:w.text_uthmani, t:w.transliteration?.text || '', m:w.translation?.text || '', au:w.audio_url }))));
      return m;
    });
  },
  dailyAyah: ref => cached(`daily:${ref}`, async () => { const d = (await getJSON(`${AQ}/ayah/${ref}/editions/quran-tajweed,fr.hamidullah`)).data; return { raw:d[0].text, tr:d[1].text, surah:d[0].surah.englishName, n:d[0].numberInSurah, s:d[0].surah.number }; }),
  async search(q) {
    const isAr = /[\u0600-\u06FF]/.test(q);
    const ed = isAr ? 'quran-simple-clean' : 'fr.hamidullah';
    const r = await fetch(`${AQ}/search/${encodeURIComponent(q)}/all/${ed}`);
    if (r.status === 404) return [];
    if (!r.ok) throw new Error('HTTP '+r.status);
    const d = (await r.json()).data;
    return (d?.matches || []).map(m => ({ s:m.surah.number, a:m.numberInSurah, name:m.surah.englishName, text:m.text, isAr }));
  },
};
let SURAHS = [];
const surahName = n => (S.lang === 'ar' ? SURAHS[n-1]?.ar?.replace(/^سُورَةُ\s*/, '') : SURAHS[n-1]?.en) || ('Sourate '+n);

/* ---------- lecteur audio ---------- */
const audio = new Audio();
audio.preload = 'auto';
const PL = { surah:null, urls:[], idx:0, start:0, end:0, left:1, single:false, label:'' };
const player = {
  async playSurah(s, fromAyah = 1, toAyah = null) {
    try {
      const rec = curRec(); if (!rec) throw new Error('no reciter');
      const urls = await api.audio(s);
      if (rec.startsWith('mq:')) Object.assign(PL, { surah:s, urls, start:0, idx:0, end:0, left:S.repeat, single:false, surahMode:true });
      else Object.assign(PL, { surah:s, urls, start:fromAyah-1, idx:fromAyah-1, end:(toAyah||urls.length)-1, left:S.repeat, single:false, surahMode:false });
      this.load();
    } catch (e) { toast(T('Audio indisponible (connexion ?)','الصوت غير متاح (تحقق من الاتصال)')); console.error(e); }
  },
  async playRef(ref, hafs) {
    let rec = curRec(hafs);
    if (rec && rec.startsWith('mq:') && EA_RECITERS[S.riwaya]) rec = EA_RECITERS[S.riwaya][0].id;
    if (!rec || rec.startsWith('mq:')) { toast(T('Pas d\'audio verset par verset pour cette lecture : utilise « Écouter la sourate ».','لا يتوفر صوت لكل آية في هذه الرواية: استخدم «استمع إلى السورة».')); return; }
    try { const url = await api.ayahAudio(ref, rec); stopWordAudio(); audio.src = url; audio.playbackRate = S.speed; audio.play().catch(()=>{}); PL.single = true; PL.hafs = !!hafs; PL.label = ref; this.ui(); }
    catch (e) { toast(T('Audio indisponible','الصوت غير متاح')); }
  },
  load() {
    stopWordAudio();
    audio.src = PL.urls[PL.idx]; audio.playbackRate = S.speed; audio.play().catch(()=>{});
    this.ui(); this.highlight(); logActivity();
  },
  toggle() { if (!audio.src) return; audio.paused ? audio.play() : audio.pause(); },
  next() { if (PL.single) return; if (PL.idx < PL.end) { PL.idx++; PL.left = S.repeat; this.load(); } else this.stop(true); },
  prev() { if (PL.single) return; if (PL.idx > PL.start) { PL.idx--; PL.left = S.repeat; this.load(); } else { audio.currentTime = 0; } },
  stop(keepBar) { audio.pause(); if (!keepBar) { $('#player').classList.remove('show'); audio.removeAttribute('src'); PL.surah = null; } $$('.ayah.playing, .mp-a.playing').forEach(e => e.classList.remove('playing')); this.ui(); },
  ended() {
    if (PL.single) { this.ui(); return; }
    if (S.repeat === 0 || --PL.left > 0) { audio.currentTime = 0; audio.play(); return; }
    this.next();
  },
  highlight() {
    $$('.ayah.playing, .mp-a.playing').forEach(e => e.classList.remove('playing'));
    if (PL.single || PL.surah == null || PL.surahMode) return;
    const el = document.getElementById(`a-${PL.surah}-${PL.idx+1}`);
    if (typeof muFollow === 'function' && muFollow(PL.surah, PL.idx+1, el)) return;
    if (el) { el.classList.add('playing'); if (S.autoscroll) el.scrollIntoView({ behavior:'smooth', block:'center' }); }
  },
  ui() {
    const bar = $('#player'); if (!bar) return;
    if (PL.surah != null || PL.single) bar.classList.add('show');
    $('#pl-play').innerHTML = ic(audio.paused ? 'play' : 'pause');
    const art = $('#pl-art'); if (art) art.textContent = PL.single ? '' : PL.surahMode ? '' : AR_DIGITS(PL.idx + 1); if (art) art.classList.toggle('ic', !art.textContent); if (art && !art.textContent) art.innerHTML = ic('volume');
    $('#player').classList.toggle('playing', !audio.paused);
    $('#pl-title').textContent = PL.single ? `${T('Verset','الآية')} ${PL.label}` : PL.surahMode ? `${surahName(PL.surah)} · ${T('sourate entière','السورة كاملة')}` : `${surahName(PL.surah)} · ${T('verset','الآية')} ${PL.idx+1}`;
    $('#pl-sub').textContent = (PL.single && PL.hafs ? reciterName(S.reciter) : reciterName(curRec())) + ' · ' + riwayaName(riwaya()) + (S.repeat !== 1 ? ` · ${T('répétition','تكرار')} ${S.repeat === 0 ? '∞' : '×'+S.repeat}` : '');
  },
};
audio.addEventListener('ended', () => player.ended());
audio.addEventListener('play', () => player.ui());
audio.addEventListener('pause', () => player.ui());
const fmtT = t => isFinite(t) ? `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}` : '0:00';
audio.addEventListener('timeupdate', () => { const b = $('#pl-bar i'); if (b && audio.duration) b.style.width = (audio.currentTime / audio.duration * 100) + '%'; const c = $('#pl-cur'), d = $('#pl-dur'); if (c) c.textContent = fmtT(audio.currentTime); if (d) d.textContent = fmtT(audio.duration); });

const wordAudio = new Audio();
function stopWordAudio() { wordAudio.pause(); }
function playWord(path) {
  if (!path) return;
  let i = 0;
  const tryNext = () => { if (i >= WBW_AUDIO.length) return; wordAudio.src = WBW_AUDIO[i++] + path; wordAudio.play().catch(()=>{}); };
  wordAudio.onerror = tryNext; audio.pause(); tryNext();
}

/* ---------- UI utilitaires ---------- */
function toast(msg) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 2400); }
function modal(html, onMount) {
  const bg = document.createElement('div'); bg.className = 'modal-bg';
  bg.innerHTML = `<div class="modal fade">${html}</div>`;
  bg.addEventListener('click', e => { if (e.target === bg || e.target.closest('[data-close]')) bg.remove(); });
  document.body.appendChild(bg); onMount && onMount(bg); return bg;
}
let popEl = null;
function closePop() { popEl && popEl.remove(); popEl = null; }
function showRulePop(r, x, y) {
  const R = RULES[r]; if (!R) return;
  showPop(`<div class="pt"><span class="dot" style="width:12px;height:12px;border-radius:50%;background:var(--tj-${r})"></span>${ruleName(r)} ${S.lang==='ar'?'':`<span class="pa">${R.ar}</span>`}</div><div class="small" style="color:var(--gold);margin-bottom:6px">${ruleShort(r)}</div><div class="small muted">${ruleDesc(r)}</div><div style="margin-top:10px"><button class="btn sm" data-act="go" data-href="#/tajweed/legend">${T('Toutes les règles','كل الأحكام')}</button></div>`, x, y);
}
function showPop(html, x, y, wide) {
  closePop();
  popEl = document.createElement('div'); popEl.className = 'popover' + (wide ? ' wide' : '');
  popEl.innerHTML = `<button class="pop-x" data-act="closePop" aria-label="Fermer">×</button><div class="pop-body">${html}</div>`;
  popEl._x = x; popEl._y = y;
  document.body.appendChild(popEl);
  positionPop();
}
/* place la fiche dans l'écran ; elle défile à l'intérieur si son contenu est long */
function positionPop() {
  if (!popEl) return;
  if (window.innerWidth <= 820) { popEl.classList.add('sheet'); popEl.style.left = popEl.style.top = ''; return; }
  const x = popEl._x, y = popEl._y, vh = window.innerHeight, margin = 10;
  popEl.style.maxHeight = ''; popEl.style.top = '0px'; popEl.style.left = '0px';
  const w = popEl.offsetWidth, hgt = popEl.offsetHeight;
  const below = vh - y - 18 - margin, above = y - 14 - margin;
  let top;
  if (hgt <= below) top = y + 18;
  else if (hgt <= above) top = y - 14 - hgt;
  else if (below >= above) { top = y + 18; popEl.style.maxHeight = below + 'px'; }
  else { popEl.style.maxHeight = above + 'px'; top = y - 14 - popEl.offsetHeight; }
  popEl.style.left = Math.max(margin, Math.min(window.innerWidth - w - margin, x - w / 2)) + 'px';
  popEl.style.top = Math.max(margin, top) + 'px';
}
function setPopContent(html) { if (!popEl) return; popEl.querySelector('.pop-body').innerHTML = html; positionPop(); }
/* un défilement à l'intérieur de la fiche ne la ferme pas ; défiler la page, si */
document.addEventListener('scroll', e => { if (popEl && (popEl === e.target || popEl.contains(e.target))) return; closePop(); }, true);
window.addEventListener('resize', () => positionPop());
document.addEventListener('keydown', e => { if (e.key === 'Escape') closePop(); });
function loading(el) { el.innerHTML = `<div class="view-inner skel-page"><span class="skel" style="height:46px;width:100%;border-radius:14px"></span><span class="skel" style="height:150px;width:100%;border-radius:20px;margin-top:18px"></span><span class="skel" style="width:90%;margin-top:22px"></span><span class="skel" style="width:75%"></span><span class="skel" style="width:82%"></span></div>`; }
function errorBox(e) { return `<div class="empty"><div class="big">📡</div><div class="h3">${T('Impossible de charger les données','تعذّر تحميل البيانات')}</div><p class="small" style="margin-top:6px">${T('Vérifie ta connexion internet. Les sourates déjà ouvertes restent disponibles hors ligne.','تحقق من اتصالك بالإنترنت. السور التي فتحتها سابقًا متاحة دون اتصال.')}</p><p class="tiny faint" style="margin-top:8px" dir="ltr">${esc(e?.message||e)}</p><button class="btn" style="margin-top:14px" data-act="reload">${T('Réessayer','إعادة المحاولة')}</button></div>`; }
function applyTheme() {
  document.documentElement.dataset.theme = S.theme;
  document.documentElement.lang = S.lang; document.documentElement.dir = S.lang === 'ar' ? 'rtl' : 'ltr';
  document.documentElement.style.setProperty('--quran-size', S.quranSize + 'px');
  const f = !isHafs() && S.font === 'Amiri Quran' ? 'Scheherazade New' : S.font;
  document.documentElement.style.setProperty('--font-quran', `'${f}','Scheherazade New','Amiri Quran','Amiri',serif`);
  const tb = $('#theme-btn'); if (tb) tb.innerHTML = ic(S.theme === 'dark' ? 'sun' : 'moon');
}
function surahOptions(sel) { return SURAHS.map(s => `<option value="${s.n}" ${s.n == sel ? 'selected' : ''}>${s.n}. ${S.lang === 'ar' ? s.ar : esc(s.en) + ' — ' + s.ar}</option>`).join(''); }
