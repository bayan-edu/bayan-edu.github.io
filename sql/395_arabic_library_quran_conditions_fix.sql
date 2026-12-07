/* ══════════════════════════════════════════════════════════
   395 · شروطُ الاستشهاد بالآية — التصحيحُ كلُّه: الابتداءُ والوقفُ والقائل، وما لم يرد يُستبدل بلفظ القرآن والسنّة، والأسئلةُ تتبع الكتاب

   لماذا: قرارُ المالك (ع٩ · ٦–٧ ديسمبر): «الالتزام التام بشروط أهل العلم في الاستشهاد بالآية كاف …» ثمّ
   «الوجه أ، نعم يستبدل بلفظ القرآن الكريم وما صح في السنة الشريفة، صحح الجميع في دفعة واحدة» — وإذنُه بالتشغيل: «شغل».
   ما يُكتب: 54 كتاباً من «مكتبة بيان» العربيّة — الآيةُ من موضعٍ يُبتدأ به إلى موضعٍ يحسن الوقفُ عليه، وإطارُ القول
   يسمّي قائلَها، وما أُسند إلى الأنبياء ممّا لم يرد («فَرِحَ … وَشَكَرَ») يُستبدل بلفظ القرآن أو بما صحّ في السنّة أو يُحذف ·
   و194 حقلاً في 85 سؤالاً تتبع الكتاب (قرار 278): ما يقتبسه الشرحُ في الكتاب بحرفه، وكلُّ آيةٍ بنصّ المجمع.
   ولّدته: tools/arabic_library_quran_conditions_fix.mjs --sql (القراراتُ فيه صراحةً · قبل وبعد عُرض على المالك · 2026-12-07)

   7 أجزاءٍ ثمّ حارسٌ عامّ: كلُّ جزءٍ كتبٌ مع أسئلتها في معاملةٍ واحدة — فلا يُرى كتابٌ معدَّلٌ وأسئلتُه قديمة.
   تُرسل الأجزاءُ واحداً واحداً لحجمها، ويُشغَّل الملفُّ كلُّه مرّةً واحدةً إن شئت (فيكون معاملةً واحدة).
   🔒 حرّاس: كلُّ نصٍّ وحقلٍ بصمتُه بصمتُه يومَ التجربة، وبصمةُ الناتج ما قِيس · لا سؤالَ ضغطٍ أو حكمٍ في هذه الكتب ·
      لا إجابةَ على سؤالٍ يُعدَّل · وفي آخر كلّ جزءٍ وفي الحارس العامّ: كلُّ ما يقتبسه شرحٌ بين «» في الكتاب، وكلُّ آيةٍ في
      سؤالٍ نصُّ المجمع (بصمتُها من المسموح)، ولا نسخةَ قديمةً في مقطع — وإلّا لا يُكتب شيءٌ من ذلك الجزء.
   ♻️ يُعاد تشغيلُه: ما بصمتُه بصمةُ الناتج يُتجاوز.
   🔤 النصوصُ بـbase64: توحيدُ يونيكود في قناةٍ يمرّ بها الملفّ يقلب ترتيبَ الحركات في نصّ المجمع.
   ══════════════════════════════════════════════════════════ */

-- ── الجزء 1 من 7: الكتب 2731 · 2733 · 2734 · 2735 · 2736 · 2737 · 2738 ──
do $do$
declare
  r record; e record; b text; nb int := 0; sb int := 0; nq int := 0; sq int := 0; v_bad text;
  v_ids constant bigint[] := array[2731,2733,2734,2735,2736,2737,2738];
  v_qids constant bigint[] := array[28622,28632,28633,28634,28635,28636,28637,28642,28645,28647,28652,28657]::bigint[];
  v_ok constant text[] := array['b16d54d849161a517a7b70d1fa06fabd','2731c9403f39e1e410da55add4c7acf0','11dd532df1db3769aa80f28c0a52ede9','b8954388a9350aadc859079cfdb089d4','22f3d8deb3f00d1c676c2f47b4f066ca','a7366a09f426287be8ca3960254d9453','8fc14e2fe73ffc43a118d86722fa9792','b2736f886ec6447d493edc6e066c4497','7486e504321d14f16dd3d33d7254cd88','b3b3c7e5d96bdfb5a970879a97eefc2a','97f0f81d353d7695863d783dc15606ed'];
begin
  if exists (select 1 from items i join questions x on x.quiz_id = i.quiz_id and x.retired_at is null
              where i.lesson_id = any(v_ids) and x.kind in ('sentence','judge')) then
    raise exception 'في أحد الكتب سؤالُ ضغطٍ أو حكم — لا يُكتب شيء'; end if;
  if exists (select 1 from answers a where a.question_id = any(v_qids)) then
    raise exception 'على سؤالٍ يُعدَّل إجاباتٌ — لا يُكتب شيء'; end if;
  if (select count(*) from questions x where x.id = any(v_qids) and x.retired_at is null) <> cardinality(v_qids) then
    raise exception 'سؤالٌ يُعدَّل لا يوجد أو متقاعد — لا يُكتب شيء'; end if;

  for r in select * from jsonb_to_recordset($kf$[
  {"item":5337,"lesson":2735,"md5_old":"282b7500dc2906ec17a2463f47913c2c","md5_new":"496b9bad41eb962d905502adcfc01ef3","edits":[{"at":145,"len":0,"b":"2KXZkNiw26Eg2K/Zjtiu2Y7ZhNmP2YjYp9mSINi52Y7ZhNmO2YrbodmH2ZAg"},{"at":325,"len":43,"b":"2YLZjtin2ZLZhNmOINil2ZDYqNmS2LHZjtin2ZLZh9mQ2YrZktmF2Y86IO+0v9mI2Y7ZhdmO2YYg2YrZjtmC26HZhtmO2LfZjyDZhdmQ2YYg2LHZkdmO2K3bodmF2Y7YqdmQINix2Y7YqNmR2ZDZh9mQ26bZkyDYpdmQ2YTZkdmO2Kcg2bHZhNi22ZHZjtin2ZPZhNmR2Y/ZiNmG2Y7vtL4gW9in2YTYrdis2LE6IDU2XQ=="}]},
  {"item":5338,"lesson":2736,"md5_old":"42730480b16a89ff3e7f44d0c42b7693","md5_new":"304c84811d814f6dd9a7b0508b2a003a","edits":[{"at":197,"len":0,"b":"INmF2Y7YrNuh2LHZnNmJ2bDZh9mO2Kcg2YjZjtmF2Y/Ysduh2LPZjtmJ2bDZh9mO2KfZk9ua"}]},
  {"item":5339,"lesson":2737,"md5_old":"b084f8ee421d62d0638579f5768d0e07","md5_new":"1cf8bccc4b3387b3a6f7c9bb26c562e9","edits":[{"at":101,"len":36,"b":"2KrZkCDYp9mS2YTZktmG2Y7ZkdmF2ZLZhNmO2KnZjzog77S/2YrZjtmw2ZPYo9mO2YrZkdmP2YfZjtinINmx2YTZhtmR2Y7Zhduh2YTZjyDZsdiv26HYrtmP2YTZj9mI2KfZkiDZhdmO2LPZjtmw2YPZkNmG2Y7Zg9mP2YXboSDZhNmO2Kcg2YrZjtit26HYt9mQ2YXZjtmG2ZHZjtmD2Y/ZhduhINiz2Y/ZhNmO2YrbodmF2Y7ZsNmG2Y8g2YjZjtis2Y/ZhtmP2YjYr9mP2YfZj9ulINmI2Y7Zh9mP2YXboSDZhNmO2Kcg2YrZjti026HYudmP2LHZj9mI2YbZjg=="},{"at":320,"len":39,"b":""}]}
]$kf$::jsonb)
             as x(item bigint, lesson bigint, md5_old text, md5_new text, edits jsonb)
  loop
    select i.body into b from items i where i.id = r.item and i.lesson_id = r.lesson and i.kind = 'text' for update;
    if not found then raise exception 'المادّة % (الدرس %) لا توجد', r.item, r.lesson; end if;
    if md5(b) = r.md5_new then sb := sb + 1; continue; end if;
    if md5(b) is distinct from r.md5_old then
      raise exception 'المادّة % (الدرس %): نصُّها تغيّر منذ التجربة — لا يُكتب شيء', r.item, r.lesson; end if;
    for e in select (x->>'at')::int as at, (x->>'len')::int as len, convert_from(decode(x->>'b', 'base64'), 'UTF8') as t
               from jsonb_array_elements(r.edits) x order by (x->>'at')::int desc
    loop
      b := overlay(b placing e.t from e.at + 1 for e.len);
    end loop;
    if md5(b) <> r.md5_new then raise exception 'المادّة % (الدرس %): الناتجُ غيرُ ما قِيس — لا يُكتب شيء', r.item, r.lesson; end if;
    update items set body = b where id = r.item;
    nb := nb + 1;
  end loop;

  for r in select * from jsonb_to_recordset($kf$[
  {"q":28622,"lesson":2731,"f":"opt","oid":1596469,"md5_old":"9692dac110ae9d4c1bc8359b6eaf6873","md5_new":"b1be88f1aeb29ce0a6bb16aa973c93b0","at":1,"len":21,"b":"2YjZjtmx2LXbodmG2Y7YudmQINmx2YTbodmB2Y/ZhNuh2YPZjg=="},
  {"q":28622,"lesson":2731,"f":"opt","oid":1596470,"md5_old":"e8b6f5e15df8022e4244ee9d877dddb3","md5_new":"544c7267d244c52c44d6c07d00c58472","at":1,"len":25,"b":"2YrZjtmw2ZPYo9mO2YrZkdmP2YfZjtinINmx2YTZhtmR2Y7Zhduh2YTZjyDZsdiv26HYrtmP2YTZj9mI2KfZkiDZhdmO2LPZjtmw2YPZkNmG2Y7Zg9mP2YXboQ=="},
  {"q":28622,"lesson":2731,"f":"opt","oid":1596471,"md5_old":"75df26001fee3428a07a60438babe2e6","md5_new":"4f6ace6c523920d0f1e3aaa38f985e9e","at":1,"len":23,"b":"2KXZkNmG2ZHZkNmKINi52Y7YqNuh2K/ZjyDZsdmE2YTZkdmO2YfZkA=="},
  {"q":28622,"lesson":2731,"f":"ex","oid":null,"md5_old":"514f304f53bf9eaf517f3b43301b137b","md5_new":"853b2eba8205502ebea3b1b10dcf3f8a","at":62,"len":21,"b":"2YjZjtmx2LXbodmG2Y7YudmQINmx2YTbodmB2Y/ZhNuh2YPZjg=="},
  {"q":28632,"lesson":2733,"f":"opt","oid":1596499,"md5_old":"a01a521a92ae4f3b77aee670252a005d","md5_new":"4f6ace6c523920d0f1e3aaa38f985e9e","at":4,"len":18,"b":"2ZHZkNmKINi52Y7YqNuh2K/ZjyDZsdmE2YTZkdmO"},
  {"q":28632,"lesson":2733,"f":"opt","oid":1596500,"md5_old":"85fab261448e29524a422d953edb4af9","md5_new":"544c7267d244c52c44d6c07d00c58472","at":1,"len":23,"b":"2YrZjtmw2ZPYo9mO2YrZkdmP2YfZjtinINmx2YTZhtmR2Y7Zhduh2YTZjyDZsdiv26HYrtmP2YTZj9mI2KfZkiDZhdmO2LPZjtmw2YPZkNmG2Y7Zg9mP2YXboQ=="},
  {"q":28632,"lesson":2733,"f":"opt","oid":1596501,"md5_old":"3061c4c532e34561c6e89f2446fc5da2","md5_new":"5faf2b65f628c7bdebf420ebc2243c4f","at":1,"len":18,"b":"2KXZkNiw26Eg2K/Zjtiu2Y7ZhNmP2YjYp9mSINi52Y7ZhNmO2YrbodmH2ZAg2YHZjtmC2Y7Yp9mE2Y/ZiNin2ZIg2LPZjtmE2Y7ZsNmF2ZfYp9uW"},
  {"q":28632,"lesson":2733,"f":"ex","oid":null,"md5_old":"67f4d20c1b7cd6022646412419b01f1f","md5_new":"0f27c5e95cc64f15da6f3d54ceaad453","at":45,"len":52,"b":"2YTZjiDYudmQ2YrYs9mO2Ykg2LnZjtmE2Y7ZitmS2YfZkCDYp9mE2LPZjtmR2YTZjtin2YXZjyDZgdmQ2Yog2KfZhNmS2YXZjtmH2ZLYr9mQOiDvtL/YpdmQ2YbZkdmQ2Yog2LnZjtio26HYr9mPINmx2YTZhNmR2Y4="},
  {"q":28633,"lesson":2733,"f":"ex","oid":null,"md5_old":"cd912c40619c29b109b1018ac47f7009","md5_new":"20f94743007e09521a544e34bfec1561","at":33,"len":45,"b":"2LHZjtiq2ZIg2YXZjtix2ZLZitmO2YXZjyDYpdmQ2YTZjtmJINi32ZDZgdmS2YTZkNmH2Y7YpyDYp9mE2LHZjtmR2LbZkNmK2Lk="},
  {"q":28634,"lesson":2733,"f":"stem","oid":null,"md5_old":"a44e22980b007959b033d8d4d22eb5ee","md5_new":"760da27dacfc362340dac979aee51f68","at":0,"len":74,"b":"2YPZjtmK2ZLZgdmOINiu2Y7ZhNmO2YLZjiDYp9mE2YTZjtmR2YfZjyDYudmQ2YrYs9mO2Ykg2LnZjtmE2Y7ZitmS2YfZkCDYp9mE2LPZjtmR2YTZjtin2YXZjw=="},
  {"q":28634,"lesson":2733,"f":"opt","oid":1596505,"md5_old":"8770d05479adb8a55c51c7b25964d8e9","md5_new":"e962b12272afa010e869417e4715cc1b","at":0,"len":25,"b":"2YXZkNmG2ZIg2KPZjtio2Y0g2YjZjtij2Y/ZhdmN2ZEg2YPZjtiz2Y7Yp9im2ZDYsdmQINin2YTZhtmO2ZHYp9iz"},
  {"q":28634,"lesson":2733,"f":"opt","oid":1596506,"md5_old":"6a3c55c1e663064b1fa6ab99f7797a42","md5_new":"27e0f531a43959b12f36deeaacd1726d","at":0,"len":25,"b":"2YXZkNmG2ZIg2KPZj9mF2Y3ZkSDYqNmQ2YTZjtinINij2Y7YqNmN2Iwg2KjZkNmC2Y/Yr9mS2LHZjtip2ZAg2KfZhNmE2Y7ZkdmH"},
  {"q":28634,"lesson":2733,"f":"opt","oid":1596507,"md5_old":"babb05fb34bc1b3fb736e75d627eb87b","md5_new":"78899dc2e046188901315023f0bafe8a","at":0,"len":25,"b":"2YXZkNmG2ZIg2LrZjtmK2ZLYsdmQINij2Y/ZhdmN2ZEg2YjZjtmE2Y7YpyDYo9mO2KjZjQ=="},
  {"q":28634,"lesson":2733,"f":"ex","oid":null,"md5_old":"ecca6437553bb9283d23b396e532916e","md5_new":"97a03d3aae5933d71c1fcd3b12e5bcac","at":0,"len":104,"b":"2LDZjtmD2Y7YsdmOINin2YTZhtmO2ZHYtdmP2ZEg2LDZjtmE2ZDZg9mOOiDCq9iu2Y7ZhNmO2YLZjtmH2Y8g2KfZhNmE2Y7ZkdmH2Y8g2KfZhNmS2YLZjtin2K/ZkNix2Y8g2LnZjtmE2Y7ZiSDZg9mP2YTZkNmRINi02Y7ZitmS2KHZjSDZhdmQ2YbZkiDYo9mP2YXZjdmRINmD2Y7ZhdmO2Kcg2K7ZjtmE2Y7ZgtmOINii2K/ZjtmF2Y4g2LnZjtmE2Y7ZitmS2YfZkCDYp9mE2LPZjtmR2YTZjtin2YXZjyDZhdmQ2YbZkiDYutmO2YrZktix2ZAg2KPZj9mF2Y3ZkSDYo9mO2YjZkiDYo9mO2KjZjQ=="},
  {"q":28635,"lesson":2733,"f":"opt","oid":1596510,"md5_old":"7b1338109255c58956ad819ada4f6fb1","md5_new":"4bcb113eb07c5bf2e2c31bbf9a2f6d5a","at":0,"len":44,"b":"2KrZjtmD2Y7ZhNmO2ZHZhdmOINi52ZDZitiz2Y7ZiSDZgdmQ2Yog2KfZhNmS2YXZjtmH2ZLYrw=="},
  {"q":28635,"lesson":2733,"f":"ex","oid":null,"md5_old":"6d4f9d798b489d2bd71145b2d2a39d01","md5_new":"f46f8cb164a959bd4aa5ea5e18fb42af","at":43,"len":141,"b":"OiDCq9it2Y7ZhdmO2YTZjtiq2ZLZh9mPINmF2Y7YsdmS2YrZjtmF2Y8g2KXZkNmE2Y7ZiSDZgtmO2YjZktmF2ZDZh9mO2Kcuwrsg2KvZj9mF2Y7ZkSDYqtmO2LnZjtis2Y/Zkdio2ZAg2KfZhNmG2Y7Zkdin2LPZkDogwqvYqtmO2LnZjtis2Y7Zkdio2Y4g2KfZhNmG2Y7Zkdin2LPZjyDZhdmQ2YbZktmH2Y8g2YPZjtir2ZDZitix2KfZiy7CuyDYq9mP2YXZjtmRINmD2Y7ZhNmO2KfZhdmQINi52ZDZitiz2Y7ZiSDZgdmQ2Yog2KfZhNmS2YXZjtmH2ZLYr9mQLg=="},
  {"q":28636,"lesson":2733,"f":"stem","oid":null,"md5_old":"ee9e143b74e934d496e4cf50a9d1a0d3","md5_new":"609341e5d3437a5be87f9351274877c5","at":0,"len":97,"b":"2YTZjtmF2ZIg2KrZjtiq2Y7Zg9mO2YTZjtmR2YXZkiDZhdmO2LHZktmK2Y7ZhdmP2Iwg2YjZjtij2Y7YtNmO2KfYsdmO2KrZkiDYpdmQ2YTZjtmJINi32ZDZgdmS2YTZkNmH2Y7Ypy4g2YfZjtmE2ZIg2YPZjtin2YbZjiDZgdmQ2LnZktmE2Y/Zh9mO2Kcg2K3ZjtmD2ZDZitmF2KfZiw=="},
  {"q":28636,"lesson":2733,"f":"opt","oid":1596512,"md5_old":"94c05407fa1ef3fd5d4da061d80ff018","md5_new":"5d37d6e9f034eb3422465d1f468d2770","at":12,"len":35,"b":"2YfZjtinINiq2Y7YsdmO2YPZjtiq2ZIg2YLZjtmI2ZLZhdmO2YfZjtinINio2ZDZhNmO2Kcg2KzZjtmI2Y7Yp9io2Y0="},
  {"q":28636,"lesson":2733,"f":"opt","oid":1596513,"md5_old":"7e45f0bff407d9cbad617cadc3453acf","md5_new":"2e29626a5dc7133b3057486620369904","at":15,"len":37,"b":"INin2YTZhNmO2ZHZh9mOINij2Y7ZhtmS2LfZjtmC2Y4g2LfZkNmB2ZLZhNmO2YfZjtinINmB2Y7Zg9mO2KfZhtmOINmD2Y7ZhNmO2KfZhdmP2YfZjyDYotmK2Y7YqdmLINi52Y7YuNmQ2YrZhdmO2KnZiw=="},
  {"q":28636,"lesson":2733,"f":"ex","oid":null,"md5_old":"460a1bda6d7fdce5ae8bbbfe7a3ee46d","md5_new":"fa9d9ace646b5ed27506a4fa81658fba","at":2,"len":132,"b":"2YbZkti32Y7ZgtmOINin2YTZhNmO2ZHZh9mPINin2YTYt9mQ2ZHZgdmS2YTZjiDZgdmQ2Yog2KfZhNmS2YXZjtmH2ZLYr9mQOiDCq9mC2Y7Yp9mE2Y4g2LnZkNmK2LPZjtmJINi52Y7ZhNmO2YrZktmH2ZAg2KfZhNiz2Y7ZkdmE2Y7Yp9mF2Y8g2YHZkNmKINin2YTZktmF2Y7Zh9mS2K/ZkDog77S/2KXZkNmG2ZHZkNmKINi52Y7YqNuh2K/ZjyDZsdmE2YTZkdmO2YfZkO+0vg=="},
  {"q":28637,"lesson":2734,"f":"ex","oid":null,"md5_old":"13c24878a5ec8939a5a90d29e18be62d","md5_new":"9b54ca2d0beadb51f380b5c58cff93da","at":74,"len":42,"b":"2bDYrNmQ2KjZjtin2YTZjyDYo9mO2YjZkdmQ2KjZkNmKINmF2Y7YudmO2YfZj9ulINmI2Y7ZsdmE2LfZkdmO2Yrbodix2Y7blg=="},
  {"q":28642,"lesson":2735,"f":"opt","oid":1596529,"md5_old":"85fab261448e29524a422d953edb4af9","md5_new":"544c7267d244c52c44d6c07d00c58472","at":1,"len":23,"b":"2YrZjtmw2ZPYo9mO2YrZkdmP2YfZjtinINmx2YTZhtmR2Y7Zhduh2YTZjyDZsdiv26HYrtmP2YTZj9mI2KfZkiDZhdmO2LPZjtmw2YPZkNmG2Y7Zg9mP2YXboQ=="},
  {"q":28642,"lesson":2735,"f":"opt","oid":1596530,"md5_old":"5f04491a903e42abd6adefb3e123ef28","md5_new":"db3a53a228683e0e887e13f732f42f76","at":3,"len":17,"b":"2bHYtduh2YbZjti52ZAg2bHZhNuh2YHZj9mE26HZg9mOINio2ZDYo9mO2LnbodmK2Y/ZhtmQ2YbZjtinINmI2Y7ZiNmO2K3bodmK2ZDZhtmO2Kc="},
  {"q":28642,"lesson":2735,"f":"opt","oid":1596531,"md5_old":"5266ce7b203b2ffa2ac3d3e7653b8951","md5_new":"5faf2b65f628c7bdebf420ebc2243c4f","at":1,"len":20,"b":"2KXZkNiw26Eg2K/Zjtiu2Y7ZhNmP2YjYp9mSINi52Y7ZhNmO2YrbodmH2ZAg2YHZjtmC2Y7Yp9mE2Y/ZiNin2ZIg2LPZjtmE2Y7ZsNmF2ZfYp9uW"},
  {"q":28642,"lesson":2735,"f":"ex","oid":null,"md5_old":"e23f95a2035e794ee86de300d8bcf00d","md5_new":"9b9a70287b621fb2455f9daa5b8907f0","at":63,"len":20,"b":"2KXZkNiw26Eg2K/Zjtiu2Y7ZhNmP2YjYp9mSINi52Y7ZhNmO2YrbodmH2ZAg2YHZjtmC2Y7Yp9mE2Y/ZiNin2ZIg2LPZjtmE2Y7ZsNmF2ZfYp9uW"},
  {"q":28645,"lesson":2735,"f":"opt","oid":1596540,"md5_old":"5ec33be64101eec5075fcd74e0bcef5a","md5_new":"5a8ca32be34d78e443939052d2a32d91","at":0,"len":49,"b":"2LTZjtmD2Y7YsdmOINil2ZDYqNmS2LHZjtin2YfZkNmK2YXZjyDYsdmO2KjZjtmR2YfZjyDYp9mE2ZLZg9mO2LHZkNmK2YXZjg=="},
  {"q":28645,"lesson":2735,"f":"ex","oid":null,"md5_old":"034d68f27894762acc4d323497e481a4","md5_new":"09a2baf7f350e39e88d1a688905af7e0","at":121,"len":43,"b":"2LTZjtmD2Y7YsdmOINix2Y7YqNmO2ZHZh9mPINin2YTZktmD2Y7YsdmQ2YrZhdmOINmD2Y7Yq9mQ2YrYsdin2Ys="},
  {"q":28647,"lesson":2736,"f":"opt","oid":1596544,"md5_old":"fd03d2cd551f6944c3511e94c05bf837","md5_new":"fd43b19365fe6aa4e4c0c037db0442a7","at":3,"len":25,"b":"2bDYrNmQ2KjZjtin2YTZjyDYo9mO2YjZkdmQ2KjZkNmKINmF2Y7YudmO2YfZj9ulINmI2Y7ZsdmE2LfZkdmO2Yrbodix2Y7blg=="},
  {"q":28647,"lesson":2736,"f":"opt","oid":1596545,"md5_old":"3d5631b50a02186b4328e89bc472613d","md5_new":"6145439b04d482abf5361b70df25f152","at":4,"len":22,"b":"2ZHZkCDZh9mO2KjboSDZhNmQ2Yog2YXZkNmGINmE2ZHZjtiv2Y/ZhtmD2Y4g2LDZj9ix2ZHZkNmK2ZHZjtip2Zcg2LfZjtmK2ZHZkNio2Y7YqdmL25Y="},
  {"q":28647,"lesson":2736,"f":"opt","oid":1596546,"md5_old":"8277bd732423489fea784526730632f4","md5_new":"3cf6290c7c5027cb8fba65a903479a28","at":9,"len":31,"b":"2bHYsduh2YPZjtio2Y/ZiNin2ZIg2YHZkNmK2YfZjtinINio2ZDYs9uh2YXZkCDZsdmE2YTZkdmO2YfZkCDZhdmO2Kzbodix2ZzZidmw2YfZjtinINmI2Y7ZhdmP2LHbodiz2Y7Zidmw2YfZjtin2ZPbmg=="},
  {"q":28647,"lesson":2736,"f":"ex","oid":null,"md5_old":"9ad39750611f5f158bafacb85157911b","md5_new":"feb7d44dc532557441fb5a7e578b6ea9","at":58,"len":31,"b":"2bHYsduh2YPZjtio2Y/ZiNin2ZIg2YHZkNmK2YfZjtinINio2ZDYs9uh2YXZkCDZsdmE2YTZkdmO2YfZkCDZhdmO2Kzbodix2ZzZidmw2YfZjtinINmI2Y7ZhdmP2LHbodiz2Y7Zidmw2YfZjtin2ZPbmg=="},
  {"q":28652,"lesson":2737,"f":"opt","oid":1596559,"md5_old":"d876362b301c0165b435ecdbdd91c36b","md5_new":"4f6ace6c523920d0f1e3aaa38f985e9e","at":4,"len":16,"b":"2ZHZkNmKINi52Y7YqNuh2K/ZjyDZsdmE2YTZkdmO"},
  {"q":28652,"lesson":2737,"f":"opt","oid":1596560,"md5_old":"80091679ac8d9aa5aa695ee4cc77bcf7","md5_new":"c8e6370457498035a96cf70ba06b1b93","at":6,"len":23,"b":"2ZHZjtmF2Y4g2KHZjtin2K/ZjtmF2Y4g2bHZhNuh2KPZjtiz26HZhdmO2KfZk9ih2Y4g2YPZj9mE2ZHZjtmH2Y7Ypw=="},
  {"q":28652,"lesson":2737,"f":"opt","oid":1596561,"md5_old":"85fab261448e29524a422d953edb4af9","md5_new":"79c7875da3e7520636ccda21d68b5451","at":1,"len":23,"b":"2YrZjtmw2ZPYo9mO2YrZkdmP2YfZjtinINmx2YTZhtmR2Y7Zhduh2YTZjyDZsdiv26HYrtmP2YTZj9mI2KfZkiDZhdmO2LPZjtmw2YPZkNmG2Y7Zg9mP2YXboSDZhNmO2Kcg2YrZjtit26HYt9mQ2YXZjtmG2ZHZjtmD2Y/ZhduhINiz2Y/ZhNmO2YrbodmF2Y7ZsNmG2Y8g2YjZjtis2Y/ZhtmP2YjYr9mP2YfZj9ulINmI2Y7Zh9mP2YXboSDZhNmO2Kcg2YrZjti026HYudmP2LHZj9mI2YbZjg=="},
  {"q":28652,"lesson":2737,"f":"ex","oid":null,"md5_old":"2f524999a7d64421f57121da20c8bb0a","md5_new":"0fc7aab5d594560302a2a080f284a167","at":36,"len":38,"b":"2YTZjtiq2ZAg2KfZhNmG2Y7ZkdmF2ZLZhNmO2KnZjzog77S/2YrZjtmw2ZPYo9mO2YrZkdmP2YfZjtinINmx2YTZhtmR2Y7Zhduh2YTZjyDZsdiv26HYrtmP2YTZj9mI2KfZkiDZhdmO2LPZjtmw2YPZkNmG2Y7Zg9mP2YXboSDZhNmO2Kcg2YrZjtit26HYt9mQ2YXZjtmG2ZHZjtmD2Y/ZhduhINiz2Y/ZhNmO2YrbodmF2Y7ZsNmG2Y8g2YjZjtis2Y/ZhtmP2YjYr9mP2YfZj9ulINmI2Y7Zh9mP2YXboSDZhNmO2Kcg2YrZjti026HYudmP2LHZj9mI2YbZjg=="},
  {"q":28657,"lesson":2738,"f":"opt","oid":1596574,"md5_old":"a0282cd576eebfd2fe3830d324651548","md5_new":"6145439b04d482abf5361b70df25f152","at":1,"len":27,"b":"2LHZjtio2ZHZkCDZh9mO2KjboSDZhNmQ2Yog2YXZkNmGINmE2ZHZjtiv2Y/ZhtmD2Y4g2LDZj9ix2ZHZkNmK2ZHZjtip2Zcg2LfZjtmK2ZHZkNio2Y7YqdmL25Y="},
  {"q":28657,"lesson":2738,"f":"opt","oid":1596575,"md5_old":"75df26001fee3428a07a60438babe2e6","md5_new":"4f6ace6c523920d0f1e3aaa38f985e9e","at":1,"len":23,"b":"2KXZkNmG2ZHZkNmKINi52Y7YqNuh2K/ZjyDZsdmE2YTZkdmO2YfZkA=="},
  {"q":28657,"lesson":2738,"f":"opt","oid":1596576,"md5_old":"bfccceb04d7490ac93eef5bab936ff7e","md5_new":"2f71c1984b643b6af9e7633e58214e28","at":1,"len":27,"b":"2KjZkNiz26HZhdmQINmx2YTZhNmR2Y7Zh9mQINmF2Y7YrNuh2LHZnNmJ2bDZh9mO2Kcg2YjZjtmF2Y/Ysduh2LPZjtmJ2bDZh9mO2KfZk9ua"},
  {"q":28657,"lesson":2738,"f":"ex","oid":null,"md5_old":"127c0a09b9b8e0f1cefe41af7bf3dda1","md5_new":"c9aca30fb86fe6652500dc89114eaaaa","at":51,"len":23,"b":"2KXZkNmG2ZHZkNmKINi52Y7YqNuh2K/ZjyDZsdmE2YTZkdmO2YfZkA=="}
]$kf$::jsonb)
             as x(q bigint, lesson bigint, f text, oid bigint, md5_old text, md5_new text, at int, len int, b text)
  loop
    if not exists (select 1 from items i join questions x on x.quiz_id = i.quiz_id where i.lesson_id = r.lesson and x.id = r.q) then
      raise exception 'السؤال % ليس من الكتاب % — لا يُكتب شيء', r.q, r.lesson; end if;
    if r.f = 'stem' then select x.body into b from questions x where x.id = r.q for update;
    elsif r.f = 'opt' then select o.body into b from options o where o.id = r.oid and o.question_id = r.q for update;
    elsif r.f = 'ex' then select k.explanation into b from question_keys k where k.question_id = r.q for update;
    else raise exception 'حقلٌ لا يُعرف: %', r.f; end if;
    if not found then raise exception 'السؤال % (%) لا يوجد', r.q, r.f; end if;
    if md5(b) = r.md5_new then sq := sq + 1; continue; end if;
    if md5(b) is distinct from r.md5_old then
      raise exception 'السؤال % (% %): نصُّه تغيّر منذ التجربة — لا يُكتب شيء', r.q, r.f, r.oid; end if;
    b := overlay(b placing convert_from(decode(r.b, 'base64'), 'UTF8') from r.at + 1 for r.len);
    if md5(b) <> r.md5_new then raise exception 'السؤال % (%): الناتجُ غيرُ ما قِيس — لا يُكتب شيء', r.q, r.f; end if;
    if r.f = 'stem' then update questions set body = b where id = r.q;
    elsif r.f = 'opt' then update options set body = b where id = r.oid;
    else update question_keys set explanation = b where question_id = r.q; end if;
    nq := nq + 1;
  end loop;

  select string_agg(x, ' · ') into v_bad from (
    select qt.lesson_id || ' س' || qt.qid || ': «' || left(qt.f, 50) || '»' x from (
      select i.lesson_id, x.id qid, f.f,
             ' ' || btrim(regexp_replace(translate(regexp_replace(normalize(library_book_text(i.quiz_id), NFC), '[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]', '', 'g'), 'ٱأإآى', 'ااااي'), '[^ء-ي]+', ' ', 'g')) || ' ' nb,
             btrim(regexp_replace(translate(regexp_replace(normalize(f.f, NFC), '[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]', '', 'g'), 'ٱأإآى', 'ااااي'), '[^ء-ي]+', ' ', 'g')) p
        from items i join questions x on x.quiz_id = i.quiz_id and x.retired_at is null
        join question_keys kk on kk.question_id = x.id
        cross join lateral regexp_matches(coalesce(kk.explanation, ''), '«([^»]+)»', 'g') m
        cross join lateral regexp_split_to_table(m[1], '…') f(f)
       where i.lesson_id = any(v_ids)) qt
     where length(qt.p) > 3 and strpos(qt.nb, ' ' || qt.p || ' ') = 0
    union all
    select i.lesson_id || ' س' || x.id || ' آيةٌ ليست بنصّ المجمع: ﴿' || left(m[1], 40) || '﴾'
      from items i join questions x on x.quiz_id = i.quiz_id and x.retired_at is null
      cross join lateral (select x.body t union all select o.body from options o where o.question_id = x.id
                          union all select k.explanation from question_keys k where k.question_id = x.id) f
      cross join lateral regexp_matches(coalesce(f.t, ''), '﴿([^﴾]*)﴾', 'g') m
     where i.lesson_id = any(v_ids) and md5(m[1]) <> all(v_ok)
    union all
    select 'نسخةٌ قديمة في اختبار ' || i.lesson_id from passages p join items i on i.quiz_id = p.quiz_id
     where i.lesson_id = any(v_ids) and p.body is not null
  ) g;
  if v_bad is not null then raise exception 'لا يُكتب شيء: %', v_bad; end if;
  raise notice '395 · الجزء 1: كُتب % كتاباً (ومن قبل %) · و% حقلاً في الأسئلة (ومن قبل %)', nb, sb, nq, sq;
end $do$;

-- ── الجزء 2 من 7: الكتب 2740 · 2741 · 2742 · 2743 · 2744 · 2745 ──
do $do$
declare
  r record; e record; b text; nb int := 0; sb int := 0; nq int := 0; sq int := 0; v_bad text;
  v_ids constant bigint[] := array[2740,2741,2742,2743,2744,2745];
  v_qids constant bigint[] := array[28667,28668,28669,28670,28671,28673,28677,28682,28687,28693]::bigint[];
  v_ok constant text[] := array['a7366a09f426287be8ca3960254d9453','456ac5ed6a6380ebb01bf884350e4761','8fc14e2fe73ffc43a118d86722fa9792','6264258a223fe5070a4868b2a80e695d','64cb8f48e92e673c12ba424ba090852b','b8954388a9350aadc859079cfdb089d4','21c69d8ec0179d4e02f6edbe65677a49','11dd532df1db3769aa80f28c0a52ede9','97f0f81d353d7695863d783dc15606ed','8773a0968d0543f3f6a883b09a1523d0','645b982ccfeed43c99f146d824d5b8e7','41721ba79ade1474bd644f46a0666336','1a0b0ec7f4f498350bb86630d41573a7','7486e504321d14f16dd3d33d7254cd88','2731c9403f39e1e410da55add4c7acf0','01d0b5a39749eab2bee6fb11f17d087b'];
begin
  if exists (select 1 from items i join questions x on x.quiz_id = i.quiz_id and x.retired_at is null
              where i.lesson_id = any(v_ids) and x.kind in ('sentence','judge')) then
    raise exception 'في أحد الكتب سؤالُ ضغطٍ أو حكم — لا يُكتب شيء'; end if;
  if exists (select 1 from answers a where a.question_id = any(v_qids)) then
    raise exception 'على سؤالٍ يُعدَّل إجاباتٌ — لا يُكتب شيء'; end if;
  if (select count(*) from questions x where x.id = any(v_qids) and x.retired_at is null) <> cardinality(v_qids) then
    raise exception 'سؤالٌ يُعدَّل لا يوجد أو متقاعد — لا يُكتب شيء'; end if;

  for r in select * from jsonb_to_recordset($kf$[
  {"item":5342,"lesson":2740,"md5_old":"9881eaf98b3f03903dff560ba586d6bf","md5_new":"8a9d88a7d59ca492743c05d1e535ae87","edits":[{"at":176,"len":152,"b":"2KfZktmE2YTZjtmR2YDZh9mPINiq2Y7YudmO2KfZktmE2Y7ZidmSOiDvtL/ZitmO2bDYstmO2YPZjtix2ZDZitmR2Y7Yp9mTINil2ZDZhtmR2Y7YpyDZhtmP2KjZjti02ZHZkNix2Y/Zg9mOINio2ZDYutmP2YTZjtmw2YXZjSDZsdiz26HZhdmP2YfZj9ulINmK2Y7Yrduh2YrZjtmJ2bAg2YTZjtmF26Eg2YbZjtis26HYudmO2YQg2YTZkdmO2YfZj9ulINmF2ZDZhiDZgtmO2KjbodmE2Y8g2LPZjtmF2ZDZitmR2ZfYp++0viBb2YXZjtix2ZLZitmO2YXZjjogN10uCgrZgtmO2KfZktmE2Y46IO+0v9mD2Y7YsNmO2bDZhNmQ2YPZjiDZsdmE2YTZkdmO2YfZjyDZitmO2YHbodi52Y7ZhNmPINmF2Y7YpyDZitmO2LTZjtin2ZPYodmP77S+IFvYotmE2ZAg2LnZkNmF2ZLYsdmO2KfZktmG2Y46IDQwXS4KCtij2Y7ZhdmO2LHZjtmH2Y8g2KfZktmE2YTZjtmR2YDZh9mPINij2Y7ZhtmSINmK2Y7YsNmS2YPZj9ix2Y7Zh9mPINmD2Y7Yq9mQ2YrZktix2YvYp9mSINmI2Y7ZitmP2LPZjtio2ZDZkdit2Y7Zh9mP"}]},
  {"item":5343,"lesson":2741,"md5_old":"7b561a8290ec6915d1dc0d2107e84885","md5_new":"e2823ace1b9a2a87d60f7694e9dd681d","edits":[{"at":340,"len":0,"b":"INil2ZDZhtmR2ZDZiiDZg9mP2YbYqtmPINmF2ZDZhtmOINmx2YTYuNmR2Y7ZsNmE2ZDZhdmQ2YrZhtmO"}]},
  {"item":5344,"lesson":2742,"md5_old":"9a61b47310ad9c09b27bdd931178bde2","md5_new":"0c90161dfa86d97d72f23335b6974554","edits":[{"at":57,"len":32,"b":"INin2ZLZhNmE2Y7ZkdmA2YfZjyDZhNmQ2YbZj9mI2ZLYrdmNOiDvtL/ZiNmO2bHYtduh2YbZjti52ZAg2bHZhNuh2YHZj9mE26HZg9mOINio2ZDYo9mO2LnbodmK2Y/ZhtmQ2YbZjtinINmI2Y7ZiNmO2K3bodmK"}]},
  {"item":5345,"lesson":2743,"md5_old":"06042bc89227b1c78777bdbfd52dd47d","md5_new":"2fa06a86ba340d8cfdff5997954004a7","edits":[{"at":90,"len":0,"b":"INmF2Y7YpyDZhNmO2YPZj9mFINmF2ZHZkNmG26Eg2KXZkNmE2Y7ZsNmH2Y0g2LrZjtmK26HYsdmP2YfZj9ul2ZPblg=="}]},
  {"item":5347,"lesson":2745,"md5_old":"1b79fd7001a7f0a97e7c180ddd40d709","md5_new":"46e990ccaf5399dff6c6821e8bcee9a2","edits":[{"at":223,"len":29,"b":"INmG2Y/ZiNmS2K3ZjDog77S/2bHYsduh2YPZjtio2Y/ZiNin2ZIg2YHZkNmK2YfZjtinINio2ZDYs9uh2YXZkCDZsdmE2YTZkdmO2YfZkCDZhdmO2Kzbodix2ZzZidmw2YfZjtinINmI2Y7ZhdmP2LHbodiz2Y7Zidmw2YfZjtin2ZPbmg=="}]}
]$kf$::jsonb)
             as x(item bigint, lesson bigint, md5_old text, md5_new text, edits jsonb)
  loop
    select i.body into b from items i where i.id = r.item and i.lesson_id = r.lesson and i.kind = 'text' for update;
    if not found then raise exception 'المادّة % (الدرس %) لا توجد', r.item, r.lesson; end if;
    if md5(b) = r.md5_new then sb := sb + 1; continue; end if;
    if md5(b) is distinct from r.md5_old then
      raise exception 'المادّة % (الدرس %): نصُّها تغيّر منذ التجربة — لا يُكتب شيء', r.item, r.lesson; end if;
    for e in select (x->>'at')::int as at, (x->>'len')::int as len, convert_from(decode(x->>'b', 'base64'), 'UTF8') as t
               from jsonb_array_elements(r.edits) x order by (x->>'at')::int desc
    loop
      b := overlay(b placing e.t from e.at + 1 for e.len);
    end loop;
    if md5(b) <> r.md5_new then raise exception 'المادّة % (الدرس %): الناتجُ غيرُ ما قِيس — لا يُكتب شيء', r.item, r.lesson; end if;
    update items set body = b where id = r.item;
    nb := nb + 1;
  end loop;

  for r in select * from jsonb_to_recordset($kf$[
  {"q":28667,"lesson":2740,"f":"opt","oid":1596604,"md5_old":"9692dac110ae9d4c1bc8359b6eaf6873","md5_new":"db3a53a228683e0e887e13f732f42f76","at":1,"len":21,"b":"2YjZjtmx2LXbodmG2Y7YudmQINmx2YTbodmB2Y/ZhNuh2YPZjiDYqNmQ2KPZjti526HZitmP2YbZkNmG2Y7YpyDZiNmO2YjZjtit26HZitmQ2YbZjtin"},
  {"q":28667,"lesson":2740,"f":"opt","oid":1596605,"md5_old":"b21660a016534ded82f1672499c50a11","md5_new":"01fba48808c3893e2bfe65d37f967272","at":1,"len":30,"b":"2YrZjtmw2YLZjtmI26HZhdmQINmx2Lnbodio2Y/Yr9mP2YjYp9mSINmx2YTZhNmR2Y7Zh9mOINmF2Y7YpyDZhNmO2YPZj9mFINmF2ZHZkNmG26Eg2KXZkNmE2Y7ZsNmH2Y0g2LrZjtmK26HYsdmP2YfZj9ul25Y="},
  {"q":28667,"lesson":2740,"f":"opt","oid":1596606,"md5_old":"a0282cd576eebfd2fe3830d324651548","md5_new":"6145439b04d482abf5361b70df25f152","at":1,"len":27,"b":"2LHZjtio2ZHZkCDZh9mO2KjboSDZhNmQ2Yog2YXZkNmGINmE2ZHZjtiv2Y/ZhtmD2Y4g2LDZj9ix2ZHZkNmK2ZHZjtip2Zcg2LfZjtmK2ZHZkNio2Y7YqdmL25Y="},
  {"q":28667,"lesson":2740,"f":"ex","oid":null,"md5_old":"9e3672c8758d626121b305c474364ecf","md5_new":"63fa0a3f7bdbc97ab5c94866242e3c83","at":51,"len":27,"b":"2LHZjtio2ZHZkCDZh9mO2KjboSDZhNmQ2Yog2YXZkNmGINmE2ZHZjtiv2Y/ZhtmD2Y4g2LDZj9ix2ZHZkNmK2ZHZjtip2Zcg2LfZjtmK2ZHZkNio2Y7YqdmL25Y="},
  {"q":28668,"lesson":2740,"f":"ex","oid":null,"md5_old":"ec2551373b2f3676f29f4196b8732c43","md5_new":"b644b1939ed3cb22ff57e5c9f3565637","at":29,"len":45,"b":"2YTZjiDYp9mE2YTZjtmR2YfZjyDYqtmO2LnZjtin2YTZjtmJOiDvtL/ZitmO2bDYstmO2YPZjtix2ZDZitmR2Y7Yp9mTINil2ZDZhtmR2Y7YpyDZhtmP2KjZjti02ZHZkNix2Y/Zg9mOINio2ZDYutmP2YTZjtmw2YXZjSDZsdiz26HZhdmP2YfZj9ulINmK2Y7Yrduh2YrZjtmJ2bAg2YTZjtmF26Eg2YbZjtis26HYudmO2YQg2YTZkdmO2YfZj9ulINmF2ZDZhiDZgtmO2KjbodmE2Y8g2LPZjtmF2ZDZitmR2ZfYp++0vg=="},
  {"q":28669,"lesson":2740,"f":"stem","oid":null,"md5_old":"17cdf583e4b9154f169944f5d29a07b6","md5_new":"29b1f2960726bb3b4644d98c96ce46f9","at":54,"len":24,"b":"2KjZkNmF2Y7Yp9iw2Y7YpyDYo9mO2YXZjtix2Y7Zh9mPINin2YTZhNmO2ZHZh9mP"},
  {"q":28669,"lesson":2740,"f":"opt","oid":1596610,"md5_old":"cfb0fe7c79de1276a285f0f02115c219","md5_new":"4e9ce6f3f3aa7fc4b3adde89f8478ddb","at":0,"len":23,"b":"2KPZjtmG2ZIg2YrZjtit2ZLYstmO2YbZjiDZiNmO2YTZjtinINmK2Y/YtdmO2K/ZkNmR2YLZjg=="},
  {"q":28669,"lesson":2740,"f":"opt","oid":1596611,"md5_old":"71d9970f0418a31454c8de695e595475","md5_new":"ee8206f4e71cc5abd87febb132295f2a","at":0,"len":16,"b":"2KPZjtmG2ZIg2YrZj9iz2Y7Yp9mB2ZDYsdmOINio2Y7YudmQ2YrYr9in2Ys="},
  {"q":28669,"lesson":2740,"f":"opt","oid":1596612,"md5_old":"257a50a89a00b144d2efeebc45158d80","md5_new":"6872109d3f6acf3b2ff25e7fc8af2a78","at":0,"len":32,"b":"2KPZjtmG2ZIg2YrZjtiw2ZLZg9mP2LHZjtmH2Y8g2YPZjtir2ZDZitix2KfZiyDZiNmO2YrZj9iz2Y7YqNmQ2ZHYrdmO2YfZjw=="},
  {"q":28669,"lesson":2740,"f":"ex","oid":null,"md5_old":"643d9991d0798c71d5cd82570eebc0af","md5_new":"abda25c2693975fa76fcaaf62efc05cd","at":32,"len":74,"b":"OiDCq9ij2Y7ZhdmO2LHZjtmH2Y8g2KfZhNmE2Y7ZkdmH2Y8g2KPZjtmG2ZIg2YrZjtiw2ZLZg9mP2LHZjtmH2Y8g2YPZjtir2ZDZitix2KfZiyDZiNmO2YrZj9iz2Y7YqNmQ2ZHYrdmO2YfZjw=="},
  {"q":28670,"lesson":2740,"f":"opt","oid":1596615,"md5_old":"b1d3dc43ca6430a6e0fd448aaec8eef2","md5_new":"f6fa7091d9465d2395d985cef095f556","at":0,"len":34,"b":"2KPZjtmF2Y7YsdmO2YfZjyDYp9mE2YTZjtmR2YfZjyDYo9mO2YbZkiDZitmO2LDZktmD2Y/YsdmO2YfZjyDZg9mO2KvZkNmK2LHYp9mL"},
  {"q":28670,"lesson":2740,"f":"ex","oid":null,"md5_old":"4fd139c3af8d1a96e2220eac8559b6e6","md5_new":"4c4a8d70be9bd3b8251e5bf9b154fb4e","at":25,"len":108,"b":"OiDCq9iv2Y7YudmO2Kcg2LLZjtmD2Y7YsdmQ2YrZjtmR2Kcg2LHZjtio2Y7ZkdmH2Y8g2KjZkNi12ZDYr9mS2YLZjS7Cu9iMINir2Y/ZhdmO2ZEg2KjZj9i02ZDZkdix2Y4g2KjZkNin2YTZktmI2Y7ZhNmO2K/ZkCDYp9mE2LXZjtmR2KfZhNmQ2K3ZkNiMINir2Y/ZhdmO2ZEg2KPZjtmF2Y7YsdmO2YfZjyDYp9mE2YTZjtmR2YfZjyDYo9mO2YbZkiDZitmO2LDZktmD2Y/YsdmO2YfZjyDZg9mO2KvZkNmK2LHYp9mL"},
  {"q":28671,"lesson":2740,"f":"ex","oid":null,"md5_old":"bd9e50ed2250296e946d2c92df62a3f9","md5_new":"d69971a10e6f9b26bc8e26008cf0fd09","at":85,"len":30,"b":"2YPZjtiw2Y7ZsNmE2ZDZg9mOINmx2YTZhNmR2Y7Zh9mPINmK2Y7Zgduh2LnZjtmE2Y8g2YXZjtinINmK2Y7YtNmO2KfZk9ih2Y8="},
  {"q":28673,"lesson":2741,"f":"opt","oid":1596622,"md5_old":"ff4346cb385fab4b1b15817c2d4054ce","md5_new":"5faf2b65f628c7bdebf420ebc2243c4f","at":1,"len":20,"b":"2KXZkNiw26Eg2K/Zjtiu2Y7ZhNmP2YjYp9mSINi52Y7ZhNmO2YrbodmH2ZAg2YHZjtmC2Y7Yp9mE2Y/ZiNin2ZIg2LPZjtmE2Y7ZsNmF2ZfYp9uW"},
  {"q":28673,"lesson":2741,"f":"opt","oid":1596623,"md5_old":"fc5c593af99cf96b34f043f967631e72","md5_new":"db3a53a228683e0e887e13f732f42f76","at":1,"len":35,"b":"2YjZjtmx2LXbodmG2Y7YudmQINmx2YTbodmB2Y/ZhNuh2YPZjiDYqNmQ2KPZjti526HZitmP2YbZkNmG2Y7YpyDZiNmO2YjZjtit26HZitmQ2YbZjtin"},
  {"q":28673,"lesson":2741,"f":"opt","oid":1596624,"md5_old":"53db3d88eb2cb629093147366fb409b1","md5_new":"dc233fbdf9955afbd229d9c097b7d924","at":1,"len":39,"b":"2YHZjtmG2Y7Yp9iv2Y7ZidmwINmB2ZDZiiDZsdmE2LjZkdmP2YTZj9mF2Y7ZsNiq2ZAg2KPZjtmGINmE2ZHZjtin2ZMg2KXZkNmE2Y7ZsNmH2Y4g2KXZkNmE2ZHZjtin2ZMg2KPZjtmG2KrZjiDYs9mP2Kjbodit2Y7ZsNmG2Y7Zg9mOINil2ZDZhtmR2ZDZiiDZg9mP2YbYqtmPINmF2ZDZhtmOINmx2YTYuNmR2Y7ZsNmE2ZDZhdmQ2YrZhtmO"},
  {"q":28673,"lesson":2741,"f":"ex","oid":null,"md5_old":"aa0544405342e33d72cbb1ff2ab58940","md5_new":"d484a4709cb4221c4565bf8972b6dba5","at":36,"len":45,"b":"2YTZjiDYp9mE2YTZjtmR2YfZjyDYqtmO2LnZjtin2YTZjtmJINi52Y7ZhtmSINmK2Y/ZiNmG2Y/Ys9mOOiDvtL/ZgdmO2YbZjtin2K/ZjtmJ2bAg2YHZkNmKINmx2YTYuNmR2Y/ZhNmP2YXZjtmw2KrZkCDYo9mO2YYg2YTZkdmO2KfZkyDYpdmQ2YTZjtmw2YfZjiDYpdmQ2YTZkdmO2KfZkyDYo9mO2YbYqtmOINiz2Y/YqNuh2K3Zjtmw2YbZjtmD2Y4g2KXZkNmG2ZHZkNmKINmD2Y/Zhtiq2Y8g2YXZkNmG2Y4g2bHZhNi42ZHZjtmw2YTZkNmF2ZDZitmG2Y4="},
  {"q":28677,"lesson":2742,"f":"opt","oid":1596634,"md5_old":"b21660a016534ded82f1672499c50a11","md5_new":"01fba48808c3893e2bfe65d37f967272","at":1,"len":30,"b":"2YrZjtmw2YLZjtmI26HZhdmQINmx2Lnbodio2Y/Yr9mP2YjYp9mSINmx2YTZhNmR2Y7Zh9mOINmF2Y7YpyDZhNmO2YPZj9mFINmF2ZHZkNmG26Eg2KXZkNmE2Y7ZsNmH2Y0g2LrZjtmK26HYsdmP2YfZj9ul25Y="},
  {"q":28677,"lesson":2742,"f":"opt","oid":1596635,"md5_old":"75df26001fee3428a07a60438babe2e6","md5_new":"4f6ace6c523920d0f1e3aaa38f985e9e","at":1,"len":23,"b":"2KXZkNmG2ZHZkNmKINi52Y7YqNuh2K/ZjyDZsdmE2YTZkdmO2YfZkA=="},
  {"q":28677,"lesson":2742,"f":"opt","oid":1596636,"md5_old":"fc5c593af99cf96b34f043f967631e72","md5_new":"db3a53a228683e0e887e13f732f42f76","at":1,"len":35,"b":"2YjZjtmx2LXbodmG2Y7YudmQINmx2YTbodmB2Y/ZhNuh2YPZjiDYqNmQ2KPZjti526HZitmP2YbZkNmG2Y7YpyDZiNmO2YjZjtit26HZitmQ2YbZjtin"},
  {"q":28677,"lesson":2742,"f":"ex","oid":null,"md5_old":"495a33f02fc1aedd961f34ffcfbf22c9","md5_new":"3de19362365d81833bdf684cbae506b0","at":34,"len":41,"b":"2YTZjiDYp9mE2YTZjtmR2YfZjyDZhNmQ2YbZj9mI2K3ZjTog77S/2YjZjtmx2LXbodmG2Y7YudmQINmx2YTbodmB2Y/ZhNuh2YPZjiDYqNmQ2KPZjti526HZitmP2YbZkNmG2Y7YpyDZiNmO2YjZjtit26HZitmQ2YbZjtin"},
  {"q":28682,"lesson":2743,"f":"opt","oid":1596649,"md5_old":"bfccceb04d7490ac93eef5bab936ff7e","md5_new":"2f71c1984b643b6af9e7633e58214e28","at":1,"len":27,"b":"2KjZkNiz26HZhdmQINmx2YTZhNmR2Y7Zh9mQINmF2Y7YrNuh2LHZnNmJ2bDZh9mO2Kcg2YjZjtmF2Y/Ysduh2LPZjtmJ2bDZh9mO2KfZk9ua"},
  {"q":28682,"lesson":2743,"f":"opt","oid":1596650,"md5_old":"b21660a016534ded82f1672499c50a11","md5_new":"6e6a6a4ecca198977ee757c9ec4939f7","at":1,"len":30,"b":"2YrZjtmw2YLZjtmI26HZhdmQINmx2Lnbodio2Y/Yr9mP2YjYp9mSINmx2YTZhNmR2Y7Zh9mOINmF2Y7YpyDZhNmO2YPZj9mFINmF2ZHZkNmG26Eg2KXZkNmE2Y7ZsNmH2Y0g2LrZjtmK26HYsdmP2YfZj9ul2ZPblg=="},
  {"q":28682,"lesson":2743,"f":"opt","oid":1596651,"md5_old":"05d47f0c2797fa7982eb335bc4620154","md5_new":"2fff533ce4c151d3d6f11c42bf1c34d7","at":1,"len":26,"b":"2YjZjtmF2Y7YpyDYqtmQ2YTbodmD2Y4g2KjZkNmK2Y7ZhdmQ2YrZhtmQ2YPZjiDZitmO2bDZhdmP2YjYs9mO2YnZsA=="},
  {"q":28682,"lesson":2743,"f":"ex","oid":null,"md5_old":"c046b133763aff6f4b9b71291a9aa41c","md5_new":"b792eab7577de080eead9bfd657c46b7","at":41,"len":30,"b":"2YrZjtmw2YLZjtmI26HZhdmQINmx2Lnbodio2Y/Yr9mP2YjYp9mSINmx2YTZhNmR2Y7Zh9mOINmF2Y7YpyDZhNmO2YPZj9mFINmF2ZHZkNmG26Eg2KXZkNmE2Y7ZsNmH2Y0g2LrZjtmK26HYsdmP2YfZj9ul2ZPblg=="},
  {"q":28687,"lesson":2744,"f":"opt","oid":1596664,"md5_old":"56e9dd3b5dd2598a3a495242ada69b63","md5_new":"74be1b301ebedf4eb5884499378e894b","at":1,"len":39,"b":"2KrZjtix26HZhdmQ2YrZh9mQ2YUg2KjZkNit2ZDYrNmO2KfYsdmO2KnZliDZhdmR2ZDZhiDYs9mQ2KzZkdmQ2YrZhNmW"},
  {"q":28687,"lesson":2744,"f":"opt","oid":1596665,"md5_old":"202e21a7f86ca5183721b5453658ea9c","md5_new":"ed18f215a64fa7923bef2e92ad862194","at":1,"len":48,"b":"2YjZjtij2Y7Zhtui2KjZjtiq26HZhtmO2Kcg2LnZjtmE2Y7Zituh2YfZkCDYtNmO2KzZjtix2Y7YqdmXINmF2ZHZkNmGINmK2Y7Zgtuh2LfZkNmK2YbZlg=="},
  {"q":28687,"lesson":2744,"f":"opt","oid":1596666,"md5_old":"ae3f61d9709170e6798d0a024aa0059b","md5_new":"c8e6370457498035a96cf70ba06b1b93","at":1,"len":39,"b":"2YjZjti52Y7ZhNmR2Y7ZhdmOINih2Y7Yp9iv2Y7ZhdmOINmx2YTbodij2Y7Ys9uh2YXZjtin2ZPYodmOINmD2Y/ZhNmR2Y7Zh9mO2Kc="},
  {"q":28687,"lesson":2744,"f":"ex","oid":null,"md5_old":"3f7d6d397de362167a244deda26a2c0c","md5_new":"9590ecddde192567b16e03b04c055107","at":59,"len":39,"b":"2YjZjti52Y7ZhNmR2Y7ZhdmOINih2Y7Yp9iv2Y7ZhdmOINmx2YTbodij2Y7Ys9uh2YXZjtin2ZPYodmOINmD2Y/ZhNmR2Y7Zh9mO2Kc="},
  {"q":28693,"lesson":2745,"f":"opt","oid":1596682,"md5_old":"e8b6f5e15df8022e4244ee9d877dddb3","md5_new":"544c7267d244c52c44d6c07d00c58472","at":1,"len":25,"b":"2YrZjtmw2ZPYo9mO2YrZkdmP2YfZjtinINmx2YTZhtmR2Y7Zhduh2YTZjyDZsdiv26HYrtmP2YTZj9mI2KfZkiDZhdmO2LPZjtmw2YPZkNmG2Y7Zg9mP2YXboQ=="},
  {"q":28693,"lesson":2745,"f":"opt","oid":1596683,"md5_old":"a0282cd576eebfd2fe3830d324651548","md5_new":"6145439b04d482abf5361b70df25f152","at":1,"len":27,"b":"2LHZjtio2ZHZkCDZh9mO2KjboSDZhNmQ2Yog2YXZkNmGINmE2ZHZjtiv2Y/ZhtmD2Y4g2LDZj9ix2ZHZkNmK2ZHZjtip2Zcg2LfZjtmK2ZHZkNio2Y7YqdmL25Y="},
  {"q":28693,"lesson":2745,"f":"opt","oid":1596684,"md5_old":"bfccceb04d7490ac93eef5bab936ff7e","md5_new":"7ab1d69b780b74f39ca400e8233d8249","at":1,"len":27,"b":"2bHYsduh2YPZjtio2Y/ZiNin2ZIg2YHZkNmK2YfZjtinINio2ZDYs9uh2YXZkCDZsdmE2YTZkdmO2YfZkCDZhdmO2Kzbodix2ZzZidmw2YfZjtinINmI2Y7ZhdmP2LHbodiz2Y7Zidmw2YfZjtin2ZPbmg=="},
  {"q":28693,"lesson":2745,"f":"ex","oid":null,"md5_old":"ce043cbc04b1df32e6e72784f9913162","md5_new":"1194645bfcc74c6219e76b0d7296c265","at":39,"len":33,"b":"2YTZjiDZhtmP2YjYrdmMOiDvtL/Zsdix26HZg9mO2KjZj9mI2KfZkiDZgdmQ2YrZh9mO2Kcg2KjZkNiz26HZhdmQINmx2YTZhNmR2Y7Zh9mQINmF2Y7YrNuh2LHZnNmJ2bDZh9mO2Kcg2YjZjtmF2Y/Ysduh2LPZjtmJ2bDZh9mO2KfZk9ua"}
]$kf$::jsonb)
             as x(q bigint, lesson bigint, f text, oid bigint, md5_old text, md5_new text, at int, len int, b text)
  loop
    if not exists (select 1 from items i join questions x on x.quiz_id = i.quiz_id where i.lesson_id = r.lesson and x.id = r.q) then
      raise exception 'السؤال % ليس من الكتاب % — لا يُكتب شيء', r.q, r.lesson; end if;
    if r.f = 'stem' then select x.body into b from questions x where x.id = r.q for update;
    elsif r.f = 'opt' then select o.body into b from options o where o.id = r.oid and o.question_id = r.q for update;
    elsif r.f = 'ex' then select k.explanation into b from question_keys k where k.question_id = r.q for update;
    else raise exception 'حقلٌ لا يُعرف: %', r.f; end if;
    if not found then raise exception 'السؤال % (%) لا يوجد', r.q, r.f; end if;
    if md5(b) = r.md5_new then sq := sq + 1; continue; end if;
    if md5(b) is distinct from r.md5_old then
      raise exception 'السؤال % (% %): نصُّه تغيّر منذ التجربة — لا يُكتب شيء', r.q, r.f, r.oid; end if;
    b := overlay(b placing convert_from(decode(r.b, 'base64'), 'UTF8') from r.at + 1 for r.len);
    if md5(b) <> r.md5_new then raise exception 'السؤال % (%): الناتجُ غيرُ ما قِيس — لا يُكتب شيء', r.q, r.f; end if;
    if r.f = 'stem' then update questions set body = b where id = r.q;
    elsif r.f = 'opt' then update options set body = b where id = r.oid;
    else update question_keys set explanation = b where question_id = r.q; end if;
    nq := nq + 1;
  end loop;

  select string_agg(x, ' · ') into v_bad from (
    select qt.lesson_id || ' س' || qt.qid || ': «' || left(qt.f, 50) || '»' x from (
      select i.lesson_id, x.id qid, f.f,
             ' ' || btrim(regexp_replace(translate(regexp_replace(normalize(library_book_text(i.quiz_id), NFC), '[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]', '', 'g'), 'ٱأإآى', 'ااااي'), '[^ء-ي]+', ' ', 'g')) || ' ' nb,
             btrim(regexp_replace(translate(regexp_replace(normalize(f.f, NFC), '[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]', '', 'g'), 'ٱأإآى', 'ااااي'), '[^ء-ي]+', ' ', 'g')) p
        from items i join questions x on x.quiz_id = i.quiz_id and x.retired_at is null
        join question_keys kk on kk.question_id = x.id
        cross join lateral regexp_matches(coalesce(kk.explanation, ''), '«([^»]+)»', 'g') m
        cross join lateral regexp_split_to_table(m[1], '…') f(f)
       where i.lesson_id = any(v_ids)) qt
     where length(qt.p) > 3 and strpos(qt.nb, ' ' || qt.p || ' ') = 0
    union all
    select i.lesson_id || ' س' || x.id || ' آيةٌ ليست بنصّ المجمع: ﴿' || left(m[1], 40) || '﴾'
      from items i join questions x on x.quiz_id = i.quiz_id and x.retired_at is null
      cross join lateral (select x.body t union all select o.body from options o where o.question_id = x.id
                          union all select k.explanation from question_keys k where k.question_id = x.id) f
      cross join lateral regexp_matches(coalesce(f.t, ''), '﴿([^﴾]*)﴾', 'g') m
     where i.lesson_id = any(v_ids) and md5(m[1]) <> all(v_ok)
    union all
    select 'نسخةٌ قديمة في اختبار ' || i.lesson_id from passages p join items i on i.quiz_id = p.quiz_id
     where i.lesson_id = any(v_ids) and p.body is not null
  ) g;
  if v_bad is not null then raise exception 'لا يُكتب شيء: %', v_bad; end if;
  raise notice '395 · الجزء 2: كُتب % كتاباً (ومن قبل %) · و% حقلاً في الأسئلة (ومن قبل %)', nb, sb, nq, sq;
end $do$;

-- ── الجزء 3 من 7: الكتب 2746 · 2747 · 2750 · 2751 · 2752 · 2753 · 2755 · 2756 · 2757 · 2759 · 2760 · 2761 ──
do $do$
declare
  r record; e record; b text; nb int := 0; sb int := 0; nq int := 0; sq int := 0; v_bad text;
  v_ids constant bigint[] := array[2746,2747,2750,2751,2752,2753,2755,2756,2757,2759,2760,2761];
  v_qids constant bigint[] := array[28698,28699,28700,28701,28703,28751,28781,28789,28799,28819,28820,28828,28829]::bigint[];
  v_ok constant text[] := array['37badc0120ef89697377451c8fa523f6','645b982ccfeed43c99f146d824d5b8e7','21c69d8ec0179d4e02f6edbe65677a49','2566ac07e25cb99ff395cdc0a15fd2ac','1a0b0ec7f4f498350bb86630d41573a7','c77c475fd99d6d0b93108cd4c1a8cb52','864993ce4f564cddcdbbc13044914f75','4cd31ea1c106982d87abd725df4b3844','2731c9403f39e1e410da55add4c7acf0'];
begin
  if exists (select 1 from items i join questions x on x.quiz_id = i.quiz_id and x.retired_at is null
              where i.lesson_id = any(v_ids) and x.kind in ('sentence','judge')) then
    raise exception 'في أحد الكتب سؤالُ ضغطٍ أو حكم — لا يُكتب شيء'; end if;
  if exists (select 1 from answers a where a.question_id = any(v_qids)) then
    raise exception 'على سؤالٍ يُعدَّل إجاباتٌ — لا يُكتب شيء'; end if;
  if (select count(*) from questions x where x.id = any(v_qids) and x.retired_at is null) <> cardinality(v_qids) then
    raise exception 'سؤالٌ يُعدَّل لا يوجد أو متقاعد — لا يُكتب شيء'; end if;

  for r in select * from jsonb_to_recordset($kf$[
  {"item":5348,"lesson":2746,"md5_old":"17fec5f18beb7a5669bed0e12fb6c0e6","md5_new":"8247b8a122eae8a25c45f1ec44a26b0e","edits":[{"at":221,"len":0,"b":"INi52Y7ZhtmSINmK2Y/ZiNmS2YbZj9iz2Y4="},{"at":354,"len":90,"b":"2YLZjtin2ZLZhNmOINin2ZLZhNmE2Y7ZkdmA2YfZjyDYqtmO2LnZjtin2ZLZhNmO2YnZkjoKCu+0v9mB2Y7Zsdiz26HYqtmO2KzZjtio26HZhtmO2Kcg2YTZjtmH2Y/bpSDZiNmO2YbZjtis2ZHZjtmK26HZhtmO2bDZh9mPINmF2ZDZhtmOINmx2YTbodi62Y7ZhdmR2ZDbmiDZiNmO2YPZjtiw2Y7ZsNmE2ZDZg9mOINmG2Y/ZgNuo2KzZkNmKINmx2YTbodmF2Y/YpNuh2YXZkNmG2ZDZitmG2Y7vtL4gW9in2ZLZhNmS2KPZjtmG2ZLYqNmQ2YrZjtin2ZLYodmQOiA4OF0="}]},
  {"item":5389,"lesson":2750,"md5_old":"058d8b9e2933de90648ccba646aa0838","md5_new":"9c22a2b9965e84a9dabcf9c15ee1f302","edits":[{"at":276,"len":0,"b":"2YjZjtij2Y7ZhdmR2Y7YpyDYudmO2KfYr9meINmB2Y7Yo9mP2YfbodmE2ZDZg9mP2YjYp9mSIA=="}]},
  {"item":5390,"lesson":2751,"md5_old":"c2366cc8b1fe8876f387a508b6abe36d","md5_new":"b5c0a96e37b0a49ac55aab32fc4676f8","edits":[{"at":377,"len":0,"b":"INil2ZDZhtmR2ZDZiiDZg9mP2YbYqtmPINmF2ZDZhtmOINmx2YTYuNmR2Y7ZsNmE2ZDZhdmQ2YrZhtmO"}]},
  {"item":5391,"lesson":2752,"md5_old":"a77081c5e785e51f74a0ca0df2ef201a","md5_new":"d33a8699215f016204cb002ec3f49942","edits":[{"at":122,"len":38,"b":"77S/2KjZjtmE2Y7ZidmwINmI2Y7ZhNmO2bDZg9mQ2YYg2YTZkdmQ2YrZjti326HZhdmO2KbZkNmG2ZHZjiDZgtmO2YTbodio2ZDZituW77S+IFvYp9mS2YTZktio2Y7ZgtmO2LHZjtip2ZA6IDI2MF0="}]},
  {"item":5392,"lesson":2753,"md5_old":"286e783b1eacc3ee5dd77a92ff276f40","md5_new":"cdc651be71e76c1f33e6f290fab7d0fe","edits":[{"at":365,"len":0,"b":"INil2ZDZhtmR2Y7Zg9mOINij2Y7Zhtiq2Y4g2bHZhNiz2ZHZjtmF2ZDZiti52Y8g2bHZhNuh2LnZjtmE2ZDZitmF2Y8="}]},
  {"item":5394,"lesson":2755,"md5_old":"3bf5498fa8ae6a198bfa969b564819cc","md5_new":"79cb6c1056020b02fe06942796e105aa","edits":[{"at":224,"len":0,"b":"2YPZj9mE2ZHZjtmF2Y7YpyDYr9mO2K7ZjtmE2Y4g2LnZjtmE2Y7Zituh2YfZjtinINiy2Y7Zg9mO2LHZkNmK2ZHZjtinINmx2YTbodmF2ZDYrduh2LHZjtin2KjZjiA="}]},
  {"item":5395,"lesson":2756,"md5_old":"9073fca09491fec176929276a9a9b108","md5_new":"1b6517ceac5368482247ba0ad53965b2","edits":[{"at":322,"len":0,"b":"INix2Y7YqNmR2Y7ZhtmO2Kcg2KrZjtmC2Y7YqNmR2Y7ZhNuhINmF2ZDZhtmR2Y7Yp9mT25Yg2KXZkNmG2ZHZjtmD2Y4g2KPZjtmG2KrZjiDZsdmE2LPZkdmO2YXZkNmK2LnZjyDZsdmE26HYudmO2YTZkNmK2YXZjw=="},{"at":427,"len":56,"b":""},{"at":603,"len":86,"b":""}]},
  {"item":5396,"lesson":2757,"md5_old":"feb5fe35397d7d327652d18ae264c945","md5_new":"de15b64dc48062a0852ea208be9afda1","edits":[{"at":106,"len":93,"b":"2KfZktmE2YTZjtmR2YfZjyDYqtmO2LnZjtin2ZLZhNmO2YnZkjog77S/2KXZkNiw26Eg2YLZjtin2YTZjiDZhNmO2YfZj9mF26Eg2KPZjtiu2Y/ZiNmH2Y/ZhduhINmH2Y/ZiNiv2Ywg2KPZjtmE2Y7YpyDYqtmO2KrZkdmO2YLZj9mI2YbZju+0viBb2KfZhNi02LnYsdin2KE6IDEyNF0uCgrZiNmO2YLZjtin2ZLZhNmOINmE2Y7Zh9mP2YXZkiDZh9mP2YjZktiv2Yw="}]},
  {"item":5398,"lesson":2759,"md5_old":"293a65a6d15b6129d0770c45958b0128","md5_new":"6051040151a01fe2fd811c9ea676fb26","edits":[{"at":215,"len":73,"b":""},{"at":355,"len":117,"b":"INin2ZLZhNmE2Y7ZkdmA2YfZjyDYqtmO2LnZjtin2ZLZhNmO2YnZkjog77S/2YHZjtmG2Y7Yp9iv2Y7Yqtuh2YfZjyDZsdmE26HZhdmO2YTZjtmw2ZPYptmQ2YPZjtip2Y8g2YjZjtmH2Y/ZiNmOINmC2Y7Yp9mT2KbZkNmF2Z4g2YrZj9i12Y7ZhNmR2ZDZiiDZgdmQ2Yog2bHZhNuh2YXZkNit26HYsdmO2KfYqNmQINij2Y7ZhtmR2Y4g2bHZhNmE2ZHZjtmH2Y4g2YrZj9io2Y7YtNmR2ZDYsdmP2YPZjiDYqNmQ2YrZjtit26HZitmO2YnZsO+0viBb2KLZhNmQINi52ZDZhdmS2LHZjtin2ZLZhtmOOiAzOV0uCgrYo9mO2YXZjtix2Y7Zh9mPINin2ZLZhNmE2Y7ZkdmA2YfZjyDYo9mO2YbZkiDZitmO2LDZktmD2Y/YsdmO2YfZjyDZg9mO2KvZkNmK2ZLYsdin2YvYjCDZiNmO2YrZj9iz2Y7YqNmQ2ZHYrdmO2YfZjyDYqNmQ2KfZktmE2ZLYudmO2LTZkNmK2ZDZkSDZiNmO2KfZktmE2ZLYpdmQ2KjZktmD2Y7Yp9mS2LE="}]},
  {"item":5399,"lesson":2760,"md5_old":"1ef6542dc2e52be2896a4734cbcb74ce","md5_new":"ea35e0bd08c687724fe1374048118f42","edits":[{"at":263,"len":48,"b":"2LbZjtin2ZLYrdmQ2YPYp9mLINmF2ZDZhtmSINmC2Y7ZiNmS2YTZkCDYp9mS2YTZktmG2Y7ZkdmF2ZLZhNmO2KnZkCDYp9mS2YTZktit2Y7Zg9mQ2YrZktmF2Y7YqdmQ"},{"at":426,"len":0,"b":"INmx2YTZkdmO2KrZkNmK2ZMg2KPZjtmG26HYudmO2YXbodiq2Y4g2LnZjtmE2Y7ZitmR2Y4g2YjZjti52Y7ZhNmO2YnZsCDZiNmO2bDZhNmQ2K/ZjtmK2ZHZjiDZiNmO2KPZjtmG26Eg2KPZjti526HZhdmO2YTZjiDYtdmO2bDZhNmQ2K3Zl9inINiq2Y7Ysduh2LbZjtmJ2bDZh9mPINmI2Y7Yo9mO2K/bodiu2ZDZhNuh2YbZkNmKINio2ZDYsdmO2K3bodmF2Y7YqtmQ2YPZjiDZgdmQ2Yog2LnZkNio2Y7Yp9iv2ZDZg9mOINmx2YTYtdmR2Y7ZsNmE2ZDYrdmQ2YrZhtmO"}]},
  {"item":5400,"lesson":2761,"md5_old":"0f651d7885f2d2e2c75168c3e44c914e","md5_new":"0e53b877da71cd49eded1b1171a871c8","edits":[{"at":202,"len":0,"b":"INi12Y7Yp9mS2YTZkNit2Yw="}]}
]$kf$::jsonb)
             as x(item bigint, lesson bigint, md5_old text, md5_new text, edits jsonb)
  loop
    select i.body into b from items i where i.id = r.item and i.lesson_id = r.lesson and i.kind = 'text' for update;
    if not found then raise exception 'المادّة % (الدرس %) لا توجد', r.item, r.lesson; end if;
    if md5(b) = r.md5_new then sb := sb + 1; continue; end if;
    if md5(b) is distinct from r.md5_old then
      raise exception 'المادّة % (الدرس %): نصُّها تغيّر منذ التجربة — لا يُكتب شيء', r.item, r.lesson; end if;
    for e in select (x->>'at')::int as at, (x->>'len')::int as len, convert_from(decode(x->>'b', 'base64'), 'UTF8') as t
               from jsonb_array_elements(r.edits) x order by (x->>'at')::int desc
    loop
      b := overlay(b placing e.t from e.at + 1 for e.len);
    end loop;
    if md5(b) <> r.md5_new then raise exception 'المادّة % (الدرس %): الناتجُ غيرُ ما قِيس — لا يُكتب شيء', r.item, r.lesson; end if;
    update items set body = b where id = r.item;
    nb := nb + 1;
  end loop;

  for r in select * from jsonb_to_recordset($kf$[
  {"q":28698,"lesson":2746,"f":"opt","oid":1596697,"md5_old":"06b571b18c6b53d4ced9ffa4d46d6825","md5_new":"a96954a92dd51265bb63afb55301e758","at":1,"len":35,"b":"2KXZkNmG2ZHZkNmKINiu2Y7ZsNmE2ZDZgtmP26Ig2KjZjti02Y7YsdmX2Kcg2YXZkdmQ2YYg2LfZkNmK2YbZlg=="},
  {"q":28698,"lesson":2746,"f":"opt","oid":1596698,"md5_old":"6861be24845faf5735203efb65696848","md5_new":"2fff533ce4c151d3d6f11c42bf1c34d7","at":1,"len":38,"b":"2YjZjtmF2Y7YpyDYqtmQ2YTbodmD2Y4g2KjZkNmK2Y7ZhdmQ2YrZhtmQ2YPZjiDZitmO2bDZhdmP2YjYs9mO2YnZsA=="},
  {"q":28698,"lesson":2746,"f":"opt","oid":1596699,"md5_old":"85f961a1cb8336cad56a98f7745e05ec","md5_new":"dc233fbdf9955afbd229d9c097b7d924","at":1,"len":31,"b":"2YHZjtmG2Y7Yp9iv2Y7ZidmwINmB2ZDZiiDZsdmE2LjZkdmP2YTZj9mF2Y7ZsNiq2ZAg2KPZjtmGINmE2ZHZjtin2ZMg2KXZkNmE2Y7ZsNmH2Y4g2KXZkNmE2ZHZjtin2ZMg2KPZjtmG2KrZjiDYs9mP2Kjbodit2Y7ZsNmG2Y7Zg9mOINil2ZDZhtmR2ZDZiiDZg9mP2YbYqtmPINmF2ZDZhtmOINmx2YTYuNmR2Y7ZsNmE2ZDZhdmQ2YrZhtmO"},
  {"q":28698,"lesson":2746,"f":"ex","oid":null,"md5_old":"ad030360b314128f0110b2c270406751","md5_new":"d07ddd7f33d61a9b498a53d96c335ca5","at":37,"len":31,"b":"2YHZjtmG2Y7Yp9iv2Y7ZidmwINmB2ZDZiiDZsdmE2LjZkdmP2YTZj9mF2Y7ZsNiq2ZAg2KPZjtmGINmE2ZHZjtin2ZMg2KXZkNmE2Y7ZsNmH2Y4g2KXZkNmE2ZHZjtin2ZMg2KPZjtmG2KrZjiDYs9mP2Kjbodit2Y7ZsNmG2Y7Zg9mOINil2ZDZhtmR2ZDZiiDZg9mP2YbYqtmPINmF2ZDZhtmOINmx2YTYuNmR2Y7ZsNmE2ZDZhdmQ2YrZhtmO"},
  {"q":28699,"lesson":2746,"f":"opt","oid":1596700,"md5_old":"744b9efe12779bb114bafb838d9855c1","md5_new":"d4de67654076c87d67d7c123ee9b350a","at":27,"len":4,"b":"2YXZkNmR"},
  {"q":28699,"lesson":2746,"f":"opt","oid":1596702,"md5_old":"80b3f0207f4d224681c534fa6f5deb5e","md5_new":"67a5946fa4486f10aee52b2739684cd6","at":0,"len":32,"b":"2KjZjtmC2ZDZitmOINmB2ZDZiiDYqNmO2LfZktmG2ZAg2KfZhNmS2K3Zj9mI2KrZkA=="},
  {"q":28699,"lesson":2746,"f":"ex","oid":null,"md5_old":"b8f5bb19801320f90c3aa8c8d4ddb10b","md5_new":"8d223f48d57d728ae716d0401d4c4f24","at":12,"len":96,"b":"2KLZitmO2KnZjyDYp9mE2ZLYo9mO2K7ZkNmK2LHZjtip2Y8g2YbZjtiq2ZDZitis2Y7YqdmOINin2YTYqtmO2ZHYs9mS2KjZkNmK2K3ZkDogwqvvtL/ZgdmO2bHYs9uh2KrZjtis2Y7YqNuh2YbZjtinINmE2Y7Zh9mP26Ug2YjZjtmG2Y7YrNmR2Y7Zituh2YbZjtmw2YfZjyDZhdmQ2YbZjiDZsdmE26HYutmO2YXZkdmQ25og2YjZjtmD2Y7YsNmO2bDZhNmQ2YPZjiDZhtmP2YDbqNis2ZDZiiDZsdmE26HZhdmP2KTbodmF2ZDZhtmQ2YrZhtmO77S+"},
  {"q":28700,"lesson":2746,"f":"opt","oid":1596705,"md5_old":"b84ec76f5a5c9a815b8381f93a0454f6","md5_new":"d4de67654076c87d67d7c123ee9b350a","at":0,"len":31,"b":"2YbZjtis2Y7Zkdin2YfZjyDYp9mE2YTZjtmR2YfZjyDZhdmQ2YbZjiDYp9mE2ZLYutmO2YXZkNmR"},
  {"q":28700,"lesson":2746,"f":"ex","oid":null,"md5_old":"fe7c4d4f7ca76f1705d0086e25f1126a","md5_new":"49eade54f223c69108dfb007bb4d846c","at":44,"len":106,"b":"wqvYs9mO2KjZjtmR2K3ZjiDZitmP2YjZhtmP2LPZjyDZgdmQ2Yog2KjZjti32ZLZhtmQINin2YTZktit2Y/ZiNiq2ZAuwrvYjCDYq9mP2YXZjtmRINin2LPZktiq2Y7YrNmO2KfYqNmOINin2YTZhNmO2ZHZh9mPINmE2Y7Zh9mPINmI2Y7ZhtmO2KzZjtmR2KfZh9mPINmF2ZDZhtmOINin2YTZkti62Y7ZhdmQ2ZEu"},
  {"q":28701,"lesson":2746,"f":"opt","oid":1596708,"md5_old":"06e038d11c82468d2f7678e0618b0f2f","md5_new":"c91586411a8408520dc23fc569aba558","at":18,"len":32,"b":"2YTZjtmR2YfZjiDYp9iz2ZLYqtmO2KzZjtin2KjZjiDZhNmO2YfZjyDZgdmO2YbZjtis2Y7ZkQ=="},
  {"q":28701,"lesson":2746,"f":"ex","oid":null,"md5_old":"7f8a6eaed1f48ad8912874d7eeef73eb","md5_new":"97e410358d84d30a72fbd48dd3c57b9e","at":56,"len":43,"b":"77S/2YHZjtmx2LPbodiq2Y7YrNmO2KjbodmG2Y7YpyDZhNmO2YfZj9ulINmI2Y7ZhtmO2KzZkdmO2YrbodmG2Y7ZsNmH2Y8g2YXZkNmG2Y4g2bHZhNuh2LrZjtmF2ZHZkNuaINmI2Y7Zg9mO2LDZjtmw2YTZkNmD2Y4g2YbZj9mA26jYrNmQ2Yog2bHZhNuh2YXZj9ik26HZhdmQ2YbZkNmK2YbZju+0vg=="},
  {"q":28703,"lesson":2747,"f":"ex","oid":null,"md5_old":"9c83d0ea715e988c0f934d4056f676c1","md5_new":"ab28b405c9834d3229060837e901b171","at":57,"len":41,"b":"26LYqNmO2KrbodmG2Y7YpyDYudmO2YTZjtmK26HZh9mQINi02Y7YrNmO2LHZjtip2Zcg2YXZkdmQ2YYg2YrZjtmC26HYt9mQ2YrZhtmW"},
  {"q":28751,"lesson":2752,"f":"ex","oid":null,"md5_old":"0d8c39996ae327d1b326241df9ce304e","md5_new":"d5f50c0da5c01f4bf0ed78fa0621cfb6","at":51,"len":44,"b":"2YTZjjog77S/2KjZjtmE2Y7ZidmwINmI2Y7ZhNmO2bDZg9mQ2YYg2YTZkdmQ2YrZjti326HZhdmO2KbZkNmG2ZHZjiDZgtmO2YTbodio2ZDZituW77S+"},
  {"q":28781,"lesson":2755,"f":"stem","oid":null,"md5_old":"1e743d39b82a34aab97b73d6de3a6bb8","md5_new":"0938f4df9d9fcd19547ef44d1a14f691","at":37,"len":27,"b":"OiDvtL/Zh9mP2YjZjiDZhdmQ2YbboSDYudmQ2YbYr9mQINmx2YTZhNmR2Y7Zh9mQ25bvtL4="},
  {"q":28781,"lesson":2755,"f":"ex","oid":null,"md5_old":"dc54c1b9f12b22ab25bd433feea4db77","md5_new":"6df782bf8b86fade8d1fd8da85d8b5c6","at":84,"len":17,"b":"26Eg2LnZkNmG2K/ZkCDZsdmE2YTZkdmO2YfZkNuW"},
  {"q":28789,"lesson":2756,"f":"stem","oid":null,"md5_old":"5f8c0b6f98ce49999abe4cb35221ce55","md5_new":"3694033e1cf885c8bd605003545b86fb","at":3,"len":71,"b":"2LDZjtinINmB2Y7YudmO2YTZjiDYp9mE2YbZjtmR2KjZkNmK2Y7Zkdin2YbZkCDZgdmQ2Yog2K7ZkNiq2Y7Yp9mF2ZAg2KfZhNmS2YLZkNi12Y7ZkQ=="},
  {"q":28789,"lesson":2756,"f":"opt","oid":1596970,"md5_old":"3730da7fd45d11fb0b61ab64e34b7c2c","md5_new":"1607d0e37d27e8c08bc8a1dfe2bdd296","at":0,"len":20,"b":"2K3Zjtiy2ZDZhtmO2Kcg2K3Zj9iy2ZLZhtin2Ysg2LTZjtiv2ZDZitiv2KfZiw=="},
  {"q":28789,"lesson":2756,"f":"opt","oid":1596971,"md5_old":"deecc17a6611f7c3620c948e949d909c","md5_new":"05f90cd6f3c508b28291fe1bdebab350","at":0,"len":21,"b":"2KrZjti52ZDYqNmO2Kcg2YjZjtmG2Y7Yr9mQ2YXZjtin"},
  {"q":28789,"lesson":2756,"f":"opt","oid":1596972,"md5_old":"24a149c3dd8cd1ad525f6e851acf8dee","md5_new":"255fc54288c73147601d375005415161","at":0,"len":20,"b":"2LPZjtio2Y7Zkdit2Y7YpyDYp9mE2YTZjtmR2YfZjiDYsdmO2KjZjtmR2YfZj9mF2Y7YpyDYp9mE2ZLZg9mO2LHZkNmK2YXZjg=="},
  {"q":28789,"lesson":2756,"f":"ex","oid":null,"md5_old":"280745468fd40cf69d089ff9be00b61d","md5_new":"5d538be0091a0c33056f303416fb9290","at":0,"len":132,"b":"2YrZjtiu2ZLYqtmQ2YXZjyDYp9mE2YbZjtmR2LXZj9mRINio2ZDZgtmO2YjZktmE2ZDZh9mQOiDCq9iz2Y7YqNmO2ZHYrdmO2Kcg2KfZhNmE2Y7ZkdmH2Y4g2LHZjtio2Y7ZkdmH2Y/ZhdmO2Kcg2KfZhNmS2YPZjtix2ZDZitmF2Y4="},
  {"q":28799,"lesson":2757,"f":"stem","oid":null,"md5_old":"a631af59630bd49ec786e34071de2bac","md5_new":"b6a521679b8675fbc6126fd62405fd35","at":6,"len":45,"b":"2YTZjiDZhNmO2YfZj9mF2ZIg2YfZj9mI2K/ZjDog77S/2KXZkNmG2ZHZkNmKINmE2Y7Zg9mP2YXboSDYsdmO2LPZj9mI2YTZjCDYo9mO2YXZkNmK2YbZng=="},
  {"q":28819,"lesson":2759,"f":"stem","oid":null,"md5_old":"bc2f80770be7ee43cdbec6b5b4dee7d9","md5_new":"7cb4792cc55d3bcca9aabce6cf7eb1c0","at":0,"len":97,"b":"2KjZkNmF2Y7Yp9iw2Y7YpyDYo9mO2YXZjtix2Y4g2KfZhNmE2Y7ZkdmH2Y8g2LLZjtmD2Y7YsdmQ2YrZjtmR2Kcg2LnZjtmE2Y7ZitmS2YfZkCDYp9mE2LPZjtmR2YTZjtin2YXZjw=="},
  {"q":28819,"lesson":2759,"f":"opt","oid":1597060,"md5_old":"128befad83b4b240eb33da1c96ea3209","md5_new":"df778bd6b3f5dfd23118a52273c37396","at":0,"len":37,"b":"2KPZjtmG2ZIg2YrZjtiu2ZLYsdmP2KzZjiDZhdmQ2YbZjiDYp9mE2ZLZhdmQ2K3Zktix2Y7Yp9io2ZAg2K7Zjtin2KbZkNmB2KfZiw=="},
  {"q":28819,"lesson":2759,"f":"opt","oid":1597061,"md5_old":"e6cfa63f169831f0b6cd29706d322c23","md5_new":"6ae59d12053a39c098af4f0b4125639a","at":0,"len":54,"b":"2KPZjtmG2ZIg2YrZjtiw2ZLZg9mP2LHZjtmH2Y8g2YPZjtir2ZDZitix2KfZiyDZiNmO2YrZj9iz2Y7YqNmQ2ZHYrdmO2YfZjyDYqNmQ2KfZhNmS2LnZjti02ZDZitmQ2ZEg2YjZjtin2YTZktil2ZDYqNmS2YPZjtin2LE="},
  {"q":28819,"lesson":2759,"f":"opt","oid":1597062,"md5_old":"1db634ff381adb17ad53c416f54c2c87","md5_new":"5f1ea9f3d2a41889c587cbd0562931b2","at":0,"len":14,"b":"2KPZjtmG2ZIg2YrZjtit2ZLYstmO2YbZjg=="},
  {"q":28819,"lesson":2759,"f":"ex","oid":null,"md5_old":"7c78bbb322354623494f9b7aa537afd4","md5_new":"1ac6b365c01c9e9d84095e29d0d9bfda","at":2,"len":158,"b":"2LDZktmD2Y/YsdmPINin2YTZhtmO2ZHYtdmP2ZEg2LDZjtmE2ZDZg9mOOiDCq9ij2Y7ZhdmO2LHZjtmH2Y8g2KfZhNmE2Y7ZkdmH2Y8g2KPZjtmG2ZIg2YrZjtiw2ZLZg9mP2LHZjtmH2Y8g2YPZjtir2ZDZitix2KfZi9iMINmI2Y7ZitmP2LPZjtio2ZDZkdit2Y7Zh9mPINio2ZDYp9mE2ZLYudmO2LTZkNmK2ZDZkSDZiNmO2KfZhNmS2KXZkNio2ZLZg9mO2KfYsdmQLsK7"},
  {"q":28820,"lesson":2759,"f":"opt","oid":1597063,"md5_old":"61103b3242718e33eb8b03452a5d24f1","md5_new":"0e1bf96c9007fc2d0b8d3853b9b30d9b","at":23,"len":25,"b":"2KjZjti02Y7Zkdix2Y7YqtmS2YfZjyDYp9mE2ZLZhdmO2YTZjtin2KbZkNmD2Y7YqdmPINio2ZDZitmO2K3ZktmK2Y7ZiQ=="},
  {"q":28828,"lesson":2760,"f":"ex","oid":null,"md5_old":"65419daa08606d2b613adbed69f4d4f4","md5_new":"010249af862bbbefa89422935e64a346","at":35,"len":46,"b":"2YLZjtin2YTZjtiq2ZI6IO+0v9mK2Y7ZsNmT2KPZjtmK2ZHZj9mH2Y7YpyDZsdmE2YbZkdmO2YXbodmE2Y8g2bHYr9uh2K7Zj9mE2Y/ZiNin2ZIg2YXZjtiz2Y7ZsNmD2ZDZhtmO2YPZj9mF26HvtL4="},
  {"q":28829,"lesson":2760,"f":"stem","oid":null,"md5_old":"2c4587330d104020aa474bfdbaf24cbf","md5_new":"ebcf0a4029db3b19d2494816a3321c13","at":0,"len":10,"b":"2YXZjtin2LDZjtinINmB2Y7YudmO2YQ="},
  {"q":28829,"lesson":2760,"f":"opt","oid":1597090,"md5_old":"9cff1713dd1a3c12b56f999f9cc2e3aa","md5_new":"a71db1d3cafc9527fa926f0a2520554f","at":0,"len":18,"b":"2LrZjti22ZDYqNmO"},
  {"q":28829,"lesson":2760,"f":"opt","oid":1597091,"md5_old":"e0e751d617127d4cab4ead748c7a31a8","md5_new":"9d542a67d447e1047c7f3b99a3b6e275","at":0,"len":30,"b":"2KrZjtio2Y7Ys9mO2ZHZhdmOINi22Y7Yp9it2ZDZg9in2Ysg2YXZkNmG2ZIg2YLZjtmI2ZLZhNmQ2YfZjtin"},
  {"q":28829,"lesson":2760,"f":"opt","oid":1597092,"md5_old":"99aedce35bbdb1a28df15c2a7dd9f285","md5_new":"b25ca0645e3a9d935238fcb457aaa205","at":0,"len":18,"b":"2K7Zjtin2YHZjg=="},
  {"q":28829,"lesson":2760,"f":"ex","oid":null,"md5_old":"a2e54ce337c44defdbb27153ceb7b302","md5_new":"002f879c2b48734d3d429e73051d47bb","at":19,"len":96,"b":"2LDZjtmE2ZDZg9mOOiDCq9iq2Y7YqNmO2LPZjtmR2YXZjiDYs9mP2YTZjtmK2ZLZhdmO2KfZhtmPINi22Y7Yp9it2ZDZg9in2Ysg2YXZkNmG2ZIg2YLZjtmI2ZLZhNmQINin2YTZhtmO2ZHZhdmS2YTZjtip2ZAg2KfZhNmS2K3ZjtmD2ZDZitmF2Y7YqdmQ"}
]$kf$::jsonb)
             as x(q bigint, lesson bigint, f text, oid bigint, md5_old text, md5_new text, at int, len int, b text)
  loop
    if not exists (select 1 from items i join questions x on x.quiz_id = i.quiz_id where i.lesson_id = r.lesson and x.id = r.q) then
      raise exception 'السؤال % ليس من الكتاب % — لا يُكتب شيء', r.q, r.lesson; end if;
    if r.f = 'stem' then select x.body into b from questions x where x.id = r.q for update;
    elsif r.f = 'opt' then select o.body into b from options o where o.id = r.oid and o.question_id = r.q for update;
    elsif r.f = 'ex' then select k.explanation into b from question_keys k where k.question_id = r.q for update;
    else raise exception 'حقلٌ لا يُعرف: %', r.f; end if;
    if not found then raise exception 'السؤال % (%) لا يوجد', r.q, r.f; end if;
    if md5(b) = r.md5_new then sq := sq + 1; continue; end if;
    if md5(b) is distinct from r.md5_old then
      raise exception 'السؤال % (% %): نصُّه تغيّر منذ التجربة — لا يُكتب شيء', r.q, r.f, r.oid; end if;
    b := overlay(b placing convert_from(decode(r.b, 'base64'), 'UTF8') from r.at + 1 for r.len);
    if md5(b) <> r.md5_new then raise exception 'السؤال % (%): الناتجُ غيرُ ما قِيس — لا يُكتب شيء', r.q, r.f; end if;
    if r.f = 'stem' then update questions set body = b where id = r.q;
    elsif r.f = 'opt' then update options set body = b where id = r.oid;
    else update question_keys set explanation = b where question_id = r.q; end if;
    nq := nq + 1;
  end loop;

  select string_agg(x, ' · ') into v_bad from (
    select qt.lesson_id || ' س' || qt.qid || ': «' || left(qt.f, 50) || '»' x from (
      select i.lesson_id, x.id qid, f.f,
             ' ' || btrim(regexp_replace(translate(regexp_replace(normalize(library_book_text(i.quiz_id), NFC), '[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]', '', 'g'), 'ٱأإآى', 'ااااي'), '[^ء-ي]+', ' ', 'g')) || ' ' nb,
             btrim(regexp_replace(translate(regexp_replace(normalize(f.f, NFC), '[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]', '', 'g'), 'ٱأإآى', 'ااااي'), '[^ء-ي]+', ' ', 'g')) p
        from items i join questions x on x.quiz_id = i.quiz_id and x.retired_at is null
        join question_keys kk on kk.question_id = x.id
        cross join lateral regexp_matches(coalesce(kk.explanation, ''), '«([^»]+)»', 'g') m
        cross join lateral regexp_split_to_table(m[1], '…') f(f)
       where i.lesson_id = any(v_ids)) qt
     where length(qt.p) > 3 and strpos(qt.nb, ' ' || qt.p || ' ') = 0
    union all
    select i.lesson_id || ' س' || x.id || ' آيةٌ ليست بنصّ المجمع: ﴿' || left(m[1], 40) || '﴾'
      from items i join questions x on x.quiz_id = i.quiz_id and x.retired_at is null
      cross join lateral (select x.body t union all select o.body from options o where o.question_id = x.id
                          union all select k.explanation from question_keys k where k.question_id = x.id) f
      cross join lateral regexp_matches(coalesce(f.t, ''), '﴿([^﴾]*)﴾', 'g') m
     where i.lesson_id = any(v_ids) and md5(m[1]) <> all(v_ok)
    union all
    select 'نسخةٌ قديمة في اختبار ' || i.lesson_id from passages p join items i on i.quiz_id = p.quiz_id
     where i.lesson_id = any(v_ids) and p.body is not null
  ) g;
  if v_bad is not null then raise exception 'لا يُكتب شيء: %', v_bad; end if;
  raise notice '395 · الجزء 3: كُتب % كتاباً (ومن قبل %) · و% حقلاً في الأسئلة (ومن قبل %)', nb, sb, nq, sq;
end $do$;

-- ── الجزء 4 من 7: الكتب 2762 · 2763 · 2764 · 2767 · 2769 · 2770 · 2771 · 2772 · 2773 · 2775 · 2800 · 2802 · 2803 · 2804 ──
do $do$
declare
  r record; e record; b text; nb int := 0; sb int := 0; nq int := 0; sq int := 0; v_bad text;
  v_ids constant bigint[] := array[2762,2763,2764,2767,2769,2770,2771,2772,2773,2775,2800,2802,2803,2804];
  v_qids constant bigint[] := array[28849,28850,28851,28868,28921,28922,28923,28930,28942,28950,28951,28952,28953,28981,29268,29278]::bigint[];
  v_ok constant text[] := array['39e35a2ee62df9159d6824b3c1a79530','8c75b190f5ff4e14312e70a900593298','a3487f4cbd997e33ae961acd423ffe3c','573eaabc5ae8acc48f6c013309f3f936','1d852ef02e5c82a15ba87b7217941e16','7bc5f0ee006b0a56b1df8283e5e71232','6ae9602a93ef9ef705934a9b261c0128','93dd0134ac306a1fee2a24172eed7b23','3702d58191445ee5897c7abaf2777892','b039d43a5bc26262fe9be767a0610eea','21c69d8ec0179d4e02f6edbe65677a49'];
begin
  if exists (select 1 from items i join questions x on x.quiz_id = i.quiz_id and x.retired_at is null
              where i.lesson_id = any(v_ids) and x.kind in ('sentence','judge')) then
    raise exception 'في أحد الكتب سؤالُ ضغطٍ أو حكم — لا يُكتب شيء'; end if;
  if exists (select 1 from answers a where a.question_id = any(v_qids)) then
    raise exception 'على سؤالٍ يُعدَّل إجاباتٌ — لا يُكتب شيء'; end if;
  if (select count(*) from questions x where x.id = any(v_qids) and x.retired_at is null) <> cardinality(v_qids) then
    raise exception 'سؤالٌ يُعدَّل لا يوجد أو متقاعد — لا يُكتب شيء'; end if;

  for r in select * from jsonb_to_recordset($kf$[
  {"item":5401,"lesson":2762,"md5_old":"04ac85aff99d7bab8aba8a6f538d3ed8","md5_new":"5ba145b203576e06f1c200ff9c7febd8","edits":[{"at":543,"len":59,"b":"2KPZjtmF2Y7YsdmO2YfZjyDYp9mS2YTZhNmO2ZHZgNmH2Y8g2KPZjtmG2ZIg2YrZjtiw2ZLZg9mP2LHZjtmH2Y8g2YPZjtir2ZDZitmS2LHYp9mL2Iwg2YjZjtmK2Y/Ys9mO2KjZkNmR2K3ZjtmH2Y8g2KjZkNin2ZLZhNmS2LnZjti02ZDZitmQ2ZEg2YjZjtin2ZLZhNmS2KXZkNio2ZLZg9mO2KfZktix2ZA="}]},
  {"item":5402,"lesson":2763,"md5_old":"02ebaf1edf75797a9687d3b968b87d59","md5_new":"f6ce3588844c37881a44ca6e5296d973","edits":[{"at":191,"len":0,"b":"INmI2Y7ZiNmO2K3bodmK2ZDZhtmO2Kc="}]},
  {"item":5403,"lesson":2764,"md5_old":"3d42970975f4386f8dc853922da0ef5f","md5_new":"b37e29b44ba2e86e78185164b042e67f","edits":[{"at":338,"len":39,"b":"2KrZjti52Y7Yp9mS2YTZjtmJ2ZI6IO+0v9mC2Y/ZhNuh2YbZjtinINmK2Y7ZsNmG2Y7Yp9ix2Y8g2YPZj9mI2YbZkNmKINio2Y7Ysduh2K/Zl9inINmI2Y7Ys9mO2YTZjtmw2YXZi9inINi52Y7ZhNmO2YnZsNmTINil2ZDYqNuh2LHZjtmw2YfZkNmK2YXZjg=="}]},
  {"item":5468,"lesson":2767,"md5_old":"5485d7c27a117e892336b99c5e6280f1","md5_new":"31fa06577dc5ee8559d891f66b3b3362","edits":[{"at":145,"len":0,"b":"INmI2Y7ZhNmO2Kcg2KrZjtmD2Y/ZhiDZhdmR2Y7YudmOINmx2YTbodmD2Y7ZsNmB2ZDYsdmQ2YrZhtmO"}]},
  {"item":5470,"lesson":2769,"md5_old":"31e064c727c9ac4d2a37134dbff2c4f6","md5_new":"15a3c411c711c8a75d01e682547fa137","edits":[{"at":557,"len":70,"b":""}]},
  {"item":5472,"lesson":2771,"md5_old":"44593604eef2d5f02f6453e8a55617df","md5_new":"f8dcddc96437ca012311536860772069","edits":[{"at":253,"len":0,"b":"INij2Y7ZiNuhINmG2Y7YqtmR2Y7YrtmQ2LDZjtmH2Y/bpSDZiNmO2YTZjtiv2ZfYp9ua"}]},
  {"item":5473,"lesson":2772,"md5_old":"8631bd51a70fba936b36259453a1d41a","md5_new":"3e0048eb8a29e2dd126e75bcbd189306","edits":[{"at":118,"len":209,"b":"LgoK2YLZjtin2ZLZhNmOOiDvtL/ZitmO2bDZk9ij2Y7YqNmO2KrZkCDYpdmQ2YbZkdmQ2Yog2LHZjtij2Y7Zituh2KrZjyDYo9mO2K3Zjtiv2Y4g2LnZjti02Y7YsdmOINmD2Y7ZiNuh2YPZjtio2ZfYpyDZiNmO2bHZhNi02ZHZjtmF26HYs9mOINmI2Y7ZsdmE26HZgtmO2YXZjtix2Y4g2LHZjtij2Y7Zituh2KrZj9mH2Y/ZhduhINmE2ZDZiiDYs9mO2bDYrNmQ2K/ZkNmK2YbZju+0viBb2YrZj9mI2ZLYs9mP2YHZjjogNF0uCgrZgtmO2KfZktmE2Y4g2KPZjtio2Y/ZiNmS2YfZjzog77S/2YrZjtmw2KjZj9mG2Y7ZitmR2Y4g2YTZjtinINiq2Y7Zgtuh2LXZj9i126Eg2LHZj9ih26HZitmO2KfZg9mOINi52Y7ZhNmO2YnZsNmTINil2ZDYrtuh2YjZjtiq2ZDZg9mOINmB2Y7ZitmO2YPZkNmK2K/Zj9mI2KfZkiDZhNmO2YPZjiDZg9mO2Yrbodiv2YvYp9uW"}]},
  {"item":5474,"lesson":2773,"md5_old":"16862ca5c082fae5b5cb8e27fd66e11c","md5_new":"346853a2c9b53e3d3a48794290040479","edits":[{"at":157,"len":0,"b":"INmF2Y7YpyDZhNmO2YPZj9mFINmF2ZHZkNmG26Eg2KXZkNmE2Y7ZsNmH2Y0g2LrZjtmK26HYsdmP2YfZj9ul25Y="}]},
  {"item":5476,"lesson":2775,"md5_old":"0fde786a48597c4d050c7ca8a4e8e7b5","md5_new":"ab1491ed3ec9c22f454d8de43c8bd7c3","edits":[{"at":630,"len":63,"b":"2YLZjtin2ZLZhNmOINil2ZDYqNmS2LHZjtin2ZLZh9mQ2YrZktmF2Y86IO+0v9mI2Y7ZhdmO2YYg2YrZjtmC26HZhtmO2LfZjyDZhdmQ2YYg2LHZkdmO2K3bodmF2Y7YqdmQINix2Y7YqNmR2ZDZh9mQ26bZkyDYpdmQ2YTZkdmO2Kcg2bHZhNi22ZHZjtin2ZPZhNmR2Y/ZiNmG2Y7vtL4gW9in2ZLZhNmS2K3ZkNis2ZLYsdmQOiA1Nl0="}]},
  {"item":5620,"lesson":2800,"md5_old":"b17f4bf28f0808ce4798d56ae93ec2ba","md5_new":"3b2c8494dc7a3c1884e80495075c1ce9","edits":[{"at":296,"len":0,"b":"INi52ZDZhtiv2Y4g2KjZjtmK26HYqtmQ2YPZjiDZsdmE26HZhdmP2K3Zjtix2ZHZjtmF2ZA="}]},
  {"item":5622,"lesson":2802,"md5_old":"3c30c4c3292dc1defaa3feeac17fcae3","md5_new":"bae152b5578c2252760d7b1b594b54ff","edits":[{"at":373,"len":0,"b":"INmB2Y7Zsdiu26HZhNmO2LnboSDZhtmO2LnbodmE2Y7Zituh2YPZjiDYpdmQ2YbZkdmO2YPZjiDYqNmQ2bHZhNuh2YjZjtin2K/ZkCDZsdmE26HZhdmP2YLZjtiv2ZHZjtiz2ZAg2LfZj9mI2ZfZiQ=="},{"at":457,"len":47,"b":""}]}
]$kf$::jsonb)
             as x(item bigint, lesson bigint, md5_old text, md5_new text, edits jsonb)
  loop
    select i.body into b from items i where i.id = r.item and i.lesson_id = r.lesson and i.kind = 'text' for update;
    if not found then raise exception 'المادّة % (الدرس %) لا توجد', r.item, r.lesson; end if;
    if md5(b) = r.md5_new then sb := sb + 1; continue; end if;
    if md5(b) is distinct from r.md5_old then
      raise exception 'المادّة % (الدرس %): نصُّها تغيّر منذ التجربة — لا يُكتب شيء', r.item, r.lesson; end if;
    for e in select (x->>'at')::int as at, (x->>'len')::int as len, convert_from(decode(x->>'b', 'base64'), 'UTF8') as t
               from jsonb_array_elements(r.edits) x order by (x->>'at')::int desc
    loop
      b := overlay(b placing e.t from e.at + 1 for e.len);
    end loop;
    if md5(b) <> r.md5_new then raise exception 'المادّة % (الدرس %): الناتجُ غيرُ ما قِيس — لا يُكتب شيء', r.item, r.lesson; end if;
    update items set body = b where id = r.item;
    nb := nb + 1;
  end loop;

  for r in select * from jsonb_to_recordset($kf$[
  {"q":28849,"lesson":2762,"f":"stem","oid":null,"md5_old":"f9ffab33f960669f2787bdf3056d8af4","md5_new":"04367e861b02f9d67904110a4a353a36","at":62,"len":24,"b":"2KjZkNmF2Y7Yp9iw2Y7YpyDYo9mO2YXZjtix2Y7Zh9mPINin2YTZhNmO2ZHZh9mP"},
  {"q":28849,"lesson":2762,"f":"opt","oid":1597150,"md5_old":"d548bfdc633e01b8fbcd07c1cb5864ab","md5_new":"70c16d5e8c3e82e9ceed5a4d54fe832c","at":0,"len":38,"b":"2KPZjtmG2ZIg2YrZjtit2ZLYstmO2YbZjiDZiNmO2YrZj9i62Y7Yp9iv2ZDYsdmOINin2YTZktmF2ZDYrdmS2LHZjtin2KjZjiDYs9mO2LHZkNmK2LnYp9mL"},
  {"q":28849,"lesson":2762,"f":"opt","oid":1597151,"md5_old":"58c593a0123ba8e07195a30b959d9096","md5_new":"b80eb6cbcff45c0fe58200e1a99d4bce","at":0,"len":2,"b":"2KPZjtmG2ZIg2YrZjtiz2ZI="},
  {"q":28849,"lesson":2762,"f":"opt","oid":1597152,"md5_old":"2d34c45d66da3d2013e6e0d09331a487","md5_new":"6872109d3f6acf3b2ff25e7fc8af2a78","at":0,"len":43,"b":"2KPZjtmG2ZIg2YrZjtiw2ZLZg9mP2LHZjtmH2Y8g2YPZjtir2ZDZitix2KfZiyDZiNmO2YrZj9iz2Y7YqNmQ2ZHYrdmO2YfZjw=="},
  {"q":28849,"lesson":2762,"f":"ex","oid":null,"md5_old":"0f9886b84b4f3733bf13e386d970dabf","md5_new":"3403b02677f15d513ded2346a4c83dcb","at":35,"len":70,"b":"2LDZjtmE2ZDZg9mOOiDCq9ij2Y7ZhdmO2LHZjtmH2Y8g2KfZhNmE2Y7ZkdmH2Y8g2KPZjtmG2ZIg2YrZjtiw2ZLZg9mP2LHZjtmH2Y8g2YPZjtir2ZDZitix2KfZi9iMINmI2Y7ZitmP2LPZjtio2ZDZkdit2Y7Zh9mPINio2ZDYp9mE2ZLYudmO2LTZkNmK2ZDZkSDZiNmO2KfZhNmS2KXZkNio2ZLZg9mO2KfYsdmQ"},
  {"q":28850,"lesson":2762,"f":"opt","oid":1597155,"md5_old":"7d09c479d9452b2857fd75cf28ce218b","md5_new":"16e36f49183b12f0fb88af364ecd4e19","at":36,"len":26,"b":"2Iwg2YjZjtij2Y7ZhdmO2LHZjtmH2Y8g2KfZhNmE2Y7ZkdmH2Y8g2KPZjtmG2ZIg2YrZjtiw2ZLZg9mP2LHZjtmH2Y8g2YPZjtir2ZDZitix2KfZiw=="},
  {"q":28851,"lesson":2762,"f":"ex","oid":null,"md5_old":"f574b188b5ac1e1ba9a87925829ca4b5","md5_new":"5ce4af319803a1049fbf33cce99b0db2","at":143,"len":37,"b":"77S/2KXZkNiw26Eg2YbZjtin2K/ZjtmJ2bAg2LHZjtio2ZHZjtmH2Y/bpSDZhtmQ2K/Zjtin2ZPYodmLINiu2Y7ZgdmQ2YrZkdmX2KfvtL4="},
  {"q":28868,"lesson":2764,"f":"ex","oid":null,"md5_old":"6c992f106f091d02e66a75ff46b781da","md5_new":"8cd55569b8d0cd9a059d932562779b44","at":24,"len":54,"b":"2YTZjiDYp9mE2YTZjtmR2YfZjyDYqtmO2LnZjtin2YTZjtmJOiDvtL/ZgtmP2YTbodmG2Y7YpyDZitmO2bDZhtmO2KfYsdmPINmD2Y/ZiNmG2ZDZiiDYqNmO2LHbodiv2ZfYpyDZiNmO2LPZjtmE2Y7ZsNmF2YvYpyDYudmO2YTZjtmJ2bDZkyDYpdmQ2Kjbodix2Y7ZsNmH2ZDZitmF2Y4="},
  {"q":28921,"lesson":2769,"f":"stem","oid":null,"md5_old":"9b01ae6e2ef3f9640c7e816cf25d1922","md5_new":"acd8317f7db8d37e2217a6d85b44be7e","at":4,"len":49,"b":"2KfYsNmO2Kcg2YbZj9mI2K/ZkNmK2Y7YqtmSINmF2Y7YsdmS2YrZjtmF2Y8g2KfZhNi12ZDZkdiv2ZDZkdmK2YLZjtip2Y8g2YHZkNmKINmG2ZDZh9mO2KfZitmO2KnZkCDYp9mE2ZI="},
  {"q":28921,"lesson":2769,"f":"opt","oid":1597372,"md5_old":"3e5a1d65be1d68e697cad78d93248fa2","md5_new":"c20eae734837bcf923f18b05b46d8a01","at":0,"len":30,"b":"2KPZjtmG2ZIg2KrZjtiu2Y7Yp9mB2Y4g2YjZjtiq2Y7ZgtmS2YTZjtmC2Y4="},
  {"q":28921,"lesson":2769,"f":"opt","oid":1597373,"md5_old":"ffa3a739e6b8ecb0774fbcb462632209","md5_new":"34ebec07da7578de8f3f26a5656d32ff","at":0,"len":31,"b":"2KPZjtmG2ZIg2KrZjtij2ZLZg9mP2YTZjiDZiNmO2KrZjti02ZLYsdmO2KjZjiDZiNmO2KrZjtmC2Y7YsdmO2ZEg2LnZjtmK2ZLZhtin2Ys="},
  {"q":28921,"lesson":2769,"f":"opt","oid":1597374,"md5_old":"a791f02b799b6a95af88d120cde8e59a","md5_new":"1c211e92e2f44d5c671a74ab3a0f46dd","at":0,"len":30,"b":"2KPZjtmG2ZIg2KrZjti62ZLYttmO2KjZjiDZiNmO2KrZjtit2ZLYstmO2YbZjg=="},
  {"q":28921,"lesson":2769,"f":"ex","oid":null,"md5_old":"1de778006e38b181f9074982c6d3e534","md5_new":"0d8bde4587581017c2d1b840e1981345","at":11,"len":99,"b":"2K7Zktiq2ZDZhdmPINio2ZDZgtmO2YjZktmE2ZDZh9mQOiDCq9mC2Y7Yp9mE2Y4g2YTZjtmH2Y7Ypzog77S/2YHZjtmD2Y/ZhNmQ2Yog2YjZjtmx2LTbodix2Y7YqNmQ2Yog2YjZjtmC2Y7YsdmR2ZDZiiDYudmO2YrbodmG2ZfYp9uW77S+"},
  {"q":28922,"lesson":2769,"f":"opt","oid":1597376,"md5_old":"2a4512309f6cc2d4ceffdb6ff7fcaf58","md5_new":"74f1e93b6e3b6da54ea89edb38a0298f","at":10,"len":5,"b":"2ZLZhdmP2YbZjtin2K/ZkNmK"},
  {"q":28922,"lesson":2769,"f":"ex","oid":null,"md5_old":"d165d0eaa314864976aa8d704dd7df6d","md5_new":"a890ecb98780f14e735d33fc946bdf1f","at":124,"len":63,"b":"2YTZjiDZhNmO2YfZjtinOiDvtL/ZiNmO2YfZj9iy2ZHZkNmK2ZMg2KXZkNmE2Y7Zituh2YPZkCDYqNmQ2KzZkNiw26HYudmQINmx2YTZhtmR2Y7Yrtuh2YTZjtip2ZAg2KrZj9iz2Y7ZsNmC2ZDYt9uhINi52Y7ZhNmO2YrbodmD2ZAg2LHZj9i32Y7YqNmX2Kcg2KzZjtmG2ZDZitmR2ZfYpw=="},
  {"q":28923,"lesson":2769,"f":"stem","oid":null,"md5_old":"b1a8fe2ce367baadda706417d302bc54","md5_new":"5d611c67ef9d5a6355b309a37cab97f5","at":10,"len":48,"b":"2Y/ZiNiv2ZDZitmO2KrZkiDZhdmO2LHZktmK2Y7ZhdmPINin2YTYtdmQ2ZHYr9mQ2ZHZitmC2Y7YqdmP"},
  {"q":28923,"lesson":2769,"f":"ex","oid":null,"md5_old":"8fabbe66b4483e1ee64116760440a515","md5_new":"69bdecbeba5d23dbc0eb4101f61c25e5","at":42,"len":80,"b":"2K/Zjtin2YfZjtinINmF2Y/ZhtmO2KfYr9mNINmF2ZDZhtmSINiq2Y7YrdmS2KrZkNmH2Y7YpyDZhNmQ2YrZjtmF2ZLZhNmO2KPZjiDZgtmO2YTZktio2Y7Zh9mO2Kcg2KjZkNin2YTZktij2Y7ZhdmS2YbZkCDZiNmO2KfZhNiz2Y7ZkdmD2ZDZig=="},
  {"q":28930,"lesson":2770,"f":"ex","oid":null,"md5_old":"c764c18e4396fd1e90d85b23fe112414","md5_new":"0fdfd2afabd85b4d776770dc5916a5af","at":81,"len":46,"b":"26Eg2KPZjtix26HYqNmO2LnZjtip2Zcg2YXZkdmQ2YbZjiDZsdmE2LfZkdmO2Yrbodix2ZAg2YHZjti12Y/Ysduh2YfZj9mG2ZHZjiDYpdmQ2YTZjtmK26E="},
  {"q":28942,"lesson":2771,"f":"stem","oid":null,"md5_old":"09c3eb01785626c5e015162eafdf1571","md5_new":"ceb0cae430cbf3441d49b6eb7b36ea56","at":4,"len":58,"b":"2YLZjtmI2ZLZhNmQINin2YTZkti52Y7YstmQ2YrYstmQINmE2ZDYp9mF2ZLYsdmO2KPZjtiq2ZDZh9mQOiDvtL/Yo9mO2YPbodix2ZDZhdmQ2Yog2YXZjtir26HZiNmO2YnZsNmH2Y8g2LnZjtiz2Y7Zidmw2ZMg2KPZjtmGINmK2Y7ZhtmB2Y7YudmO2YbZjtin2ZMg2KPZjtmI26Eg2YbZjtiq2ZHZjtiu2ZDYsNmO2YfZj9ulINmI2Y7ZhNmO2K/Zl9in25rvtL4="},
  {"q":28942,"lesson":2771,"f":"ex","oid":null,"md5_old":"9020a4e586f491968c68c0fa6cfc0c04","md5_new":"c9d207799c1d95eea0242031ea47ebd0","at":172,"len":43,"b":"2KPZjtmD26HYsdmQ2YXZkNmKINmF2Y7Yq9uh2YjZjtmJ2bDZh9mPINi52Y7Ys9mO2YnZsNmTINij2Y7ZhiDZitmO2YbZgdmO2LnZjtmG2Y7Yp9mTINij2Y7ZiNuhINmG2Y7YqtmR2Y7YrtmQ2LDZjtmH2Y/bpSDZiNmO2YTZjtiv2ZfYp9ua"},
  {"q":28950,"lesson":2772,"f":"ex","oid":null,"md5_old":"1add8131150f9662eac34ace7882e173","md5_new":"ac7df964efd4b969ab632c47cbda7231","at":50,"len":41,"b":"2YrZjtmw2ZPYo9mO2KjZjtiq2ZAg2KXZkNmG2ZHZkNmKINix2Y7Yo9mO2Yrbodiq2Y8g2KPZjtit2Y7Yr9mOINi52Y7YtNmO2LHZjiDZg9mO2YjbodmD2Y7YqNmX2Kcg2YjZjtmx2YTYtNmR2Y7Zhduh2LPZjiDZiNmO2bHZhNuh2YLZjtmF2Y7YsdmOINix2Y7Yo9mO2Yrbodiq2Y/Zh9mP2YXboSDZhNmQ2Yog2LPZjtmw2KzZkNiv2ZDZitmG2Y4="},
  {"q":28951,"lesson":2772,"f":"ex","oid":null,"md5_old":"f5c4a16023680abdcd1cdae812b9d5df","md5_new":"4b4189e9e856463cddf1b2e8bf74408e","at":29,"len":66,"b":"2YLZjtin2YTZjjog77S/2YrZjtmw2ZPYo9mO2KjZjtiq2ZAg2KXZkNmG2ZHZkNmKINix2Y7Yo9mO2Yrbodiq2Y8g2KPZjtit2Y7Yr9mOINi52Y7YtNmO2LHZjiDZg9mO2YjbodmD2Y7YqNmX2Kcg2YjZjtmx2YTYtNmR2Y7Zhduh2LPZjiDZiNmO2bHZhNuh2YLZjtmF2Y7YsdmOINix2Y7Yo9mO2Yrbodiq2Y/Zh9mP2YXboSDZhNmQ2Yog2LPZjtmw2KzZkNiv2ZDZitmG2Y7vtL4="},
  {"q":28952,"lesson":2772,"f":"stem","oid":null,"md5_old":"b7215f6dea636c8d2bef364913564afc","md5_new":"714e72d63e652e262954602fd5fb729a","at":0,"len":65,"b":"2KXZkNmE2Y7ZiSDZhdmO2YbZkiDYsNmO2YfZjtio2Y4g2YrZj9mI2LPZj9mB2Y8g2LnZjtmE2Y7ZitmS2YfZkCDYp9mE2LPZjtmR2YTZjtin2YXZjw=="},
  {"q":28952,"lesson":2772,"f":"opt","oid":1597466,"md5_old":"3fe85fd7b2a573dfb51430aec1cb3ec7","md5_new":"a9b3081fe73b4cc5981cdce330853cc2","at":0,"len":14,"b":"2KXZkNmE2Y7ZiSDYpdmQ2K7ZktmI2Y7YqtmQ2YfZkA=="},
  {"q":28952,"lesson":2772,"f":"opt","oid":1597467,"md5_old":"c8a6ba8b0de715bf44b66726ccce2f16","md5_new":"bd398b05070defbda8377367c860ea5c","at":0,"len":16,"b":"2KXZkNmE2Y7ZiSDYo9mO2KjZkNmK2YfZkCDZitmO2LnZktmC2Y/ZiNio2Y4="},
  {"q":28952,"lesson":2772,"f":"opt","oid":1597468,"md5_old":"8a1fd19f068648e28b68d087aa833c34","md5_new":"6ab045faa7d523d56a1d97290eb0d00b","at":0,"len":14,"b":"2KXZkNmE2Y7ZiSDYrNmQ2YrYsdmO2KfZhtmQ2YfZkA=="},
  {"q":28952,"lesson":2772,"f":"ex","oid":null,"md5_old":"f2edb09acf36c35ec641c5039014fff3","md5_new":"ce09c9e175d1bc4898322ae912d903ac","at":11,"len":80,"b":"2YLZj9mI2YTZjyDYtdmO2LHZjtin2K3Zjtip2Ys6IMKr2LDZjtmH2Y7YqNmOINil2ZDZhNmO2Ykg2KPZjtio2ZDZitmH2ZAg2YrZjti52ZLZgtmP2YjYqNmOINmE2ZDZitmP2K7Zktio2ZDYsdmO2YfZjyDYqNmQ2YfZjtin"},
  {"q":28953,"lesson":2772,"f":"ex","oid":null,"md5_old":"6cced5d789e6723fed9f9cc64a397577","md5_new":"df35cc97bec76b04ac1dcf81eac87c29","at":122,"len":42,"b":"2YrZjtmw2KjZj9mG2Y7ZitmR2Y4g2YTZjtinINiq2Y7Zgtuh2LXZj9i126Eg2LHZj9ih26HZitmO2KfZg9mOINi52Y7ZhNmO2YnZsNmTINil2ZDYrtuh2YjZjtiq2ZDZg9mOINmB2Y7ZitmO2YPZkNmK2K/Zj9mI2KfZkiDZhNmO2YPZjiDZg9mO2Yrbodiv2YvYp9uW"},
  {"q":28981,"lesson":2775,"f":"ex","oid":null,"md5_old":"a271d2f0f669f624dde3b46fdca695e9","md5_new":"7dec880caabb7c1208949cf91bd9e3dd","at":47,"len":26,"b":"2YHZjtix2Y7Yp9i62Y4g2KXZkNmE2Y7Zidmw2ZMg2KPZjtmH26HZhNmQ2YfZkNumINmB2Y7YrNmO2KfZk9ih2Y4g2KjZkNi52ZDYrNuh2YTZliDYs9mO2YXZkNmK2YbZlg=="},
  {"q":29268,"lesson":2803,"f":"ex","oid":null,"md5_old":"e67f4a0f96aff31f9bd1cf53da476e30","md5_new":"725bcfb7b75653413957af59d7388cad","at":61,"len":43,"b":"2bHYqtmR2Y7ZgtmP2YjYp9mSINmx2YTZhNmR2Y7Zh9mOINil2ZDZhiDZg9mP2YbYqtmP2YUg2YXZkdmP2KTbodmF2ZDZhtmQ2Yo="},
  {"q":29278,"lesson":2804,"f":"ex","oid":null,"md5_old":"faace27c999189b23a8d7711290cec9d","md5_new":"b4600036fef116a2b776dbc4baafa44e","at":42,"len":135,"b":"2YbZj9iz2Y8g2LHZjtio2Y7ZkdmH2Y8g2KfZhNix2Y7Zkdit2ZDZitmF2Y4g2YHZjtmG2Y7Yp9iv2Y7Yp9mH2Y8g2KjZkNiq2Y7YttmO2LHZj9mR2LnZjSDZiNmO2K7Zj9i02Y/ZiNi52Y0uINmC2Y7Yp9mE2Y4g2KfZhNmE2Y7ZkdmH2Y8g2KrZjti52Y7Yp9mE2Y7ZiSDYudmO2YbZkiDZitmP2YjZhtmP2LPZjjog77S/2YHZjtmG2Y7Yp9iv2Y7ZidmwINmB2ZDZiiDZsdmE2LjZkdmP2YTZj9mF2Y7ZsNiq2ZAg2KPZjtmGINmE2ZHZjtin2ZMg2KXZkNmE2Y7ZsNmH2Y4g2KXZkNmE2ZHZjtin2ZMg2KPZjtmG2KrZjiDYs9mP2Kjbodit2Y7ZsNmG2Y7Zg9mOINil2ZDZhtmR2ZDZiiDZg9mP2YbYqtmPINmF2ZDZhtmOINmx2YTYuNmR2Y7ZsA=="}
]$kf$::jsonb)
             as x(q bigint, lesson bigint, f text, oid bigint, md5_old text, md5_new text, at int, len int, b text)
  loop
    if not exists (select 1 from items i join questions x on x.quiz_id = i.quiz_id where i.lesson_id = r.lesson and x.id = r.q) then
      raise exception 'السؤال % ليس من الكتاب % — لا يُكتب شيء', r.q, r.lesson; end if;
    if r.f = 'stem' then select x.body into b from questions x where x.id = r.q for update;
    elsif r.f = 'opt' then select o.body into b from options o where o.id = r.oid and o.question_id = r.q for update;
    elsif r.f = 'ex' then select k.explanation into b from question_keys k where k.question_id = r.q for update;
    else raise exception 'حقلٌ لا يُعرف: %', r.f; end if;
    if not found then raise exception 'السؤال % (%) لا يوجد', r.q, r.f; end if;
    if md5(b) = r.md5_new then sq := sq + 1; continue; end if;
    if md5(b) is distinct from r.md5_old then
      raise exception 'السؤال % (% %): نصُّه تغيّر منذ التجربة — لا يُكتب شيء', r.q, r.f, r.oid; end if;
    b := overlay(b placing convert_from(decode(r.b, 'base64'), 'UTF8') from r.at + 1 for r.len);
    if md5(b) <> r.md5_new then raise exception 'السؤال % (%): الناتجُ غيرُ ما قِيس — لا يُكتب شيء', r.q, r.f; end if;
    if r.f = 'stem' then update questions set body = b where id = r.q;
    elsif r.f = 'opt' then update options set body = b where id = r.oid;
    else update question_keys set explanation = b where question_id = r.q; end if;
    nq := nq + 1;
  end loop;

  select string_agg(x, ' · ') into v_bad from (
    select qt.lesson_id || ' س' || qt.qid || ': «' || left(qt.f, 50) || '»' x from (
      select i.lesson_id, x.id qid, f.f,
             ' ' || btrim(regexp_replace(translate(regexp_replace(normalize(library_book_text(i.quiz_id), NFC), '[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]', '', 'g'), 'ٱأإآى', 'ااااي'), '[^ء-ي]+', ' ', 'g')) || ' ' nb,
             btrim(regexp_replace(translate(regexp_replace(normalize(f.f, NFC), '[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]', '', 'g'), 'ٱأإآى', 'ااااي'), '[^ء-ي]+', ' ', 'g')) p
        from items i join questions x on x.quiz_id = i.quiz_id and x.retired_at is null
        join question_keys kk on kk.question_id = x.id
        cross join lateral regexp_matches(coalesce(kk.explanation, ''), '«([^»]+)»', 'g') m
        cross join lateral regexp_split_to_table(m[1], '…') f(f)
       where i.lesson_id = any(v_ids)) qt
     where length(qt.p) > 3 and strpos(qt.nb, ' ' || qt.p || ' ') = 0
    union all
    select i.lesson_id || ' س' || x.id || ' آيةٌ ليست بنصّ المجمع: ﴿' || left(m[1], 40) || '﴾'
      from items i join questions x on x.quiz_id = i.quiz_id and x.retired_at is null
      cross join lateral (select x.body t union all select o.body from options o where o.question_id = x.id
                          union all select k.explanation from question_keys k where k.question_id = x.id) f
      cross join lateral regexp_matches(coalesce(f.t, ''), '﴿([^﴾]*)﴾', 'g') m
     where i.lesson_id = any(v_ids) and md5(m[1]) <> all(v_ok)
    union all
    select 'نسخةٌ قديمة في اختبار ' || i.lesson_id from passages p join items i on i.quiz_id = p.quiz_id
     where i.lesson_id = any(v_ids) and p.body is not null
  ) g;
  if v_bad is not null then raise exception 'لا يُكتب شيء: %', v_bad; end if;
  raise notice '395 · الجزء 4: كُتب % كتاباً (ومن قبل %) · و% حقلاً في الأسئلة (ومن قبل %)', nb, sb, nq, sq;
end $do$;

-- ── الجزء 5 من 7: الكتب 2805 · 2806 · 2807 · 2808 · 2809 · 2810 · 2811 · 2812 · 2813 · 2814 · 2815 · 2816 ──
do $do$
declare
  r record; e record; b text; nb int := 0; sb int := 0; nq int := 0; sq int := 0; v_bad text;
  v_ids constant bigint[] := array[2805,2806,2807,2808,2809,2810,2811,2812,2813,2814,2815,2816];
  v_qids constant bigint[] := array[29287,29288,29289,29290,29298,29308,29317,29331,29337,29591,29593,29594,29601,29604,29607,29608,29612,29618]::bigint[];
  v_ok constant text[] := array['734068730c469a03d73709d790b05793','2280e3df984efb0236790eec367680ae','8773a0968d0543f3f6a883b09a1523d0','8c75b190f5ff4e14312e70a900593298','21c69d8ec0179d4e02f6edbe65677a49','a467beb08b92f6f382b1ca2b0e1b2882','3bcdff0943365e0884e8140bec47d426','f0b2a8854d7b1ff8f22628ac5dcfaf6c','799e05fe65dbc4ff15bdfe1c1c659f95','d83fbf2aadc75fde91db947fb044c706','f866533f5d5bb41c93ecad7db789e8ab','4e97b10780135177b5dc9f8d693d8174','f47faefb6b8a9eaa10ce53ec66dd1ae1'];
begin
  if exists (select 1 from items i join questions x on x.quiz_id = i.quiz_id and x.retired_at is null
              where i.lesson_id = any(v_ids) and x.kind in ('sentence','judge')) then
    raise exception 'في أحد الكتب سؤالُ ضغطٍ أو حكم — لا يُكتب شيء'; end if;
  if exists (select 1 from answers a where a.question_id = any(v_qids)) then
    raise exception 'على سؤالٍ يُعدَّل إجاباتٌ — لا يُكتب شيء'; end if;
  if (select count(*) from questions x where x.id = any(v_qids) and x.retired_at is null) <> cardinality(v_qids) then
    raise exception 'سؤالٌ يُعدَّل لا يوجد أو متقاعد — لا يُكتب شيء'; end if;

  for r in select * from jsonb_to_recordset($kf$[
  {"item":5625,"lesson":2805,"md5_old":"36b9a680684d5058825c874712344387","md5_new":"d5c86055ee785607a33f976f13b1972b","edits":[{"at":280,"len":321,"b":"2YLZjtin2ZLZhNmOINin2ZLZhNmE2Y7ZkdmA2YfZjyDYqtmO2LnZjtin2ZLZhNmO2YnZkjoKCu+0v9mB2Y7ZhtmO2KfYr9mO2KrbodmH2Y8g2bHZhNuh2YXZjtmE2Y7ZsNmT2KbZkNmD2Y7YqdmPINmI2Y7Zh9mP2YjZjiDZgtmO2KfZk9im2ZDZhdmeINmK2Y/YtdmO2YTZkdmQ2Yog2YHZkNmKINmx2YTbodmF2ZDYrduh2LHZjtin2KjZkCDYo9mO2YbZkdmOINmx2YTZhNmR2Y7Zh9mOINmK2Y/YqNmO2LTZkdmQ2LHZj9mD2Y4g2KjZkNmK2Y7Yrduh2YrZjtmJ2bDvtL4gW9ii2YQg2LnZhdix2KfZhjogMzldLgoK2YLZjtin2ZLZhNmOINiy2Y7Zg9mO2LHZkNmK2Y7Zkdin2ZI6IO+0v9ix2Y7YqNmR2ZAg2KPZjtmG2ZHZjtmJ2bAg2YrZjtmD2Y/ZiNmG2Y8g2YTZkNmKINi62Y/ZhNmO2bDZhdmeINmI2Y7ZgtmO2K/boSDYqNmO2YTZjti62Y7ZhtmQ2YrZjiDZsdmE26HZg9mQ2KjZjtix2Y8g2YjZjtmx2YXbodix2Y7Yo9mO2KrZkNmKINi52Y7Yp9mC2ZDYsdme25bvtL4gW9ii2YQg2LnZhdix2KfZhjogNDBd"}]},
  {"item":5626,"lesson":2806,"md5_old":"7d742d4888fc952f0d9660c25d466edb","md5_new":"d5b8619d9dc6f784536d0db3d7e29df3","edits":[{"at":335,"len":0,"b":"INmF2Y7YpyDZhNmO2YPZj9mFINmF2ZHZkNmG26Eg2KXZkNmE2Y7ZsNmH2Y0g2LrZjtmK26HYsdmP2YfZj9ul2ZPblg=="}]},
  {"item":5627,"lesson":2807,"md5_old":"fc28b71cf8927c049f566c972a02d2f6","md5_new":"7b70cc454918f418906df4b41c2c4a2a","edits":[{"at":131,"len":103,"b":""},{"at":303,"len":129,"b":"2YjZjtmB2ZDZitmSINi12Y7YrdmQ2YrZktit2ZAg2KfZktmE2ZLYqNmP2K7Zjtin2ZLYsdmQ2YrZkNmRINij2Y7ZhtmO2ZEg2YfZjtin2ZLYrNmO2LHZjiDZgtmO2KfZktmE2Y7YqtmSINmE2Y7Zh9mPOiDYotmE2YTZjtmR2YDZh9mPINin2ZLZhNmO2ZHYsNmQ2YrZkiDYo9mO2YXZjtix2Y7Zg9mOINio2ZDZh9mO2LDZjtin2ZLYnyDZgtmO2KfZktmE2Y46INmG2Y7YudmO2YXZki4KCtmC2Y7Yp9mS2YTZjtiq2ZI6INil2ZDYsNmO2YbZkiDZhNmO2KfZkiDZitmP2LbZjtmK2ZDZkdi52Y/ZhtmO2KfZki4KCtmB2Y7ZhNmO2YXZjtmR2KfZkiDYp9io2ZLYqtmO2LnZjtiv2Y4g2KXZkNio2ZLYsdmO2KfZktmH2ZDZitmS2YXZjyDYudmO2YbZktmH2Y/ZhdmSINiv2Y7YudmO2KfZkiDYsdmO2KjZjtmR2YfZjzog77S/2LHZkdmO2KjZkdmO2YbZjtin2ZMg2KXZkNmG2ZHZkNmK2ZMg2KPZjtiz26HZg9mO2YbYqtmPINmF2ZDZhiDYsNmP2LHZkdmQ2YrZkdmO2KrZkNmKINio2ZDZiNmO2KfYr9mNINi62Y7Zituh2LHZkCDYsNmQ2Yog2LLZjtix26HYudmNINi52ZDZhtiv2Y4g2KjZjtmK26HYqtmQ2YPZjiDZsdmE26HZhdmP2K3Zjtix2ZHZjtmF2ZDvtL4gW9il2ZDYqNmS2LHZjtin2ZLZh9mQ2YrZktmF2Y46IDM3XQ=="}]},
  {"item":5631,"lesson":2811,"md5_old":"f068b0e8a12c9a728b1d921ba0eac7af","md5_new":"eefa87e6a2a2f0b4d3bbc91b0e05dc7f","edits":[{"at":393,"len":1,"b":"2Y4="},{"at":594,"len":0,"b":"INmI2Y7Zh9mP2YXboSDZhNmO2Kcg2YrZjti026HYudmP2LHZj9mI2YbZjg=="},{"at":720,"len":31,"b":""}]},
  {"item":5632,"lesson":2812,"md5_old":"c14996bdd4bef163549997019f1c9a56","md5_new":"a6469678172c235f27b362c1013ddeff","edits":[{"at":600,"len":3,"b":"INin2ZLZhNmE2Y7ZkdmA2YfZjyDYqtmO2LnZjtin2ZLZhNmO2YnZkjog77S/2YHZjtmE2Y7ZhdmR2Y7YpyDYudmO2KrZjtmI26HYp9mSINi52Y7ZhiDZhdmR2Y7YpyDZhtmP2YfZj9mI2KfZkiDYudmO2YbbodmH2Y8g"}]},
  {"item":5633,"lesson":2813,"md5_old":"5b1bae98ef09feca2d7ddac51ec33628","md5_new":"6e4205fab476d76b8b857d243061b396","edits":[{"at":415,"len":0,"b":"INmI2Y7ZhNmO2Kcg2KrZjtmD2Y/ZhiDZhdmR2Y7YudmOINmx2YTbodmD2Y7ZsNmB2ZDYsdmQ2YrZhtmO"},{"at":523,"len":95,"b":"77S/2LPZjtmA2ZTZjtin2YjZkNmK2ZMg2KXZkNmE2Y7ZidmwINis2Y7YqNmO2YTZliDZitmO2Lnbodi12ZDZhdmP2YbZkNmKINmF2ZDZhtmOINmx2YTbodmF2Y7Yp9mT2KHZkNua77S+IFvZh9mI2K86IDQzXS4KCtmC2Y7Yp9mS2YTZjiDZhtmP2YjZktit2Yw6IO+0v9mE2Y7YpyDYudmO2KfYtdmQ2YXZjiDZsdmE26HZitmO2YjbodmF2Y4g2YXZkNmG26Eg2KPZjtmF26HYsdmQINmx2YTZhNmR2Y7Zh9mQINil2ZDZhNmR2Y7YpyDZhdmO2YYg2LHZkdmO2K3ZkNmF2Y7bmu+0viBb2YfZiNivOiA0M10="}]},
  {"item":5634,"lesson":2814,"md5_old":"f2b452d0f37691622d7839a394a5fb02","md5_new":"c68de46f32b905c3634f43970d3fd863","edits":[{"at":990,"len":216,"b":""}]},
  {"item":5636,"lesson":2816,"md5_old":"55bcf8477647753b6afdcb8615625c0d","md5_new":"6bbb6f08f61fa1fd64fe1769d0f4718e","edits":[{"at":217,"len":1,"b":"2Y4="}]}
]$kf$::jsonb)
             as x(item bigint, lesson bigint, md5_old text, md5_new text, edits jsonb)
  loop
    select i.body into b from items i where i.id = r.item and i.lesson_id = r.lesson and i.kind = 'text' for update;
    if not found then raise exception 'المادّة % (الدرس %) لا توجد', r.item, r.lesson; end if;
    if md5(b) = r.md5_new then sb := sb + 1; continue; end if;
    if md5(b) is distinct from r.md5_old then
      raise exception 'المادّة % (الدرس %): نصُّها تغيّر منذ التجربة — لا يُكتب شيء', r.item, r.lesson; end if;
    for e in select (x->>'at')::int as at, (x->>'len')::int as len, convert_from(decode(x->>'b', 'base64'), 'UTF8') as t
               from jsonb_array_elements(r.edits) x order by (x->>'at')::int desc
    loop
      b := overlay(b placing e.t from e.at + 1 for e.len);
    end loop;
    if md5(b) <> r.md5_new then raise exception 'المادّة % (الدرس %): الناتجُ غيرُ ما قِيس — لا يُكتب شيء', r.item, r.lesson; end if;
    update items set body = b where id = r.item;
    nb := nb + 1;
  end loop;

  for r in select * from jsonb_to_recordset($kf$[
  {"q":29287,"lesson":2805,"f":"ex","oid":null,"md5_old":"ff1ac2d452dbd6641e60066997373fc8","md5_new":"2aee7d6de2c46b8af5e547198c976150","at":40,"len":74,"b":"77S/2YHZjtmG2Y7Yp9iv2Y7Yqtuh2YfZjyDZsdmE26HZhdmO2YTZjtmw2ZPYptmQ2YPZjtip2Y8g2YjZjtmH2Y/ZiNmOINmC2Y7Yp9mT2KbZkNmF2Z4g2YrZj9i12Y7ZhNmR2ZDZiiDZgdmQ2Yog2bHZhNuh2YXZkNit26HYsdmO2KfYqNmQINij2Y7ZhtmR2Y4g2bHZhNmE2ZHZjtmH2Y4g2YrZj9io2Y7YtNmR2ZDYsdmP2YPZjiDYqNmQ2YrZjtit26HZitmO2YnZsO+0vg=="},
  {"q":29288,"lesson":2805,"f":"ex","oid":null,"md5_old":"0ef9316cbdb10e14c5f9fa6bcf63b4ba","md5_new":"50662d807be5988ecef355afe9d6e92b","at":31,"len":78,"b":"77S/2YHZjtmG2Y7Yp9iv2Y7Yqtuh2YfZjyDZsdmE26HZhdmO2YTZjtmw2ZPYptmQ2YPZjtip2Y8g2YjZjtmH2Y/ZiNmOINmC2Y7Yp9mT2KbZkNmF2Z4g2YrZj9i12Y7ZhNmR2ZDZiiDZgdmQ2Yog2bHZhNuh2YXZkNit26HYsdmO2KfYqNmQINij2Y7ZhtmR2Y4g2bHZhNmE2ZHZjtmH2Y4g2YrZj9io2Y7YtNmR2ZDYsdmP2YPZjiDYqNmQ2YrZjtit26HZitmO2YnZsA=="},
  {"q":29289,"lesson":2805,"f":"stem","oid":null,"md5_old":"b6097d1b7282665e336f8b6af08800e4","md5_new":"b7c5b2a61be1e5f8fe25a8985ca53817","at":0,"len":68,"b":"2YXZjtin2LDZjtinINmB2Y7YudmO2YTZjiDYstmO2YPZjtix2ZDZitmO2ZHYpyDYudmO2YTZjtmK2ZLZh9mQINin2YTYs9mO2ZHZhNmO2KfZhdmPINit2ZDZitmG2Y4g2LPZjtmF2ZDYudmOINio2ZDYtNmO2KfYsdmO2KnZjiDYp9mE2ZI="},
  {"q":29289,"lesson":2805,"f":"opt","oid":1598494,"md5_old":"46f0762b35590ca5352822c5e69dfea2","md5_new":"679aca9916e6d2a21dc1086cd823c2fa","at":0,"len":67,"b":"2LPZjtij2Y7ZhNmOINix2Y7YqNmO2ZHZh9mPINmD2Y7ZitmS2YHZjiDZitmO2YPZj9mI2YbZjyDZhNmO2YfZjyDYutmP2YTZjtin2YXZjCDZiNmO2YLZjtiv2ZIg2KjZjtmE2Y7YutmO2YfZjyDYp9mE2ZLZg9mQ2KjZjtix2Y8="},
  {"q":29289,"lesson":2805,"f":"opt","oid":1598495,"md5_old":"1a8e1cd1e3e36c6eca816ed8b7809768","md5_new":"cd3870518776117b1aa2600961575dd4","at":0,"len":47,"b":"2K3Zjtiy2ZDZhtmOINit2Y/YstmS2YbYp9mLINi02Y7Yr9mQ2YrYr9in2Ysg2YjZjtiu2Y7Yp9mB2Y4g2YXZkNmG2Y4g2KfZhNmS"},
  {"q":29289,"lesson":2805,"f":"ex","oid":null,"md5_old":"2a5845b7f223f3c409f7d8f04f37269e","md5_new":"b4cd4c0b32a5d4b4b0d2d54011cca5a8","at":11,"len":103,"b":"2LDZktmD2Y/YsdmPINmC2Y7ZiNmS2YTZjtmH2Y86IMKr2YLZjtin2YTZjiDYstmO2YPZjtix2ZDZitmO2ZHYpzog77S/2LHZjtio2ZHZkCDYo9mO2YbZkdmO2YnZsCDZitmO2YPZj9mI2YbZjyDZhNmQ2Yog2LrZj9mE2Y7ZsNmF2Z4g2YjZjtmC2Y7Yr9uhINio2Y7ZhNmO2LrZjtmG2ZDZitmOINmx2YTbodmD2ZDYqNmO2LHZjyDZiNmO2bHZhduh2LHZjtij2Y7YqtmQ2Yog2LnZjtin2YLZkNix2Z7blu+0vg=="},
  {"q":29290,"lesson":2805,"f":"opt","oid":1598499,"md5_old":"4334ca091631e2c23086004f75a225b0","md5_new":"b55ace59647baab4a234f2195637768e","at":0,"len":68,"b":"2LPZj9ik2Y7Yp9mE2Y8g2LLZjtmD2Y7YsdmQ2YrZjtmR2Kcg2LHZjtio2Y7ZkdmH2Y8g2LnZjtmG2ZAg2KfZhNmS2LrZj9mE2Y7Yp9mF2ZAg2YjZjti02Y/Zg9mS2LHZj9mH2Y8g2YTZkNmE2Y7ZkdmH2ZAg2LnZjtmE2Y7ZiSDZgdmO2LbZktmE2ZDZh9mQINin2YTZkg=="},
  {"q":29290,"lesson":2805,"f":"ex","oid":null,"md5_old":"c9619b000f88a90e7947c316598e1195","md5_new":"4586697c2427d6ae368d224a476f67a4","at":122,"len":38,"b":"77S/2YHZjtmG2Y7Yp9iv2Y7Yqtuh2YfZjyDZsdmE26HZhdmO2YTZjtmw2ZPYptmQ2YPZjtip2Y8g2YjZjtmH2Y/ZiNmOINmC2Y7Yp9mT2KbZkNmF2Z4g2YrZj9i12Y7ZhNmR2ZDZiiDZgdmQ2Yog2bHZhNuh2YXZkNit26HYsdmO2KfYqNmQINij2Y7ZhtmR2Y4g2bHZhNmE2ZHZjtmH2Y4g2YrZj9io2Y7YtNmR2ZDYsdmP2YPZjiDYqNmQ2YrZjtit26HZitmO2YnZsO+0vg=="},
  {"q":29298,"lesson":2806,"f":"ex","oid":null,"md5_old":"8c6aa773265ee7b39747747139a29a1f","md5_new":"8146e0d49c4204e3866f500757f50321","at":54,"len":30,"b":"2YrZjtmw2YLZjtmI26HZhdmQINmx2Lnbodio2Y/Yr9mP2YjYp9mSINmx2YTZhNmR2Y7Zh9mOINmF2Y7YpyDZhNmO2YPZj9mFINmF2ZHZkNmG26Eg2KXZkNmE2Y7ZsNmH2Y0g2LrZjtmK26HYsdmP2YfZj9ul2ZPblg=="},
  {"q":29308,"lesson":2807,"f":"ex","oid":null,"md5_old":"9fc02c1f4380d7149ccb0f84b508df10","md5_new":"a62995871aba0fdfdcc52a04e03d2672","at":41,"len":120,"b":"2YTZjtmH2Y86INii2YTZhNmO2ZHZh9mPINin2YTZjtmR2LDZkNmKINij2Y7ZhdmO2LHZjtmD2Y4g2KjZkNmH2Y7YsNmO2KfYnyDZgtmO2KfZhNmOOiDZhtmO2LnZjtmF2ZIuINmC2Y7Yp9mE2Y7YqtmSOiDYpdmQ2LDZjtmG2ZIg2YTZjtinINmK2Y/YttmO2YrZkNmR2LnZj9mG2Y7Ypw=="},
  {"q":29317,"lesson":2808,"f":"ex","oid":null,"md5_old":"d4089db09b43244628d877f00f1c7b72","md5_new":"05aaa984ede966635f44a68a7358fc09","at":42,"len":45,"b":"2YLZj9mE26HZhtmO2Kcg2YrZjtmw2YbZjtin2LHZjyDZg9mP2YjZhtmQ2Yog2KjZjtix26HYr9mX2Kcg2YjZjtiz2Y7ZhNmO2bDZhdmL2Kcg2LnZjtmE2Y7Zidmw2ZMg2KXZkNio26HYsdmO2bDZh9mQ2YrZhdmO"},
  {"q":29331,"lesson":2809,"f":"ex","oid":null,"md5_old":"0784133f853c546bf366e66870bc9a55","md5_new":"4d3017672013c9e82153d8c097c09460","at":39,"len":185,"b":"2YLZjtin2YTZjiDYp9mE2YTZjtmR2YfZjyDYqtmO2LnZjtin2YTZjtmJINi52Y7ZhtmSINmK2Y/ZiNmG2Y/Ys9mOOiDvtL/ZgdmO2YbZjtin2K/ZjtmJ2bAg2YHZkNmKINmx2YTYuNmR2Y/ZhNmP2YXZjtmw2KrZkCDYo9mO2YYg2YTZkdmO2KfZkyDYpdmQ2YTZjtmw2YfZjiDYpdmQ2YTZkdmO2KfZkyDYo9mO2YbYqtmOINiz2Y/YqNuh2K3Zjtmw2YbZjtmD2Y4g2KXZkNmG2ZHZkNmKINmD2Y/Zhtiq2Y8g2YXZkNmG2Y4g2bHZhNi42ZHZjtmw2YTZkNmF2ZDZitmG2Y7vtL4gW9in2YTYo9mG2KjZitin2KE6IDg3XS4g2LPZjtmF2ZDYudmOINin2YTZhNmO2ZHZh9mPINin2YTYs9mO2ZHZhdmQ2YrYudmPINin2YTZkti52Y7ZhNmQ2YrZhdmPINiv2Y/YudmO2KfYodmO2YfZjyDZiNmO2KfYs9mS2KrZjtis2Y7Ypw=="},
  {"q":29337,"lesson":2810,"f":"ex","oid":null,"md5_old":"69a2f32a762c6f90ac0e1caa80c7d9e6","md5_new":"cc1a9c445c72be7f65fcf1edd3da7c13","at":80,"len":32,"b":"2YjZjtmB2Y7Yr9mO2YrbodmG2Y7ZsNmH2Y8g2KjZkNiw2ZDYqNuh2K3ZjSDYudmO2LjZkNmK2YXZlg=="},
  {"q":29591,"lesson":2811,"f":"opt","oid":1599420,"md5_old":"4facb2d1dad037b441d34a97a96fe242","md5_new":"974f19b719f1cf201c1cecfb8b173c7b","at":16,"len":27,"b":"2KfZiyDZhdmQ2YbZkiDZgtmO2YjZktmE"},
  {"q":29591,"lesson":2811,"f":"ex","oid":null,"md5_old":"abd27e2691631414e324ba410015cc11","md5_new":"8479bae0058c10d9a4b2ce62ca9a7054","at":46,"len":124,"b":"2YbZjyDZg9mO2YTZjtin2YXZjiDYp9mE2YbZjtmR2YXZktmE2Y7YqdmQINin2YTZktit2Y7Zg9mQ2YrZhdmO2KnZkCDZhdmQ2YbZkiDYqNmO2LnZkNmK2K/ZjS4g2KrZjtio2Y7Ys9mO2ZHZhdmOINi22Y7Yp9it2ZDZg9in2Ysg2YXZkNmG2ZIg2YLZjtmI2ZLZhNmQ2YfZjtin"},
  {"q":29593,"lesson":2811,"f":"ex","oid":null,"md5_old":"5afb93c73853f196663902182faf0c09","md5_new":"cbf7fff83f67971c6bedc41872658631","at":132,"len":69,"b":"2bHYr9uh2K7Zj9mE2Y/ZiNin2ZIg2YXZjtiz2Y7ZsNmD2ZDZhtmO2YPZj9mF26Eg2YTZjtinINmK2Y7Yrduh2LfZkNmF2Y7ZhtmR2Y7Zg9mP2YXboSDYs9mP2YTZjtmK26HZhdmO2bDZhtmPINmI2Y7YrNmP2YbZj9mI2K/Zj9mH2Y/bpSDZiNmO2YfZj9mF26Eg2YTZjtinINmK2Y7YtNuh2LnZj9ix2Y/ZiNmG2Y4="},
  {"q":29594,"lesson":2811,"f":"ex","oid":null,"md5_old":"2e3e64ce6389c381d6e3eedd9252aa69","md5_new":"a646f3de25ab4afcaf7a679dd9252124","at":139,"len":69,"b":"2bHYr9uh2K7Zj9mE2Y/ZiNin2ZIg2YXZjtiz2Y7ZsNmD2ZDZhtmO2YPZj9mF26Eg2YTZjtinINmK2Y7Yrduh2LfZkNmF2Y7ZhtmR2Y7Zg9mP2YXboSDYs9mP2YTZjtmK26HZhdmO2bDZhtmPINmI2Y7YrNmP2YbZj9mI2K/Zj9mH2Y/bpSDZiNmO2YfZj9mF26Eg2YTZjtinINmK2Y7YtNuh2LnZj9ix2Y/ZiNmG2Y4="},
  {"q":29601,"lesson":2813,"f":"stem","oid":null,"md5_old":"f65bb3e95c376331f0236304f05587fb","md5_new":"fdc0bf2d3cd0335bd8e908e023d02925","at":51,"len":29,"b":"77S/2YrZjtmw2KjZj9mG2Y7ZitmR2Y4g2bHYsduh2YPZjtioINmF2ZHZjti52Y7ZhtmO2Kcg2YjZjtmE2Y7YpyDYqtmO2YPZj9mGINmF2ZHZjti52Y4g2bHZhNuh2YPZjtmw2YHZkNix2ZDZitmG2Y7vtL4="},
  {"q":29601,"lesson":2813,"f":"ex","oid":null,"md5_old":"e0d93a1c91aca246607b0ef165822e21","md5_new":"c05e85a52f0627c886bae99e5077b28c","at":35,"len":53,"b":"2YTZkNin2KjZktmG2Y8g2YjZjtmC2Y7Yp9mE2Y46IO+0v9iz2Y7ZgNmU2Y7Yp9mI2ZDZitmTINil2ZDZhNmO2YnZsCDYrNmO2KjZjtmE2ZYg2YrZjti526HYtdmQ2YXZj9mG2ZDZiiDZhdmQ2YbZjiDZsdmE26HZhdmO2KfZk9ih2ZDbmu+0vg=="},
  {"q":29604,"lesson":2813,"f":"ex","oid":null,"md5_old":"3f968a5d5ef7647b7161bdbf47ade06b","md5_new":"178158a036393cc99bd1d83040717d15","at":66,"len":25,"b":"2ZHZjtmH2Y/bpSDZhNmO2Yrbodiz2Y4g2YXZkNmG26Eg2KPZjtmH26HZhNmQ2YPZjtuW"},
  {"q":29607,"lesson":2814,"f":"stem","oid":null,"md5_old":"7d16adef5132d3b37239d1796bd4542b","md5_new":"d594681e86eaf2872dc5e703fb9dcaf9","at":30,"len":48,"b":"2Y0g2KjZjti52ZLYr9mOINij2Y7ZhtmSINij2Y7ZitmS2YLZjtmG2Y7YqtmSINio2ZDYtdmQ2K/ZktmC2ZAg2LPZj9mE2Y7ZitmS2YXZjtin2YbZjg=="},
  {"q":29607,"lesson":2814,"f":"opt","oid":1599467,"md5_old":"91f25c0090370f06747254e9ccfe2783","md5_new":"05f363f458c25a2493a4031970f6e79b","at":0,"len":42,"b":"2KrZjtix2Y7Zg9mO2KrZkiDYs9mP2KzZj9mI2K/ZjiDYp9mE2LTZjtmR2YXZktiz2ZAg2YjZjtij2Y7Ys9mS2YTZjtmF2Y7YqtmSINmE2ZDZhNmO2ZHZh9mQINix2Y7YqNmQ2ZEg2KfZhNmS2LnZjtin2YTZjtmF2ZDZitmG2Y4="},
  {"q":29607,"lesson":2814,"f":"ex","oid":null,"md5_old":"7a11202f095ac1d98b63944ab4339eea","md5_new":"16a0c39db8e4a00ee5e2af5f4247a16c","at":40,"len":97,"b":"2KrZjtix2Y7Zg9mO2KrZkiDYs9mP2KzZj9mI2K/ZjiDYp9mE2LTZjtmR2YXZktiz2ZAg2KjZkNmE2Y7YpyDYqtmO2LHZjtiv2Y/Zkdiv2Y0uwrsg2YjZjsKr2YLZjtin2YTZjtiq2ZAg2KfZhNmS2YXZjtmE2ZDZg9mO2KnZjyDZgdmQ2Yog2K/Zj9i52Y7Yp9im2ZDZh9mO2Kc6IO+0v9ix2Y7YqNmR2ZAg2KXZkNmG2ZHZkNmKINi42Y7ZhNmO2YXbodiq2Y8g2YbZjtmB26HYs9mQ2Yog2YjZjtij2Y7Ys9uh2YTZjtmF26HYqtmPINmF2Y7YudmOINiz2Y/ZhNmO2YrbodmF2Y7ZsNmG2Y4g2YTZkNmE2ZHZjtmH2ZAg2LHZjtio2ZHZkCDZsdmE26HYudmO2bDZhNmO2YXZkNmK2YbZju+0vg=="},
  {"q":29608,"lesson":2814,"f":"ex","oid":null,"md5_old":"5c9b01d198e31737d2c279d2f101194f","md5_new":"bb0cada15f37148c597bc812cc054fc7","at":215,"len":67,"b":"2YTZjtiq2ZAg2KfZhNmS2YXZjtmE2ZDZg9mO2KnZjyDZgdmQ2Yog2K/Zj9i52Y7Yp9im2ZDZh9mO2Kc6IO+0v9ix2Y7YqNmR2ZAg2KXZkNmG2ZHZkNmKINi42Y7ZhNmO2YXbodiq2Y8g2YbZjtmB26HYs9mQ2Yog2YjZjtij2Y7Ys9uh2YTZjtmF26HYqtmPINmF2Y7YudmOINiz2Y/ZhNmO2YrbodmF2Y7ZsNmG2Y4g2YTZkNmE2ZHZjtmH2ZAg2LHZjtio2ZHZkCDZsdmE26HYudmO2bDZhNmO2YXZkNmK"},
  {"q":29612,"lesson":2815,"f":"ex","oid":null,"md5_old":"6357b57b17064ea2b3e27c59f0fdd4d8","md5_new":"fc43315ee803c9d3ae6bd7cf30c7f16c","at":121,"len":72,"b":"2YTZjiDYp9mE2YTZjtmR2YfZjyDYqtmO2LnZjtin2YTZjtmJOiDvtL/ZitmO2bDZitmO2K3bodmK2Y7ZidmwINiu2Y/YsNmQINmx2YTbodmD2ZDYqtmO2bDYqNmOINio2ZDZgtmP2YjZkdmO2KnZltuWINmI2Y7YodmO2KfYqtmO2YrbodmG2Y7ZsNmH2Y8g2bHZhNuh2K3Zj9mD26HZhdmOINi12Y7YqNmQ2YrZkdmX2Kc="},
  {"q":29618,"lesson":2816,"f":"ex","oid":null,"md5_old":"f0f00481a263aff481737213d879bd44","md5_new":"0a6422359c74f2e1f55638de031ff785","at":135,"len":36,"b":"2ZHZjtinINiq2Y7Yuduh2YTZj9mI2KfZkiDYudmO2YTZjtmK2ZHZjiDZiNmO2KPbodiq2Y/ZiNmG2ZDZiiDZhdmP2LPboQ=="}
]$kf$::jsonb)
             as x(q bigint, lesson bigint, f text, oid bigint, md5_old text, md5_new text, at int, len int, b text)
  loop
    if not exists (select 1 from items i join questions x on x.quiz_id = i.quiz_id where i.lesson_id = r.lesson and x.id = r.q) then
      raise exception 'السؤال % ليس من الكتاب % — لا يُكتب شيء', r.q, r.lesson; end if;
    if r.f = 'stem' then select x.body into b from questions x where x.id = r.q for update;
    elsif r.f = 'opt' then select o.body into b from options o where o.id = r.oid and o.question_id = r.q for update;
    elsif r.f = 'ex' then select k.explanation into b from question_keys k where k.question_id = r.q for update;
    else raise exception 'حقلٌ لا يُعرف: %', r.f; end if;
    if not found then raise exception 'السؤال % (%) لا يوجد', r.q, r.f; end if;
    if md5(b) = r.md5_new then sq := sq + 1; continue; end if;
    if md5(b) is distinct from r.md5_old then
      raise exception 'السؤال % (% %): نصُّه تغيّر منذ التجربة — لا يُكتب شيء', r.q, r.f, r.oid; end if;
    b := overlay(b placing convert_from(decode(r.b, 'base64'), 'UTF8') from r.at + 1 for r.len);
    if md5(b) <> r.md5_new then raise exception 'السؤال % (%): الناتجُ غيرُ ما قِيس — لا يُكتب شيء', r.q, r.f; end if;
    if r.f = 'stem' then update questions set body = b where id = r.q;
    elsif r.f = 'opt' then update options set body = b where id = r.oid;
    else update question_keys set explanation = b where question_id = r.q; end if;
    nq := nq + 1;
  end loop;

  select string_agg(x, ' · ') into v_bad from (
    select qt.lesson_id || ' س' || qt.qid || ': «' || left(qt.f, 50) || '»' x from (
      select i.lesson_id, x.id qid, f.f,
             ' ' || btrim(regexp_replace(translate(regexp_replace(normalize(library_book_text(i.quiz_id), NFC), '[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]', '', 'g'), 'ٱأإآى', 'ااااي'), '[^ء-ي]+', ' ', 'g')) || ' ' nb,
             btrim(regexp_replace(translate(regexp_replace(normalize(f.f, NFC), '[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]', '', 'g'), 'ٱأإآى', 'ااااي'), '[^ء-ي]+', ' ', 'g')) p
        from items i join questions x on x.quiz_id = i.quiz_id and x.retired_at is null
        join question_keys kk on kk.question_id = x.id
        cross join lateral regexp_matches(coalesce(kk.explanation, ''), '«([^»]+)»', 'g') m
        cross join lateral regexp_split_to_table(m[1], '…') f(f)
       where i.lesson_id = any(v_ids)) qt
     where length(qt.p) > 3 and strpos(qt.nb, ' ' || qt.p || ' ') = 0
    union all
    select i.lesson_id || ' س' || x.id || ' آيةٌ ليست بنصّ المجمع: ﴿' || left(m[1], 40) || '﴾'
      from items i join questions x on x.quiz_id = i.quiz_id and x.retired_at is null
      cross join lateral (select x.body t union all select o.body from options o where o.question_id = x.id
                          union all select k.explanation from question_keys k where k.question_id = x.id) f
      cross join lateral regexp_matches(coalesce(f.t, ''), '﴿([^﴾]*)﴾', 'g') m
     where i.lesson_id = any(v_ids) and md5(m[1]) <> all(v_ok)
    union all
    select 'نسخةٌ قديمة في اختبار ' || i.lesson_id from passages p join items i on i.quiz_id = p.quiz_id
     where i.lesson_id = any(v_ids) and p.body is not null
  ) g;
  if v_bad is not null then raise exception 'لا يُكتب شيء: %', v_bad; end if;
  raise notice '395 · الجزء 5: كُتب % كتاباً (ومن قبل %) · و% حقلاً في الأسئلة (ومن قبل %)', nb, sb, nq, sq;
end $do$;

-- ── الجزء 6 من 7: الكتب 2818 · 2819 · 2821 · 2822 · 2823 · 2824 · 2825 · 2826 · 2942 · 2943 · 2944 ──
do $do$
declare
  r record; e record; b text; nb int := 0; sb int := 0; nq int := 0; sq int := 0; v_bad text;
  v_ids constant bigint[] := array[2818,2819,2821,2822,2823,2824,2825,2826,2942,2943,2944];
  v_qids constant bigint[] := array[29625,29627,29628,29631,29632,29633,29649,29651,29652,29653,29656,29658,29659,29662,29667,30422]::bigint[];
  v_ok constant text[] := array['778f92efd43927bf32c4ff47b4ada9d1','9be167cd0540c3715c07c4e48ea8ec90','184a92ba4d0c8e670dd577fd3480509e','4439a31360ade3ac937db08d928a9727','93dd0134ac306a1fee2a24172eed7b23','8899e8bee776c7e217567f575cae161a','765d6882cb40c2ac7a76d60abebff601','229b7e2b5639eef34e18ab6fdea5b68f','0626423185ccfdd19034b3bb0c0b31fb'];
begin
  if exists (select 1 from items i join questions x on x.quiz_id = i.quiz_id and x.retired_at is null
              where i.lesson_id = any(v_ids) and x.kind in ('sentence','judge')) then
    raise exception 'في أحد الكتب سؤالُ ضغطٍ أو حكم — لا يُكتب شيء'; end if;
  if exists (select 1 from answers a where a.question_id = any(v_qids)) then
    raise exception 'على سؤالٍ يُعدَّل إجاباتٌ — لا يُكتب شيء'; end if;
  if (select count(*) from questions x where x.id = any(v_qids) and x.retired_at is null) <> cardinality(v_qids) then
    raise exception 'سؤالٌ يُعدَّل لا يوجد أو متقاعد — لا يُكتب شيء'; end if;

  for r in select * from jsonb_to_recordset($kf$[
  {"item":5638,"lesson":2818,"md5_old":"7c4f1673b78f0c9554c088cf25057244","md5_new":"2dfb9c32d04b1ab7c6b3348a32dae640","edits":[{"at":591,"len":94,"b":"2YLZjtin2ZLZhNmOINil2ZDYqNmS2LHZjtin2ZLZh9mQ2YrZktmF2Y86IO+0v9mI2Y7ZhdmO2YYg2YrZjtmC26HZhtmO2LfZjyDZhdmQ2YYg2LHZkdmO2K3bodmF2Y7YqdmQINix2Y7YqNmR2ZDZh9mQ26bZkyDYpdmQ2YTZkdmO2Kcg2bHZhNi22ZHZjtin2ZPZhNmR2Y/ZiNmG2Y7vtL4gW9in2YTYrdis2LE6IDU2XQ=="},{"at":937,"len":70,"b":""}]},
  {"item":5639,"lesson":2819,"md5_old":"3a099571ae4659d267a6c475fa34e3fa","md5_new":"802068652a423f62df1a3f50bdfbd8f2","edits":[{"at":397,"len":5,"b":""},{"at":559,"len":140,"b":""},{"at":823,"len":8,"b":"2Y/YudmO2YTZkNmR2YXZjw=="}]},
  {"item":5641,"lesson":2821,"md5_old":"2742685837073ef1a414569c2ea19bf9","md5_new":"4d8371e8c1e2ee77d983b78ea4bee1b4","edits":[{"at":305,"len":0,"b":"INi52ZDZhtiv2Y4g2KjZjtmK26HYqtmQ2YPZjiDZsdmE26HZhdmP2K3Zjtix2ZHZjtmF2ZA="}]},
  {"item":5643,"lesson":2823,"md5_old":"44453a6bb11fa724cd1a17e3ed138f49","md5_new":"76cf8fc11bb381fb154e88d18093199f","edits":[{"at":717,"len":156,"b":"2YLZjtin2ZLZhNmOINin2ZLZhNmE2Y7ZkdmA2YfZjyDYqtmO2LnZjtin2ZLZhNmO2YnZkjog77S/2LDZjtmw2YTZkNmD2Y4g2LnZkNmK2LPZjtmJINmx2KjbodmG2Y8g2YXZjtix26HZitmO2YXZjtuW77S+IFvZhdmO2LHZktmK2Y7ZhdmOOiAzNF0="}]},
  {"item":5644,"lesson":2824,"md5_old":"4febe26a1bff9aa6b0ae87effe88077a","md5_new":"9f2c43a6de134530d4b55f0cf561545e","edits":[{"at":652,"len":74,"b":""},{"at":941,"len":0,"b":"INmB2Y7ZitmO2YPZkNmK2K/Zj9mI2KfZkiDZhNmO2YPZjiDZg9mO2Yrbodiv2YvYp9uW"}]},
  {"item":5646,"lesson":2826,"md5_old":"aa835651ccace7cc673dfe482ac26009","md5_new":"2408a44a811f13abd4d39708cadc9484","edits":[{"at":478,"len":0,"b":"INij2Y7ZhduhINmD2Y7Yp9mG2Y4g2YXZkNmG2Y4g2bHZhNuh2LrZjtin2ZPYptmQ2KjZkNmK2YbZjg=="},{"at":718,"len":0,"b":"2YLZjtin2ZLZhNmOINiz2Y/ZhNmO2YrZktmF2Y7Yp9mS2YbZjzog77S/2LPZjtmG2Y7Zhti42Y/YsdmPINij2Y7YtdmO2K/ZjtmC26HYqtmOINij2Y7ZhduhINmD2Y/Zhtiq2Y4g2YXZkNmG2Y4g2bHZhNuh2YPZjtmw2LDZkNio2ZDZitmG2Y7vtL4gW9in2YTZhtmO2ZHZhdmS2YTZkDogMjddLgoK"},{"at":876,"len":72,"b":""}]},
  {"item":5910,"lesson":2942,"md5_old":"221f06c2f7230b4a234dea000981a317","md5_new":"2ac4b12f843c23560ff3311973741c4d","edits":[{"at":828,"len":8,"b":""}]},
  {"item":5911,"lesson":2943,"md5_old":"c13b7c9370bb452884486a914d407a25","md5_new":"8f203751ede68a1e4472481ee2f7ce05","edits":[{"at":538,"len":41,"b":"2KPZjtmG2Y7ZkSDYo9mO2K3Zjtiv2Y7Zh9mP2YXZkiDZhtmO2LjZjtix2Y4g2KrZjtit2ZLYqtmOINmC2Y7Yr9mO2YXZjtmK2ZLZh9mQINmE2Y7Yo9mO2KjZkti12Y7YsdmO"},{"at":735,"len":0,"b":"ICjYsdmO2YjZjtin2YfZjyDYp9mE2ZLYqNmP2K7Zjtin2LHZkNmK2Y/ZkSku"},{"at":908,"len":3,"b":""}]},
  {"item":5912,"lesson":2944,"md5_old":"bc2d679ea0366acb1023e1591c48fb7c","md5_new":"a3d0114efddd52924fea8b39ede3f0be","edits":[{"at":158,"len":39,"b":"2YLZjtin2YTZjiDYp9mE2YTZjtmR2YfZjyDYqtmO2LnZjtin2YTZjtmJINmE2ZDZhtmP2YjYrdmN"},{"at":544,"len":67,"b":"77S/2KXZkNmGINiq2Y7Ys9uh2K7Zjtix2Y/ZiNin2ZIg2YXZkNmG2ZHZjtinINmB2Y7YpdmQ2YbZkdmO2Kcg2YbZjtiz26HYrtmO2LHZjyDZhdmQ2YbZg9mP2YXboSDZg9mO2YXZjtinINiq2Y7Ys9uh2K7Zjtix2Y/ZiNmG2Y7vtL4gW9mH2YjYrzogMzhd"}]}
]$kf$::jsonb)
             as x(item bigint, lesson bigint, md5_old text, md5_new text, edits jsonb)
  loop
    select i.body into b from items i where i.id = r.item and i.lesson_id = r.lesson and i.kind = 'text' for update;
    if not found then raise exception 'المادّة % (الدرس %) لا توجد', r.item, r.lesson; end if;
    if md5(b) = r.md5_new then sb := sb + 1; continue; end if;
    if md5(b) is distinct from r.md5_old then
      raise exception 'المادّة % (الدرس %): نصُّها تغيّر منذ التجربة — لا يُكتب شيء', r.item, r.lesson; end if;
    for e in select (x->>'at')::int as at, (x->>'len')::int as len, convert_from(decode(x->>'b', 'base64'), 'UTF8') as t
               from jsonb_array_elements(r.edits) x order by (x->>'at')::int desc
    loop
      b := overlay(b placing e.t from e.at + 1 for e.len);
    end loop;
    if md5(b) <> r.md5_new then raise exception 'المادّة % (الدرس %): الناتجُ غيرُ ما قِيس — لا يُكتب شيء', r.item, r.lesson; end if;
    update items set body = b where id = r.item;
    nb := nb + 1;
  end loop;

  for r in select * from jsonb_to_recordset($kf$[
  {"q":29625,"lesson":2818,"f":"ex","oid":null,"md5_old":"7935ea7ae48a93045a394e56c541f549","md5_new":"568d0877c3991d5d47b1558e9a4b221a","at":80,"len":50,"b":"2ZIg2YTZjtinINiq2Y7ZiNuh2KzZjtmE26Eg2KXZkNmG2ZHZjtinINmG2Y/YqNmO2LTZkdmQ2LHZj9mD2Y4g2KjZkNi62Y/ZhNmO2bDZhdmNINi52Y7ZhNmQ2YrZhdmW"},
  {"q":29627,"lesson":2818,"f":"stem","oid":null,"md5_old":"96db5fff33b9003b41563dfa3a72a846","md5_new":"48138a42023071b2de488bec92fa1227","at":0,"len":97,"b":"2KjZkNmF2Y7Yp9iw2Y7YpyDZgtmO2KfYqNmO2YTZjiDYpdmQ2KjZktix2Y7Yp9mH2ZDZitmF2Y8g2LnZjtmE2Y7ZitmS2YfZkCDYp9mE2LPZjtmR2YTZjtin2YXZjyDYqNmQ2LTZjtin2LHZjtip2Y4g2KfZhNmS2YXZjtmE2Y7Yp9im2ZDZg9mO2KnZkA=="},
  {"q":29627,"lesson":2818,"f":"opt","oid":1599527,"md5_old":"8681129163b0112d6850c2699195e429","md5_new":"effc6ba6331c792e8c2ae5acfcb11de9","at":6,"len":48,"b":"2K7Zjtin2KbZkNmB2KfZiyDYrdmO2LLZkNmK2YbYp9mLINmI2Y7ZhNmO2YXZkiDZitmP2LXZjtiv2ZDZkdmC2ZLZh9mO2Kc="},
  {"q":29627,"lesson":2818,"f":"opt","oid":1599528,"md5_old":"1653a5143c845b29003c10e3589c18c4","md5_new":"320f869e6d7f71461e62b531a0f8c55a","at":0,"len":61,"b":"2YLZjtin2YTZjjog77S/2YjZjtmF2Y7ZhiDZitmO2YLbodmG2Y7Yt9mPINmF2ZDZhiDYsdmR2Y7Yrduh2YXZjtip2ZAg2LHZjtio2ZHZkNmH2ZDbptmTINil2ZDZhNmR2Y7YpyDZsdmE2LbZkdmO2KfZk9mE2ZHZj9mI2YbZju+0vg=="},
  {"q":29627,"lesson":2818,"f":"ex","oid":null,"md5_old":"a13587d6d8af3ebddb56d5fbbf73bbbc","md5_new":"2806b0677dbae611d6f7bb0cf7ecfa05","at":11,"len":195,"b":"2LDZktmD2Y/YsdmPINmC2Y7ZiNmS2YTZjtmH2Y86IMKr2YLZjtin2YTZjiDYpdmQ2KjZktix2Y7Yp9mH2ZDZitmF2Y86IO+0v9mI2Y7ZhdmO2YYg2YrZjtmC26HZhtmO2LfZjyDZhdmQ2YYg2LHZkdmO2K3bodmF2Y7YqdmQINix2Y7YqNmR2ZDZh9mQ26bZkyDYpdmQ2YTZkdmO2Kcg2bHZhNi22ZHZjtin2ZPZhNmR2Y/ZiNmG2Y7vtL7CuyDZiNmOwqvZiNmO2LTZjtmD2Y7YsdmOINil2ZDYqNmS2LHZjtin2YfZkNmK2YXZjyDYsdmO2KjZjtmR2YfZjyDYp9mE2ZLZg9mO2LHZkNmK2YXZjiDYudmO2YTZjtmJINmH2Y7YsNmQ2YfZkCDYp9mE2YbZkNmR2LnZktmF2Y7YqdmQINin2YTZktmF2Y/YqNmO2KfYsdmO2YPZjtip"},
  {"q":29628,"lesson":2818,"f":"opt","oid":1599532,"md5_old":"bc2e3bf43765dfc49ee769ff396c4d6c","md5_new":"2c83a47fcdceda85726e4974b32e0416","at":13,"len":51,"b":"2ZLZhdmO2YTZjtin2KbZkNmD2Y7YqdmQINmE2ZDYpdmQ2KjZktix2Y7Yp9mH2ZDZitmF2Y4g2YjZjtiq2Y7YqNmS2LTZkNmK2LHZj9mH2Y8g2YE="},
  {"q":29631,"lesson":2819,"f":"stem","oid":null,"md5_old":"07175ce166ff33633df107dc46d5f797","md5_new":"76cee50de8df7189c91f79295a976277","at":71,"len":44,"b":"2ZLZhdmO2YTZjtin2KbZkNmD2Y7YqdmPINio2ZDZitmO2K3ZktmK2Y7ZiQ=="},
  {"q":29631,"lesson":2819,"f":"ex","oid":null,"md5_old":"096946eff1c5dc8ebe131e6cf5eef2c3","md5_new":"719a186bd6867099d16a974aa5c311e1","at":18,"len":205,"b":"2KrZjtiz2ZLYqNmQ2YrYrdmO2YfZjyDZhNmQ2LHZjtio2ZDZkdmH2ZA6IMKr2YjZjtiz2Y7YqNmO2ZHYrdmOINin2YTZhNmO2ZHZh9mOINio2Y/Zg9mS2LHZjtip2Ysg2YjZjti52Y7YtNmQ2YrZkdin2Ysg2LnZjtmE2Y7ZiQ=="},
  {"q":29632,"lesson":2819,"f":"stem","oid":null,"md5_old":"bae78d7b87e4839921695cf9612c4872","md5_new":"96901a714df7a329d1b48b434b596af4","at":0,"len":80,"b":"2YPZjtmK2ZLZgdmOINmD2Y7Yp9mG2Y4g2LLZjtmD2Y7YsdmQ2YrZjtmR2Kcg2LnZjtmE2Y7ZitmS2YfZkCDYp9mE2LPZjtmR2YTZjtin2YXZjyDYrdmQ2YrZhtmOINis2Y7Yp9ih2Y7YqtmS2YfZjyDYp9mE2ZLZhdmO2YTZjtin2KbZkNmD2Y7YqdmPINio2ZDYp9mE2ZLYqNmQ2LTZjtin2LE="},
  {"q":29632,"lesson":2819,"f":"opt","oid":1599542,"md5_old":"b8a859fb2af8b2ae4f4761fec0625ac1","md5_new":"537794ceec5fe3caa058eefc0076bb97","at":0,"len":34,"b":"2YLZjtin2KbZkNmF2KfZiyDZitmP2LXZjtmE2ZDZkdmKINmB2ZDZiiDYp9mE2ZLZhdmQ2K3Zktix2Y7Yp9io2ZAg2K7Zjtin2LTZkNi52KfZiw=="},
  {"q":29632,"lesson":2819,"f":"opt","oid":1599543,"md5_old":"a6463c7adfd4396d7ee8769c5eed57f3","md5_new":"5dcee62fdc3356fef65e07f7e858e237","at":0,"len":34,"b":"2K7Zjtin2KbZkNmB2KfZiyDYrdmO2KfYptmQ2LHYp9mLINmC2Y7ZhNmQ2YLYp9mL"},
  {"q":29632,"lesson":2819,"f":"opt","oid":1599544,"md5_old":"eac0700c4e227798ed99080e2f4fea12","md5_new":"2027f4f69b6b77d0f35f4a32139d3f67","at":0,"len":33,"b":"2K3Zjtiy2ZDZitmG2KfZiyDYtdmO2KfZhdmQ2KrYp9mL"},
  {"q":29632,"lesson":2819,"f":"ex","oid":null,"md5_old":"a9d75732e753cd12bda437bcf336a687","md5_new":"27abacad77c67b1797229c704887bca4","at":21,"len":77,"b":"2YfZjzogwqvZgdmO2YLZjtin2YXZjiDZitmP2LXZjtmE2ZDZkdmKINmB2ZDZiiDYp9mE2ZLZhdmQ2K3Zktix2Y7Yp9io2ZAg2K7Zjtin2LTZkNi52KfZiyDZhNmQ2LHZjtio2ZDZkSDYp9mE2ZLYudmO2KfZhNmO2YXZkNmK2YbZji7CuyDZiNmOwqvYrNmO2KfYodmO2KrZktmH2Y8g2KfZhNmS2YXZjtmE2Y7Yp9im2ZDZg9mO2KnZjyDYp9mE2ZLZg9mQ2LHZjtin2YXZjyDYqNmQ2KjZkNi02Y7Yp9ix2Y7YqdmNINmD2Y7YqNmQ2YrYsdmO2KnZjQ=="},
  {"q":29633,"lesson":2819,"f":"opt","oid":1599547,"md5_old":"655112cc60d0b8a088d94daffc7b6815","md5_new":"53094e3a891794a9b4de9aee04f1243a","at":0,"len":67,"b":"2KrZjtiz2ZLYqNmQ2YrYrdmPINiy2Y7Zg9mO2LHZkNmK2Y7ZkdinINix2Y7YqNmO2ZHZh9mPINio2Y/Zg9mS2LHZjtip2Ysg2YjZjti52Y7YtNmQ2YrZkdin2Ysg2LnZjtmE2Y7ZiSDZgdmO2LbZktmE2ZA="},
  {"q":29633,"lesson":2819,"f":"ex","oid":null,"md5_old":"e909dc6922fc8463067f94de0aa02b09","md5_new":"bce2a8ab08c12405736845486ce128a1","at":288,"len":58,"b":"2LPZjtio2Y7Zkdit2Y4g2KfZhNmE2Y7ZkdmH2Y4g2KjZj9mD2ZLYsdmO2KnZiyDZiNmO2LnZjti02ZDZitmR2KfZiyDYudmO2YTZjtmJINmB2Y7YttmS2YTZkNmH2ZA="},
  {"q":29649,"lesson":2822,"f":"ex","oid":null,"md5_old":"879f7343b5f0d2c2bd904e13775cf0c5","md5_new":"217a4dbd3e639b6320c0c9122126b0e1","at":121,"len":50,"b":"2YHZjtil2ZDYsNmO2Kcg2K7ZkNmB26HYqtmQINi52Y7ZhNmO2YrbodmH2ZAg2YHZjtij2Y7ZhNuh2YLZkNmK2YfZkCDZgdmQ2Yog2bHZhNuh2YrZjtmF2ZHZkA=="},
  {"q":29651,"lesson":2823,"f":"ex","oid":null,"md5_old":"d8845cb607534ad28115f5ddaffe11a4","md5_new":"0a38e0dc3936dfbe955d26feb788351a","at":131,"len":61,"b":"2YjZjtio2Y7YsdmR2Y7botinINio2ZDZiNmO2bDZhNmQ2K/Zjtiq2ZDZiiDZiNmO2YTZjtmF26Eg2YrZjtis26HYudmO2YTbodmG2ZDZiiDYrNmO2KjZkdmO2KfYsdmX2Kcg2LTZjtmC2ZDZitmR2ZfYpw=="},
  {"q":29652,"lesson":2823,"f":"stem","oid":null,"md5_old":"1431af09e82c6f7a5c62ff57a026dc9b","md5_new":"266c451012edd9c1e90ee0c9595cc30b","at":7,"len":80,"b":"2YPZjtin2YbZjiDZhdmQ2YbZjiDYp9mE2YbZjtmR2KfYs9mQINio2Y7YudmS2K/ZjiDYo9mO2YbZkiDYqtmO2YPZjtmE2Y7ZkdmF2Y4g2LnZkNmK2LPZjtmJINi52Y7ZhNmO2YrZktmH2ZAg2KfZhNiz2Y7ZkdmE2Y7Yp9mF2Y8g2YHZkNmKINin2YTZkg=="},
  {"q":29652,"lesson":2823,"f":"opt","oid":1599602,"md5_old":"3446cac11e77776532ccfd9285c230bc","md5_new":"d90a227d03eebc2ab1aaaa5786c37c00","at":0,"len":71,"b":"2KrZjti52Y7ZhNmO2ZHZhdmP2YjYpyDYo9mO2YbZjtmRINmC2Y/Yr9mS2LHZjtip2Y4g2KfZhNmE2Y7ZkdmH2ZAg2YTZjtinINmK2Y/YudmS2KzZkNiy2Y/Zh9mO2Kcg2LTZjtmK2ZLYoQ=="},
  {"q":29652,"lesson":2823,"f":"ex","oid":null,"md5_old":"f98cd979ab7182ac7149119da985fae2","md5_new":"abb961a099f79e81599acd1f0290b439","at":27,"len":153,"b":"2ZLZhdmP2LnZktis2ZDYstmO2KnZkDogwqvZiNmO2KrZjti52Y7ZhNmO2ZHZhdmOINin2YTZhtmO2ZHYp9iz2Y8g2KPZjtmG2Y7ZkSDZgtmP2K/Zktix2Y7YqdmOINin2YTZhNmO2ZHZh9mQINmE2Y7YpyDZitmP2LnZktis2ZDYstmP2YfZjtin"},
  {"q":29653,"lesson":2823,"f":"opt","oid":1599607,"md5_old":"cbd6c3ef4348cb152b5f83fc7db4d321","md5_new":"5ed14970aca4665c60dc0a6c025af7a4","at":0,"len":72,"b":"2KrZjti52Y7ZhNmP2ZHZhdmPINin2YTZhtmO2ZHYp9iz2ZAg2KPZjtmG2Y7ZkSDZgtmP2K/Zktix2Y7YqdmOINin2YTZhNmO2ZHZh9mQINmE2Y7YpyDZitmP2LnZktis2ZDYstmP2YfZjtinINi02Y7ZitmS2KHZjA=="},
  {"q":29653,"lesson":2823,"f":"ex","oid":null,"md5_old":"0658618f3c6084a8f56e8e435b57e638","md5_new":"ba23b19278ee229361a41b59a6b8bd9b","at":196,"len":81,"b":"2YjZjtiq2Y7YudmO2YTZjtmR2YXZjiDYp9mE2YbZjtmR2KfYs9mPINij2Y7ZhtmO2ZEg2YLZj9iv2ZLYsdmO2KnZjiDYp9mE2YTZjtmR2YfZkCDZhNmO2Kcg2YrZj9i52ZLYrNmQ2LLZj9mH2Y7YpyDYtNmO2YrZktih2Yw="},
  {"q":29656,"lesson":2824,"f":"ex","oid":null,"md5_old":"faa86c6fcf798f07e3b2b3952c91e46b","md5_new":"4dee7bb387385ead91f4f2f6611e74de","at":41,"len":145,"b":"2LnZjtmE2ZDZhdmOINin2YTZktij2Y7YqNmPINij2Y7ZhtmO2ZEg2KfZhNmE2Y7ZkdmH2Y4g2LPZjtmK2Y7YrtmS2KrZjtin2LHZjyDZitmP2YjYs9mP2YHZjiDZhNmQ2YTZhtmP2ZHYqNmP2YjZjtmR2KnZkCDZiNmO2Kc="},
  {"q":29658,"lesson":2824,"f":"opt","oid":1599621,"md5_old":"194d7e2623df2d5e9d3ea528b2145668","md5_new":"15da322a14961dc3dc90bca054f28085","at":50,"len":22,"b":""},
  {"q":29659,"lesson":2824,"f":"ex","oid":null,"md5_old":"7e1b31fa8d7a4661895e8cda95c1affe","md5_new":"86af6f6a6f023685e72c1de41a86a0e1","at":50,"len":53,"b":"2YrZjtmw2KjZj9mG2Y7ZitmR2Y4g2YTZjtinINiq2Y7Zgtuh2LXZj9i126Eg2LHZj9ih26HZitmO2KfZg9mOINi52Y7ZhNmO2YnZsNmTINil2ZDYrtuh2YjZjtiq2ZDZg9mOINmB2Y7ZitmO2YPZkNmK2K/Zj9mI2KfZkiDZhNmO2YPZjiDZg9mO2Yrbodiv2YvYp9uW"},
  {"q":29662,"lesson":2825,"f":"ex","oid":null,"md5_old":"b0817c60e54d136d7df9de8125c7c340","md5_new":"2c350b373ed8cbd6130292c2b1ff9181","at":21,"len":157,"b":"2KXZkNmG2ZHZkNmK2ZMg2KPZjtmG2Y7Yp9ugINix2Y7YqNmR2Y/Zg9mOINmB2Y7Zsdiu26HZhNmO2LnboSDZhtmO2LnbodmE2Y7Zituh2YPZjiDYpdmQ2YbZkdmO2YPZjiDYqNmQ2bHZhNuh2YjZjtin2K/ZkCDZsdmE26HZhdmP2YLZjtiv2ZHZjtiz2ZAg2LfZj9mI2ZfZie+0viBb2LfZjtmH2Y46IDEyXS7Cu9iMINmI2Y7Cq++0v9mI2Y7Yo9mO2YbZjtinINmx2K7bodiq2Y7Ysduh2KrZj9mD2Y4g2YHZjtmx2LPbodiq2Y7ZhdmQ2LnboSDZhNmQ2YXZjtinINmK2Y/ZiNit2Y7Zidmw2ZPvtL4gW9i32Y7Zh9mOOiAxM10uwrvYjCDZiNmOwqvvtL/YpdmQ2YbZkdmO2YbZkNmK2ZMg2KPZjtmG2Y7YpyDZsdmE2YTZkdmO2YfZjyDZhNmO2KfZkyDYpdmQ2YTZjtmw2YfZjiDYpdmQ2YTZkdmO2KfZkyDYo9mO2YbZjtin26Ag2YHZjtmx2Lnbodio2Y/Yr9uh2YbZkNmKINmI2Y7Yo9mO2YLZkNmF2ZAg2bHZhNi12ZHZjtmE2Y7ZiNmw2KnZjiDZhNmQ2LDZkNmD26HYsdmQ2YrZkw=="},
  {"q":29667,"lesson":2826,"f":"stem","oid":null,"md5_old":"af42a7229da0d3b6a48b1f94b71d823b","md5_new":"08ffd49818678597f3c29f28edeef84a","at":0,"len":98,"b":"2YXZjtin2LDZjtinINmC2Y7Yp9mE2Y4g2LPZj9mE2Y7ZitmS2YXZjtin2YbZjyDYudmO2YTZjtmK2ZLZh9mQINin2YTYs9mO2ZHZhNmO2KfZhdmPINio2Y7YudmS2K/ZjiDYo9mO2YbZkiDYs9mO2YXZkNi52Y4g2K7Zjtio2Y7YsdmOINin2YTZktmH2Y/Yr9mS2YfZj9iv"},
  {"q":29667,"lesson":2826,"f":"opt","oid":1599647,"md5_old":"8774e0c651d935c317fcb853a7cc21df","md5_new":"a540a186a26e87787430a3b600121cf1","at":0,"len":42,"b":"2YLZjtin2YTZjjog77S/2LPZjtmG2Y7Zhti42Y/YsdmPINij2Y7YtdmO2K/ZjtmC26HYqtmOINij2Y7ZhduhINmD2Y/Zhtiq2Y4g2YXZkNmG2Y4g2bHZhNuh2YPZjtmw2LDZkNio2ZDZitmG2Y7vtL4="},
  {"q":29667,"lesson":2826,"f":"opt","oid":1599648,"md5_old":"3e6b2b6d0c79f5d2caac56737a23db31","md5_new":"3332d2a8024f9e0454530248b3f4ef53","at":0,"len":35,"b":"2LrZjti22ZDYqNmOINmF2ZDZhtmS2YfZjyDYutmO2LbZjtio2KfZiyDYtNmO2K/ZkNmK2K/Yp9mL"},
  {"q":29667,"lesson":2826,"f":"opt","oid":1599649,"md5_old":"b9376d2ac6c3aab89b9e724cf20d855b","md5_new":"98ca34871c8a6c2274e4bf60daf3de68","at":0,"len":28,"b":"2K3Zjtiy2ZDZhtmOINmI2Y7ZitmO2KbZkNiz2Y4="},
  {"q":29667,"lesson":2826,"f":"ex","oid":null,"md5_old":"076ade9f5b593ca3e8af84e27adb0c6c","md5_new":"2e7e925b561c02b8a0a2652db575c1d2","at":18,"len":92,"b":"2YLZjtmI2ZLZhNmO2YfZjyDYtdmO2LHZjtin2K3Zjtip2Ys6IMKr2YLZjtin2YTZjiDYs9mP2YTZjtmK2ZLZhdmO2KfZhtmPOiDvtL/Ys9mO2YbZjtmG2LjZj9ix2Y8g2KPZjti12Y7Yr9mO2YLbodiq2Y4g2KPZjtmF26Eg2YPZj9mG2KrZjiDZhdmQ2YbZjiDZsdmE26HZg9mO2bDYsNmQ2KjZkNmK2YbZju+0vg=="},
  {"q":30422,"lesson":2943,"f":"ex","oid":null,"md5_old":"b27ef5018b4bbfcdbad5827767242479","md5_new":"ca79ffc66235980a8fb4888b0aab1ab0","at":142,"len":41,"b":"2KPZjtmG2Y7ZkSDYo9mO2K3Zjtiv2Y7Zh9mP2YXZkiDZhtmO2LjZjtix2Y4g2KrZjtit2ZLYqtmOINmC2Y7Yr9mO2YXZjtmK2ZLZh9mQINmE2Y7Yo9mO2KjZkti12Y7YsdmO"}
]$kf$::jsonb)
             as x(q bigint, lesson bigint, f text, oid bigint, md5_old text, md5_new text, at int, len int, b text)
  loop
    if not exists (select 1 from items i join questions x on x.quiz_id = i.quiz_id where i.lesson_id = r.lesson and x.id = r.q) then
      raise exception 'السؤال % ليس من الكتاب % — لا يُكتب شيء', r.q, r.lesson; end if;
    if r.f = 'stem' then select x.body into b from questions x where x.id = r.q for update;
    elsif r.f = 'opt' then select o.body into b from options o where o.id = r.oid and o.question_id = r.q for update;
    elsif r.f = 'ex' then select k.explanation into b from question_keys k where k.question_id = r.q for update;
    else raise exception 'حقلٌ لا يُعرف: %', r.f; end if;
    if not found then raise exception 'السؤال % (%) لا يوجد', r.q, r.f; end if;
    if md5(b) = r.md5_new then sq := sq + 1; continue; end if;
    if md5(b) is distinct from r.md5_old then
      raise exception 'السؤال % (% %): نصُّه تغيّر منذ التجربة — لا يُكتب شيء', r.q, r.f, r.oid; end if;
    b := overlay(b placing convert_from(decode(r.b, 'base64'), 'UTF8') from r.at + 1 for r.len);
    if md5(b) <> r.md5_new then raise exception 'السؤال % (%): الناتجُ غيرُ ما قِيس — لا يُكتب شيء', r.q, r.f; end if;
    if r.f = 'stem' then update questions set body = b where id = r.q;
    elsif r.f = 'opt' then update options set body = b where id = r.oid;
    else update question_keys set explanation = b where question_id = r.q; end if;
    nq := nq + 1;
  end loop;

  select string_agg(x, ' · ') into v_bad from (
    select qt.lesson_id || ' س' || qt.qid || ': «' || left(qt.f, 50) || '»' x from (
      select i.lesson_id, x.id qid, f.f,
             ' ' || btrim(regexp_replace(translate(regexp_replace(normalize(library_book_text(i.quiz_id), NFC), '[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]', '', 'g'), 'ٱأإآى', 'ااااي'), '[^ء-ي]+', ' ', 'g')) || ' ' nb,
             btrim(regexp_replace(translate(regexp_replace(normalize(f.f, NFC), '[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]', '', 'g'), 'ٱأإآى', 'ااااي'), '[^ء-ي]+', ' ', 'g')) p
        from items i join questions x on x.quiz_id = i.quiz_id and x.retired_at is null
        join question_keys kk on kk.question_id = x.id
        cross join lateral regexp_matches(coalesce(kk.explanation, ''), '«([^»]+)»', 'g') m
        cross join lateral regexp_split_to_table(m[1], '…') f(f)
       where i.lesson_id = any(v_ids)) qt
     where length(qt.p) > 3 and strpos(qt.nb, ' ' || qt.p || ' ') = 0
    union all
    select i.lesson_id || ' س' || x.id || ' آيةٌ ليست بنصّ المجمع: ﴿' || left(m[1], 40) || '﴾'
      from items i join questions x on x.quiz_id = i.quiz_id and x.retired_at is null
      cross join lateral (select x.body t union all select o.body from options o where o.question_id = x.id
                          union all select k.explanation from question_keys k where k.question_id = x.id) f
      cross join lateral regexp_matches(coalesce(f.t, ''), '﴿([^﴾]*)﴾', 'g') m
     where i.lesson_id = any(v_ids) and md5(m[1]) <> all(v_ok)
    union all
    select 'نسخةٌ قديمة في اختبار ' || i.lesson_id from passages p join items i on i.quiz_id = p.quiz_id
     where i.lesson_id = any(v_ids) and p.body is not null
  ) g;
  if v_bad is not null then raise exception 'لا يُكتب شيء: %', v_bad; end if;
  raise notice '395 · الجزء 6: كُتب % كتاباً (ومن قبل %) · و% حقلاً في الأسئلة (ومن قبل %)', nb, sb, nq, sq;
end $do$;

-- ── الجزء 7 من 7: الكتب 2946 · 3119 · 3121 · 3129 · 3130 · 3131 · 3135 ──
do $do$
declare
  r record; e record; b text; nb int := 0; sb int := 0; nq int := 0; sq int := 0; v_bad text;
  v_ids constant bigint[] := array[2946,3119,3121,3129,3130,3131,3135];
  v_qids constant bigint[] := array[]::bigint[];
  v_ok constant text[] := array[]::text[];
begin
  if exists (select 1 from items i join questions x on x.quiz_id = i.quiz_id and x.retired_at is null
              where i.lesson_id = any(v_ids) and x.kind in ('sentence','judge')) then
    raise exception 'في أحد الكتب سؤالُ ضغطٍ أو حكم — لا يُكتب شيء'; end if;
  if exists (select 1 from answers a where a.question_id = any(v_qids)) then
    raise exception 'على سؤالٍ يُعدَّل إجاباتٌ — لا يُكتب شيء'; end if;
  if (select count(*) from questions x where x.id = any(v_qids) and x.retired_at is null) <> cardinality(v_qids) then
    raise exception 'سؤالٌ يُعدَّل لا يوجد أو متقاعد — لا يُكتب شيء'; end if;

  for r in select * from jsonb_to_recordset($kf$[
  {"item":5914,"lesson":2946,"md5_old":"c7f39f5e963667479a03ad0d9089200d","md5_new":"55920fafb29442f3cb8e970187d2b13a","edits":[{"at":277,"len":146,"b":"2KrZjti52Y7Yp9mE2Y7ZiTog77S/2YLZjtin2YTZjiDZgtmO2KfZk9im2ZDZhNmeINmF2ZHZkNmG26HZh9mP2YXboSDZhNmO2Kcg2KrZjtmC26HYqtmP2YTZj9mI2KfZkiDZitmP2YjYs9mP2YHZjiDZiNmO2KPZjtmE26HZgtmP2YjZh9mPINmB2ZDZiiDYutmO2YrZjtmw2KjZjtiq2ZAg2bHZhNuh2KzZj9io2ZHZkCDZitmO2YTbodiq2Y7ZgtmQ2LfbodmH2Y8g2KjZjti526HYttmPINmx2YTYs9mR2Y7ZitmR2Y7Yp9ix2Y7YqdmQINil2ZDZhiDZg9mP2YbYqtmP2YXboSDZgdmO2bDYudmQ2YTZkNmK2YbZjg=="},{"at":616,"len":29,"b":"2Y/YrtmS2KjZkNix2Y8g2KXZkNiu2ZLZiNmO2KrZjtmH2Y8g2YrZjtmI2ZLZhdin2Ysg2KjZkNmF2Y7YpyDZgdmO2LnZjtmE2Y/ZiNin"}]},
  {"item":6276,"lesson":3119,"md5_old":"37fcbc05c130847e134d7561ac9818e0","md5_new":"5e9b2ca25403765bdeca816196b99765","edits":[{"at":341,"len":49,"b":"77S/2LHZjtio2ZHZkCDZh9mO2KjboSDZhNmQ2Yog2YXZkNmGINmE2ZHZjtiv2Y/ZhtmD2Y4g2LDZj9ix2ZHZkNmK2ZHZjtip2Zcg2LfZjtmK2ZHZkNio2Y7YqdmL25bvtL4gW9ii2YQg2LnZhdix2KfZhjogMzhd"},{"at":667,"len":0,"b":"INij2Y7ZhtmR2Y4g2bHZhNmE2ZHZjtmH2Y4g2YrZj9io2Y7YtNmR2ZDYsdmP2YPZjiDYqNmQ2YrZjtit26HZitmO2YnZsA=="}]},
  {"item":6278,"lesson":3121,"md5_old":"1a40571ace8aba888cbffc0f82ad1c83","md5_new":"48d7d93f6da3996a3e8cfaf38ba160f3","edits":[{"at":412,"len":0,"b":"INil2ZDZhiDZg9mP2YbYqtmP2YUg2YXZkdmP2KTbodmF2ZDZhtmQ2YrZhtmO25o="},{"at":1007,"len":0,"b":"INmI2Y7YpdmQ2YTZjtmK26HZh9mQINij2Y/ZhtmQ2YrYqNmP"}]},
  {"item":6286,"lesson":3129,"md5_old":"1767c664ff6db84e6e11a186a9a7ad73","md5_new":"5e95e7453a29f56dea914b9f382f3d19","edits":[{"at":1034,"len":138,"b":"2KrZjti52Y7YrNmO2ZHYqNmO2KrZkiDYstmO2YjZktis2Y7YqtmP2YfZjyDZhNmQ2KPZjtmG2Y7ZkdmH2Y7YpyDYudmO2KzZj9mI2LLZjCDZg9mO2KjZkNmK2LHZjtip2YwuCgrZgtmO2KfZhNmOINil2ZDYqNmS2LHZjtin2YfZkNmK2YXZjzog77S/2YjZjtmF2Y7ZhiDZitmO2YLbodmG2Y7Yt9mPINmF2ZDZhiDYsdmR2Y7Yrduh2YXZjtip2ZAg2LHZjtio2ZHZkNmH2ZDbptmTINil2ZDZhNmR2Y7YpyDZsdmE2LbZkdmO2KfZk9mE2ZHZj9mI2YbZju+0viBb2KfZhNmS2K3ZkNis2ZLYsdmQOiA1Nl0="}]},
  {"item":6287,"lesson":3130,"md5_old":"a3b96afcdb8a3ff4286fb75245cd7b66","md5_new":"aac5ca31ac5fcf0453d7547fbc41525a","edits":[{"at":550,"len":174,"b":"2YHZjtmI2Y7ZgtmO2LnZjtiq2ZAg2KfZhNmS2YLZj9ix2ZLYudmO2KnZjyDYudmO2YTZjtmJINmK2Y/ZiNmG2Y/Ys9mO2Iwg2YHZjtij2Y/ZhNmS2YLZkNmK2Y4g2YHZkNmKINin2YTZktio2Y7YrdmS2LHZkC4KCtij2Y7YsdmS2LPZjtmE2Y4g2KfZhNmE2Y7ZkdmA2YfZjyDYrdmP2YjYqtin2Ysg2YPZjtio2ZDZitix2KfZiyDZgdmO2KfZhNmS2KrZjtmC2Y7ZhdmOINmK2Y/ZiNmG2Y/Ys9mO"}]},
  {"item":6288,"lesson":3131,"md5_old":"fe9da29e7c1c76326c5e754049ed38e4","md5_new":"884566df52ce0933a310434740ff52a8","edits":[{"at":678,"len":0,"b":"INmB2Y7ZitmO2KPbodiu2Y/YsNmO2YPZj9mF26Eg2LnZjtiw2Y7Yp9io2Ywg2KPZjtmE2ZDZitmF2Z4="}]},
  {"item":6292,"lesson":3135,"md5_old":"42f7845e48fedfd5b4cd03a9e16e49b3","md5_new":"7f35fb4f8fb173580777e4fd35ad49a2","edits":[{"at":555,"len":23,"b":"2KjZjti52ZLYr9mOINmF2Y7ZiNmS2KrZkNmH"},{"at":1298,"len":0,"b":"2YHZjtmE2Y7ZhdmR2Y7YpyDYqtmO2KjZjtmK2ZHZjtmG2Y4g2YTZjtmH2Y/bpSA="}]}
]$kf$::jsonb)
             as x(item bigint, lesson bigint, md5_old text, md5_new text, edits jsonb)
  loop
    select i.body into b from items i where i.id = r.item and i.lesson_id = r.lesson and i.kind = 'text' for update;
    if not found then raise exception 'المادّة % (الدرس %) لا توجد', r.item, r.lesson; end if;
    if md5(b) = r.md5_new then sb := sb + 1; continue; end if;
    if md5(b) is distinct from r.md5_old then
      raise exception 'المادّة % (الدرس %): نصُّها تغيّر منذ التجربة — لا يُكتب شيء', r.item, r.lesson; end if;
    for e in select (x->>'at')::int as at, (x->>'len')::int as len, convert_from(decode(x->>'b', 'base64'), 'UTF8') as t
               from jsonb_array_elements(r.edits) x order by (x->>'at')::int desc
    loop
      b := overlay(b placing e.t from e.at + 1 for e.len);
    end loop;
    if md5(b) <> r.md5_new then raise exception 'المادّة % (الدرس %): الناتجُ غيرُ ما قِيس — لا يُكتب شيء', r.item, r.lesson; end if;
    update items set body = b where id = r.item;
    nb := nb + 1;
  end loop;

  for r in select * from jsonb_to_recordset($kf$[

]$kf$::jsonb)
             as x(q bigint, lesson bigint, f text, oid bigint, md5_old text, md5_new text, at int, len int, b text)
  loop
    if not exists (select 1 from items i join questions x on x.quiz_id = i.quiz_id where i.lesson_id = r.lesson and x.id = r.q) then
      raise exception 'السؤال % ليس من الكتاب % — لا يُكتب شيء', r.q, r.lesson; end if;
    if r.f = 'stem' then select x.body into b from questions x where x.id = r.q for update;
    elsif r.f = 'opt' then select o.body into b from options o where o.id = r.oid and o.question_id = r.q for update;
    elsif r.f = 'ex' then select k.explanation into b from question_keys k where k.question_id = r.q for update;
    else raise exception 'حقلٌ لا يُعرف: %', r.f; end if;
    if not found then raise exception 'السؤال % (%) لا يوجد', r.q, r.f; end if;
    if md5(b) = r.md5_new then sq := sq + 1; continue; end if;
    if md5(b) is distinct from r.md5_old then
      raise exception 'السؤال % (% %): نصُّه تغيّر منذ التجربة — لا يُكتب شيء', r.q, r.f, r.oid; end if;
    b := overlay(b placing convert_from(decode(r.b, 'base64'), 'UTF8') from r.at + 1 for r.len);
    if md5(b) <> r.md5_new then raise exception 'السؤال % (%): الناتجُ غيرُ ما قِيس — لا يُكتب شيء', r.q, r.f; end if;
    if r.f = 'stem' then update questions set body = b where id = r.q;
    elsif r.f = 'opt' then update options set body = b where id = r.oid;
    else update question_keys set explanation = b where question_id = r.q; end if;
    nq := nq + 1;
  end loop;

  select string_agg(x, ' · ') into v_bad from (
    select qt.lesson_id || ' س' || qt.qid || ': «' || left(qt.f, 50) || '»' x from (
      select i.lesson_id, x.id qid, f.f,
             ' ' || btrim(regexp_replace(translate(regexp_replace(normalize(library_book_text(i.quiz_id), NFC), '[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]', '', 'g'), 'ٱأإآى', 'ااااي'), '[^ء-ي]+', ' ', 'g')) || ' ' nb,
             btrim(regexp_replace(translate(regexp_replace(normalize(f.f, NFC), '[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]', '', 'g'), 'ٱأإآى', 'ااااي'), '[^ء-ي]+', ' ', 'g')) p
        from items i join questions x on x.quiz_id = i.quiz_id and x.retired_at is null
        join question_keys kk on kk.question_id = x.id
        cross join lateral regexp_matches(coalesce(kk.explanation, ''), '«([^»]+)»', 'g') m
        cross join lateral regexp_split_to_table(m[1], '…') f(f)
       where i.lesson_id = any(v_ids)) qt
     where length(qt.p) > 3 and strpos(qt.nb, ' ' || qt.p || ' ') = 0
    union all
    select i.lesson_id || ' س' || x.id || ' آيةٌ ليست بنصّ المجمع: ﴿' || left(m[1], 40) || '﴾'
      from items i join questions x on x.quiz_id = i.quiz_id and x.retired_at is null
      cross join lateral (select x.body t union all select o.body from options o where o.question_id = x.id
                          union all select k.explanation from question_keys k where k.question_id = x.id) f
      cross join lateral regexp_matches(coalesce(f.t, ''), '﴿([^﴾]*)﴾', 'g') m
     where i.lesson_id = any(v_ids) and md5(m[1]) <> all(v_ok)
    union all
    select 'نسخةٌ قديمة في اختبار ' || i.lesson_id from passages p join items i on i.quiz_id = p.quiz_id
     where i.lesson_id = any(v_ids) and p.body is not null
  ) g;
  if v_bad is not null then raise exception 'لا يُكتب شيء: %', v_bad; end if;
  raise notice '395 · الجزء 7: كُتب % كتاباً (ومن قبل %) · و% حقلاً في الأسئلة (ومن قبل %)', nb, sb, nq, sq;
end $do$;

-- ── الحارسُ العامّ: الكتبُ كلُّها بعد الأجزاء ──
do $do$
declare v_bad text;
  v_ids constant bigint[] := array[2731,2733,2734,2735,2736,2737,2738,2740,2741,2742,2743,2744,2745,2746,2747,2750,2751,2752,2753,2755,2756,2757,2759,2760,2761,2762,2763,2764,2767,2769,2770,2771,2772,2773,2775,2800,2802,2803,2804,2805,2806,2807,2808,2809,2810,2811,2812,2813,2814,2815,2816,2818,2819,2821,2822,2823,2824,2825,2826,2942,2943,2944,2946,3119,3121,3129,3130,3131,3135];
  v_ok constant text[] := array['b16d54d849161a517a7b70d1fa06fabd','2731c9403f39e1e410da55add4c7acf0','11dd532df1db3769aa80f28c0a52ede9','b8954388a9350aadc859079cfdb089d4','22f3d8deb3f00d1c676c2f47b4f066ca','a7366a09f426287be8ca3960254d9453','8fc14e2fe73ffc43a118d86722fa9792','b2736f886ec6447d493edc6e066c4497','7486e504321d14f16dd3d33d7254cd88','b3b3c7e5d96bdfb5a970879a97eefc2a','97f0f81d353d7695863d783dc15606ed','456ac5ed6a6380ebb01bf884350e4761','6264258a223fe5070a4868b2a80e695d','64cb8f48e92e673c12ba424ba090852b','21c69d8ec0179d4e02f6edbe65677a49','8773a0968d0543f3f6a883b09a1523d0','645b982ccfeed43c99f146d824d5b8e7','41721ba79ade1474bd644f46a0666336','1a0b0ec7f4f498350bb86630d41573a7','01d0b5a39749eab2bee6fb11f17d087b','37badc0120ef89697377451c8fa523f6','2566ac07e25cb99ff395cdc0a15fd2ac','c77c475fd99d6d0b93108cd4c1a8cb52','864993ce4f564cddcdbbc13044914f75','4cd31ea1c106982d87abd725df4b3844','39e35a2ee62df9159d6824b3c1a79530','8c75b190f5ff4e14312e70a900593298','a3487f4cbd997e33ae961acd423ffe3c','573eaabc5ae8acc48f6c013309f3f936','1d852ef02e5c82a15ba87b7217941e16','7bc5f0ee006b0a56b1df8283e5e71232','6ae9602a93ef9ef705934a9b261c0128','93dd0134ac306a1fee2a24172eed7b23','3702d58191445ee5897c7abaf2777892','b039d43a5bc26262fe9be767a0610eea','734068730c469a03d73709d790b05793','2280e3df984efb0236790eec367680ae','a467beb08b92f6f382b1ca2b0e1b2882','3bcdff0943365e0884e8140bec47d426','f0b2a8854d7b1ff8f22628ac5dcfaf6c','799e05fe65dbc4ff15bdfe1c1c659f95','d83fbf2aadc75fde91db947fb044c706','f866533f5d5bb41c93ecad7db789e8ab','4e97b10780135177b5dc9f8d693d8174','f47faefb6b8a9eaa10ce53ec66dd1ae1','778f92efd43927bf32c4ff47b4ada9d1','9be167cd0540c3715c07c4e48ea8ec90','184a92ba4d0c8e670dd577fd3480509e','4439a31360ade3ac937db08d928a9727','8899e8bee776c7e217567f575cae161a','765d6882cb40c2ac7a76d60abebff601','229b7e2b5639eef34e18ab6fdea5b68f','0626423185ccfdd19034b3bb0c0b31fb'];
begin
  select string_agg(x, ' · ') into v_bad from (
    select qt.lesson_id || ' س' || qt.qid || ': «' || left(qt.f, 50) || '»' x from (
      select i.lesson_id, x.id qid, f.f,
             ' ' || btrim(regexp_replace(translate(regexp_replace(normalize(library_book_text(i.quiz_id), NFC), '[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]', '', 'g'), 'ٱأإآى', 'ااااي'), '[^ء-ي]+', ' ', 'g')) || ' ' nb,
             btrim(regexp_replace(translate(regexp_replace(normalize(f.f, NFC), '[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]', '', 'g'), 'ٱأإآى', 'ااااي'), '[^ء-ي]+', ' ', 'g')) p
        from items i join questions x on x.quiz_id = i.quiz_id and x.retired_at is null
        join question_keys kk on kk.question_id = x.id
        cross join lateral regexp_matches(coalesce(kk.explanation, ''), '«([^»]+)»', 'g') m
        cross join lateral regexp_split_to_table(m[1], '…') f(f)
       where i.lesson_id = any(v_ids)) qt
     where length(qt.p) > 3 and strpos(qt.nb, ' ' || qt.p || ' ') = 0
    union all
    select i.lesson_id || ' س' || x.id || ' آيةٌ ليست بنصّ المجمع: ﴿' || left(m[1], 40) || '﴾'
      from items i join questions x on x.quiz_id = i.quiz_id and x.retired_at is null
      cross join lateral (select x.body t union all select o.body from options o where o.question_id = x.id
                          union all select k.explanation from question_keys k where k.question_id = x.id) f
      cross join lateral regexp_matches(coalesce(f.t, ''), '﴿([^﴾]*)﴾', 'g') m
     where i.lesson_id = any(v_ids) and md5(m[1]) <> all(v_ok)
    union all
    select 'نسخةٌ قديمة في اختبار ' || i.lesson_id from passages p join items i on i.quiz_id = p.quiz_id
     where i.lesson_id = any(v_ids) and p.body is not null
  ) g;
  if v_bad is not null then raise exception 'لا يُكتب شيء: %', v_bad; end if;
  raise notice '395 · الحارسُ العامّ مرّ على % كتاباً', cardinality(v_ids);
end $do$;

insert into public.sql_log (n, title, applied_at)
values ('395', 'شروطُ الاستشهاد بالآية — التصحيحُ كلُّه: الابتداءُ والوقفُ والقائل، وما لم يرد يُستبدل بلفظ القرآن والسنّة، والأسئلةُ تتبع الكتاب', now())
on conflict (n) do update set applied_at = now();
