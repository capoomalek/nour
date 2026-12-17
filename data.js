/* ============ NOUR — données & contenu pédagogique (FR / AR) ============ */
const RULES = {
  h:{fr:"Hamzat al-wasl",ar:"همزة الوصل",short:"Hamza de liaison",arShort:"تُنطق في الابتداء فقط",desc:"Hamza prononcée uniquement quand on commence la lecture par ce mot. En liaison avec le mot précédent, elle est muette.",arDesc:"همزة يُتوصَّل بها إلى النطق بالساكن، تُنطق عند الابتداء بالكلمة وتسقط في الوصل.",cat:"muettes"},
  s:{fr:"Lettre muette",ar:"حرف لا يُنطق",short:"Non prononcée",arShort:"تُكتب ولا تُلفظ",desc:"Lettre écrite mais non prononcée (par exemple l'alif après le wâw du pluriel : قَالُوا).",arDesc:"حرف يُكتب في الرسم ولا يُنطق، كالألف بعد واو الجماعة في «قَالُوا».",cat:"muettes"},
  l:{fr:"Lâm shamsiyya",ar:"اللام الشمسية",short:"Lâm solaire",arShort:"لام «ال» تُدغم فيما بعدها",desc:"Le lâm de « al » n'est pas prononcé : il s'assimile à la lettre solaire suivante, qui porte une chadda (ٱلشَّمْس → ash-shams).",arDesc:"لام «ال» التي تُدغم في الحرف الشمسي بعدها فلا تُنطق، ويُشدَّد الحرف الذي يليها، مثل «ٱلشَّمْس».",cat:"muettes"},
  n:{fr:"Madd tabî'î",ar:"المد الطبيعي",short:"Allongement naturel · 2 temps",arShort:"حركتان",desc:"Allongement naturel de 2 temps (harakât) sur une lettre de madd (ا و ي) non suivie de hamza ni de sukûn.",arDesc:"مدُّ حرف المد (ا و ي) بمقدار حركتين إذا لم يأتِ بعده همز ولا سكون.",cat:"madd"},
  p:{fr:"Madd jâ'iz",ar:"المد الجائز",short:"Allongement permis · 2/4/6",arShort:"٢ أو ٤ أو ٦ حركات",desc:"Allongement permis : madd munfasil (hamza dans le mot suivant, 4-5 temps selon Hafs/Shâtibiyya), madd 'âridh li-s-sukûn (arrêt : 2, 4 ou 6 temps) ou madd lîn.",arDesc:"يشمل المد المنفصل (الهمز في كلمة تالية: ٤ أو ٥ حركات عند حفص من الشاطبية)، والمد العارض للسكون عند الوقف (٢ أو ٤ أو ٦)، ومد اللين.",cat:"madd"},
  o:{fr:"Madd wâjib muttasil",ar:"المد الواجب المتصل",short:"Allongement obligatoire · 4-5",arShort:"٤ أو ٥ حركات",desc:"Lettre de madd suivie d'une hamza dans le même mot (جَآءَ ، ٱلسَّمَآءِ) : allongement obligatoire de 4 ou 5 temps.",arDesc:"أن يأتي بعد حرف المد همزٌ في الكلمة نفسها، مثل «جَآءَ» و«ٱلسَّمَآءِ»، فيُمدّ وجوبًا أربع أو خمس حركات.",cat:"madd"},
  m:{fr:"Madd lâzim",ar:"المد اللازم",short:"Allongement nécessaire · 6",arShort:"٦ حركات لزومًا",desc:"Lettre de madd suivie d'un sukûn originel (ٱلضَّآلِّينَ ، الٓمٓ) : allongement nécessaire de 6 temps, toujours.",arDesc:"أن يأتي بعد حرف المد سكونٌ أصلي وصلًا ووقفًا، مثل «ٱلضَّآلِّينَ» و«الٓمٓ»، فيُمدّ ست حركات لزومًا.",cat:"madd"},
  q:{fr:"Qalqala",ar:"القلقلة",short:"Rebond",arShort:"نبرة عند السكون",desc:"Léger rebond sonore sur les lettres ق ط ب ج د (قُطْبُ جَدٍّ) lorsqu'elles portent un sukûn, plus marqué à l'arrêt.",arDesc:"اضطراب الصوت عند النطق بحروف «قُطْبُ جَدٍّ» ساكنةً حتى يُسمع لها نبرة قوية، وتكون أوضح عند الوقف.",cat:"qualites"},
  c:{fr:"Ikhfâ' shafawî",ar:"الإخفاء الشفوي",short:"Dissimulation labiale",arShort:"ميم ساكنة قبل الباء",desc:"Mîm sâkin suivi d'un ب : le mîm est dissimulé avec une nasalisation (ghunna) de 2 temps, lèvres à peine fermées.",arDesc:"إذا وقع بعد الميم الساكنة باء أُخفيت الميم مع الغنة بمقدار حركتين.",cat:"mim"},
  f:{fr:"Ikhfâ'",ar:"الإخفاء الحقيقي",short:"Dissimulation · ghunna 2 temps",arShort:"إخفاء مع غنة",desc:"Nûn sâkin ou tanwîn suivi d'une des 15 lettres de l'ikhfâ' : le nûn est caché, entre izhâr et idghâm, avec une ghunna de 2 temps.",arDesc:"إذا وقع بعد النون الساكنة أو التنوين أحد حروف الإخفاء الخمسة عشر، نُطق بالنون بصفة بين الإظهار والإدغام مع غنة بمقدار حركتين.",cat:"nun"},
  w:{fr:"Idghâm shafawî",ar:"الإدغام الشفوي",short:"Fusion labiale",arShort:"ميم ساكنة قبل ميم",desc:"Mîm sâkin suivi d'un autre mîm : les deux fusionnent en un mîm avec chadda et ghunna de 2 temps.",arDesc:"إذا وقع بعد الميم الساكنة ميمٌ مثلها أُدغمت فيها مع الغنة، ويسمى إدغام المثلين الصغير.",cat:"mim"},
  i:{fr:"Iqlâb",ar:"الإقلاب",short:"Conversion en mîm",arShort:"قلب النون ميمًا قبل الباء",desc:"Nûn sâkin ou tanwîn suivi d'un ب : le nûn se transforme en mîm dissimulé, avec ghunna de 2 temps (souvent noté par un petit ـۢ).",arDesc:"إذا وقع بعد النون الساكنة أو التنوين باء، قُلبت النون ميمًا مخفاة مع الغنة.",cat:"nun"},
  a:{fr:"Idghâm bi-ghunna",ar:"الإدغام بغنة",short:"Fusion avec nasalisation",arShort:"في حروف «ينمو»",desc:"Nûn sâkin ou tanwîn suivi d'une des lettres ي ن م و (يَنْمُو) dans le mot suivant : fusion avec ghunna de 2 temps.",arDesc:"إذا وقع بعد النون الساكنة أو التنوين أحد حروف «يَنْمُو» في كلمة تالية، أُدغمت مع الغنة.",cat:"nun"},
  u:{fr:"Idghâm bilâ ghunna",ar:"الإدغام بلا غنة",short:"Fusion sans nasalisation",arShort:"في اللام والراء",desc:"Nûn sâkin ou tanwîn suivi de ل ou ر : fusion complète, sans nasalisation.",arDesc:"إذا وقع بعد النون الساكنة أو التنوين لام أو راء، أُدغمت إدغامًا كاملًا بلا غنة.",cat:"nun"},
  d:{fr:"Idghâm mutajânisayn",ar:"إدغام المتجانسين",short:"Fusion (même point d'articulation)",arShort:"اتحاد المخرج",desc:"Deux lettres de même point d'articulation mais de qualités différentes (ت/ط ، د/ت ، ث/ذ ، ذ/ظ ، ب/م) : la première fusionne dans la seconde.",arDesc:"حرفان اتفقا مخرجًا واختلفا صفةً، مثل: ت/ط، د/ت، ث/ذ، ذ/ظ، ب/م، فيُدغم الأول في الثاني.",cat:"idgham"},
  b:{fr:"Idghâm mutaqâribayn",ar:"إدغام المتقاربين",short:"Fusion (lettres proches)",arShort:"تقارب المخرج",desc:"Deux lettres aux points d'articulation proches (ق/ك ، ل/ر) : la première fusionne dans la seconde.",arDesc:"حرفان تقاربا مخرجًا أو صفةً، مثل: ق/ك، ل/ر، فيُدغم الأول في الثاني.",cat:"idgham"},
  g:{fr:"Ghunna",ar:"الغنة",short:"Nasalisation · 2 temps",arShort:"نون أو ميم مشددة",desc:"Nûn ou mîm portant une chadda (إِنَّ ، ثُمَّ) : nasalisation obligatoire de 2 temps, le son passe par le nez.",arDesc:"صوت أغنّ يخرج من الخيشوم، ويجب في النون والميم المشددتين مثل «إِنَّ» و«ثُمَّ» بمقدار حركتين.",cat:"qualites"},
};
const RULE_ORDER = ['g','q','f','i','a','u','c','w','n','p','o','m','l','h','s','d','b'];
const RULE_CATS = { nun:['Nûn sâkin & tanwîn','أحكام النون الساكنة والتنوين'], mim:['Mîm sâkin','أحكام الميم الساكنة'], madd:['Allongements (madd)','المدود'], qualites:['Qualités','الصفات'], muettes:['Lettres muettes','ما لا يُنطق'], idgham:['Idghâm des lettres','إدغام الحروف'] };
const ruleName = r => S.lang === 'ar' ? RULES[r].ar : RULES[r].fr;
const ruleShort = r => S.lang === 'ar' ? RULES[r].arShort : RULES[r].short;
const ruleDesc = r => S.lang === 'ar' ? RULES[r].arDesc : RULES[r].desc;
const catName = c => RULE_CATS[c][S.lang === 'ar' ? 1 : 0];

const RECITERS = [
  {id:'ar.alafasy',name:'Mishary Al-Afasy',ar:'مشاري العفاسي'},
  {id:'ar.husary',name:'Mahmoud Al-Husary',ar:'محمود خليل الحصري'},
  {id:'ar.husarymujawwad',name:'Al-Husary (mujawwad)',ar:'الحصري (مجوّد)'},
  {id:'ar.minshawi',name:'Al-Minshawi',ar:'محمد صديق المنشاوي'},
  {id:'ar.abdulbasitmurattal',name:'Abdul Basit (murattal)',ar:'عبد الباسط (مرتل)'},
  {id:'ar.abdurrahmaansudais',name:'Abdurrahman As-Sudais',ar:'عبد الرحمن السديس'},
  {id:'ar.mahermuaiqly',name:'Maher Al-Muaiqly',ar:'ماهر المعيقلي'},
  {id:'ar.saoodshuraym',name:'Saud Ash-Shuraym',ar:'سعود الشريم'},
  {id:'ar.hudhaify',name:'Ali Al-Hudhaify',ar:'علي الحذيفي'},
  {id:'ar.ahmedajamy',name:'Ahmed Al-Ajamy',ar:'أحمد العجمي'},
];
const MQ_NAMES = {};
const reciterName = id => {
  const all = [...RECITERS, ...Object.values(typeof EA_RECITERS !== 'undefined' ? EA_RECITERS : {}).flat()];
  const r = all.find(x => x.id === id); if (r) return S.lang === 'ar' ? r.ar : r.name;
  if (MQ_NAMES[id]) return MQ_NAMES[id] + ' · ' + T('sourate entière','السورة كاملة');
  return S.lang === 'ar' ? RECITERS[0].ar : RECITERS[0].name;
};

/* tafsirs : kind 'verse' = commentaire du verset, 'word' = explication mot par mot */
const TAFSIRS = [
  {id:'french-mokhtasar',fr:'Al-Mukhtasar (français)',ar:'المختصر في التفسير (بالفرنسية)',lang:'fr',kind:'verse'},
  {id:'ar-tafsir-muyassar',fr:'At-Tafsîr al-Muyassar',ar:'التفسير الميسر',lang:'ar',kind:'verse'},
  {id:'ar-tafsir-al-mukhtasar',fr:'Al-Mukhtasar (arabe)',ar:'المختصر في التفسير',lang:'ar',kind:'verse'},
  {id:'ar-tafseer-al-saddi',fr:'Tafsîr As-Sa\'di',ar:'تفسير السعدي',lang:'ar',kind:'verse'},
  {id:'ar-tafsir-ibn-kathir',fr:'Tafsîr Ibn Kathîr (arabe)',ar:'تفسير ابن كثير',lang:'ar',kind:'verse'},
  {id:'en-tafisr-ibn-kathir',fr:'Tafsîr Ibn Kathîr (anglais)',ar:'تفسير ابن كثير (بالإنجليزية)',lang:'en',kind:'verse'},
  {id:'ar-tafsir-al-jalalayn',fr:'Tafsîr al-Jalâlayn',ar:'تفسير الجلالين',lang:'ar',kind:'verse'},
  {id:'ar-tafsir-al-tabari',fr:'Tafsîr at-Tabarî',ar:'تفسير الطبري',lang:'ar',kind:'verse'},
  {id:'ar-tafseer-al-qurtubi',fr:'Tafsîr al-Qurtubî',ar:'تفسير القرطبي',lang:'ar',kind:'verse'},
  {id:'ar-tafsir-al-baghawi',fr:'Tafsîr al-Baghawî',ar:'تفسير البغوي',lang:'ar',kind:'verse'},
  {id:'tadabbur-wa-amal',fr:'Tadabbur wa \'Amal',ar:'تدبر وعمل',lang:'ar',kind:'verse'},
  {id:'al-muyassar-fi-al-gharib',fr:'Sens des mots — Al-Muyassar fi al-Gharîb',ar:'الميسر في غريب القرآن (معاني الكلمات)',lang:'ar',kind:'word'},
  {id:'asseraj-fi-bayan-gharib-alquran',fr:'Sens des mots — As-Sirâj fi Bayân Gharîb al-Qur\'ân',ar:'السراج في بيان غريب القرآن',lang:'ar',kind:'word'},
  {id:'tahlil-kalimat-al-qur-an',fr:'Analyse des mots — Tahlîl Kalimât al-Qur\'ân',ar:'تحليل كلمات القرآن (إعراب وجذور)',lang:'ar',kind:'word'},
  {id:'al-i-rab-al-muyassar',fr:'I\'râb (grammaire) — Al-I\'râb al-Muyassar',ar:'الإعراب الميسر',lang:'ar',kind:'word'},
  {id:'en-asbab-al-nuzul-by-al-wahidi',fr:'Asbâb an-Nuzûl (anglais)',ar:'أسباب النزول للواحدي (بالإنجليزية)',lang:'en',kind:'verse'},
];
const tafsirName = id => { const t = TAFSIRS.find(x => x.id === id) || TAFSIRS[0]; return S.lang === 'ar' ? t.ar : t.fr; };

/* traductions : 'aq:' = Al Quran Cloud, 'qc:' = Quran.com */
const TRANSLATIONS = [
  {id:'fr.hamidullah',fr:'Français — Hamidullah',ar:'الفرنسية — حميد الله'},
  {id:'qc:779',fr:'Français — Rashid Maash',ar:'الفرنسية — رشيد معاش'},
  {id:'qc:136',fr:'Français — Montada Islamic Foundation',ar:'الفرنسية — مؤسسة منتدى'},
  {id:'en.sahih',fr:'Anglais — Sahih International',ar:'الإنجليزية — صحيح إنترناشونال'},
  {id:'ar.muyassar',fr:'Arabe — At-Tafsîr al-Muyassar',ar:'العربية — التفسير الميسر'},
  {id:'none',fr:'Aucune traduction',ar:'بدون ترجمة'},
];

const JUZ_START = [[1,1],[2,142],[2,253],[3,93],[4,24],[4,148],[5,82],[6,111],[7,88],[8,41],[9,93],[11,6],[12,53],[15,1],[17,1],[18,75],[21,1],[23,1],[25,21],[27,56],[29,46],[33,31],[36,28],[39,32],[41,47],[46,1],[51,31],[58,1],[67,1],[78,1]];
const DAILY_AYAHS = [[2,152],[2,186],[2,286],[3,139],[13,28],[94,5],[65,3],[39,53],[20,114],[29,69],[2,45],[3,8],[14,7],[17,82],[40,60],[21,87],[25,74],[59,22],[57,4],[50,16],[3,190],[8,46],[11,88],[12,87],[18,46],[28,24],[33,41],[49,13],[73,4],[54,17]];

/* ============ LEÇONS ============ */
const LESSONS = [
{ id:'bases', icon:'📖', fr:"Les bases du tajweed", ar:"مبادئ علم التجويد",
body_fr:`
<p>Le <b>tajweed</b> (تَجْوِيد), littéralement « embellir, perfectionner », est l'ensemble des règles qui permettent de réciter le Coran tel qu'il a été révélé au Prophète ﷺ et transmis par une chaîne ininterrompue de récitateurs. Allah dit : <span class="ar">وَرَتِّلِ ٱلْقُرْءَانَ تَرْتِيلًا</span> « et récite le Coran lentement et clairement » (73:4).</p>
<div class="rule-box"><div class="rn">L'unité de mesure : le temps (حَرَكَة)</div><p>Un « temps » correspond environ à la durée nécessaire pour plier ou déplier un doigt à vitesse normale. Les allongements se comptent en temps : 2, 4, 5 ou 6.</p></div>
<div class="rule-box"><div class="rn">Les voyelles</div><ul><li><b>Fatha</b> ـَ : son « a »</li><li><b>Kasra</b> ـِ : son « i »</li><li><b>Damma</b> ـُ : son « ou »</li><li><b>Sukûn</b> ـْ : absence de voyelle</li><li><b>Chadda</b> ـّ : lettre doublée</li><li><b>Tanwîn</b> ـً ـٍ ـٌ : « an, in, oun » (un nûn sâkin prononcé, non écrit)</li></ul></div>
<p>Dans Nour, les règles sont <b>colorées directement dans le texte</b>. Clique sur une lettre colorée pendant ta lecture pour voir l'explication de la règle.</p>
<div class="example" data-ref="73:4"><span class="ex-ar">وَرَتِّلِ ٱلْقُرْءَانَ تَرْتِيلًا</span></div>`,
body_ar:`
<p><b>التجويد</b> لغةً: التحسين، واصطلاحًا: إخراج كل حرف من مخرجه مع إعطائه حقه ومستحقه من الصفات. قال تعالى: <span class="ar">وَرَتِّلِ ٱلْقُرْءَانَ تَرْتِيلًا</span> (المزمل: ٤).</p>
<div class="rule-box"><div class="rn">وحدة القياس: الحركة</div><p>الحركة هي مقدار قبض الإصبع أو بسطه بسرعة معتدلة، وبها تُقاس المدود: حركتان، أو أربع، أو خمس، أو ست.</p></div>
<div class="rule-box"><div class="rn">الحركات والعلامات</div><ul><li><b>الفتحة</b> ـَ</li><li><b>الكسرة</b> ـِ</li><li><b>الضمة</b> ـُ</li><li><b>السكون</b> ـْ: خلوّ الحرف من الحركة</li><li><b>الشدة</b> ـّ: حرفان أولهما ساكن</li><li><b>التنوين</b> ـً ـٍ ـٌ: نون ساكنة تُلفظ ولا تُكتب</li></ul></div>
<p>في «نور» تظهر الأحكام <b>ملوّنة في النص</b>، فاضغط على أي حرف ملوّن لتعرف حكمه.</p>
<div class="example" data-ref="73:4"><span class="ex-ar">وَرَتِّلِ ٱلْقُرْءَانَ تَرْتِيلًا</span></div>`},
{ id:'makharij', icon:'👄', fr:"Les points d'articulation (makhârij)", ar:"مخارج الحروف",
body_fr:`
<p>Chaque lettre arabe sort d'un point précis appelé <b>makhraj</b>. Les savants en dénombrent 17, regroupés en 5 zones principales :</p>
<div class="rule-box"><div class="rn">1. Al-Jawf (la cavité) <span class="ar">الجوف</span></div><p>Les lettres de madd : ا précédé d'une fatha, و sâkin précédé d'une damma, ي sâkin précédé d'une kasra.</p></div>
<div class="rule-box"><div class="rn">2. Al-Halq (la gorge) <span class="ar">الحلق</span></div><div class="letters"><span>ء</span><span>ه</span><span>ع</span><span>ح</span><span>غ</span><span>خ</span></div><p>Fond de la gorge : ء ه · milieu : ع ح · haut de la gorge : غ خ.</p></div>
<div class="rule-box"><div class="rn">3. Al-Lisân (la langue) <span class="ar">اللسان</span></div><p>18 lettres (ق ك ج ش ي ض ل ن ر ط د ت ص ز س ظ ذ ث). Par exemple ق : fond de la langue contre le palais mou ; ض : bords de la langue contre les molaires.</p></div>
<div class="rule-box"><div class="rn">4. Ash-Shafatân (les lèvres) <span class="ar">الشفتان</span></div><div class="letters"><span>ف</span><span>و</span><span>ب</span><span>م</span></div><p>ف : bord des incisives supérieures sur la lèvre inférieure · و ب م : les deux lèvres.</p></div>
<div class="rule-box"><div class="rn">5. Al-Khayshûm (le nez) <span class="ar">الخيشوم</span></div><p>Lieu de la <b>ghunna</b> (nasalisation) du nûn et du mîm.</p></div>
<p class="muted small">Astuce : pour trouver le makhraj d'une lettre, mets-lui un sukûn et fais-la précéder d'une hamza avec fatha : أَبْ ، أَتْ ، أَقْ…</p>`,
body_ar:`
<p>لكل حرف مخرج يخرج منه، وعدد المخارج التفصيلية سبعة عشر مخرجًا، تجمعها خمسة مخارج عامة:</p>
<div class="rule-box"><div class="rn">١. الجوف</div><p>تخرج منه حروف المد الثلاثة: الألف الساكنة المفتوح ما قبلها، والواو الساكنة المضموم ما قبلها، والياء الساكنة المكسور ما قبلها.</p></div>
<div class="rule-box"><div class="rn">٢. الحلق</div><div class="letters"><span>ء</span><span>ه</span><span>ع</span><span>ح</span><span>غ</span><span>خ</span></div><p>أقصى الحلق: الهمزة والهاء، ووسطه: العين والحاء، وأدناه: الغين والخاء.</p></div>
<div class="rule-box"><div class="rn">٣. اللسان</div><p>تخرج منه ثمانية عشر حرفًا (ق ك ج ش ي ض ل ن ر ط د ت ص ز س ظ ذ ث)، فالقاف من أقصى اللسان مع ما يحاذيه من الحنك الأعلى، والضاد من إحدى حافتي اللسان مع ما يليها من الأضراس.</p></div>
<div class="rule-box"><div class="rn">٤. الشفتان</div><div class="letters"><span>ف</span><span>و</span><span>ب</span><span>م</span></div><p>الفاء من باطن الشفة السفلى مع أطراف الثنايا العليا، والواو والباء والميم من بين الشفتين.</p></div>
<div class="rule-box"><div class="rn">٥. الخيشوم</div><p>مخرج <b>الغنة</b> في النون والميم.</p></div>
<p class="muted small">لمعرفة مخرج الحرف: سكّنه وأدخل عليه همزة مفتوحة: أَبْ، أَتْ، أَقْ…</p>`},
{ id:'nun', icon:'ن', fr:"Nûn sâkin et tanwîn", ar:"أحكام النون الساكنة والتنوين",
body_fr:`
<p>Le nûn sâkin (نْ) et le tanwîn suivent <b>4 règles</b> selon la lettre qui vient après.</p>
<div class="rule-box" style="--c:var(--text)"><div class="rn">1. Izhâr halqî — prononciation claire <span class="ar">الإظهار</span></div><p>Devant les 6 lettres de la gorge, le nûn est prononcé clairement.</p><div class="letters"><span>ء</span><span>ه</span><span>ع</span><span>ح</span><span>غ</span><span>خ</span></div><div class="example" data-ref="2:62"><span class="ex-ar">مَنْ ءَامَنَ</span></div></div>
<div class="rule-box" style="--c:var(--tj-a)"><div class="rn">2. Idghâm — fusion <span class="ar">الإدغام</span></div><p>Devant les lettres de <b>يَرْمَلُون</b>, dans le mot suivant. <b>Avec ghunna</b> devant ي ن م و ; <b>sans ghunna</b> devant ل ر.</p><div class="letters"><span>ي</span><span>ر</span><span>م</span><span>ل</span><span>و</span><span>ن</span></div><div class="example" data-ref="2:8"><span class="ex-ar">مَن يَقُولُ</span></div><div class="example" data-ref="2:2"><span class="ex-ar">هُدًى لِّلْمُتَّقِينَ</span></div><p class="small muted">Exception : à l'intérieur d'un même mot (دُنْيَا ، صِنْوَان), on applique l'izhâr.</p></div>
<div class="rule-box" style="--c:var(--tj-i)"><div class="rn">3. Iqlâb — conversion <span class="ar">الإقلاب</span></div><p>Devant ب seulement : le nûn devient un mîm caché avec ghunna.</p><div class="example" data-ref="2:33"><span class="ex-ar">أَنۢبِئْهُم</span></div></div>
<div class="rule-box" style="--c:var(--tj-f)"><div class="rn">4. Ikhfâ' — dissimulation <span class="ar">الإخفاء</span></div><p>Devant les 15 lettres restantes, le nûn est caché, avec une ghunna de 2 temps.</p><div class="letters"><span>ت</span><span>ث</span><span>ج</span><span>د</span><span>ذ</span><span>ز</span><span>س</span><span>ش</span><span>ص</span><span>ض</span><span>ط</span><span>ظ</span><span>ف</span><span>ق</span><span>ك</span></div><div class="example" data-ref="2:4"><span class="ex-ar">وَمَآ أُنزِلَ مِن قَبْلِكَ</span></div></div>`,
body_ar:`
<p>للنون الساكنة والتنوين <b>أربعة أحكام</b> بحسب الحرف الذي يليها:</p>
<div class="rule-box" style="--c:var(--text)"><div class="rn">١. الإظهار الحلقي</div><p>إذا وقع بعدهما أحد حروف الحلق الستة، أُظهرت النون من غير غنة زائدة.</p><div class="letters"><span>ء</span><span>ه</span><span>ع</span><span>ح</span><span>غ</span><span>خ</span></div><div class="example" data-ref="2:62"><span class="ex-ar">مَنْ ءَامَنَ</span></div></div>
<div class="rule-box" style="--c:var(--tj-a)"><div class="rn">٢. الإدغام</div><p>في حروف <b>«يَرْمَلُون»</b> من كلمتين: <b>بغنة</b> في (ي ن م و)، و<b>بلا غنة</b> في (ل ر).</p><div class="letters"><span>ي</span><span>ر</span><span>م</span><span>ل</span><span>و</span><span>ن</span></div><div class="example" data-ref="2:8"><span class="ex-ar">مَن يَقُولُ</span></div><div class="example" data-ref="2:2"><span class="ex-ar">هُدًى لِّلْمُتَّقِينَ</span></div><p class="small muted">يُستثنى ما اجتمعا فيه في كلمة واحدة مثل «دُنْيَا» و«صِنْوَان» فيُظهر.</p></div>
<div class="rule-box" style="--c:var(--tj-i)"><div class="rn">٣. الإقلاب</div><p>إذا وقع بعدهما باء، قُلبت النون ميمًا مخفاة مع الغنة.</p><div class="example" data-ref="2:33"><span class="ex-ar">أَنۢبِئْهُم</span></div></div>
<div class="rule-box" style="--c:var(--tj-f)"><div class="rn">٤. الإخفاء الحقيقي</div><p>في الحروف الخمسة عشر الباقية، تُخفى النون مع غنة بمقدار حركتين.</p><div class="letters"><span>ت</span><span>ث</span><span>ج</span><span>د</span><span>ذ</span><span>ز</span><span>س</span><span>ش</span><span>ص</span><span>ض</span><span>ط</span><span>ظ</span><span>ف</span><span>ق</span><span>ك</span></div><div class="example" data-ref="2:4"><span class="ex-ar">وَمَآ أُنزِلَ مِن قَبْلِكَ</span></div></div>`},
{ id:'mim', icon:'م', fr:"Mîm sâkin", ar:"أحكام الميم الساكنة",
body_fr:`
<p>Le mîm sâkin (مْ) suit <b>3 règles</b> :</p>
<div class="rule-box" style="--c:var(--tj-c)"><div class="rn">1. Ikhfâ' shafawî <span class="ar">الإخفاء الشفوي</span></div><p>Devant ب : mîm dissimulé avec ghunna, lèvres légèrement jointes.</p><div class="example" data-ref="105:4"><span class="ex-ar">تَرْمِيهِم بِحِجَارَةٍ</span></div></div>
<div class="rule-box" style="--c:var(--tj-w)"><div class="rn">2. Idghâm shafawî <span class="ar">الإدغام الشفوي</span></div><p>Devant م : fusion en un mîm avec chadda et ghunna.</p><div class="example" data-ref="2:10"><span class="ex-ar">فِى قُلُوبِهِم مَّرَضٌ</span></div></div>
<div class="rule-box" style="--c:var(--text)"><div class="rn">3. Izhâr shafawî <span class="ar">الإظهار الشفوي</span></div><p>Devant toutes les autres lettres : mîm prononcé clairement, surtout devant و et ف.</p><div class="example" data-ref="1:7"><span class="ex-ar">أَنْعَمْتَ عَلَيْهِمْ غَيْرِ</span></div></div>`,
body_ar:`
<p>للميم الساكنة <b>ثلاثة أحكام</b>:</p>
<div class="rule-box" style="--c:var(--tj-c)"><div class="rn">١. الإخفاء الشفوي</div><p>إذا وقع بعدها باء، أُخفيت مع الغنة.</p><div class="example" data-ref="105:4"><span class="ex-ar">تَرْمِيهِم بِحِجَارَةٍ</span></div></div>
<div class="rule-box" style="--c:var(--tj-w)"><div class="rn">٢. الإدغام الشفوي</div><p>إذا وقع بعدها ميم، أُدغمت فيها مع الغنة.</p><div class="example" data-ref="2:10"><span class="ex-ar">فِى قُلُوبِهِم مَّرَضٌ</span></div></div>
<div class="rule-box" style="--c:var(--text)"><div class="rn">٣. الإظهار الشفوي</div><p>عند بقية الحروف، ويشتد الإظهار عند الواو والفاء.</p><div class="example" data-ref="1:7"><span class="ex-ar">أَنْعَمْتَ عَلَيْهِمْ غَيْرِ</span></div></div>`},
{ id:'ghunna', icon:'🔔', fr:"Ghunna et qalqala", ar:"الغنة والقلقلة",
body_fr:`
<div class="rule-box" style="--c:var(--tj-g)"><div class="rn">Ghunna <span class="ar">الغنة</span></div><p>Nûn ou mîm avec chadda : nasalisation obligatoire de <b>2 temps</b>. Le son passe par le nez.</p><div class="example" data-ref="108:1"><span class="ex-ar">إِنَّآ أَعْطَيْنَٰكَ ٱلْكَوْثَرَ</span></div></div>
<div class="rule-box" style="--c:var(--tj-q)"><div class="rn">Qalqala <span class="ar">القلقلة</span></div><p>Rebond sonore sur les 5 lettres de <b>قُطْبُ جَدٍّ</b> lorsqu'elles portent un sukûn : <b>sughrâ</b> (au milieu), <b>kubrâ</b> (à l'arrêt, plus marquée).</p><div class="letters"><span>ق</span><span>ط</span><span>ب</span><span>ج</span><span>د</span></div><div class="example" data-ref="112:3"><span class="ex-ar">لَمْ يَلِدْ وَلَمْ يُولَدْ</span></div><div class="example" data-ref="112:1"><span class="ex-ar">قُلْ هُوَ ٱللَّهُ أَحَدٌ</span></div></div>`,
body_ar:`
<div class="rule-box" style="--c:var(--tj-g)"><div class="rn">الغنة</div><p>تجب في النون والميم المشددتين بمقدار <b>حركتين</b>، ومخرجها الخيشوم.</p><div class="example" data-ref="108:1"><span class="ex-ar">إِنَّآ أَعْطَيْنَٰكَ ٱلْكَوْثَرَ</span></div></div>
<div class="rule-box" style="--c:var(--tj-q)"><div class="rn">القلقلة</div><p>حروفها مجموعة في <b>«قُطْبُ جَدٍّ»</b>، وتكون عند سكونها: <b>صغرى</b> في وسط الكلمة، و<b>كبرى</b> عند الوقف وهي أوضح.</p><div class="letters"><span>ق</span><span>ط</span><span>ب</span><span>ج</span><span>د</span></div><div class="example" data-ref="112:3"><span class="ex-ar">لَمْ يَلِدْ وَلَمْ يُولَدْ</span></div><div class="example" data-ref="112:1"><span class="ex-ar">قُلْ هُوَ ٱللَّهُ أَحَدٌ</span></div></div>`},
{ id:'madd', icon:'〰️', fr:"Les allongements (madd)", ar:"المدود",
body_fr:`
<p>Les lettres de madd sont <b>ا و ي</b>. L'allongement dépend de ce qui suit.</p>
<div class="rule-box" style="--c:var(--tj-n)"><div class="rn">Madd tabî'î (naturel) — 2 temps <span class="ar">المد الطبيعي</span></div><p>Ni hamza ni sukûn après la lettre de madd.</p><div class="example" data-ref="1:4"><span class="ex-ar">مَٰلِكِ يَوْمِ ٱلدِّينِ</span></div></div>
<div class="rule-box" style="--c:var(--tj-o)"><div class="rn">Madd muttasil — 4 ou 5 temps <span class="ar">المد المتصل</span></div><p>Hamza dans le <b>même mot</b>. Obligatoire.</p><div class="example" data-ref="110:1"><span class="ex-ar">إِذَا جَآءَ نَصْرُ ٱللَّهِ</span></div></div>
<div class="rule-box" style="--c:var(--tj-p)"><div class="rn">Madd munfasil — 4 ou 5 temps <span class="ar">المد المنفصل</span></div><p>Hamza au début du <b>mot suivant</b>.</p><div class="example" data-ref="2:21"><span class="ex-ar">يَٰٓأَيُّهَا ٱلنَّاسُ</span></div></div>
<div class="rule-box" style="--c:var(--tj-p)"><div class="rn">Madd 'âridh li-s-sukûn — 2, 4 ou 6 temps <span class="ar">المد العارض للسكون</span></div><p>Lettre rendue sâkine <b>par l'arrêt</b>.</p><div class="example" data-ref="1:2"><span class="ex-ar">ٱلْعَٰلَمِينَ</span></div></div>
<div class="rule-box" style="--c:var(--tj-p)"><div class="rn">Madd lîn — 2, 4 ou 6 temps <span class="ar">مد اللين</span></div><p>و ou ي sâkin précédé d'une fatha, à l'arrêt.</p><div class="example" data-ref="106:4"><span class="ex-ar">وَءَامَنَهُم مِّنْ خَوْفٍۭ</span></div></div>
<div class="rule-box" style="--c:var(--tj-m)"><div class="rn">Madd lâzim — 6 temps <span class="ar">المد اللازم</span></div><p>Sukûn <b>originel</b> après la lettre de madd, ou lettres isolées en début de sourate.</p><div class="example" data-ref="1:7"><span class="ex-ar">وَلَا ٱلضَّآلِّينَ</span></div><div class="example" data-ref="2:1"><span class="ex-ar">الٓمٓ</span></div></div>`,
body_ar:`
<p>حروف المد ثلاثة: <b>ا و ي</b>، ويختلف مقدار المد بحسب ما بعدها.</p>
<div class="rule-box" style="--c:var(--tj-n)"><div class="rn">المد الطبيعي — حركتان</div><p>لا يأتي بعد حرف المد همز ولا سكون.</p><div class="example" data-ref="1:4"><span class="ex-ar">مَٰلِكِ يَوْمِ ٱلدِّينِ</span></div></div>
<div class="rule-box" style="--c:var(--tj-o)"><div class="rn">المد الواجب المتصل — ٤ أو ٥ حركات</div><p>الهمز بعد حرف المد في <b>كلمة واحدة</b>.</p><div class="example" data-ref="110:1"><span class="ex-ar">إِذَا جَآءَ نَصْرُ ٱللَّهِ</span></div></div>
<div class="rule-box" style="--c:var(--tj-p)"><div class="rn">المد الجائز المنفصل — ٤ أو ٥ حركات</div><p>حرف المد في آخر كلمة والهمز في <b>أول الكلمة التالية</b>.</p><div class="example" data-ref="2:21"><span class="ex-ar">يَٰٓأَيُّهَا ٱلنَّاسُ</span></div></div>
<div class="rule-box" style="--c:var(--tj-p)"><div class="rn">المد العارض للسكون — ٢ أو ٤ أو ٦</div><p>سكون عارض <b>بسبب الوقف</b>.</p><div class="example" data-ref="1:2"><span class="ex-ar">ٱلْعَٰلَمِينَ</span></div></div>
<div class="rule-box" style="--c:var(--tj-p)"><div class="rn">مد اللين — ٢ أو ٤ أو ٦</div><p>الواو أو الياء الساكنتان المفتوح ما قبلهما، عند الوقف.</p><div class="example" data-ref="106:4"><span class="ex-ar">وَءَامَنَهُم مِّنْ خَوْفٍۭ</span></div></div>
<div class="rule-box" style="--c:var(--tj-m)"><div class="rn">المد اللازم — ست حركات</div><p>سكون <b>أصلي</b> بعد حرف المد، ومنه فواتح السور.</p><div class="example" data-ref="1:7"><span class="ex-ar">وَلَا ٱلضَّآلِّينَ</span></div><div class="example" data-ref="2:1"><span class="ex-ar">الٓمٓ</span></div></div>`},
{ id:'lam', icon:'ل', fr:"Le lâm et la hamzat al-wasl", ar:"اللام الشمسية والقمرية وهمزة الوصل",
body_fr:`
<div class="rule-box" style="--c:var(--tj-l)"><div class="rn">Lâm shamsiyya (solaire) <span class="ar">اللام الشمسية</span></div><p>Le lâm de « al » ne se prononce pas : la lettre suivante prend une chadda. 14 lettres solaires : ت ث د ذ ر ز س ش ص ض ط ظ ل ن.</p><div class="example" data-ref="91:1"><span class="ex-ar">وَٱلشَّمْسِ وَضُحَىٰهَا</span></div></div>
<div class="rule-box" style="--c:var(--text)"><div class="rn">Lâm qamariyya (lunaire) <span class="ar">اللام القمرية</span></div><p>Le lâm est prononcé clairement. 14 lettres lunaires : <b>ابْغِ حَجَّكَ وَخَفْ عَقِيمَهُ</b>.</p><div class="example" data-ref="91:2"><span class="ex-ar">وَٱلْقَمَرِ إِذَا تَلَىٰهَا</span></div></div>
<div class="rule-box" style="--c:var(--tj-h)"><div class="rn">Hamzat al-wasl <span class="ar">همزة الوصل</span></div><p>Prononcée seulement si l'on commence par ce mot. Au début : fatha avec « al », damma si la 3ᵉ lettre porte une damma, sinon kasra (ٱهْدِنَا → ihdinâ).</p><div class="example" data-ref="1:6"><span class="ex-ar">ٱهْدِنَا ٱلصِّرَٰطَ ٱلْمُسْتَقِيمَ</span></div></div>`,
body_ar:`
<div class="rule-box" style="--c:var(--tj-l)"><div class="rn">اللام الشمسية</div><p>تُدغم لام «ال» في الحرف بعدها فلا تُنطق ويُشدَّد ما بعدها، وحروفها أربعة عشر: ت ث د ذ ر ز س ش ص ض ط ظ ل ن.</p><div class="example" data-ref="91:1"><span class="ex-ar">وَٱلشَّمْسِ وَضُحَىٰهَا</span></div></div>
<div class="rule-box" style="--c:var(--text)"><div class="rn">اللام القمرية</div><p>تُظهر اللام ساكنة، وحروفها مجموعة في <b>«ابْغِ حَجَّكَ وَخَفْ عَقِيمَهُ»</b>.</p><div class="example" data-ref="91:2"><span class="ex-ar">وَٱلْقَمَرِ إِذَا تَلَىٰهَا</span></div></div>
<div class="rule-box" style="--c:var(--tj-h)"><div class="rn">همزة الوصل</div><p>تُنطق في الابتداء وتسقط في الوصل. يُبدأ بها مفتوحة مع «ال»، ومضمومة إذا كان ثالث الفعل مضمومًا ضمًا لازمًا، ومكسورة فيما عدا ذلك (ٱهْدِنَا).</p><div class="example" data-ref="1:6"><span class="ex-ar">ٱهْدِنَا ٱلصِّرَٰطَ ٱلْمُسْتَقِيمَ</span></div></div>`},
{ id:'tafkhim', icon:'⚖️', fr:"Emphase (tafkhîm) et légèreté (tarqîq)", ar:"التفخيم والترقيق",
body_fr:`
<p>Certaines lettres sont toujours <b>emphatiques</b>, d'autres toujours légères, et quelques-unes changent selon le contexte.</p>
<div class="rule-box"><div class="rn">Toujours emphatiques <span class="ar">حروف الاستعلاء</span></div><p>Les 7 lettres de <b>خُصَّ ضَغْطٍ قِظْ</b>.</p><div class="letters"><span>خ</span><span>ص</span><span>ض</span><span>غ</span><span>ط</span><span>ق</span><span>ظ</span></div></div>
<div class="rule-box"><div class="rn">Le lâm du nom d'Allah</div><ul><li><b>Emphatique</b> après une fatha ou une damma : قُلْ هُوَ ٱللَّهُ</li><li><b>Léger</b> après une kasra : بِسْمِ ٱللَّهِ</li></ul><div class="example" data-ref="112:1"><span class="ex-ar">قُلْ هُوَ ٱللَّهُ أَحَدٌ</span></div><div class="example" data-ref="1:1"><span class="ex-ar">بِسْمِ ٱللَّهِ</span></div></div>
<div class="rule-box"><div class="rn">Le râ' (ر)</div><ul><li><b>Emphatique</b> : avec fatha ou damma, ou sâkin après fatha/damma</li><li><b>Léger</b> : avec kasra, ou sâkin après une kasra originelle non suivie d'une lettre emphatique (فِرْعَوْن)</li></ul><div class="example" data-ref="1:2"><span class="ex-ar">رَبِّ ٱلْعَٰلَمِينَ</span></div><div class="example" data-ref="73:16"><span class="ex-ar">فَعَصَىٰ فِرْعَوْنُ ٱلرَّسُولَ</span></div></div>`,
body_ar:`
<p>من الحروف ما يُفخَّم دائمًا، ومنها ما يُرقَّق دائمًا، ومنها ما يُفخَّم تارةً ويُرقَّق أخرى.</p>
<div class="rule-box"><div class="rn">حروف الاستعلاء (تُفخَّم دائمًا)</div><p>مجموعة في <b>«خُصَّ ضَغْطٍ قِظْ»</b>.</p><div class="letters"><span>خ</span><span>ص</span><span>ض</span><span>غ</span><span>ط</span><span>ق</span><span>ظ</span></div></div>
<div class="rule-box"><div class="rn">لام لفظ الجلالة</div><ul><li><b>تُفخَّم</b> بعد فتح أو ضم: قُلْ هُوَ ٱللَّهُ</li><li><b>تُرقَّق</b> بعد كسر: بِسْمِ ٱللَّهِ</li></ul><div class="example" data-ref="112:1"><span class="ex-ar">قُلْ هُوَ ٱللَّهُ أَحَدٌ</span></div><div class="example" data-ref="1:1"><span class="ex-ar">بِسْمِ ٱللَّهِ</span></div></div>
<div class="rule-box"><div class="rn">الراء</div><ul><li><b>تُفخَّم</b> إذا كانت مفتوحة أو مضمومة، أو ساكنة بعد فتح أو ضم</li><li><b>تُرقَّق</b> إذا كانت مكسورة، أو ساكنة بعد كسر أصلي وليس بعدها حرف استعلاء (فِرْعَوْن)</li></ul><div class="example" data-ref="1:2"><span class="ex-ar">رَبِّ ٱلْعَٰلَمِينَ</span></div><div class="example" data-ref="73:16"><span class="ex-ar">فَعَصَىٰ فِرْعَوْنُ ٱلرَّسُولَ</span></div></div>`},
{ id:'idgham2', icon:'🔗', fr:"Idghâm entre lettres", ar:"إدغام المثلين والمتجانسين والمتقاربين",
body_fr:`
<div class="rule-box" style="--c:var(--tj-d)"><div class="rn">Mithlayn — lettres identiques <span class="ar">المثلين</span></div><p>Une lettre sâkine suivie de la même lettre : fusion.</p><div class="example" data-ref="2:60"><span class="ex-ar">ٱضْرِب بِّعَصَاكَ</span></div></div>
<div class="rule-box" style="--c:var(--tj-d)"><div class="rn">Mutajânisayn — même point d'articulation <span class="ar">المتجانسين</span></div><p>Paires : ت↔ط ، ت↔د ، ث↔ذ ، ذ↔ظ ، ب↔م.</p><div class="example" data-ref="2:256"><span class="ex-ar">قَد تَّبَيَّنَ</span></div></div>
<div class="rule-box" style="--c:var(--tj-b)"><div class="rn">Mutaqâribayn — lettres proches <span class="ar">المتقاربين</span></div><p>Paires : ل→ر et ق→ك.</p><div class="example" data-ref="17:24"><span class="ex-ar">وَقُل رَّبِّ</span></div><div class="example" data-ref="77:20"><span class="ex-ar">أَلَمْ نَخْلُقكُّم</span></div></div>`,
body_ar:`
<div class="rule-box" style="--c:var(--tj-d)"><div class="rn">إدغام المثلين</div><p>حرف ساكن بعده مثله متحرك، فيُدغم الأول في الثاني.</p><div class="example" data-ref="2:60"><span class="ex-ar">ٱضْرِب بِّعَصَاكَ</span></div></div>
<div class="rule-box" style="--c:var(--tj-d)"><div class="rn">إدغام المتجانسين</div><p>اتفقا مخرجًا واختلفا صفةً: ت↔ط، ت↔د، ث↔ذ، ذ↔ظ، ب↔م.</p><div class="example" data-ref="2:256"><span class="ex-ar">قَد تَّبَيَّنَ</span></div></div>
<div class="rule-box" style="--c:var(--tj-b)"><div class="rn">إدغام المتقاربين</div><p>تقاربا مخرجًا أو صفةً: اللام في الراء، والقاف في الكاف.</p><div class="example" data-ref="17:24"><span class="ex-ar">وَقُل رَّبِّ</span></div><div class="example" data-ref="77:20"><span class="ex-ar">أَلَمْ نَخْلُقكُّم</span></div></div>`},
{ id:'waqf', icon:'⏸', fr:"Les signes d'arrêt (waqf)", ar:"علامات الوقف",
body_fr:`
<p>Les petits signes au-dessus du texte indiquent où s'arrêter ou continuer :</p>
<div class="rule-box"><div class="rn"><span class="ar" style="font-size:26px">مـ</span> Waqf lâzim</div><p>Arrêt <b>obligatoire</b> : continuer pourrait changer le sens.</p></div>
<div class="rule-box"><div class="rn"><span class="ar" style="font-size:26px">لا</span> Waqf mamnû'</div><p><b>Ne pas</b> s'arrêter ici.</p></div>
<div class="rule-box"><div class="rn"><span class="ar" style="font-size:26px">ج</span> Waqf jâ'iz</div><p>Arrêt et continuation sont <b>équivalents</b>.</p></div>
<div class="rule-box"><div class="rn"><span class="ar" style="font-size:26px">صلى</span> Al-wasl awlâ</div><p>Arrêt permis, mais <b>continuer est préférable</b>.</p></div>
<div class="rule-box"><div class="rn"><span class="ar" style="font-size:26px">قلى</span> Al-waqf awlâ</div><p>Continuer permis, mais <b>s'arrêter est préférable</b>.</p></div>
<div class="rule-box"><div class="rn"><span class="ar" style="font-size:26px">∴ ∴</span> Mu'ânaqa</div><p>S'arrêter sur <b>l'un des deux</b> signes, mais pas sur les deux.</p></div>
<p><b>Comment s'arrêter :</b> la dernière lettre prend un sukûn ; le tanwîn fatha devient un alif (عَلِيمًا → 'alîmâ) ; le tâ' marbûta (ة) devient un hâ' sâkin.</p>
<div class="example" data-ref="2:2"><span class="ex-ar">ذَٰلِكَ ٱلْكِتَٰبُ لَا رَيْبَ ۛ فِيهِ ۛ</span></div>`,
body_ar:`
<p>علامات الوقف في المصحف ترشد القارئ إلى مواضع الوقف والوصل:</p>
<div class="rule-box"><div class="rn"><span class="ar" style="font-size:26px">مـ</span> الوقف اللازم</div><p>يلزم الوقف، لأن الوصل قد يوهم معنى غير مراد.</p></div>
<div class="rule-box"><div class="rn"><span class="ar" style="font-size:26px">لا</span> الوقف الممنوع</div><p>لا يجوز الوقف هنا.</p></div>
<div class="rule-box"><div class="rn"><span class="ar" style="font-size:26px">ج</span> الوقف الجائز</div><p>يستوي الوقف والوصل.</p></div>
<div class="rule-box"><div class="rn"><span class="ar" style="font-size:26px">صلى</span> الوصل أولى</div><p>يجوز الوقف، والوصل أولى.</p></div>
<div class="rule-box"><div class="rn"><span class="ar" style="font-size:26px">قلى</span> الوقف أولى</div><p>يجوز الوصل، والوقف أولى.</p></div>
<div class="rule-box"><div class="rn"><span class="ar" style="font-size:26px">∴ ∴</span> وقف التعانق</div><p>يُوقف على أحد الموضعين لا على كليهما.</p></div>
<p><b>كيفية الوقف:</b> يُسكَّن الحرف الأخير، ويُبدل تنوين الفتح ألفًا (عَلِيمًا ← عَلِيمَا)، وتُبدل التاء المربوطة هاءً ساكنة.</p>
<div class="example" data-ref="2:2"><span class="ex-ar">ذَٰلِكَ ٱلْكِتَٰبُ لَا رَيْبَ ۛ فِيهِ ۛ</span></div>`},
];
const lessonTitle = l => S.lang === 'ar' ? l.ar : l.fr;
const lessonBody = l => S.lang === 'ar' ? l.body_ar : l.body_fr;

/* ============ RIWÂYÂT (lectures) ============ */
/* texte : Complexe du Roi Fahd (KFGQPC) via fawazahmed0/quran-api, numérotation alignée sur Hafs
   audio : everyayah.com (verset par verset) et mp3quran.net (sourate entière) */
const RIWAYAT = [
  { id:'hafs',   fr:"Hafs 'an 'Âsim",          ar:'حفص عن عاصم',          ed:null,              mq:1,  where:['La plus répandue dans le monde','الأكثر انتشارًا في العالم'] },
  { id:'warsh',  fr:"Warsh 'an Nâfi'",         ar:'ورش عن نافع',          ed:'ara-quranwarsh',  mq:2,  where:['Maghreb, Afrique de l\'Ouest','المغرب العربي وغرب إفريقيا'] },
  { id:'qaloon', fr:"Qâlûn 'an Nâfi'",         ar:'قالون عن نافع',        ed:'ara-quranqaloon', mq:5,  where:['Libye, une partie de la Tunisie','ليبيا وجزء من تونس'] },
  { id:'doori',  fr:"Ad-Dûrî 'an Abî 'Amr",    ar:'الدوري عن أبي عمرو',   ed:'ara-qurandoori',  mq:13, where:['Soudan','السودان'] },
  { id:'soosi',  fr:"As-Sûsî 'an Abî 'Amr",    ar:'السوسي عن أبي عمرو',   ed:'ara-quransoosi',  mq:7,  where:null },
  { id:'shouba', fr:"Shu'ba 'an 'Âsim",        ar:'شعبة عن عاصم',         ed:'ara-quranshouba', mq:15, where:null },
  { id:'bazzi',  fr:"Al-Bazzî 'an Ibn Kathîr", ar:'البزي عن ابن كثير',    ed:'ara-quranbazzi',  mq:4,  where:null },
  { id:'qumbul', fr:"Qunbul 'an Ibn Kathîr",   ar:'قنبل عن ابن كثير',     ed:'ara-quranqumbul', mq:6,  where:null },
];
const riwaya = () => RIWAYAT.find(r => r.id === S.riwaya) || RIWAYAT[0];
const isHafs = () => !S.riwaya || S.riwaya === 'hafs';
const riwayaName = r => S.lang === 'ar' ? r.ar : r.fr;
const EA_RECITERS = {
  warsh: [
    { id:'ea:warsh/warsh_ibrahim_aldosary_128kbps', name:'Ibrahim Al-Dosary', ar:'إبراهيم الدوسري' },
    { id:'ea:warsh/warsh_yassin_al_jazaery_64kbps', name:'Yassin Al-Jazaery', ar:'ياسين الجزائري' },
    { id:'ea:warsh/warsh_Abdul_Basit_128kbps', name:'Abdul Basit (Warsh)', ar:'عبد الباسط (ورش)' },
  ],
};
