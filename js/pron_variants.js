/* ══════════════════════════════════════════════════════════
   بيان — pron_variants.js  النطقُ الآخرُ الصحيح (🆕 b284) — بياناتٌ ومنطقٌ نقيّ

   🔴 **العطل:** «our» قيلت صحيحةً فظهرت حمراء. والمعجمُ (CMUdict في charsiu-js) يحمل لكلّ كلمةٍ **نطقاً واحداً أمريكيّاً**:
      our ⇒ «AW ER» وحده، ونطقُها الآخر «AA R» شائعٌ في اللهجتين. وقِيس على كلامٍ سليم (صوتُ حوار الدرس العاشر وصوتان من
      Windows · ٨٨٣ كلمة · ١٢ ديسمبر): ٢٦ كلمةً وُصفت «غير واضحة»، نحو نصفها «our» وحدها — ومعها «Dr.» لأنّ المعجم
      يقرؤها «drive».
   ⇒ لكلّ كلمةٍ نطقٌ أو أكثرُ يُقبل معه: ① جدولٌ لما لا تحكمه قاعدة (`ALT`) · ② وقاعدةٌ للهجة البريطانيّة (`british`): كتبُ
      الطلّاب بها، فالراءُ بعد العلّة لا تُنطق، و«new» ⇒ «nyew»، و«hot» بضمٍّ قصير. و`judge` (pron_score.js) يختار منها
      ما طابق الصوتَ أكثر — ولا يجرّب غيرَ المعجم إلا لكلمةٍ لم تسلم به.
   ③ **والإملاءُ البريطانيّ** (`american`): «honoured» و«realise» غائبتان عن المعجم فتبقيان بلا حكم ⇒ تُقرآن من أختيهما.
   ⚠️ والقبولُ أوسعُ لا أضيق: «live» تُقبل بنطقيها في كلّ جملة. فالإنذارُ الكاذب يُحبط، وفواتُ خطأٍ نادرٍ أهون.
   ══════════════════════════════════════════════════════════ */

/* ما يقوله المعجمُ خطأً لكتابنا: «Dr.» في النصوص طبيبٌ أو دكتورة لا شارع */
export const FIX = Object.freeze({ dr: 'D AA1 K T ER0' });

/* كلمة ⇒ نطقٌ آخرُ أو أكثر، يفصل بينها «|». والأرقامُ نبرٌ كأرقام المعجم: «record» الاسمُ أوّلُه والفعلُ آخرُه */
const T = {
  /* كلماتُ الربط: نطقُها الخفيف في وسط الجملة */
  a: 'EY1', an: 'AH0 N', and: 'AE1 N D|AH0 N|AE1 N', are: 'ER0|AA1', as: 'AH0 Z', at: 'AH0 T', but: 'B AH0 T',
  can: 'K AH0 N', could: 'K AH0 D', do: 'D AH0', does: 'D AH0 Z', for: 'F ER0|F AO1|F AH0', from: 'F R AA1 M|F R AO1 M',
  had: 'HH AH0 D|AH0 D', has: 'HH AH0 Z|AH0 Z', have: 'HH AH0 V|AH0 V', he: 'IY0', her: 'ER0', him: 'IH0 M', his: 'IH0 Z',
  must: 'M AH0 S', of: 'AA1 V|AO1 V|AH0', or: 'ER0|AO1', should: 'SH AH0 D', some: 'S AH0 M', than: 'DH AH0 N', that: 'DH AH0 T',
  the: 'DH IY0', them: 'DH AH0 M', to: 'T AH0|T IH0', was: 'W AH0 Z|W AO1 Z', were: 'W EH1 R|W AH0', what: 'W AA1 T|W AO1 T|HH W AH1 T',
  when: 'HH W EH1 N', where: 'HH W EH1 R', which: 'HH W IH1 CH', white: 'HH W AY1 T', why: 'HH W AY1', with: 'W IH1 TH',
  without: 'W IH0 TH AW1 T', would: 'W AH0 D', you: 'Y AH0', your: 'Y ER0|Y UH1 R|Y AO1', "you're": 'Y AO1 R|Y ER0',
  /* كلماتٌ لها نطقان مقبولان */
  again: 'AH0 G EY1 N', against: 'AH0 G EY1 N S T', because: 'B IH0 K AA1 Z|B IH0 K AH1 Z', been: 'B IY1 N|B EH1 N',
  either: 'AY1 DH ER0', neither: 'N AY1 DH ER0', often: 'AO1 F T AH0 N|AA1 F AH0 N', our: 'AA1 R|AW1 R|AA1|AW1 AH0',
  ours: 'AA1 R Z|AW1 R Z|AA1 Z|AW1 AH0 Z', ourselves: 'AA0 R S EH1 L V Z', hour: 'AW1 R|AW1 AH0', hours: 'AW1 R Z|AW1 AH0 Z',
  schedule: 'SH EH1 D Y UW0 L|SH EH1 JH UH0 L|S K EH1 JH UW0 L', data: 'D AE1 T AH0|D AA1 T AH0', tomato: 'T AH0 M AA1 T OW0',
  tomatoes: 'T AH0 M AA1 T OW0 Z', vase: 'V AA1 Z|V EY1 Z', garage: 'G AE1 R AA0 ZH|G AE1 R IH0 JH', route: 'R AW1 T',
  leisure: 'L IY1 ZH ER0', privacy: 'P R IH1 V AH0 S IY0', vitamin: 'V IH1 T AH0 M IH0 N', vitamins: 'V IH1 T AH0 M IH0 N Z',
  zebra: 'Z EH1 B R AH0', direct: 'D AY0 R EH1 K T|D IH0 R EH1 K T', director: 'D AY0 R EH1 K T ER0|D IH0 R EH1 K T ER0',
  direction: 'D AY0 R EH1 K SH AH0 N|D IH0 R EH1 K SH AH0 N', always: 'AO1 L W IY0 Z|AO1 W EY2 Z', programme: 'P R OW1 G R AE2 M',
  advertisement: 'AE2 D V ER0 T AY1 Z M AH0 N T', laboratory: 'L AH0 B AO1 R AH0 T R IY0|L AH0 B AO1 R AH0 T AO2 R IY0',
  mobile: 'M OW1 B AY2 L', missile: 'M IH1 S AY2 L', fragile: 'F R AE1 JH AY2 L', fertile: 'F ER1 T AY2 L', hostile: 'HH AA1 S T AY2 L',
  organization: 'AO2 R G AH0 N AY0 Z EY1 SH AH0 N', civilization: 'S IH2 V AH0 L AY0 Z EY1 SH AH0 N',
  civilizations: 'S IH2 V AH0 L AY0 Z EY1 SH AH0 N Z', aunt: 'AA1 N T', aunts: 'AA1 N T S',
  clerk: 'K L AA1 R K', lieutenant: 'L EH0 F T EH1 N AH0 N T', process: 'P R OW1 S EH2 S|P R AA1 S EH2 S', progress: 'P R OW1 G R EH2 S|P R AH0 G R EH1 S',
  research: 'R IH0 S ER1 CH|R IY1 S ER0 CH', address: 'AE1 D R EH2 S|AH0 D R EH1 S', adult: 'AE1 D AH0 L T|AH0 D AH1 L T',
  museum: 'M Y UW0 Z IY1 AH0 M', st: 'S EY1 N T|S AH0 N T',
  /* مقطعٌ يسقط في الكلام الطبيعيّ */
  every: 'EH1 V R IY0', everyone: 'EH1 V R IY0 W AH2 N', everything: 'EH1 V R IY0 TH IH2 NG', everybody: 'EH1 V R IY0 B AA2 D IY0',
  everywhere: 'EH1 V R IY0 W EH2 R', different: 'D IH1 F R AH0 N T', difference: 'D IH1 F R AH0 N S', family: 'F AE1 M L IY0',
  families: 'F AE1 M L IY0 Z', history: 'HH IH1 S T R IY0', favorite: 'F EY1 V R IH0 T', several: 'S EH1 V R AH0 L', general: 'JH EH1 N R AH0 L',
  natural: 'N AE1 CH R AH0 L', camera: 'K AE1 M R AH0', chocolate: 'CH AA1 K L AH0 T', vegetable: 'V EH1 JH T AH0 B AH0 L',
  vegetables: 'V EH1 JH T AH0 B AH0 L Z', comfortable: 'K AH1 M F T ER0 B AH0 L', temperature: 'T EH1 M P R AH0 CH ER0',
  interest: 'IH1 N T ER0 AH0 S T', interested: 'IH1 N T ER0 AH0 S T IH0 D', interesting: 'IH1 N T ER0 AH0 S T IH0 NG', library: 'L AY1 B R IY0',
  restaurant: 'R EH1 S T R AA2 N T', business: 'B IH1 Z N AH0 S', memory: 'M EH1 M R IY0', probably: 'P R AA1 B L IY0',
  /* مكتوبةٌ واحدة، ومعناها يغيّر نطقَها */
  close: 'K L OW1 Z', lead: 'L IY1 D', live: 'L IH1 V', lives: 'L IH1 V Z|L AY1 V Z', read: 'R IY1 D', tear: 'T IH1 R', tears: 'T IH1 R Z',
  wind: 'W IH1 N D', winds: 'W IH1 N D Z', wound: 'W UW1 N D|W AW1 N D', bow: 'B OW1', use: 'Y UW1 Z', used: 'Y UW1 S T', house: 'HH AW1 Z',
  excuse: 'IH0 K S K Y UW1 Z|IH0 K S K Y UW1 S', record: 'R EH1 K ER0 D', records: 'R EH1 K ER0 D Z|R IH0 K AO1 R D Z',
  present: 'P R IH0 Z EH1 N T', presents: 'P R EH1 Z AH0 N T S|P R IH0 Z EH1 N T S', object: 'AH0 B JH EH1 K T', objects: 'AA1 B JH EH0 K T S|AH0 B JH EH1 K T S',
  project: 'P R AH0 JH EH1 K T', produce: 'P R OW1 D UW0 S', increase: 'IH1 N K R IY2 S', decrease: 'D IY1 K R IY2 S|D IH0 K R IY1 S',
  import: 'IH1 M P AO2 R T', export: 'IH0 K S P AO1 R T', content: 'K AH0 N T EH1 N T', contents: 'K AA1 N T EH0 N T S', desert: 'D IH0 Z ER1 T',
  permit: 'P ER1 M IH2 T', refuse: 'R EH1 F Y UW2 S', conduct: 'K AA1 N D AH0 K T|K AH0 N D AH1 K T', contrast: 'K AA1 N T R AE0 S T|K AH0 N T R AE1 S T',
  insult: 'IH1 N S AH2 L T|IH0 N S AH1 L T', rebel: 'R EH1 B AH0 L|R IH0 B EH1 L', subject: 'S AH1 B JH EH0 K T|S AH0 B JH EH1 K T',
  suspect: 'S AH1 S P EH2 K T|S AH0 S P EH1 K T', transport: 'T R AE1 N S P AO0 R T|T R AE0 N S P AO1 R T', upset: 'AH0 P S EH1 T|AH1 P S EH2 T',
  minute: 'M IH1 N AH0 T|M AY0 N UW1 T', estimate: 'EH1 S T AH0 M AH0 T|EH1 S T AH0 M EY2 T', separate: 'S EH1 P ER0 EY2 T|S EH1 P ER0 AH0 T|S EH1 P R AH0 T',
  graduate: 'G R AE1 JH AH0 W AH0 T|G R AE1 JH AH0 W EY2 T',
};
export const ALT = Object.freeze(Object.fromEntries(Object.entries(T).map(([k, v]) => [k, Object.freeze(v.split('|'))])));

/* «ask» و«class» بألفٍ طويلة في البريطانيّة (AA لا AE) — ومشتقّاتُها تبدأ بها */
const BROAD = /^(after|afternoon|ask|basket|bath|branch|can't|castle|chance|class|craft|dance|demand|draft|example|fast|father|france|glass|grant|grass|half|last|laugh|mast(er)?|nasty|pass|past|path|plant|rather|shan't|slant|staff|task|advance|advantage|answer|calm|command|vast|disaster|photograph|telegraph)/;

const V = /^(AA|AE|AH|AO|AW|AY|EH|ER|EY|IH|IY|OW|OY|UH|UW)/;
/* نطقُ المعجم الأمريكيّ ⇒ البريطانيّ بالرموز نفسها (أو null إن لم يتغيّر):
   راءٌ بعد علّةٍ لا تتبعها علّة تسقط (park ⇒ P AA K) · والآخرُ «er» ⇒ AH · و`T|D|N UW` ⇒ بياءٍ بينهما (new) · و«hot» ⇒ AO ·
   و«Monday» آخرُها EY */
export function british(word, raw){
  const p = String(raw || '').trim().split(/\s+/), out = [];
  const w = String(word || '').toLowerCase(), broad = BROAD.test(w);
  for(let i = 0; i < p.length; i++){
    const x = p[i], nx = p[i + 1], id = x.replace(/\d/, '');
    const nv = nx != null && V.test(nx);
    if(id === 'R' && i > 0 && V.test(p[i - 1]) && !nv) continue;
    if(id === 'ER' && /0$/.test(x)){ out.push('AH0'); if(nv) out.push('R'); continue; }
    if(id === 'AA' && nx !== 'R' && /[12]$/.test(x)){ out.push('AO' + x.slice(-1)); continue; }
    if(id === 'AE' && broad && /[12]$/.test(x)){ out.push('AA' + x.slice(-1)); continue; }
    if(id === 'UW' && i > 0 && /^[TDN]$/.test(p[i - 1])) out.push('Y');
    if(id === 'IY' && i === p.length - 1 && /day$/.test(w)){ out.push('EY0'); continue; }
    out.push(x);
  }
  const s = out.join(' ');
  return s === p.join(' ') ? null : s;
}

/* كلُّ ما يُقبل للكلمة غيرَ نطقها في المعجم ⇒ ['AA1 R', …] بلا تكرار (والتكرارُ بالأصوات لا بالنبر) */
export function alternatives(word, raw){
  const bare = s => s.replace(/\d/g, ''), seen = new Set([bare(String(raw || ''))]), out = [];
  for(const s of [...(Object.hasOwn(ALT, word) ? ALT[word] : []), british(word, raw)]){
    if(!s || seen.has(bare(s))) continue;
    seen.add(bare(s)); out.push(s);
  }
  return out;
}

/* هل موضعُ النبر واحدٌ في كلّ نطقٍ للكلمة؟ — «record» الاسمُ والفعلُ يختلفان، فلا تُعلَّم في نصٍّ لا صوتَ معه يحسم */
export function oneStress(word, raw){
  const at = s => String(s).split(/\s+/).filter(p => /\d$/.test(p)).findIndex(p => p.endsWith('1'));
  const a = at(raw);
  return (Object.hasOwn(ALT, word) ? ALT[word] : []).every(s => at(s) === a || at(s) < 0);
}

/* الإملاءُ البريطانيّ ⇒ أخواتُه الأمريكيّة محتملةً، ويُؤخذ منها ما في المعجم */
const SPELL = Object.freeze({ practise: 'practice', practised: 'practiced', practising: 'practicing', jewellery: 'jewelry', cheque: 'check', cheques: 'checks',
  aeroplane: 'airplane', aeroplanes: 'airplanes', skilful: 'skillful', enrol: 'enroll', fulfil: 'fulfill', mould: 'mold', plough: 'plow', sceptical: 'skeptical',
  storey: 'story', storeys: 'stories', pyjamas: 'pajamas', moustache: 'mustache', ageing: 'aging', catalogue: 'catalog', dialogue: 'dialog' });
export function american(w){
  if(Object.hasOwn(SPELL, w)) return [SPELL[w]];
  const out = [];
  const add = (re, to) => { const x = w.replace(re, to); if(x !== w) out.push(x); };
  add(/our/, 'or');                                               // honoured · colour · neighbourhood
  add(/is(e[drs]?|ers|ing|ations?)$/, 'iz$1');                    // realise · organisation
  add(/ys(e[drs]?|ers|ing)$/, 'yz$1');                            // analyse
  add(/ll(ed|ing|ers?)$/, 'l$1');                                 // travelling
  add(/tre(s?)$/, 'ter$1');                                       // centre · theatres
  add(/mme(s?)$/, 'm$1');                                         // programmes
  add(/ence(s?)$/, 'ense$1');                                     // offence
  return out;
}
