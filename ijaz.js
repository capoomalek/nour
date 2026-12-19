/* ================= MANIFESTATIONS DE L'I'JÂZ ET RÉCITS DU CORAN =================
   Règle : aucun commentaire n'est rédigé par l'application. Chaque passage affiche le texte du Coran
   (Al Quran Cloud) et les tafsirs reconnus tels que publiés (spa5k/tafsir_api). Seuls les titres,
   les références des versets et de courtes présentations des thèmes sont écrits ici. */
const IJ_SRC = [
  { id:'french-mokhtasar', fr:'Al-Mukhtasar (français)', ar:'المختصر (بالفرنسية)', d:['Tafsir abrégé du Centre de Tafsir, traduit en français','التفسير المختصر لمركز تفسير، مترجمًا إلى الفرنسية'] },
  { id:'ar-tafsir-muyassar', fr:'At-Tafsîr al-Muyassar', ar:'التفسير الميسر', d:['Explication simple, Complexe du Roi Fahd','تفسير مبسّط، مجمع الملك فهد'] },
  { id:'ar-tafseer-al-saddi', fr:'As-Saʿdî', ar:'تفسير السعدي', d:['Clair, centré sur le sens et les leçons','واضح، يعتني بالمعاني والفوائد'] },
  { id:'ar-tafsir-ibn-kathir', fr:'Ibn Kathîr', ar:'تفسير ابن كثير', d:['Explique le Coran par le Coran et la Sunna, très riche sur les récits','تفسير القرآن بالقرآن والسنة، غنيّ بالقصص'] },
  { id:'en-tafisr-ibn-kathir', fr:'Ibn Kathîr (anglais)', ar:'ابن كثير (بالإنجليزية)', d:['Version anglaise abrégée','النسخة الإنجليزية المختصرة'] },
  { id:'ar-tafsir-al-tabari', fr:'At-Tabarî', ar:'تفسير الطبري', d:['Le doyen des tafsirs, rapporte les avis des Compagnons et des Successeurs','شيخ المفسرين، ينقل أقوال الصحابة والتابعين'] },
  { id:'ar-tafseer-al-qurtubi', fr:'Al-Qurtubî', ar:'تفسير القرطبي', d:['Grand commentaire, notamment des statuts juridiques','الجامع لأحكام القرآن'] },
  { id:'ar-tafseer-tahrir-al-tanwir', fr:'Ibn ʿÂchûr — at-Tahrîr wa at-Tanwîr', ar:'التحرير والتنوير لابن عاشور', d:['Référence sur l\'éloquence et la construction du texte','مرجع في البلاغة ونظم الآيات'] },
  { id:'al-kashshaf-al-zamakhshari', fr:'Az-Zamakhcharî — al-Kachchâf', ar:'الكشاف للزمخشري', d:['Classique de l\'analyse rhétorique (balâgha)','أصل في التحليل البلاغي'] },
  { id:'tafsir-al-razi', fr:'Ar-Râzî — Mafâtîh al-Ghayb', ar:'تفسير الرازي', d:['Analyse approfondie, questions et réponses','تحليل مفصّل بالمسائل'] },
  { id:'nazam-al-durar-al-biqa-i', fr:'Al-Biqâʿî — Nazm ad-Durar', ar:'نظم الدرر للبقاعي', d:['Les liens entre versets et sourates (munâsabât)','المناسبات بين الآيات والسور'] },
  { id:'adwa-al-bayan', fr:'Ach-Chanqîtî — Adwâ\' al-Bayân', ar:'أضواء البيان للشنقيطي', d:['Explique le Coran par le Coran','إيضاح القرآن بالقرآن'] },
  { id:'ar-tafsir-al-wasit', fr:'At-Tantâwî — al-Wasît', ar:'التفسير الوسيط', d:['Commentaire moderne et équilibré','تفسير معاصر متوسط'] },
  { id:'mawsoo-at-al-tafsir-al-ma-thoor', fr:'Encyclopédie du tafsir transmis', ar:'موسوعة التفسير المأثور', d:['Recueil des explications transmises (Prophète ﷺ, Compagnons, Successeurs)','جمع المرويات في التفسير'] },
  { id:'al-bahr-al-muhit', fr:'Abû Hayyân — al-Bahr al-Muhît', ar:'البحر المحيط لأبي حيان', d:['Langue, grammaire et lectures','اللغة والإعراب والقراءات'] },
  { id:'en-asbab-al-nuzul-by-al-wahidi', fr:'Asbâb an-Nuzûl — al-Wâhidî (anglais)', ar:'أسباب النزول للواحدي (بالإنجليزية)', d:['Circonstances de la révélation','أسباب النزول'] },
];
const IJ_THEMES = [
  { id:'tahaddi', icon:'⚔️', fr:'Le défi', ar:'التحدي', rec:'ar-tafsir-ibn-kathir',
    d_fr:'Le Coran met au défi ceux qui doutent de produire un texte semblable, puis dix sourates, puis une seule sourate. Ces versets sont le point de départ de toute la science de l\'i\'jâz.',
    d_ar:'تحدّى القرآنُ المكذّبين أن يأتوا بمثله، ثم بعشر سور، ثم بسورة واحدة؛ وهذه الآيات أصل علم الإعجاز.',
    p:[[2,23,24],[10,38,38],[11,13,14],[17,88,88],[52,33,34]] },
  { id:'bayan', icon:'✒️', fr:'L\'éloquence (i\'jâz bayânî)', ar:'الإعجاز البياني', rec:'ar-tafseer-tahrir-al-tanwir',
    d_fr:'Des versets souvent étudiés par les savants de la rhétorique pour la précision de leurs mots et de leur construction. Ibn ʿÂchûr et az-Zamakhcharî les analysent en détail.',
    d_ar:'آيات اعتنى بها علماء البلاغة لدقة ألفاظها وإحكام نظمها، ويفصّل فيها ابن عاشور والزمخشري.',
    p:[[2,179,179],[11,44,44],[19,4,4],[17,24,24],[81,17,18],[2,187,187],[12,31,31],[28,7,7]] },
  { id:'ghayb', icon:'🔭', fr:'Les annonces réalisées', ar:'الإخبار بالغيب المستقبل', rec:'ar-tafsir-ibn-kathir',
    d_fr:'Des versets qui annoncent des événements à venir au moment de la révélation, et dont les commentateurs rapportent la réalisation.',
    d_ar:'آيات أخبرت بأمور مستقبلة وقت نزولها، ويذكر المفسرون وقوعها.',
    p:[[30,1,6],[111,1,5],[48,27,27],[54,45,45],[24,55,55],[5,67,67],[15,9,9]] },
  { id:'umm', icon:'📜', fr:'Les nouvelles du passé', ar:'أنباء الغيب الماضي وأمية النبي ﷺ', rec:'ar-tafsir-ibn-kathir',
    d_fr:'Le Prophète ﷺ ne lisait ni n\'écrivait, et le Coran rapporte des récits anciens en précisant qu\'il n\'en était pas témoin.',
    d_ar:'كان النبي ﷺ أميًّا لا يقرأ ولا يكتب، والقرآن يقصّ أنباء الماضين وينبّه على أنه لم يكن حاضرًا.',
    p:[[29,48,48],[3,44,44],[11,49,49],[12,102,102],[28,44,46]] },
  { id:'tashri', icon:'⚖️', fr:'La législation', ar:'الإعجاز التشريعي', rec:'ar-tafseer-al-qurtubi',
    d_fr:'La sagesse et l\'équilibre des règles du Coran : héritage, interdiction progressive du vin et de l\'usure, bonté envers les parents, justice.',
    d_ar:'حكمة أحكام القرآن وتوازنها: المواريث، والتدرج في تحريم الخمر، والربا، وبر الوالدين، والعدل.',
    p:[[4,11,12],[2,219,219],[5,90,91],[2,275,279],[17,23,24],[16,90,90]] },
  { id:'kawn', icon:'🌌', fr:'Les signes dans la création', ar:'الآيات الكونية', rec:'ar-tafseer-al-saddi',
    d_fr:'Versets qui invitent à méditer la création : les cieux, la terre, les mers, l\'embryon. Remarque : le rapprochement de ces versets avec les découvertes modernes est discuté entre les savants. Seuls les tafsirs reconnus sont affichés ici.',
    d_ar:'آيات تدعو إلى التفكر في الخلق: السماوات والأرض والبحار وأطوار الجنين. تنبيه: ربط هذه الآيات بالمكتشفات الحديثة محل نقاش بين العلماء، ونعرض هنا التفاسير المعتمدة فقط.',
    p:[[21,30,30],[51,47,47],[23,12,14],[55,19,20],[24,40,40],[39,6,6],[78,6,7],[36,37,40]] },
  { id:'hifz', icon:'🛡️', fr:'Préservé et sans contradiction', ar:'الحفظ وعدم الاختلاف', rec:'ar-tafsir-ibn-kathir',
    d_fr:'Le Coran affirme sa propre préservation et l\'absence de contradiction en lui, et invite à le méditer.',
    d_ar:'أخبر القرآن بحفظه وبسلامته من الاختلاف، ودعا إلى تدبّره.',
    p:[[15,9,9],[4,82,82],[41,41,42]] },
];
const IJ_STORIES = [
  { fr:'Les prophètes', ar:'قصص الأنبياء', items:[
    { id:'adam', fr:'Adam', ar:'آدم عليه السلام', p:[[2,30,39],[7,11,25],[15,26,44],[17,61,65],[18,50,50],[20,115,123],[38,71,85]] },
    { id:'ibnay', fr:'Les deux fils d\'Adam', ar:'ابنا آدم', p:[[5,27,31]] },
    { id:'nuh', fr:'Noé (Nûh)', ar:'نوح عليه السلام', p:[[11,25,49],[7,59,64],[10,71,73],[23,23,30],[26,105,122],[54,9,17],[71,1,28]] },
    { id:'hud', fr:'Hûd et le peuple de ʿÂd', ar:'هود عليه السلام وعاد', p:[[11,50,60],[7,65,72],[26,123,140],[46,21,26]] },
    { id:'salih', fr:'Sâlih et Thamûd', ar:'صالح عليه السلام وثمود', p:[[11,61,68],[7,73,79],[26,141,159],[27,45,53],[91,11,15]] },
    { id:'ibrahim', fr:'Abraham (Ibrâhîm)', ar:'إبراهيم عليه السلام', p:[[6,74,83],[21,51,73],[37,83,113],[2,124,132],[2,258,260],[11,69,76],[14,35,41],[19,41,50],[26,69,89],[51,24,37]] },
    { id:'lut', fr:'Loth (Lût)', ar:'لوط عليه السلام', p:[[11,77,83],[15,61,77],[26,160,175],[27,54,58],[29,28,35]] },
    { id:'shuayb', fr:'Chuʿayb et Madyan', ar:'شعيب عليه السلام ومدين', p:[[7,85,93],[11,84,95],[26,176,191]] },
    { id:'yusuf', fr:'Joseph (Yûsuf)', ar:'يوسف عليه السلام', p:[[12,1,20],[12,21,34],[12,35,57],[12,58,82],[12,83,111]] },
    { id:'musa', fr:'Moïse (Mûsâ)', ar:'موسى عليه السلام', p:[[28,3,46],[20,9,98],[26,10,68],[7,103,162],[2,49,74]] },
    { id:'khidr', fr:'Moïse et al-Khadir', ar:'موسى والخضر', p:[[18,60,82]] },
    { id:'baqara', fr:'La vache des Banû Isrâ\'îl', ar:'بقرة بني إسرائيل', p:[[2,67,73]] },
    { id:'ayyub', fr:'Job (Ayyûb)', ar:'أيوب عليه السلام', p:[[21,83,84],[38,41,44]] },
    { id:'yunus', fr:'Jonas (Yûnus)', ar:'يونس عليه السلام', p:[[37,139,148],[21,87,88],[68,48,50],[10,98,98]] },
    { id:'dawud', fr:'David et Salomon', ar:'داود وسليمان عليهما السلام', p:[[27,15,44],[38,17,40],[21,78,82],[34,10,14]] },
    { id:'zakariya', fr:'Zacharie et Jean (Yahyâ)', ar:'زكريا ويحيى عليهما السلام', p:[[19,2,15],[3,38,41],[21,89,90]] },
    { id:'isa', fr:'Marie et Jésus (ʿÎsâ)', ar:'مريم وعيسى عليهما السلام', p:[[19,16,36],[3,35,59],[5,110,118]] },
  ]},
  { fr:'Peuples, récits et leçons', ar:'قصص وعِبَر', items:[
    { id:'kahf', fr:'Les gens de la Caverne', ar:'أصحاب الكهف', p:[[18,9,26]] },
    { id:'jannatayn', fr:'L\'homme aux deux jardins', ar:'صاحب الجنتين', p:[[18,32,44]] },
    { id:'dhulqarnayn', fr:'Dhû al-Qarnayn', ar:'ذو القرنين', p:[[18,83,98]] },
    { id:'luqman', fr:'Les conseils de Luqmân', ar:'وصايا لقمان', p:[[31,12,19]] },
    { id:'talut', fr:'Tâlût et Jâlût', ar:'طالوت وجالوت', p:[[2,246,251]] },
    { id:'qarun', fr:'Qârûn', ar:'قارون', p:[[28,76,82]] },
    { id:'saba', fr:'Sabaʾ', ar:'سبأ', p:[[34,15,19]] },
    { id:'qarya', fr:'Les gens de la cité (Yâ-Sîn)', ar:'أصحاب القرية', p:[[36,13,29]] },
    { id:'sabt', fr:'Les gens du sabbat', ar:'أصحاب السبت', p:[[7,163,166]] },
    { id:'janna', fr:'Les propriétaires du jardin', ar:'أصحاب الجنة', p:[[68,17,33]] },
    { id:'ukhdud', fr:'Les gens de la fosse', ar:'أصحاب الأخدود', p:[[85,4,10]] },
    { id:'fil', fr:'Les gens de l\'éléphant', ar:'أصحاب الفيل', p:[[105,1,5]] },
  ]},
  { fr:'La vie du Prophète ﷺ dans le Coran', ar:'السيرة النبوية في القرآن', items:[
    { id:'isra', fr:'Le voyage nocturne', ar:'الإسراء', p:[[17,1,1]] },
    { id:'hijra', fr:'L\'Hégire et la grotte', ar:'الهجرة والغار', p:[[9,40,40]] },
    { id:'badr', fr:'Badr', ar:'غزوة بدر', p:[[8,5,19],[3,123,127]] },
    { id:'uhud', fr:'Uhud', ar:'غزوة أحد', p:[[3,121,129]] },
    { id:'ahzab', fr:'Les Coalisés (al-Ahzâb)', ar:'غزوة الأحزاب', p:[[33,9,27]] },
    { id:'hudaybiya', fr:'Al-Hudaybiya', ar:'صلح الحديبية', p:[[48,18,27]] },
    { id:'hunayn', fr:'Hunayn', ar:'غزوة حنين', p:[[9,25,27]] },
    { id:'ifk', fr:'La calomnie (al-Ifk)', ar:'حادثة الإفك', p:[[24,11,20]] },
  ]},
];
const IJ_ALL = [...IJ_THEMES.map(t => ({ ...t, kind:'ijaz' })), ...IJ_STORIES.flatMap(g => g.items.map(i => ({ ...i, kind:'qissa', group:g, rec:'ar-tafsir-ibn-kathir' })))];
const ijName = x => S.lang === 'ar' ? x.ar : x.fr;
const ijSrcName = id => { const s = IJ_SRC.find(x => x.id === id); return s ? (S.lang === 'ar' ? s.ar : s.fr) : id; };
const ijLen = x => x.p.reduce((n, [, a0, a1]) => n + a1 - a0 + 1, 0);
const IJV = { id:null, pi:0, src:null };

async function viewIjaz(el, args = []) {
  if (args[0]) return ijReader(el, args[0], +args[1] || 0);
  const seen = P.ijSeen || {};
  const card = x => `<button class="ij-card" data-act="go" data-href="#/ijaz/${x.id}">
      ${x.icon ? `<span class="ij-ic">${x.icon}</span>` : ''}
      <span class="ij-t"><b class="ij-ar">${x.ar}</b>${S.lang === 'ar' ? '' : `<span class="small muted">${x.fr}</span>`}</span>
      <span class="ij-n tiny muted">${x.p.length > 1 ? x.p.length + ' ' + T('passages','مواضع') : ijLen(x) + ' ' + T('versets','آيات')}${seen[x.id] ? ' · ✓' : ''}</span></button>`;
  el.innerHTML = `<div class="view-inner fade">
    <div class="ij-hero">
      <div class="ij-hero-ar">مظاهر الإعجاز وقصص القرآن</div>
      <div class="h2" style="margin-top:6px">${T('L\'i\'jâz et les récits du Coran','الإعجاز والقصص في القرآن')}</div>
      <p class="muted" style="margin-top:8px;max-width:720px">${T('Pour chaque thème : les versets, puis ce qu\'en disent les grands commentateurs, que tu peux comparer d\'une source à l\'autre. Rien n\'est écrit par l\'application : le texte vient du Coran et de tafsirs reconnus, affichés tels quels.','لكل موضوع: الآيات، ثم أقوال كبار المفسرين مع إمكان المقارنة بينها. لا يكتب التطبيق شيئًا من عنده: النص من القرآن ومن التفاسير المعتمدة كما هي.')}</p>
      <input class="input" id="ij-q" placeholder="${T('Chercher un récit ou un thème… (Yûsuf, Badr, défi…)','ابحث عن قصة أو موضوع…')}" style="margin-top:14px;max-width:420px;width:100%">
    </div>
    <div class="section-title"><div class="h3">${T('Manifestations de l\'i\'jâz','مظاهر الإعجاز')}</div></div>
    <div class="ij-grid">${IJ_THEMES.map(card).join('')}</div>
    ${IJ_STORIES.map(g => `<div class="section-title"><div class="h3">${S.lang === 'ar' ? g.ar : g.fr + ' · ' + g.ar}</div></div><div class="ij-grid">${g.items.map(card).join('')}</div>`).join('')}
    <div class="card" style="margin-top:26px"><div class="h3">${T('Sources','المصادر')}</div>
      <p class="small muted" style="margin:6px 0 10px">${T('Texte du Coran : Al Quran Cloud. Tafsirs : base ouverte spa5k/tafsir_api (textes publiés des ouvrages).','نص القرآن: Al Quran Cloud. التفاسير: قاعدة spa5k/tafsir_api المفتوحة (نصوص الكتب المطبوعة).')}</p>
      <div class="ij-srcs">${IJ_SRC.map(s => `<div><b>${S.lang === 'ar' ? s.ar : s.fr}</b><span class="tiny muted">${T(...s.d)}</span></div>`).join('')}</div></div>
  </div>`;
  $('#ij-q').oninput = e => {
    const q = norm(e.target.value.toLowerCase()).trim();
    $$('.ij-card', el).forEach(c => { c.style.display = !q || norm(c.textContent.toLowerCase()).includes(q) ? '' : 'none'; });
  };
}

async function ijReader(el, id, pi) {
  const x = IJ_ALL.find(i => i.id === id); if (!x) { location.hash = '#/ijaz'; return; }
  pi = Math.max(0, Math.min(x.p.length - 1, pi));
  IJV.id = id; IJV.pi = pi;
  const src = IJV.src && IJV.id === id ? IJV.src : (S.ijSrc?.[x.kind] || x.rec);
  IJV.src = src;
  P.ijSeen = P.ijSeen || {}; P.ijSeen[id] = today(); saveP();
  const [s, a0, a1] = x.p[pi];
  const idx = IJ_ALL.indexOf(x), nextX = IJ_ALL[idx + 1], prevX = IJ_ALL[idx - 1];
  el.innerHTML = `<div class="view-inner fade" style="max-width:900px">
    <div class="row" style="justify-content:space-between;margin-bottom:10px"><button class="btn ghost" data-act="go" data-href="#/ijaz">${ic('back','flip')} ${T('Tous les thèmes','كل المواضيع')}</button>
      <span class="tiny muted">${x.kind === 'ijaz' ? T('I\'jâz','الإعجاز') : esc(S.lang === 'ar' ? x.group.ar : x.group.fr)}</span></div>
    <div class="ij-head">
      ${x.icon ? `<span class="ij-ic big">${x.icon}</span>` : ''}
      <div style="min-width:0"><div class="ij-ar big">${x.ar}</div>${S.lang === 'ar' ? '' : `<div class="h3" style="margin-top:2px">${x.fr}</div>`}</div>
    </div>
    ${x.d_fr ? `<p class="ij-desc">${T(x.d_fr, x.d_ar)}</p>` : ''}
    ${x.p.length > 1 ? `<div class="mu-lab">${T('Passages','المواضع')}</div><div class="chip-row" style="margin-bottom:6px">${x.p.map(([ps, pa0, pa1], i) => `<button class="chip ${i === pi ? 'on' : ''}" data-act="go" data-href="#/ijaz/${id}/${i}">${esc(surahName(ps))} ${ps}:${pa0}${pa1 > pa0 ? '–' + pa1 : ''}</button>`).join('')}</div>` : ''}
    <div class="mu-lab">${T('Commentaire','التفسير')}</div>
    <div class="chip-row ij-srcrow">${IJ_SRC.map(o => `<button class="chip ${o.id === src ? 'on' : ''}" data-act="ijSrc" data-id="${o.id}" title="${esc(T(...o.d))}">${o.id === x.rec ? '★ ' : ''}${S.lang === 'ar' ? o.ar : o.fr}</button>`).join('')}</div>
    <p class="tiny faint" style="margin:6px 0 0">★ ${T('conseillé pour ce thème','مقترح لهذا الموضوع')} · ${T('« Toutes les sources » sous un verset permet de comparer les commentaires.','«كل المصادر» تحت الآية للمقارنة بين التفاسير.')}</p>
    <div class="row" style="margin:16px 0 4px;justify-content:space-between"><div class="h3">${esc(surahName(s))} <span class="muted small">${s}:${a0}${a1 > a0 ? '–' + a1 : ''}</span></div>
      <div class="row" style="gap:6px"><button class="btn sm" data-act="ijPlay">${ic('play')} ${T('Écouter','استمع')}</button><button class="btn sm ghost" data-act="go" data-href="#/read/${s}/${a0}">${ic('book')}</button></div></div>
    <div id="ij-body"><span class="skel" style="height:120px;width:100%;border-radius:18px"></span><span class="skel" style="width:90%"></span><span class="skel" style="width:70%"></span></div>
    <div class="ij-nav">
      ${pi > 0 ? `<button class="btn" data-act="go" data-href="#/ijaz/${id}/${pi - 1}">${ic('arrow','flip')} ${T('Passage précédent','الموضع السابق')}</button>` : prevX ? `<button class="btn ghost" data-act="go" data-href="#/ijaz/${prevX.id}">${ic('arrow','flip')} ${esc(ijName(prevX))}</button>` : '<span></span>'}
      ${pi < x.p.length - 1 ? `<button class="btn primary" data-act="go" data-href="#/ijaz/${id}/${pi + 1}">${T('Passage suivant','الموضع التالي')} ${ic('arrow')}</button>` : nextX ? `<button class="btn primary" data-act="go" data-href="#/ijaz/${nextX.id}">${esc(ijName(nextX))} ${ic('arrow')}</button>` : '<span></span>'}
    </div>
  </div>`;
  requestAnimationFrame(() => $$('.chip-row .chip.on', el).forEach(c => c.scrollIntoView({ inline:'center', block:'nearest' })));
  let d; try { d = await api.surah(s); } catch (e) { $('#ij-body').innerHTML = errorBox(e); return; }
  if (IJV.id !== id || IJV.pi !== pi) return;
  const ayahs = []; for (let a = a0; a <= a1; a++) if (d.ayahs[a - 1]) ayahs.push(d.ayahs[a - 1]);
  $('#ij-body').innerHTML = ayahs.map(ay => `<div class="ij-ayah" id="ija-${s}-${ay.n}">
      <div class="ij-verse"><span class="ayah-ref">${s}:${ay.n}</span><div class="quran" data-s="${s}" data-a="${ay.n}">${renderWords(segsToWords(stripBasmala(parseTajweed(ay.raw), s, ay.n)), { tajweed:S.tajweed && isHafs() })} ${endMark(ay.n)}</div>
        ${ay.tr ? `<div class="translation" dir="auto">${esc(ay.tr)}</div>` : ''}</div>
      <div class="ij-tafsir" id="ijt-${ay.n}"><span class="skel" style="width:85%"></span><span class="skel" style="width:60%"></span></div>
      <div class="row" style="gap:6px;margin-top:8px"><button class="btn sm ghost" data-act="ijAll" data-s="${s}" data-a="${ay.n}">${ic('layers')} ${T('Toutes les sources','كل المصادر')}</button><button class="btn sm ghost" data-act="playRef" data-ref="${s}:${ay.n}">${ic('volume')}</button></div>
    </div>`).join('');
  ijFill(s, a0, a1, src, id, pi);
}
const ijFmt = t => esc(String(t || '').replace(/<[^>]+>/g, '').trim()).replace(/\n{2,}/g, '</p><p>').replace(/\n/g, '<br>');
function ijTextFor(m, a, floor) {
  if (m[a] && String(m[a]).trim()) return { t:m[a], from:a };
  for (let b = a - 1; b >= Math.max(1, floor); b--) if (m[b] && String(m[b]).trim()) return { t:m[b], from:b, grouped:true };
  return null;
}
async function ijFill(s, a0, a1, src, id, pi) {
  let m;
  try { m = await api.tafsir(src, s); } catch (e) { for (let a = a0; a <= a1; a++) { const t = $(`#ijt-${a}`); if (t) t.innerHTML = `<p class="small muted">${T('Ce commentaire n\'a pas pu être chargé (connexion ?). Essaie une autre source.','تعذّر تحميل هذا التفسير. جرّب مصدرًا آخر.')}</p>`; } return; }
  if (IJV.id !== id || IJV.pi !== pi || IJV.src !== src) return;
  let shownFrom = -1;
  for (let a = a0; a <= a1; a++) {
    const box = $(`#ijt-${a}`); if (!box) continue;
    const r = ijTextFor(m, a, a === a0 ? a - 12 : a0);
    const lang = /^(french|en-)/.test(src) ? 'ltr' : 'rtl';
    if (!r) { box.innerHTML = `<p class="tiny faint">${T('Pas de commentaire séparé pour ce verset dans cette source.','لا يوجد تعليق مستقل على هذه الآية في هذا المصدر.')}</p>`; continue; }
    if (r.grouped && r.from === shownFrom) { box.innerHTML = `<p class="tiny faint">↑ ${T('Expliqué avec le verset','فُسِّرت مع الآية')} ${s}:${r.from}</p>`; continue; }
    shownFrom = r.from;
    const long = String(r.t).length > 1400;
    box.innerHTML = `<div class="ij-src-l tiny">${ic('file')} ${esc(ijSrcName(src))}${r.grouped ? ` · ${T('commentaire du passage à partir de','تفسير المقطع من')} ${s}:${r.from}` : ''}</div>
      <div class="ij-txt ${long ? 'clamp' : ''}" dir="${lang}"><p>${ijFmt(r.t)}</p></div>${long ? `<button class="btn sm ghost ij-more" data-act="ijMore">${T('Lire la suite','اقرأ المزيد')}</button>` : ''}`;
  }
}
function ijAllSheet(s, a) {
  muSheet(`${T('Toutes les sources','كل المصادر')} · ${s}:${a}`, IJ_SRC.map(o => `<details class="ij-acc" data-id="${o.id}"><summary><b>${S.lang === 'ar' ? o.ar : o.fr}</b><span class="tiny muted">${T(...o.d)}</span></summary><div class="ij-acc-b"><span class="skel" style="width:80%"></span></div></details>`).join(''), bg => {
    $$('.ij-acc', bg).forEach(dt => dt.addEventListener('toggle', async () => {
      if (!dt.open || dt.dataset.done) return; dt.dataset.done = 1;
      const b = $('.ij-acc-b', dt), id = dt.dataset.id;
      try { const m = await api.tafsir(id, s); const r = ijTextFor(m, a, a - 12); b.innerHTML = r ? `${r.grouped ? `<p class="tiny faint">${T('Commentaire du passage à partir de','تفسير المقطع من')} ${s}:${r.from}</p>` : ''}<div class="ij-txt" dir="${/^(french|en-)/.test(id) ? 'ltr' : 'rtl'}"><p>${ijFmt(r.t)}</p></div>` : `<p class="tiny faint">${T('Rien pour ce verset dans cette source.','لا شيء لهذه الآية في هذا المصدر.')}</p>`; }
      catch { b.innerHTML = `<p class="small muted">${T('Chargement impossible.','تعذّر التحميل.')}</p>`; dt.dataset.done = ''; }
    }));
  });
}

Object.assign(ACT, {
  ijSrc: t => { const x = IJ_ALL.find(i => i.id === IJV.id); IJV.src = t.dataset.id; S.ijSrc = S.ijSrc || {}; S.ijSrc[x.kind] = t.dataset.id; saveS(); $$('.ij-srcrow .chip').forEach(c => c.classList.toggle('on', c === t)); const [s, a0, a1] = x.p[IJV.pi]; for (let a = a0; a <= a1; a++) { const b = $(`#ijt-${a}`); if (b) b.innerHTML = '<span class="skel" style="width:85%"></span><span class="skel" style="width:60%"></span>'; } ijFill(s, a0, a1, IJV.src, IJV.id, IJV.pi); },
  ijMore: t => { const tx = t.previousElementSibling; tx.classList.toggle('clamp'); t.textContent = tx.classList.contains('clamp') ? T('Lire la suite','اقرأ المزيد') : T('Réduire','أقل'); },
  ijAll: t => ijAllSheet(+t.dataset.s, +t.dataset.a),
  ijPlay: () => { const x = IJ_ALL.find(i => i.id === IJV.id); const [s, a0, a1] = x.p[IJV.pi]; if (S.repeat === 0) { S.repeat = 1; saveS(); $('#pl-rep').value = '1'; } player.playSurah(s, a0, a1); },
});
