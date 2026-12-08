/* ══════════════════════════════════════════════════════════
   400 · ما أُضيف إلى الأنبياء والصالحين: لفظُ «شكر» وما أُلحق بهم بلا نصٍّ يحلّ محلَّه ما يناسب موقفه من لفظ القرآن أو صحيح السنّة، والصحابةُ بالترضّي، والأسئلةُ تتبع الكتاب

   لماذا: طلبُ المالك (ع٩ · ٨ ديسمبر) على فحص المكتبة كلّها: «لفظ "شكر" ليس اللفظ المناسب. عدله بما يناسب الموقف حسب الشروط الشرعية».
   الميزانُ حكمُ 395: ما نُسب إلى نبيٍّ أو صالحٍ ولم يرد يُستبدل بلفظ القرآن أو بما صحّ في السنّة أو يُحذف.
   ما يُكتب: 44 كتاباً من «مكتبة بيان» العربيّة — «شكر … دائماً» يحلّ محلَّه ما قاله اللهُ أو صاحبُ الموقف فيه بنصّ المصحف
   وشروط الاستشهاد (أو قولُ الملَك لهاجر بلفظ البخاري 3364) · وما أُلحق بالأنبياء من شعورٍ أو عبادةٍ أو قولٍ بلا نصٍّ يُحذف أو يُستبدل ·
   والصحابيُّ بالترضّي والنبيُّ ﷺ بالصلاة عليه · و115 حقلاً في 50 سؤالاً تتبع الكتاب (قرار 278).
   ولّدته: tools/arabic_library_attribution_fix.mjs --sql (القراراتُ فيه صراحةً · قبل وبعد عُرض على المالك · 2026-12-08)

   5 أجزاءٍ ثمّ حارسٌ عامّ: كلُّ جزءٍ كتبٌ مع أسئلتها في معاملةٍ واحدة — فلا يُرى كتابٌ معدَّلٌ وأسئلتُه قديمة.
   تُرسل الأجزاءُ واحداً واحداً لحجمها، ويُشغَّل الملفُّ كلُّه مرّةً واحدةً إن شئت (فيكون معاملةً واحدة).
   🔒 حرّاس: كلُّ نصٍّ وحقلٍ بصمتُه بصمتُه يومَ التجربة، وبصمةُ الناتج ما قِيس · لا سؤالَ ضغطٍ أو حكمٍ في هذه الكتب ·
      لا إجابةَ على سؤالٍ يُعدَّل · وفي آخر كلّ جزءٍ وفي الحارس العامّ: كلُّ ما يقتبسه شرحٌ بين «» في الكتاب، وكلُّ آيةٍ في
      سؤالٍ نصُّ المجمع (بصمتُها من المسموح)، ولا نسخةَ قديمةً في مقطع — وإلّا لا يُكتب شيءٌ من ذلك الجزء.
   ♻️ يُعاد تشغيلُه: ما بصمتُه بصمةُ الناتج يُتجاوز.
   🔤 النصوصُ بـbase64: توحيدُ يونيكود في قناةٍ يمرّ بها الملفّ يقلب ترتيبَ الحركات في نصّ المجمع.
   ══════════════════════════════════════════════════════════ */

-- ── الجزء 1 من 5: الكتب 2730 · 2731 · 2734 · 2735 · 2736 · 2737 · 2738 · 2742 ──
do $do$
declare
  r record; e record; b text; nb int := 0; sb int := 0; nq int := 0; sq int := 0; v_bad text;
  v_ids constant bigint[] := array[2730,2731,2734,2735,2736,2737,2738,2742];
  v_qids constant bigint[] := array[28620,28621,28625,28641,28645,28651,28655,28661,28680,28681]::bigint[];
  v_ok constant text[] := array['cdf738a994b86aa1d96769d06e34683a','a8901c50515441fcf031c235a976e209','9be167cd0540c3715c07c4e48ea8ec90','4cd273d575b3a9b42726167ab5c4c891','03248920e2a15b35ce0fb6ff845af02e','b16d54d849161a517a7b70d1fa06fabd','2731c9403f39e1e410da55add4c7acf0','11dd532df1db3769aa80f28c0a52ede9','22f3d8deb3f00d1c676c2f47b4f066ca','a7366a09f426287be8ca3960254d9453','b8954388a9350aadc859079cfdb089d4','8fc14e2fe73ffc43a118d86722fa9792','b2736f886ec6447d493edc6e066c4497','7486e504321d14f16dd3d33d7254cd88','b3b3c7e5d96bdfb5a970879a97eefc2a','97f0f81d353d7695863d783dc15606ed','456ac5ed6a6380ebb01bf884350e4761'];
begin
  if exists (select 1 from items i join questions x on x.quiz_id = i.quiz_id and x.retired_at is null
              where i.lesson_id = any(v_ids) and x.kind in ('sentence','judge')) then
    raise exception 'في أحد الكتب سؤالُ ضغطٍ أو حكم — لا يُكتب شيء'; end if;
  if exists (select 1 from answers a where a.question_id = any(v_qids)) then
    raise exception 'على سؤالٍ يُعدَّل إجاباتٌ — لا يُكتب شيء'; end if;
  if (select count(*) from questions x where x.id = any(v_qids) and x.retired_at is null) <> cardinality(v_qids) then
    raise exception 'سؤالٌ يُعدَّل لا يوجد أو متقاعد — لا يُكتب شيء'; end if;

  for r in select * from jsonb_to_recordset($kf$[
  {"item":5332,"lesson":2730,"md5_old":"f7da08563c44a594c27d7cfa02abec16","md5_new":"593d7057ef01a77c5d2b3938024b59bd","edits":[{"at":345,"len":45,"b":"2YLZjtin2ZLZhNmOINin2ZLZhNmE2Y7ZkdmH2Y86IO+0v9il2ZDZhtmR2Y4g2bHZhNmE2ZHZjtmH2Y4g2bHYtduh2LfZjtmB2Y7Zidmw2ZMg2KHZjtin2K/ZjtmF2Y4g2YjZjtmG2Y/ZiNit2ZfYpyDZiNmO2KHZjtin2YTZjiDYpdmQ2Kjbodix2Y7ZsNmH2ZDZitmF2Y4g2YjZjtih2Y7Yp9mE2Y4g2LnZkNmF26HYsdmO2bDZhtmOINi52Y7ZhNmO2Ykg2bHZhNuh2LnZjtmw2YTZjtmF2ZDZitmG2Y7vtL4gW9ii2YQg2LnZhdix2KfZhjogMzNd"}]},
  {"item":5333,"lesson":2731,"md5_old":"fd939616c23047dac75062f6f0b84836","md5_new":"4b852ca1f63963d0e6de28ff1263551c","edits":[{"at":289,"len":32,"b":"2YLZjtin2ZLZhNmOINin2YTZhNmO2ZHZh9mPINiq2Y7YudmO2KfZktmE2Y7ZidmSOiDvtL/Ys9mO2YTZjtmw2YXZjCDYudmO2YTZjtmJ2bAg2YbZj9mI2K3ZliDZgdmQ2Yog2bHZhNuh2LnZjtmw2YTZjtmF2ZDZitmG2Y7vtL4gW9in2YTYtdin2YHYp9iqOiA3OV0="}]},
  {"item":5336,"lesson":2734,"md5_old":"5565d5d7dbfc82b9a4604c3dcdb30239","md5_new":"2532ca6d34d8c092fad59fb7392d6499","edits":[{"at":294,"len":47,"b":"2YLZjtin2ZLZhNmOINin2ZLZhNmE2Y7ZkdmH2Y8g2KrZjti52Y7Yp9mS2YTZjtmJ2ZIg2LnZjtmG2ZIg2K/Zjtin2ZLZiNmP2K/Zjjog77S/2KXZkNmG2ZHZjtmH2Y/bpdmTINij2Y7ZiNmR2Y7Yp9io2YzvtL4gW9i1OiAxN10="}]},
  {"item":5337,"lesson":2735,"md5_old":"496b9bad41eb962d905502adcfc01ef3","md5_new":"e1c5e8d62ff565b3792bda4d4ae5c201","edits":[{"at":448,"len":38,"b":"2YLZjtin2ZLZhNmOINin2ZLZhNmE2Y7ZkdmH2Y8g2KrZjti52Y7Yp9mS2YTZjtmJ2ZI6IO+0v9mI2Y7YqNmO2LTZkdmO2LHbodmG2Y7ZsNmH2Y8g2KjZkNil2ZDYs9uh2K3Zjtmw2YLZjiDZhtmO2KjZkNmK2ZHZl9inINmF2ZHZkNmG2Y4g2bHZhNi12ZHZjtmw2YTZkNit2ZDZitmG2Y7vtL4gW9in2YTYtdin2YHYp9iqOiAxMTJd"}]},
  {"item":5338,"lesson":2736,"md5_old":"304c84811d814f6dd9a7b0508b2a003a","md5_new":"3f138cd15f3cf0684f8217c58cab8f7c","edits":[{"at":403,"len":34,"b":"2YLZjtin2ZLZhNmOINin2ZLZhNmE2Y7ZkdmH2Y8g2YTZkNmG2Y/ZiNmS2K3ZjTog77S/2YHZjtil2ZDYsNmO2Kcg2bHYs9uh2KrZjtmI2Y7Zituh2KrZjiDYo9mO2YbYqtmOINmI2Y7ZhdmO2YYg2YXZkdmO2LnZjtmD2Y4g2LnZjtmE2Y7ZiSDZsdmE26HZgdmP2YTbodmD2ZAg2YHZjtmC2Y/ZhNmQINmx2YTbodit2Y7Zhduh2K/ZjyDZhNmQ2YTZkdmO2YfZkCDZsdmE2ZHZjtiw2ZDZiiDZhtmO2KzZkdmO2YnZsNmG2Y7YpyDZhdmQ2YbZjiDZsdmE26HZgtmO2YjbodmF2ZAg2bHZhNi42ZHZjtmw2YTZkNmF2ZDZitmG2Y7vtL4gW9in2YTZhdik2YXZhtmI2YY6IDI4XQ=="}]},
  {"item":5339,"lesson":2737,"md5_old":"1cf8bccc4b3387b3a6f7c9bb26c562e9","md5_new":"18e91f12e8b05b3fe5224e8d4e91ee41","edits":[{"at":290,"len":41,"b":"2YLZjtin2ZLZhNmOOiDvtL/YsdmO2KjZkdmQINij2Y7ZiNuh2LLZkNi526HZhtmQ2YrZkyDYo9mO2YbboSDYo9mO2LTbodmD2Y/YsdmOINmG2ZDYuduh2YXZjtiq2Y7Zg9mOINmx2YTZkdmO2KrZkNmK2ZMg2KPZjtmG26HYudmO2YXbodiq2Y4g2LnZjtmE2Y7ZitmR2Y4g2YjZjti52Y7ZhNmO2YnZsCDZiNmO2bDZhNmQ2K/ZjtmK2ZHZjiDZiNmO2KPZjtmG26Eg2KPZjti526HZhdmO2YTZjiDYtdmO2bDZhNmQ2K3Zl9inINiq2Y7Ysduh2LbZjtmJ2bDZh9mPINmI2Y7Yo9mO2K/bodiu2ZDZhNuh2YbZkNmKINio2ZDYsdmO2K3bodmF2Y7YqtmQ2YPZjiDZgdmQ2Yog2LnZkNio2Y7Yp9iv2ZDZg9mOINmx2YTYtdmR2Y7ZsNmE2ZDYrdmQ2YrZhtmO77S+IFvYp9mE2YbZhdmEOiAxOV0="}]},
  {"item":5340,"lesson":2738,"md5_old":"d6e973cd52de9f83844dde33618a4e12","md5_new":"cc80a8afd40a1072996f85a9cf04dcf4","edits":[{"at":253,"len":38,"b":"2YLZjtin2ZLZhNmOINin2ZLZhNmE2Y7ZkdmH2Y86IO+0v9mI2Y7YrNmO2LnZjtmE26HZhtmO2Kcg2bHYqNuh2YbZjiDZhdmO2LHbodmK2Y7ZhdmOINmI2Y7Yo9mP2YXZkdmO2YfZj9ul2ZMg2KHZjtin2YrZjtip2Zcg2YjZjtih2Y7Yp9mI2Y7Zituh2YbZjtmw2YfZj9mF2Y7Yp9mTINil2ZDZhNmO2YnZsCDYsdmO2KjbodmI2Y7YqdmWINiw2Y7Yp9iq2ZAg2YLZjtix2Y7Yp9ix2ZYg2YjZjtmF2Y7YudmQ2YrZhtmW77S+IFvYp9mE2YXYpNmF2YbZiNmGOiA1MF0="}]},
  {"item":5344,"lesson":2742,"md5_old":"0c90161dfa86d97d72f23335b6974554","md5_new":"38a0053eb36fddc81b7a49b3bd1dbfa1","edits":[{"at":340,"len":47,"b":"2YLZjtin2ZLZhNmOINin2ZLZhNmE2Y7ZkdmA2YfZjyDYqtmO2LnZjtin2ZLZhNmO2YnZkjog77S/2YLZkNmK2YTZjiDZitmO2bDZhtmP2YjYrdmPINmx2Yfbodio2ZDYt9uhINio2ZDYs9mO2YTZjtmw2YXZliDZhdmR2ZDZhtmR2Y7YpyDZiNmO2KjZjtix2Y7Zg9mO2bDYqtmNINi52Y7ZhNmO2YrbodmD2Y4g2YjZjti52Y7ZhNmO2YnZsNmTINij2Y/ZhdmO2YXZliDZhdmR2ZDZhdmR2Y7ZhiDZhdmR2Y7YudmO2YPZjtua77S+IFvZh9mI2K86IDQ4XQ=="}]}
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
  {"q":28620,"lesson":2730,"f":"opt","oid":1596464,"md5_old":"0e38da01e7b459a540295eef2d524445","md5_new":"8d87b2e575e1bbd3f09f0ae3bec6cf1e","at":2,"len":31,"b":"2KzZjtiv2Y7YqtmQINin2YTZktmF2Y7ZhNmO2KfYptmQ2YPZjtip2Y8g2YTZkNii2K/ZjtmF2Y4g2LfZjtin2LnZjtip2Ysg2YTZkNmE2Y7ZkdmH2ZA="},
  {"q":28620,"lesson":2730,"f":"opt","oid":1596465,"md5_old":"e08a092ee409ffd245640e21101d990d","md5_new":"0e38da01e7b459a540295eef2d524445","at":0,"len":29,"b":"2LPZjtmD2Y7ZhtmOINii2K/ZjtmF2Y8g2KfZhNmS2KzZjtmG2Y7Zkdip2Y4g2KjZkNij2Y7ZhdmO2KfZhtmN"},
  {"q":28620,"lesson":2730,"f":"ex","oid":null,"md5_old":"f26163246e08447375984b3118dadf42","md5_new":"6356d60e8dafa0fb2eff9a16350dfbd7","at":96,"len":73,"b":"2KzZj9mI2K/ZkCDYp9mE2ZLZhdmO2YTZjtin2KbZkNmD2Y7YqdmQINi32Y7Yp9i52Y7YqdmLINmE2ZDZhNmO2ZHZh9mQ2Iwg2KvZj9mF2Y7ZkSDYs9mP2YPZktmG2Y7ZiSDYp9mE2ZLYrNmO2YbZjtmR2KnZkCDCq9iz2Y7Zg9mO2YbZjiDYotiv2Y7ZjtmF2Y8g2KfZktmE2ZLYrNmO2YbZjtmR2KnZjiDYqNmQ2KPZjtmF2Y7Yp9mS2YbZjS7Cuw=="},
  {"q":28621,"lesson":2730,"f":"stem","oid":null,"md5_old":"01dff0355dbafb7a439f514feb63ae7f","md5_new":"75ab3743f5db6e7f1caa1ac4e4f7584f","at":0,"len":54,"b":"2K7Zj9iq2ZDZhdmOINin2YTZhtmO2ZHYtdmP2ZEg2KjZkNij2Y7ZhtmO2ZEg2KfZhNmE2Y7ZkdmH2Y4g2KfYrtmS2KrZjtin2LHZjiDYotiv2Y7ZhdmOINmI2Y7ZgdmO2LbZjtmR2YTZjtmH2Y8uINi52Y7ZhNmO2KfZhdmOINmK2Y7Yr9mP2YTZj9mRINiw2Y7ZhNmQ2YPZjg=="},
  {"q":28621,"lesson":2730,"f":"opt","oid":1596466,"md5_old":"85f7d590673d0a4d2ac07f421857b95b","md5_new":"107a6175969fdcdf31bf1f0c39f61c82","at":0,"len":14,"b":"2LnZjtmE2Y7ZiSDYo9mO2YbZjtmRINii2K/ZjtmF2Y4="},
  {"q":28621,"lesson":2730,"f":"opt","oid":1596467,"md5_old":"54a14f2568976460286106a9eef60cad","md5_new":"8f3ff0b231e383850bb167b5017abfc0","at":0,"len":47,"b":"2LnZjtmE2Y7ZiSDYo9mO2YbZjtmRINii2K/ZjtmF2Y4g2YTZjtmF2ZIg2YrZjtiq2Y7YudmO2YTZjtmR2YXZkiDYtNmO2YrZktim2YvYpw=="},
  {"q":28621,"lesson":2730,"f":"opt","oid":1596468,"md5_old":"88b080b90beab8bb2aa989d3149117a2","md5_new":"02bd1d2756c0f85aa4e2845380b27a4b","at":0,"len":43,"b":"2LnZjtmE2Y7ZiSDYo9mO2YbZjtmRINin2YTZhNmO2ZHZh9mOINij2Y7Zg9mS2LHZjtmF2Y4g2KLYr9mO2YXZjiDZiNmO2LHZjtmB2Y7YudmOINmC2Y7Yr9mS2LE="},
  {"q":28621,"lesson":2730,"f":"ex","oid":null,"md5_old":"838a00824377c4e27ca33fd5409373b6","md5_new":"bfd57761cf0ea336c2a524f95115163a","at":0,"len":110,"b":"2K7Zj9iq2ZDZhdmOINin2YTZhtmO2ZHYtdmP2ZEg2KjZkNmC2Y7ZiNmS2YTZkNmH2ZA6IMKr2YLZjtin2ZLZhNmOINin2ZLZhNmE2Y7ZkdmH2Y86IO+0v9il2ZDZhtmR2Y4g2bHZhNmE2ZHZjtmH2Y4g2bHYtduh2LfZjtmB2Y7Zidmw2ZMg2KHZjtin2K/ZjtmF2Y4g2YjZjtmG2Y/ZiNit2ZfYpyDZiNmO2KHZjtin2YTZjiDYpdmQ2Kjbodix2Y7ZsNmH2ZDZitmF2Y4g2YjZjtih2Y7Yp9mE2Y4g2LnZkNmF26HYsdmO2bDZhtmOINi52Y7ZhNmO2Ykg2bHZhNuh2LnZjtmw2YTZjtmF2ZDZitmG2Y7vtL4="},
  {"q":28625,"lesson":2731,"f":"opt","oid":1596480,"md5_old":"91c9e298da36a783fb081f23d1285de2","md5_new":"57cc6abb1a1ca096a4cdff686d0115a6","at":0,"len":29,"b":"2YbZjtis2Y7YpyDZhtmP2YjYrdmMINio2ZDZgdmO2LbZktmE2ZAg2KfZhNmE2Y7ZkdmH2ZA="},
  {"q":28625,"lesson":2731,"f":"ex","oid":null,"md5_old":"df3f9f48df9f58fe5679d039d6e62d2b","md5_new":"93efadb8edf6c9581c34789a25e3b83b","at":115,"len":41,"b":"2YbZjtmR2KzZjtin2KnZkCDCq9mG2Y7YrNmO2KfZkiDZhtmP2YjZktit2Ywg2KjZkNmB2Y7YttmS2YTZkCDYp9mE2YTZjtmR2YfZkCDYp9mS2YTZktmD2Y7YqNmQ2YrZktix2ZA="},
  {"q":28641,"lesson":2734,"f":"stem","oid":null,"md5_old":"7189b0458f0f1a96ae8f185318f0ef4a","md5_new":"f20fb4c5154ecc59f669618c54ee6c2a","at":0,"len":75,"b":"2YjZjti12Y7ZgdmOINin2YTZhNmO2ZHZh9mPINiv2Y7Yp9mI2Y/Yr9mOINio2ZDYo9mO2YbZjtmR2YfZjyDZg9mO2KvZkNmK2LHZjyDYp9mE2LHZj9mR2KzZj9mI2LnZkCDYpdmQ2YTZjtmK2ZLZh9mQLiDZh9mO2YTZkiDZh9mO2LDZjtinINmF2Y7Yr9mS2K3ZjCDZhNmO2YfZjw=="},
  {"q":28641,"lesson":2734,"f":"opt","oid":1596528,"md5_old":"bf0145a28eee4a77fc07b68033d573b2","md5_new":"4edad2aabbc2c160cd99485cdd46876b","at":18,"len":31,"b":"2LHZj9mR2KzZj9mI2LnZjiDYpdmQ2YTZjtmJINin2YTZhNmO2ZHZh9mQINiu2Y/ZhNmP2YLZjCDZhdmO2K3ZktmF2Y/ZiNiv2Yw="},
  {"q":28641,"lesson":2734,"f":"ex","oid":null,"md5_old":"984019148269cb9bb19c1069698b6aee","md5_new":"eb6e2b81433c5bf3783a30c9755a4f3c","at":2,"len":116,"b":"2KvZktmG2Y7ZiSDYp9mE2YTZjtmR2YfZjyDYudmO2YTZjtmJINiv2Y7Yp9mI2Y/Yr9mOINmB2ZDZiiDYrtmQ2KrZjtin2YXZkCDYp9mE2YbZjtmR2LXZkNmROiDCq9mC2Y7Yp9mS2YTZjiDYp9mS2YTZhNmO2ZHZh9mPINiq2Y7YudmO2KfZktmE2Y7ZidmSINi52Y7ZhtmSINiv2Y7Yp9mS2YjZj9iv2Y46IO+0v9il2ZDZhtmR2Y7Zh9mP26XZkyDYo9mO2YjZkdmO2KfYqNmM77S+"},
  {"q":28645,"lesson":2735,"f":"opt","oid":1596540,"md5_old":"5a8ca32be34d78e443939052d2a32d91","md5_new":"5ae772ec5c81476fc61f230a7f0bbf1a","at":0,"len":38,"b":"2LDZjtmD2Y7YsdmOINil2ZDYqNmS2LHZjtin2YfZkNmK2YXZjyDYsdmO2K3ZktmF2Y7YqdmOINix2Y7YqNmQ2ZHZh9mQ"},
  {"q":28645,"lesson":2735,"f":"ex","oid":null,"md5_old":"09a2baf7f350e39e88d1a688905af7e0","md5_new":"e08b86a071d05abba1098bad81f65fe1","at":121,"len":35,"b":"2YLZjtin2ZLZhNmOINil2ZDYqNmS2LHZjtin2ZLZh9mQ2YrZktmF2Y86IO+0v9mI2Y7ZhdmO2YYg2YrZjtmC26HZhtmO2LfZjyDZhdmQ2YYg2LHZkdmO2K3bodmF2Y7YqdmQINix2Y7YqNmR2ZDZh9mQ26bZkyDYpdmQ2YTZkdmO2Kcg2bHZhNi22ZHZjtin2ZPZhNmR2Y/ZiNmG2Y7vtL4="},
  {"q":28651,"lesson":2736,"f":"stem","oid":null,"md5_old":"9fe5fc002ddb39ffb929c479bf79c269","md5_new":"3914885e57b0a0b4bc16d89d06779192","at":0,"len":73,"b":"2KPZjtmF2Y7YsdmOINin2YTZhNmO2ZHZh9mPINmG2Y/ZiNit2YvYpyDYo9mO2YbZkiDZitmO2K3ZktmF2Y7Yr9mO2YfZjyDYpdmQ2LDZjtinINin2LPZktiq2Y7ZiNmO2Ykg2LnZjtmE2Y7ZiSDYp9mE2LPZjtmR2YHZkNmK2YbZjtip2ZAuINmE2ZDZhdmO2KfYsNmO2Kc="},
  {"q":28651,"lesson":2736,"f":"opt","oid":1596556,"md5_old":"ae5971e41e815ab29f99c727e85a9eb8","md5_new":"6b6378d1690c055763867c39892cac73","at":0,"len":8,"b":""},
  {"q":28651,"lesson":2736,"f":"opt","oid":1596557,"md5_old":"cbed8838bf850f107f31b4e0d65e2a38","md5_new":"ae05b96c55d120d504cdfd5846786e87","at":1,"len":5,"b":""},
  {"q":28651,"lesson":2736,"f":"opt","oid":1596558,"md5_old":"e58f8a4bf7daf552d36c4ebeeb333a4d","md5_new":"caa83d24737e2ad0884a400ff86e0688","at":1,"len":5,"b":""},
  {"q":28651,"lesson":2736,"f":"ex","oid":null,"md5_old":"c3cff4b90951ad9fcf97f7aee7285774","md5_new":"b3e62084650e4aeb56b86a32db1430ec","at":0,"len":115,"b":"2KPZjtmF2Y7YsdmOINin2YTZhNmO2ZHZh9mPINmG2Y/ZiNit2YvYpyDYqNmQ2KfZhNmS2K3ZjtmF2ZLYr9mQINi52Y7ZhNmO2Ykg2KfZhNmG2Y7Zkdis2Y7Yp9ip2ZA6IMKr2YLZjtin2ZLZhNmOINin2ZLZhNmE2Y7ZkdmH2Y8g2YTZkNmG2Y/ZiNmS2K3ZjTog77S/2YHZjtil2ZDYsNmO2Kcg2bHYs9uh2KrZjtmI2Y7Zituh2KrZjiDYo9mO2YbYqtmOINmI2Y7ZhdmO2YYg2YXZkdmO2LnZjtmD2Y4g2LnZjtmE2Y7ZiSDZsdmE26HZgdmP2YTbodmD2ZAg2YHZjtmC2Y/ZhNmQINmx2YTbodit2Y7Zhduh2K/ZjyDZhNmQ2YTZkdmO2YfZkCDZsdmE2ZHZjtiw2ZDZiiDZhtmO2KzZkdmO2YnZsNmG2Y7YpyDZhdmQ2YbZjiDZsdmE26HZgtmO2YjbodmF2ZAg2bHZhNi42ZHZjtmw2YTZkNmF2ZDZitmG2Y7vtL4="},
  {"q":28655,"lesson":2737,"f":"opt","oid":1596569,"md5_old":"1bb4e9e5d92da30244ae6bf43d6bf3a3","md5_new":"eb12738949f08655afd619a612ac67d8","at":0,"len":38,"b":"2K/Zjti52Y7YpyDYs9mP2YTZjtmK2ZLZhdmO2KfZhtmPINix2Y7YqNmO2ZHZh9mP"},
  {"q":28655,"lesson":2737,"f":"ex","oid":null,"md5_old":"56551878c8845edaafa3a89a1b65e233","md5_new":"4ec4cff4a9348048b129b29ab90ad625","at":47,"len":6,"b":"2K/Zjti52Y7Ypw=="},
  {"q":28661,"lesson":2738,"f":"opt","oid":1596587,"md5_old":"41b48fa224ecc3e15ac29b0cf2224ede","md5_new":"8815c24672e57e342d53c49ba724e293","at":12,"len":39,"b":"2YfZjyDZiNmP2YTZkNiv2Y4g2YTZkNij2Y7YqNmNINmF2Y7YudmS2LHZj9mI2YHZjQ=="},
  {"q":28680,"lesson":2742,"f":"opt","oid":1596645,"md5_old":"03f852760c64211310665efbafae23c3","md5_new":"d20efc304a2cb607dcad281c444a0182","at":0,"len":40,"b":"2YbZjtis2Y7YpyDZhtmP2YjYrdmMINmI2Y7ZhdmO2YbZkiDZhdmO2LnZjtmH2Y8g2KjZkNiz2Y7ZhNmO2KfZhdmN"},
  {"q":28680,"lesson":2742,"f":"ex","oid":null,"md5_old":"64fbe36e2d7a93af5efe1b96cedc92c1","md5_new":"d3b36adf0ddbb0dac25ae74ed9d4a4a5","at":115,"len":21,"b":"wqvZgdmO2YbZjtis2Y7Yp9mSINmG2Y/ZiNmS2K3ZjCDZiNmO2YXZjtmG2ZIg2YXZjti52Y7Zh9mPINio2ZDYs9mO2YTZjtin2ZLZhdmNLsK7"},
  {"q":28681,"lesson":2742,"f":"stem","oid":null,"md5_old":"2ff5731d0b175292573c607be0cb8159","md5_new":"5a141f3435c004ad212e351da808cb42","at":0,"len":76,"b":"2YbZjtis2Y7YpyDZhtmP2YjYrdmMINmI2Y7ZhdmO2YbZkiDZhdmO2LnZjtmH2Y8g2KjZkNiz2Y7ZhNmO2KfZhdmNLiDZh9mO2YTZkiDZg9mO2KfZhtmO2KrZkiDZhtmO2KzZjtin2KrZj9mH2Y8g2KjZkNmB2Y7YttmS2YTZkCDYp9mE2YTZjtmR2YfZkA=="},
  {"q":28681,"lesson":2742,"f":"opt","oid":1596647,"md5_old":"33a1e4a3da683a9489ac3b797468b649","md5_new":"d8dd7c4b05d3f6389dcd266c6c7cf3f1","at":8,"len":42,"b":"2YHZjtmC2Y7Yr9mSINmG2Y7YrNmO2ZHYp9mH2Y8g2KfZhNmE2Y7ZkdmH2Y8g2YjZjtio2Y7Yp9ix2Y7Zg9mOINi52Y7ZhNmO2YrZktmH"},
  {"q":28681,"lesson":2742,"f":"ex","oid":null,"md5_old":"6a9222c85aee830fd5d66f4ae48ab268","md5_new":"7c9d6d76659871cb57e21d981016dac4","at":0,"len":105,"b":"2YbZjtis2Y7Zkdin2YfZjyDYp9mE2YTZjtmR2YfZjyDZiNmO2KjZjtin2LHZjtmD2Y4g2LnZjtmE2Y7ZitmS2YfZkDogwqvZgdmO2YbZjtis2Y7Yp9mSINmG2Y/ZiNmS2K3ZjCDZiNmO2YXZjtmG2ZIg2YXZjti52Y7Zh9mPINio2ZDYs9mO2YTZjtin2ZLZhdmNLsK7IMKr2YLZjtin2ZLZhNmOINin2ZLZhNmE2Y7ZkdmA2YfZjyDYqtmO2LnZjtin2ZLZhNmO2YnZkjog77S/2YLZkNmK2YTZjiDZitmO2bDZhtmP2YjYrdmPINmx2Yfbodio2ZDYt9uhINio2ZDYs9mO2YTZjtmw2YXZliDZhdmR2ZDZhtmR2Y7YpyDZiNmO2KjZjtix2Y7Zg9mO2bDYqtmNINi52Y7ZhNmO2YrbodmD2Y4g2YjZjti52Y7ZhNmO2YnZsNmTINij2Y/ZhdmO2YXZliDZhdmR2ZDZhdmR2Y7ZhiDZhdmR2Y7YudmO2YPZjtua77S+"}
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
  raise notice '400 · الجزء 1: كُتب % كتاباً (ومن قبل %) · و% حقلاً في الأسئلة (ومن قبل %)', nb, sb, nq, sq;
end $do$;

-- ── الجزء 2 من 5: الكتب 2744 · 2745 · 2748 · 2750 · 2753 · 2754 ──
do $do$
declare
  r record; e record; b text; nb int := 0; sb int := 0; nq int := 0; sq int := 0; v_bad text;
  v_ids constant bigint[] := array[2744,2745,2748,2750,2753,2754];
  v_qids constant bigint[] := array[28689,28691,28695,28710,28711,28729,28770,28771]::bigint[];
  v_ok constant text[] := array['cdf738a994b86aa1d96769d06e34683a','a3f516f7e8e06f19d1b0e194def7431d','2566ac07e25cb99ff395cdc0a15fd2ac','41721ba79ade1474bd644f46a0666336','1a0b0ec7f4f498350bb86630d41573a7','7486e504321d14f16dd3d33d7254cd88','2731c9403f39e1e410da55add4c7acf0','8fc14e2fe73ffc43a118d86722fa9792','01d0b5a39749eab2bee6fb11f17d087b','11dd532df1db3769aa80f28c0a52ede9','cb32eeaa4357819f50060f463412140e'];
begin
  if exists (select 1 from items i join questions x on x.quiz_id = i.quiz_id and x.retired_at is null
              where i.lesson_id = any(v_ids) and x.kind in ('sentence','judge')) then
    raise exception 'في أحد الكتب سؤالُ ضغطٍ أو حكم — لا يُكتب شيء'; end if;
  if exists (select 1 from answers a where a.question_id = any(v_qids)) then
    raise exception 'على سؤالٍ يُعدَّل إجاباتٌ — لا يُكتب شيء'; end if;
  if (select count(*) from questions x where x.id = any(v_qids) and x.retired_at is null) <> cardinality(v_qids) then
    raise exception 'سؤالٌ يُعدَّل لا يوجد أو متقاعد — لا يُكتب شيء'; end if;

  for r in select * from jsonb_to_recordset($kf$[
  {"item":5346,"lesson":2744,"md5_old":"1bededec1abf87050155d784cdb84e70","md5_new":"32c2dd4a4cd3dd3f3fc3c1ab53b90063","edits":[{"at":303,"len":44,"b":"2YLZjtin2ZLZhNmOINin2ZLZhNmE2Y7ZkdmA2YfZjyDYqtmO2LnZjtin2ZLZhNmO2YnZkjog77S/2KXZkNmG2ZHZjiDZsdmE2YTZkdmO2YfZjiDZsdi126HYt9mO2YHZjtmJ2bDZkyDYodmO2KfYr9mO2YXZjiDZiNmO2YbZj9mI2K3Zl9inINmI2Y7YodmO2KfZhNmOINil2ZDYqNuh2LHZjtmw2YfZkNmK2YXZjiDZiNmO2KHZjtin2YTZjiDYudmQ2YXbodix2Y7ZsNmG2Y4g2LnZjtmE2Y7ZiSDZsdmE26HYudmO2bDZhNmO2YXZkNmK2YbZju+0viBb2KLZhCDYudmF2LHYp9mGOiAzM10="}]},
  {"item":5347,"lesson":2745,"md5_old":"46e990ccaf5399dff6c6821e8bcee9a2","md5_new":"6b96d194f65d9195b121409d06b14220","edits":[{"at":363,"len":42,"b":"2YLZjtin2ZLZhNmOINin2ZLZhNmE2Y7ZkdmA2YfZjyDZhNmQ2YbZj9mI2ZLYrdmNOiDvtL/ZiNmO2YLZj9mEINix2ZHZjtio2ZHZkCDYo9mO2YbYstmQ2YTbodmG2ZDZiiDZhdmP2YbYstmO2YTZl9inINmF2ZHZj9io2Y7Yp9ix2Y7Zg9mX2Kcg2YjZjtij2Y7Zhtiq2Y4g2K7ZjtmK26HYsdmPINmx2YTbodmF2Y/Zhtiy2ZDZhNmQ2YrZhtmO77S+IFvYp9mE2YXYpNmF2YbZiNmGOiAyOV0="}]},
  {"item":5350,"lesson":2748,"md5_old":"2f50e66f751ef54e8e4960d50f888530","md5_new":"2a8c88386c824e2dc5831c35155e9a02","edits":[{"at":536,"len":43,"b":"2YLZjtin2ZLZhNmOINin2ZLZhNmE2Y7ZkdmA2YfZjyDYqtmO2LnZjtin2ZLZhNmO2YnZkjog77S/2KXZkNmG2ZHZjiDZsdmE2YTZkdmO2YfZjiDZsdi126HYt9mO2YHZjtmJ2bDZkyDYodmO2KfYr9mO2YXZjiDZiNmO2YbZj9mI2K3Zl9inINmI2Y7YodmO2KfZhNmOINil2ZDYqNuh2LHZjtmw2YfZkNmK2YXZjiDZiNmO2KHZjtin2YTZjiDYudmQ2YXbodix2Y7ZsNmG2Y4g2LnZjtmE2Y7ZiSDZsdmE26HYudmO2bDZhNmO2YXZkNmK2YbZju+0viBb2KLZhCDYudmF2LHYp9mGOiAzM10="}]},
  {"item":5389,"lesson":2750,"md5_old":"9c22a2b9965e84a9dabcf9c15ee1f302","md5_new":"32a03fde18663047aeaea11c8131bb9f","edits":[{"at":466,"len":60,"b":"2YLZjtin2ZLZhNmOINin2ZLZhNmE2Y7ZkdmH2Y86IO+0v9mI2Y7ZhNmO2YXZkdmO2Kcg2KzZjtin2ZPYodmOINij2Y7Zhduh2LHZj9mG2Y7YpyDZhtmO2KzZkdmO2YrbodmG2Y7YpyDZh9mP2YjYr9mX2Kcg2YjZjtmx2YTZkdmO2LDZkNmK2YbZjiDYodmO2KfZhdmO2YbZj9mI2KfZkiDZhdmO2LnZjtmH2Y/bpSDYqNmQ2LHZjtit26HZhdmO2KnZliDZhdmR2ZDZhtmR2Y7YpyDZiNmO2YbZjtis2ZHZjtmK26HZhtmO2bDZh9mP2YUg2YXZkdmQ2YbboSDYudmO2LDZjtin2KjZjSDYutmO2YTZkNmK2LjZlu+0viBb2YfZiNivOiA1OF0="}]},
  {"item":5392,"lesson":2753,"md5_old":"cdc651be71e76c1f33e6f290fab7d0fe","md5_new":"766c54848e2edb0d207b92ad9bfbe00a","edits":[{"at":551,"len":60,"b":"2YLZjtin2ZLZhNmOINin2ZLZhNmE2Y7ZkdmH2Y8g2KrZjti52Y7Yp9mS2YTZjtmJ2ZI6IO+0v9il2ZDZhtmR2Y4g2KPZjtmI2ZHZjtmE2Y4g2KjZjtmK26HYqtmWINmI2Y/YttmQ2LnZjiDZhNmQ2YTZhtmR2Y7Yp9iz2ZAg2YTZjtmE2ZHZjtiw2ZDZiiDYqNmQ2KjZjtmD2ZHZjtip2Y4g2YXZj9io2Y7Yp9ix2Y7Zg9mX2Kcg2YjZjtmH2Y/Yr9mX2Ykg2YTZkdmQ2YTbodi52Y7ZsNmE2Y7ZhdmQ2YrZhtmO77S+IFvYotmEINi52YXYsdin2YY6IDk2XQ=="}]},
  {"item":5393,"lesson":2754,"md5_old":"3299a256cfbca457bc5662d943f1ddb2","md5_new":"b1abb9ea3f8ee22bdfe58b248f13997a","edits":[{"at":310,"len":113,"b":"2LTZjtmB2Y7Yp9mS2YfZjyDYp9mS2YTZhNmO2ZHZh9mPLgoK2YLZjtin2ZLZhNmOINin2ZLZhNmE2Y7ZkdmH2Y86IO+0v9mB2Y7Zsdiz26HYqtmO2KzZjtio26HZhtmO2Kcg2YTZjtmH2Y/bpSDZiNmO2YbZjtis2ZHZjtmK26HZhtmO2bDZh9mPINmF2ZDZhtmOINmx2YTbodi62Y7ZhdmR2ZDbmiDZiNmO2YPZjtiw2Y7ZsNmE2ZDZg9mOINmG2Y/ZgNuo2KzZkNmKINmx2YTbodmF2Y/YpNuh2YXZkNmG2ZDZitmG2Y7vtL4gW9in2YTYo9mG2KjZitin2KE6IDg4XQ=="}]}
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
  {"q":28689,"lesson":2744,"f":"stem","oid":null,"md5_old":"1d6c9a44ac1461f3d0c15acb59c77ca4","md5_new":"02b7acc789319e32ee1a4e1608eb4113","at":48,"len":46,"b":"2KjZkNmF2Y4g2K7Zj9iq2ZDZhdmOINin2YTZhtmO2ZHYtdmP2ZE="},
  {"q":28689,"lesson":2744,"f":"opt","oid":1596670,"md5_old":"6fec9b15d565b17853665d4bd32d6922","md5_new":"ac82de22b5d77316b066cb6bde0b427a","at":0,"len":23,"b":"2KjZkNij2Y7ZhtmO2ZEg2KfZhNmE2Y7ZkdmH2Y4g2KfYrtmS2KrZjtin2LHZjiDYotiv2Y7ZhdmOINmI2Y7ZgdmO2LbZjtmR2YTZjtmH2Y8="},
  {"q":28689,"lesson":2744,"f":"opt","oid":1596671,"md5_old":"a8d5e08b28741c009ebfae830ed84874","md5_new":"fe6e078c9a19044a7f7205e936f410f2","at":0,"len":0,"b":"2KjZkNij2Y7ZhtmO2ZEg2KLYr9mO2YXZjiA="},
  {"q":28689,"lesson":2744,"f":"opt","oid":1596672,"md5_old":"3af60ca6729fc7326eed66245c006e08","md5_new":"a1f881ee0cca4660ba3a53fa41e49793","at":0,"len":0,"b":"2KjZkNij2Y7ZhtmO2ZEg2KLYr9mO2YXZjiA="},
  {"q":28689,"lesson":2744,"f":"ex","oid":null,"md5_old":"4e31d7682b00b68fb65806b004b6d640","md5_new":"2d552f5c929e927071d4803333a256ed","at":0,"len":106,"b":"2K7Zj9iq2ZDZhdmOINin2YTZhtmO2ZHYtdmP2ZEg2KjZkNmC2Y7ZiNmS2YTZkNmH2ZA6IMKr2YLZjtin2ZLZhNmOINin2ZLZhNmE2Y7ZkdmA2YfZjyDYqtmO2LnZjtin2ZLZhNmO2YnZkjog77S/2KXZkNmG2ZHZjiDZsdmE2YTZkdmO2YfZjiDZsdi126HYt9mO2YHZjtmJ2bDZkyDYodmO2KfYr9mO2YXZjiDZiNmO2YbZj9mI2K3Zl9inINmI2Y7YodmO2KfZhNmOINil2ZDYqNuh2LHZjtmw2YfZkNmK2YXZjiDZiNmO2KHZjtin2YTZjiDYudmQ2YXbodix2Y7ZsNmG2Y4g2LnZjtmE2Y7ZiSDZsdmE26HYudmO2bDZhNmO2YXZkNmK2YbZju+0vg=="},
  {"q":28691,"lesson":2744,"f":"stem","oid":null,"md5_old":"fceedee1f60b366ad8b6dba07338b842","md5_new":"abe3bc4fa93e41d8e0d4474fb619c75e","at":0,"len":81,"b":"2KPZjtmD2ZLYsdmO2YXZjiDYp9mE2YTZjtmR2YfZjyDYotiv2Y7ZhdmOINio2ZDYp9mE2ZLYudmQ2YTZktmF2ZAg2YjZjtin2YTZktmB2Y7Zh9mS2YXZkC4g2YfZjtmE2ZAg2KfZhNmS2LnZkNmE2ZLZhdmPINmG2ZDYudmS2YXZjtip2Ywg2YXZkNmG2Y4g2KfZhNmE2Y7ZkdmH2ZA="},
  {"q":28691,"lesson":2744,"f":"opt","oid":1596676,"md5_old":"3e3e1a6a7e5b3eb4a4f4251b580eacf0","md5_new":"8caf6060f364da694717d15c5bb30feb","at":18,"len":50,"b":"2YTZjtmR2YfZjiDYudmO2YTZjtmR2YXZjiDYotiv2Y7ZhdmOINij2Y7Ys9mS2YXZjtin2KHZjiDZg9mP2YTZkNmRINi02Y7ZitmS2KHZjQ=="},
  {"q":28691,"lesson":2744,"f":"opt","oid":1596678,"md5_old":"ab81f9b7fc0fd2d60ac0741f75c6628c","md5_new":"24e5240152245f43dd0dd36b5c68b22b","at":13,"len":41,"b":"2KLYr9mO2YXZjiDYqtmO2LnZjtmE2Y7ZkdmF2Y4g2YjZjtit2ZLYr9mO2Yc="},
  {"q":28691,"lesson":2744,"f":"ex","oid":null,"md5_old":"f573b446891d628f7371f2c169fcf0c2","md5_new":"0d80b7cb235ceff1268807379b50821d","at":0,"len":125,"b":"2KfZhNmS2LnZkNmE2ZLZhdmPINi52Y7Yt9mO2KfYodmMINmF2ZDZhtmOINin2YTZhNmO2ZHZh9mQOiDCq9i52Y7ZhNmO2ZHZhdmO2YfZjyDYsdmO2KjZj9mR2YfZjyDYo9mO2LPZktmF2Y7Yp9mS2KHZjiDZg9mP2YTZkNmRINi02Y7ZitmS2KHZjSDYqNmQ2YTZj9i32ZLZgdmNLsK7INmI2Y7Cq9ij2Y7Zg9mS2LHZjtmF2Y4g2KfZktmE2YTZjtmR2YDZh9mPINii2K/ZjtmF2Y4g2KjZkNin2ZLZhNmS2LnZkNmE2ZLZhdmQINmI2Y7Yp9mS2YTZktmB2Y7Zh9mS2YXZkA=="},
  {"q":28695,"lesson":2745,"f":"opt","oid":1596690,"md5_old":"d1c6bce8101cfe25173b40d9bf7c43d1","md5_new":"f2b902cfdb701512e7bd77815c84c47e","at":0,"len":36,"b":"2YbZjtis2Y7YpyDYp9mE2ZLYrNmO2YXZkNmK2LnZjyDZhdmQ2YbZjiDYp9mE2ZLYutmO2LHZjtmC"},
  {"q":28695,"lesson":2745,"f":"ex","oid":null,"md5_old":"1c9a9f25432ba175bea6fd30d2869456","md5_new":"7ffcb7dd1fd5784f1a7e209e1d2c826c","at":136,"len":50,"b":"2YbZjtmR2KzZjtin2KnZkCDCq9mG2Y7YrNmO2KfZkiDYp9mS2YTZktis2Y7ZhdmQ2YrZkti52Y8g2YXZkNmG2Y4g2KfZktmE2ZLYutmO2LHZjtmC2ZAg2YHZkNmKINin2ZLZhNmS2YXZjtin2ZLYoQ=="},
  {"q":28710,"lesson":2748,"f":"opt","oid":1596735,"md5_old":"e08a092ee409ffd245640e21101d990d","md5_new":"89ece17f3f000d9b872ad9fd004388f3","at":0,"len":29,"b":"2KPZjtiu2ZLYqNmO2LHZjtmH2Y/ZhdmSINii2K/ZjtmF2Y8g2KjZkNmD2Y/ZhNmQ2ZEg2KfZhNmS2KPZjtiz2ZLZhdmO2KfYodmQ"},
  {"q":28710,"lesson":2748,"f":"ex","oid":null,"md5_old":"185cd0c6588b97745406dcf18b2e5ab7","md5_new":"be8dc2a9d30e6a97e3fd9e9f9e849cd5","at":130,"len":52,"b":"2KXZkNiu2ZLYqNmO2KfYsdmQINii2K/ZjtmF2Y4g2KjZkNin2YTZktij2Y7Ys9mS2YXZjtin2KHZkCDCq9ij2Y7YrtmS2KjZjtix2Y7Zh9mP2YXZkiDYotiv2Y7ZhdmPINio2ZDZg9mP2YTZkNmRINin2ZLZhNmS2KPZjtiz2ZLZhdmO2KfZktih2ZAg2LPZjtix2ZDZitmS2Lk="},
  {"q":28711,"lesson":2748,"f":"stem","oid":null,"md5_old":"cd41d1a059d4a92fc66f71a4754d8543","md5_new":"996297da3e9e22f3bbbe34a5d95bf38c","at":0,"len":82,"b":"2YPZjtix2Y7ZkdmF2Y4g2KfZhNmE2Y7ZkdmH2Y8g2KLYr9mO2YXZjiDYqNmQ2KfZhNmS2LnZkNmE2ZLZhdmQINmI2Y7Yp9iu2ZLYqtmO2KfYsdmO2YfZjy4g2YfZjtmE2ZIg2YPZjtin2YbZjiDYotiv2Y7ZhdmPINmF2Y/Zg9mO2LHZjtmR2YXZi9inINi52ZDZhtmS2K/ZjiDYsdmO2KjZkNmR2YfZkA=="},
  {"q":28711,"lesson":2748,"f":"ex","oid":null,"md5_old":"bd91d647bf9e4940899c66b4974876f7","md5_new":"afa7d9105152501d181e46522e985907","at":130,"len":44,"b":"2YLZjtin2ZLZhNmOINin2ZLZhNmE2Y7ZkdmA2YfZjyDYqtmO2LnZjtin2ZLZhNmO2YnZkjog77S/2KXZkNmG2ZHZjiDZsdmE2YTZkdmO2YfZjiDZsdi126HYt9mO2YHZjtmJ2bDZkyDYodmO2KfYr9mO2YXZjiDZiNmO2YbZj9mI2K3Zl9inINmI2Y7YodmO2KfZhNmOINil2ZDYqNuh2LHZjtmw2YfZkNmK2YXZjiDZiNmO2KHZjtin2YTZjiDYudmQ2YXbodix2Y7ZsNmG2Y4g2LnZjtmE2Y7ZiSDZsdmE26HYudmO2bDZhNmO2YXZkNmK2YbZju+0vg=="},
  {"q":28729,"lesson":2750,"f":"stem","oid":null,"md5_old":"9140de3c3afd6203452ff0ecd0c3835e","md5_new":"1c47b5615276b373f2f2eb9786aed153","at":0,"len":79,"b":"2KjZkNmF2Y4g2YbZjtis2Y7ZkdmJINin2YTZhNmO2ZHZh9mPINmH2Y/ZiNiv2YvYpyDZiNmO2YXZjtmG2ZIg2YXZjti52Y7Zh9mPINmF2ZDZhtmOINin2YTZktmF2Y/YpNmS2YXZkNmG2ZDZitmG2Y4="},
  {"q":28729,"lesson":2750,"f":"opt","oid":1596790,"md5_old":"ef3857d51e6a2f700bbd792257f6b8ed","md5_new":"06da6401ff13fbb0585635fbbcdb38b1","at":0,"len":25,"b":"2KjZkNix2Y7YrdmS2YXZjtip2Y0g2YXZkNmG2ZLZh9mP"},
  {"q":28729,"lesson":2750,"f":"opt","oid":1596791,"md5_old":"451746de5ea2e5f025eb6adcdada7601","md5_new":"6a0117bf554150fe2971affee60f7b1b","at":1,"len":23,"b":"2ZDYqNmP2YrZj9mI2KrZkNmH2ZDZhdmPINin2YTZktmD2Y7YqNmQ2YrYsdmO2KnZkCDYp9mE2ZLZgtmO2YjZkNmK2Y7Zkdip2ZA="},
  {"q":28729,"lesson":2750,"f":"opt","oid":1596792,"md5_old":"a430c3accf68a7705f80ac014d5400e4","md5_new":"dabcf65f8ed6dce1b1504632320a1d20","at":0,"len":21,"b":"2KjZkNiz2Y7ZgdmQ2YrZhtmO2KnZjSDYtdmO2YbZjti52Y/ZiNmH2Y7Ypw=="},
  {"q":28729,"lesson":2750,"f":"ex","oid":null,"md5_old":"0c0d20e51ae3b00123f002275647292c","md5_new":"38d846d071e5084ffae231de15b0f94e","at":0,"len":108,"b":"2YbZjtis2Y7Zkdin2YfZj9mF2Y8g2KfZhNmE2Y7ZkdmH2Y8g2KjZkNix2Y7YrdmS2YXZjtiq2ZDZh9mQOiDCq9mG2Y7YrNmO2KfZkiDZh9mP2YjZktiv2Ywg2KjZkNmE2Y/Yt9mS2YHZkCDYp9mS2YTZhNmO2ZHZgNmH2ZAg2YjZjtix2Y7YrdmS2YXZjtiq2ZDZh9mQINin2ZLZhNmS2YPZjtio2ZDZitmS2LHZjtip2ZAuwrsgwqvZgtmO2KfZktmE2Y4g2KfZktmE2YTZjtmR2YfZjzog77S/2YjZjtmE2Y7ZhdmR2Y7YpyDYrNmO2KfZk9ih2Y4g2KPZjtmF26HYsdmP2YbZjtinINmG2Y7YrNmR2Y7Zituh2YbZjtinINmH2Y/ZiNiv2ZfYpyDZiNmO2bHZhNmR2Y7YsNmQ2YrZhtmOINih2Y7Yp9mF2Y7ZhtmP2YjYp9mSINmF2Y7YudmO2YfZj9ulINio2ZDYsdmO2K3bodmF2Y7YqdmWINmF2ZHZkNmG2ZHZjtinINmI2Y7ZhtmO2KzZkdmO2YrbodmG2Y7ZsNmH2Y/ZhSDZhdmR2ZDZhtuhINi52Y7YsNmO2KfYqNmNINi62Y7ZhNmQ2YrYuNmW77S+"},
  {"q":28770,"lesson":2754,"f":"ex","oid":null,"md5_old":"05ce10e30fee15c19027f96819c90d0e","md5_new":"50f0577f7b30968195aa10b6debfcb12","at":129,"len":42,"b":""},
  {"q":28771,"lesson":2754,"f":"stem","oid":null,"md5_old":"a09f306b3d16220c6ce84f9f262a2071","md5_new":"e794581afe0a6425de52ba72850e961f","at":0,"len":83,"b":"2KPZjtmG2ZLYqNmO2KrZjiDYp9mE2YTZjtmR2YfZjyDZhNmQ2YrZj9mI2YbZj9iz2Y4g2LTZjtis2Y7YsdmO2KnZiyDZiNmO2LTZjtmB2Y7Yp9mH2Y8uINi52Y7ZhNmO2KfZhdmOINmK2Y7Yr9mP2YTZj9mRINiw2Y7ZhNmQ2YPZjg=="},
  {"q":28771,"lesson":2754,"f":"opt","oid":1596916,"md5_old":"4e135ea58dde9c8984ee69590e8d63d8","md5_new":"9e9ba01e418c60af708b17ee5f39ccdc","at":0,"len":56,"b":"2LnZjtmE2Y7ZiSDYsdmO2K3ZktmF2Y7YqdmQINin2YTZhNmO2ZHZh9mQINio2ZDYudmQ2KjZjtin2K/ZkNmH2ZAg2KfZhNmS2YXZj9ik2ZLZhdmQ2YbZkNmK2YbZjg=="},
  {"q":28771,"lesson":2754,"f":"opt","oid":1596917,"md5_old":"c081bc7342a11d878acca309e1d8f75c","md5_new":"8c9c291fe1a77d330dfe169856573d1a","at":0,"len":18,"b":"2LnZjtmE2Y7ZiSA="},
  {"q":28771,"lesson":2754,"f":"opt","oid":1596918,"md5_old":"6d01aca4f53e3c0a74b88c57656faf92","md5_new":"00f4d14e6defa234cd92637f9010d4b7","at":0,"len":53,"b":"2LnZjtmE2Y7ZiSDYo9mO2YbZjtmRINmK2Y/ZiNmG2Y/Ys9mOINio2Y7ZgtmQ2YrZjiDZgdmQ2Yog2KfZhNmS2KjZjtit2ZI="},
  {"q":28771,"lesson":2754,"f":"ex","oid":null,"md5_old":"b97410c845e7630ac877bdd52819f008","md5_new":"588de4c5a7a4c1cfb8a2c3cd4783b4e7","at":0,"len":94,"b":"2K7Zj9iq2ZDZhdmOINin2YTZhtmO2ZHYtdmP2ZEg2KjZkNmC2Y7ZiNmS2YTZkNmH2ZA6IMKr2YLZjtin2ZLZhNmOINin2ZLZhNmE2Y7ZkdmH2Y86IO+0v9mB2Y7Zsdiz26HYqtmO2KzZjtio26HZhtmO2Kcg2YTZjtmH2Y/bpSDZiNmO2YbZjtis2ZHZjtmK26HZhtmO2bDZh9mPINmF2ZDZhtmOINmx2YTbodi62Y7ZhdmR2ZDbmiDZiNmO2YPZjtiw2Y7ZsNmE2ZDZg9mOINmG2Y/ZgNuo2KzZkNmKINmx2YTbodmF2Y/YpNuh2YXZkNmG2ZDZitmG2Y7vtL4="}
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
  raise notice '400 · الجزء 2: كُتب % كتاباً (ومن قبل %) · و% حقلاً في الأسئلة (ومن قبل %)', nb, sb, nq, sq;
end $do$;

-- ── الجزء 3 من 5: الكتب 2755 · 2760 · 2763 · 2764 · 2765 · 2767 · 2768 · 2770 · 2771 · 2800 · 2801 · 2804 · 2805 ──
do $do$
declare
  r record; e record; b text; nb int := 0; sb int := 0; nq int := 0; sq int := 0; v_bad text;
  v_ids constant bigint[] := array[2755,2760,2763,2764,2765,2767,2768,2770,2771,2800,2801,2804,2805];
  v_qids constant bigint[] := array[28779,28780,28830,28860,28861,28902,29249,29250,29278,29280,29290]::bigint[];
  v_ok constant text[] := array['3ed1252bc057d20ba9e2ad9c4e3fb5a4','c0a5de4c2549bf76b9721a4b72c6f794','7d0d81ede0ffe3596b00e6a96bc070cf','4cd273d575b3a9b42726167ab5c4c891','8f3a200d95b84c7adee7d06c693785e3','ba28bd2f7c0dd56e3f6358129867137f','b3dd647ff45ccf928d115a1e78f1d857','21c69d8ec0179d4e02f6edbe65677a49','734068730c469a03d73709d790b05793','324bedb879b068f0c6dace3cdf3e0ce6','864993ce4f564cddcdbbc13044914f75','2731c9403f39e1e410da55add4c7acf0','8c75b190f5ff4e14312e70a900593298','799e05fe65dbc4ff15bdfe1c1c659f95','1d852ef02e5c82a15ba87b7217941e16','7bc5f0ee006b0a56b1df8283e5e71232','2280e3df984efb0236790eec367680ae'];
begin
  if exists (select 1 from items i join questions x on x.quiz_id = i.quiz_id and x.retired_at is null
              where i.lesson_id = any(v_ids) and x.kind in ('sentence','judge')) then
    raise exception 'في أحد الكتب سؤالُ ضغطٍ أو حكم — لا يُكتب شيء'; end if;
  if exists (select 1 from answers a where a.question_id = any(v_qids)) then
    raise exception 'على سؤالٍ يُعدَّل إجاباتٌ — لا يُكتب شيء'; end if;
  if (select count(*) from questions x where x.id = any(v_qids) and x.retired_at is null) <> cardinality(v_qids) then
    raise exception 'سؤالٌ يُعدَّل لا يوجد أو متقاعد — لا يُكتب شيء'; end if;

  for r in select * from jsonb_to_recordset($kf$[
  {"item":5394,"lesson":2755,"md5_old":"803d921654bd01a13c995b9072e83908","md5_new":"8bd8e43689fda8144fe7e45aedc0fb6f","edits":[{"at":456,"len":66,"b":"2YLZjtin2ZLZhNmOINin2ZLZhNmE2Y7ZkdmH2Y8g2KrZjti52Y7Yp9mS2YTZjtmJ2ZI6IO+0v9mH2Y/ZhtmO2KfZhNmQ2YPZjiDYr9mO2LnZjtinINiy2Y7Zg9mO2LHZkNmK2ZHZjtinINix2Y7YqNmR2Y7Zh9mP26XbliDZgtmO2KfZhNmOINix2Y7YqNmR2ZAg2YfZjtio26Eg2YTZkNmKINmF2ZDZhiDZhNmR2Y7Yr9mP2YbZg9mOINiw2Y/YsdmR2ZDZitmR2Y7YqdmXINi32Y7ZitmR2ZDYqNmO2KnZi9uWINil2ZDZhtmR2Y7Zg9mOINiz2Y7ZhdmQ2YrYudmPINmx2YTYr9mR2Y/YudmO2KfZk9ih2ZDvtL4gW9ii2YQg2LnZhdix2KfZhjogMzhd"}]},
  {"item":5399,"lesson":2760,"md5_old":"ea35e0bd08c687724fe1374048118f42","md5_new":"d9d84da9392de3c6c88b327acf16c7dd","edits":[{"at":316,"len":60,"b":""}]},
  {"item":5402,"lesson":2763,"md5_old":"f6ce3588844c37881a44ca6e5296d973","md5_new":"af7b5b3488f39f43c7da0797c2bc7fe7","edits":[{"at":568,"len":57,"b":"2YLZjtin2ZLZhNmOINin2ZLZhNmE2Y7ZkdmA2YfZjyDZhNmQ2YbZj9mI2ZLYrdmNOiDvtL/ZgdmO2KXZkNiw2Y7YpyDZsdiz26HYqtmO2YjZjtmK26HYqtmOINij2Y7Zhtiq2Y4g2YjZjtmF2Y7ZhiDZhdmR2Y7YudmO2YPZjiDYudmO2YTZjtmJINmx2YTbodmB2Y/ZhNuh2YPZkCDZgdmO2YLZj9mE2ZAg2bHZhNuh2K3ZjtmF26HYr9mPINmE2ZDZhNmR2Y7Zh9mQINmx2YTZkdmO2LDZkNmKINmG2Y7YrNmR2Y7Zidmw2YbZjtinINmF2ZDZhtmOINmx2YTbodmC2Y7ZiNuh2YXZkCDZsdmE2LjZkdmO2bDZhNmQ2YXZkNmK2YbZju+0viBb2KfZhNmF2KTZhdmG2YjZhjogMjhd"}]},
  {"item":5403,"lesson":2764,"md5_old":"b37e29b44ba2e86e78185164b042e67f","md5_new":"5c8b2166494edf83d349e16bbf5319df","edits":[{"at":624,"len":72,"b":"2YLZjtin2ZLZhNmOINin2ZLZhNmE2Y7ZkdmA2YfZjyDYqtmO2LnZjtin2ZLZhNmO2YnZkjog77S/2YjZjtij2Y7YsdmO2KfYr9mP2YjYp9mSINio2ZDZh9mQ26Yg2YPZjtmK26HYr9mX2Kcg2YHZjtis2Y7YudmO2YTbodmG2Y7ZsNmH2Y/ZhdmPINmx2YTbodij2Y7Yrtuh2LPZjtix2ZDZitmG2Y7vtL4gW9in2YTYo9mG2KjZitin2KE6IDcwXQ=="}]},
  {"item":5404,"lesson":2765,"md5_old":"125c2d7063cb09a8389bad8f5ba39bfc","md5_new":"5c7ec270af2597ada0ab525aca1a48da","edits":[{"at":641,"len":56,"b":"2YLZjtin2ZLZhNmOINin2YTZhNmO2ZHZgNmH2Y8g2KrZjti52Y7Yp9mS2YTZjtmJ2ZI6IO+0v9mI2Y7Zsdi526HZhdmO2YTZj9mI2KfZkiDYtdmO2bDZhNmQ2K3Zi9in25Yg2KXZkNmG2ZHZkNmKINio2ZDZhdmO2Kcg2KrZjti526HZhdmO2YTZj9mI2YbZjiDYqNmO2LXZkNmK2LHZnu+0viBb2LPYqNijOiAxMV0="}]},
  {"item":5468,"lesson":2767,"md5_old":"757b5163d060e22fbabc72656cc2fee9","md5_new":"29336e4b14dc9efb8507374515a465f9","edits":[{"at":532,"len":37,"b":"2YLZjtin2ZLZhNmOINin2ZLZhNmE2Y7ZkdmH2Y8g2KrZjti52Y7Yp9mS2YTZjtmJ2ZI6IO+0v9iz2Y7ZhNmO2bDZhdmMINi52Y7ZhNmO2YnZsCDZhtmP2YjYrdmWINmB2ZDZiiDZsdmE26HYudmO2bDZhNmO2YXZkNmK2YbZju+0viBb2KfZhNi12KfZgdin2Ko6IDc5XQ=="}]},
  {"item":5469,"lesson":2768,"md5_old":"2165eeb0e6fef9ba61aaf737aa3528ad","md5_new":"f010146eb5ccfaf44966e0f506dcf20b","edits":[{"at":442,"len":54,"b":"2YLZjtin2ZLZhNmOINin2ZLZhNmE2Y7ZkdmH2Y8g2KrZjti52Y7Yp9mS2YTZjtmJ2ZIg2LnZjtmG2ZIg2KPZjtmK2Y/ZkdmI2ZLYqNmOOiDvtL/YpdmQ2YbZkdmO2Kcg2YjZjtis2Y7Yr9uh2YbZjtmw2YfZjyDYtdmO2KfYqNmQ2LHZl9in25og2YbZkdmQ2LnbodmF2Y4g2bHZhNuh2LnZjtio26HYr9mPINil2ZDZhtmR2Y7Zh9mP26XZkyDYo9mO2YjZkdmO2KfYqNme77S+IFvYtTogNDRd"}]},
  {"item":5471,"lesson":2770,"md5_old":"ec5bec0bd620308efdcdc6d293b227c8","md5_new":"c8b6cd0831e0e0771d43d9feba70530e","edits":[{"at":604,"len":55,"b":"2YjZjtmC2Y7Yp9mS2YTZjiDYp9mS2YTZhNmO2ZHZh9mPINmE2Y7Zh9mPOiDvtL/ZiNmO2bHYuduh2YTZjtmF26Eg2KPZjtmG2ZHZjiDZsdmE2YTZkdmO2YfZjiDYudmO2LLZkNmK2LLZjCDYrdmO2YPZkNmK2YXZnu+0viBb2KfZhNio2YLYsdipOiAyNjBd"}]},
  {"item":5472,"lesson":2771,"md5_old":"f8dcddc96437ca012311536860772069","md5_new":"78fa06b191dfa284cd12474d6e632785","edits":[{"at":658,"len":46,"b":"2YLZjtin2ZLZhNmOINin2ZLZhNmE2Y7ZkdmA2YfZjyDYqtmO2LnZjtin2ZLZhNmO2YnZkjog77S/2YjZjtmE2Y7ZhdmR2Y7YpyDYqNmO2YTZjti62Y4g2KPZjti02Y/Yr9mR2Y7Zh9mP26XZkyDYodmO2KfYqtmO2YrbodmG2Y7ZsNmH2Y8g2K3Zj9mD26HZhdmX2Kcg2YjZjti52ZDZhNuh2YXZl9in25og2YjZjtmD2Y7YsNmO2bDZhNmQ2YPZjiDZhtmO2Kzbodiy2ZDZiiDZsdmE26HZhdmP2K3bodiz2ZDZhtmQ2YrZhtmO77S+IFvZitmI2LPZgTogMjJd"}]},
  {"item":5620,"lesson":2800,"md5_old":"3b2c8494dc7a3c1884e80495075c1ce9","md5_new":"d1746c568c451845443fb679a4caf575","edits":[{"at":670,"len":27,"b":"2LTZjtix2ZDYqNmO2KrZkiDZh9mO2KfZktis2Y7YsdmP"}]},
  {"item":5621,"lesson":2801,"md5_old":"937194f60d0746e6af82adff72375fd9","md5_new":"96c14e87178a2d51d67ee85f149a4d24","edits":[{"at":313,"len":282,"b":"2YLZjtin2ZLZhNmOINin2ZLZhNmE2Y7ZkdmA2YfZjyDYqtmO2LnZjtin2ZLZhNmO2YnZkjog77S/2bHYuduh2YXZjtmE2Y/ZiNmT2KfZkiDYodmO2KfZhNmOINiv2Y7Yp9mI2Y/bpdiv2Y4g2LTZj9mD26HYsdmX2KfbmiDZiNmO2YLZjtmE2ZDZitmE2Z4g2YXZkdmQ2YbboSDYudmQ2KjZjtin2K/ZkNmK2Y4g2bHZhNi02ZHZjtmD2Y/ZiNix2Y/vtL4gW9iz2KjYozogMTNdLgoK2YjZjtmC2Y7Yp9mS2YTZjiDYqtmO2LnZjtin2ZLZhNmO2YnZkjog77S/2YjZjtmI2Y7Zh9mO2KjbodmG2Y7YpyDZhNmQ2K/Zjtin2YjZj9ul2K/ZjiDYs9mP2YTZjtmK26HZhdmO2bDZhtmO25og2YbZkNi526HZhdmOINmx2YTbodi52Y7YqNuh2K/ZjyDYpdmQ2YbZkdmO2YfZj9ul2ZMg2KPZjtmI2ZHZjtin2KjZjO+0viBb2LU6IDMwXQ=="}]},
  {"item":5624,"lesson":2804,"md5_old":"af3797ddb89c615d056cd94db0fe7750","md5_new":"e41c32b4bc68d33fbd076a1d03b17c9e","edits":[{"at":221,"len":79,"b":""},{"at":670,"len":79,"b":"2YLZjtin2ZLZhNmOINin2ZLZhNmE2Y7ZkdmH2Y8g2KrZjti52Y7Yp9mS2YTZjtmJ2ZI6IO+0v9mB2Y7Zsdiz26HYqtmO2KzZjtio26HZhtmO2Kcg2YTZjtmH2Y/bpSDZiNmO2YbZjtis2ZHZjtmK26HZhtmO2bDZh9mPINmF2ZDZhtmOINmx2YTbodi62Y7ZhdmR2ZDbmiDZiNmO2YPZjtiw2Y7ZsNmE2ZDZg9mOINmG2Y/ZgNuo2KzZkNmKINmx2YTbodmF2Y/YpNuh2YXZkNmG2ZDZitmG2Y7vtL4gW9in2YTYo9mG2KjZitin2KE6IDg4XQ=="}]},
  {"item":5625,"lesson":2805,"md5_old":"d5c86055ee785607a33f976f13b1972b","md5_new":"8d2c4c08ac9949633be7c3afa12542df","edits":[{"at":559,"len":70,"b":"2YLZjtin2ZLZhNmOINin2ZLZhNmE2Y7ZkdmA2YfZjyDZhNmO2YfZjzog77S/2YjZjtmx2LDbodmD2Y/YsSDYsdmR2Y7YqNmR2Y7Zg9mOINmD2Y7Yq9mQ2YrYsdmX2Kcg2YjZjtiz2Y7YqNmR2ZDYrduhINio2ZDZsdmE26HYudmO2LTZkNmK2ZHZkCDZiNmO2bHZhNuh2KXZkNio26HZg9mO2bDYsdmQ77S+IFvYotmEINi52YXYsdin2YY6IDQxXQ=="}]}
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
  {"q":28779,"lesson":2755,"f":"opt","oid":1596942,"md5_old":"4b38877a7a39b0ae99bc32db68dd05be","md5_new":"2cb9242793a8674545d1ec293e3832c4","at":0,"len":25,"b":"2K/Zjti52Y7YpyDYsdmO2KjZjtmR2YfZjyDYo9mO2YbZkiDZitmO2LHZktiy2Y/ZgtmO2YfZjyDZiNmO2YTZjtiv2YvYpyDYtdmO2KfZhNmQ2K3Zi9in"},
  {"q":28779,"lesson":2755,"f":"ex","oid":null,"md5_old":"98f63f6874bc1dc9327d3bc385889abb","md5_new":"d49596642ec30fde03ed9787ed059b0b","at":0,"len":116,"b":"2K7Zj9iq2ZDZhdmOINin2YTZhtmO2ZHYtdmP2ZEg2KjZkNmC2Y7ZiNmS2YTZkNmH2ZA6IMKr2YLZjtin2ZLZhNmOINin2ZLZhNmE2Y7ZkdmH2Y8g2KrZjti52Y7Yp9mS2YTZjtmJ2ZI6IO+0v9mH2Y/ZhtmO2KfZhNmQ2YPZjiDYr9mO2LnZjtinINiy2Y7Zg9mO2LHZkNmK2ZHZjtinINix2Y7YqNmR2Y7Zh9mP26XbliDZgtmO2KfZhNmOINix2Y7YqNmR2ZAg2YfZjtio26Eg2YTZkNmKINmF2ZDZhiDZhNmR2Y7Yr9mP2YbZg9mOINiw2Y/YsdmR2ZDZitmR2Y7YqdmXINi32Y7ZitmR2ZDYqNmO2KnZi9uWINil2ZDZhtmR2Y7Zg9mOINiz2Y7ZhdmQ2YrYudmPINmx2YTYr9mR2Y/YudmO2KfZk9ih2ZDvtL4="},
  {"q":28780,"lesson":2755,"f":"opt","oid":1596945,"md5_old":"029368dd72652ef1cc8ea4089621fe23","md5_new":"e28ddda5087a12cf675bb3a2545986f7","at":0,"len":48,"b":"2K/Zjti52Y7YpyDYstmO2YPZjtix2ZDZitmO2ZHYpyDYsdmO2KjZjtmR2YfZjyDYo9mO2YbZkiDZitmO2LHZktiy2Y/ZgtmO2YfZjyDZiNmO2YTZjtiv2YvYpyDYtdmO2KfZhNmQ2K3Zi9in"},
  {"q":28780,"lesson":2755,"f":"ex","oid":null,"md5_old":"482c15525b18bd9fb178ebb9efd5a8a9","md5_new":"4b72a3c64ec7b6fc50476a9ff66f3609","at":175,"len":67,"b":"2YLZjtin2ZLZhNmOINin2ZLZhNmE2Y7ZkdmH2Y8g2KrZjti52Y7Yp9mS2YTZjtmJ2ZI6IO+0v9mH2Y/ZhtmO2KfZhNmQ2YPZjiDYr9mO2LnZjtinINiy2Y7Zg9mO2LHZkNmK2ZHZjtinINix2Y7YqNmR2Y7Zh9mP26XbliDZgtmO2KfZhNmOINix2Y7YqNmR2ZAg2YfZjtio26Eg2YTZkNmKINmF2ZDZhiDZhNmR2Y7Yr9mP2YbZg9mOINiw2Y/YsdmR2ZDZitmR2Y7YqdmXINi32Y7ZitmR2ZDYqNmO2KnZi9uWINil2ZDZhtmR2Y7Zg9mOINiz2Y7ZhdmQ2YrYudmPINmx2YTYr9mR2Y/YudmO2KfZk9ih2ZDvtL4="},
  {"q":28830,"lesson":2760,"f":"opt","oid":1597095,"md5_old":"20eeb2ef76c60e73a64198aa1a712b55","md5_new":"1842dd87ca3717d22c91495d925198c5","at":24,"len":32,"b":"2K/Zjti52Y7YpyDYsdmO2KjZjtmR2YfZjw=="},
  {"q":28830,"lesson":2760,"f":"ex","oid":null,"md5_old":"35bad1ec22bc781c49d808347ecdaf4b","md5_new":"b8c7062de15557254edb75dba966916f","at":145,"len":59,"b":"2KrZjtio2Y7Ys9mO2ZHZhdmOINmI2Y7Yr9mO2LnZjtinINix2Y7YqNmO2ZHZh9mPOiDCq9mC2Y7Yp9mS2YTZjjog77S/2LHZjtio2ZHZkCDYo9mO2Yjbodiy2ZDYuduh2YbZkNmK2ZMg2KPZjtmG26Eg2KPZjti026HZg9mP2LHZjiDZhtmQ2LnbodmF2Y7YqtmO2YPZjiDZsdmE2ZHZjtiq2ZDZitmTINij2Y7Zhtuh2LnZjtmF26HYqtmOINi52Y7ZhNmO2YrZkdmOINmI2Y7YudmO2YTZjtmJ2bAg2YjZjtmw2YTZkNiv2Y7ZitmR2Y4g2YjZjtij2Y7ZhtuhINij2Y7Yuduh2YXZjtmE2Y4g2LXZjtmw2YTZkNit2ZfYpyDYqtmO2LHbodi22Y7Zidmw2YfZjyDZiNmO2KPZjtiv26HYrtmQ2YTbodmG2ZDZiiDYqNmQ2LHZjtit26HZhdmO2KrZkNmD2Y4g2YHZkNmKINi52ZDYqNmO2KfYr9mQ2YPZjiDZsdmE2LXZkdmO2bDZhNmQ2K3ZkNmK2YbZju+0vg=="},
  {"q":28860,"lesson":2763,"f":"opt","oid":1597185,"md5_old":"7a495f3be812044566319da4ecd9c021","md5_new":"2784e58ad05be4c6cf74f656b399288a","at":4,"len":45,"b":"2ZHZiSDYp9mE2YTZjtmR2YfZjyDZhtmP2YjYrdmL2Kcg2YjZjtij2Y7Zh9mS2YTZjtmH2Y8g2KjZkNmE2Y/Yt9mS2YHZkNmH2ZA="},
  {"q":28860,"lesson":2763,"f":"ex","oid":null,"md5_old":"3c2c20c489efe457a9c7dda56467abc6","md5_new":"b5c43723d3556e9f046ed7d1b5b7067b","at":169,"len":56,"b":"2YbZjtis2Y7ZkdmJ2ZIg2KfZktmE2YTZjtmR2YDZh9mPINmG2Y/ZiNmS2K3Zjtin2Ysg2YjZjtij2Y7Zh9mS2YTZjtmH2Y8g2KfZktmE2ZLYo9mO2K7ZktmK2Y7Yp9mS2LHZjiDYqNmQ2YTZj9i32ZLZgdmQ2Yc="},
  {"q":28861,"lesson":2763,"f":"stem","oid":null,"md5_old":"d981cd5396aa423f7e067b695de10745","md5_new":"d85cfee3de54b53b21feb00a38e54362","at":0,"len":64,"b":"2KjZkNmF2Y7Yp9iw2Y7YpyDYo9mO2YXZjtix2Y4g2KfZhNmE2Y7ZkdmH2Y8g2YbZj9mI2K3Zi9inINil2ZDYsNmO2Kcg2KfYs9mS2KrZjtmI2Y7ZiSDYudmO2YTZjtmJINin2YTYs9mO2ZHZgdmQ2YrZhtmO"},
  {"q":28861,"lesson":2763,"f":"opt","oid":1597186,"md5_old":"5f5068ff4c2bca453a83f2f6f46625c2","md5_new":"224b7ce2cda6f589cfd10816c0c5a145","at":0,"len":44,"b":"2KPZjtmG2ZIg2YrZjtit2ZLZhdmO2K/ZjiDYp9mE2YTZjtmR2YfZjg=="},
  {"q":28861,"lesson":2763,"f":"opt","oid":1597187,"md5_old":"8e48ba7faa77dca1137eaf62aa885533","md5_new":"f2062bd58e2d148a846d00961c5f0210","at":0,"len":33,"b":"2KPZjtmG2ZIg2YrZjtmG2ZLYs9mO2Yk="},
  {"q":28861,"lesson":2763,"f":"opt","oid":1597188,"md5_old":"49c6f3782b355e0dc54f6f111375a635","md5_new":"4a4761dfea8362f016c18d0a2c8556c3","at":0,"len":37,"b":"2KPZjtmG2ZIg2YrZjtiq2ZLYsdmP2YPZjg=="},
  {"q":28861,"lesson":2763,"f":"ex","oid":null,"md5_old":"432ef3c17f505218959118fb0c86fcde","md5_new":"344b59e3651e20e20a09c03e4bcfe110","at":0,"len":106,"b":"2K7Zj9iq2ZDZhdmOINin2YTZhtmO2ZHYtdmP2ZEg2KjZkNmC2Y7ZiNmS2YTZkNmH2ZA6IMKr2YLZjtin2ZLZhNmOINin2ZLZhNmE2Y7ZkdmA2YfZjyDZhNmQ2YbZj9mI2ZLYrdmNOiDvtL/ZgdmO2KXZkNiw2Y7YpyDZsdiz26HYqtmO2YjZjtmK26HYqtmOINij2Y7Zhtiq2Y4g2YjZjtmF2Y7ZhiDZhdmR2Y7YudmO2YPZjiDYudmO2YTZjtmJINmx2YTbodmB2Y/ZhNuh2YPZkCDZgdmO2YLZj9mE2ZAg2bHZhNuh2K3ZjtmF26HYr9mPINmE2ZDZhNmR2Y7Zh9mQINmx2YTZkdmO2LDZkNmKINmG2Y7YrNmR2Y7Zidmw2YbZjtinINmF2ZDZhtmOINmx2YTbodmC2Y7ZiNuh2YXZkCDZsdmE2LjZkdmO2bDZhNmQ2YXZkNmK2YbZju+0vg=="},
  {"q":28902,"lesson":2767,"f":"opt","oid":1597317,"md5_old":"3b9ea784e59c52545e24e005e3ca054d","md5_new":"4ca1f41ecdcb1e9b135eb931771ffe27","at":4,"len":41,"b":"2ZHZiSDYp9mE2YTZjtmR2YfZjyDZhtmP2YjYrdmL2Kcg2YjZjtin2YTZktmF2Y/YpNmS2YXZkNmG2ZDZitmG2Y4="},
  {"q":29249,"lesson":2801,"f":"ex","oid":null,"md5_old":"3290ad4dbe544b7f7b903d61d6ef7de2","md5_new":"5421e756fdc78ad19aa22f5faa0e5d8b","at":184,"len":65,"b":"2YLZjtin2ZLZhNmOINin2ZLZhNmE2Y7ZkdmA2YfZjyDYqtmO2LnZjtin2ZLZhNmO2YnZkjog77S/2bHYuduh2YXZjtmE2Y/ZiNmT2KfZkiDYodmO2KfZhNmOINiv2Y7Yp9mI2Y/bpdiv2Y4g2LTZj9mD26HYsdmX2KfbmiDZiNmO2YLZjtmE2ZDZitmE2Z4g2YXZkdmQ2YbboSDYudmQ2KjZjtin2K/ZkNmK2Y4g2bHZhNi02ZHZjtmD2Y/ZiNix2Y/vtL4="},
  {"q":29249,"lesson":2801,"f":"bank","oid":null,"k":"3","md5_old":"91b368b96e2b9d1ce394dca14d0fd663","md5_new":"17b9b4b848c1bd3f87e725b37d552998","at":1,"len":40,"b":"2Y7ZhdmO2LHZjtmH2Y/ZhdmPINin2YTZhNmO2ZHZh9mPOiDvtL/Zsdi526HZhdmO2YTZj9mI2ZPYp9mSINih2Y7Yp9mE2Y4g2K/Zjtin2YjZj9ul2K/ZjiDYtNmP2YPbodix2ZfYp9ua77S+"},
  {"q":29250,"lesson":2801,"f":"opt","oid":1598377,"md5_old":"375d4374fef62f0efe463911f5df8869","md5_new":"e5fa65dda555dd05bb9aff0a995c9f5c","at":23,"len":29,"b":"2YPZjtir2ZDZitix2Y4g2KfZhNix2Y/Zkdis2Y/ZiNi52ZAg2KXZkNmE2Y7ZiSDYsdmO2KjZkNmR2Yc="},
  {"q":29250,"lesson":2801,"f":"ex","oid":null,"md5_old":"ebeebddafc723a1c21c3136fba5ad67b","md5_new":"071c34d6bcb2073aef9a437f8649442d","at":38,"len":75,"b":"2YjZjtmC2Y7Yp9mS2YTZjiDYqtmO2LnZjtin2ZLZhNmO2YnZkjog77S/2YjZjtmI2Y7Zh9mO2KjbodmG2Y7YpyDZhNmQ2K/Zjtin2YjZj9ul2K/ZjiDYs9mP2YTZjtmK26HZhdmO2bDZhtmO25og2YbZkNi526HZhdmOINmx2YTbodi52Y7YqNuh2K/ZjyDYpdmQ2YbZkdmO2YfZj9ul2ZMg2KPZjtmI2ZHZjtin2KjZjO+0vg=="},
  {"q":29278,"lesson":2804,"f":"ex","oid":null,"md5_old":"b4600036fef116a2b776dbc4baafa44e","md5_new":"b35d7d1d1e27826200e0fc3e51f75d5a","at":29,"len":102,"b":"2YLZjtin2ZLZhNmOINin2ZLZhNmE2Y7ZkdmH2Y8g2KrZjti52Y7Yp9mS2YTZjtmJ2ZIg2LnZjtmG2ZIg2YrZj9mI2ZI="},
  {"q":29280,"lesson":2804,"f":"opt","oid":1598469,"md5_old":"e983328c2651d67d8be2eb9809a88d0c","md5_new":"64658cf6ab1abef4e73ffdfdec286f35","at":0,"len":37,"b":"2LnZjtmI2ZLYr9mO2KnZjyDZitmP2YjZhtmP2LPZjg=="},
  {"q":29280,"lesson":2804,"f":"ex","oid":null,"md5_old":"76fbb9e1cf3b7c985a0cdd932659b328","md5_new":"d48418987f7cda07a92c2420ac48a969","at":119,"len":75,"b":"2YLZjtin2ZLZhNmOINin2ZLZhNmE2Y7ZkdmH2Y8g2KrZjti52Y7Yp9mS2YTZjtmJ2ZIg2LnZjtmG2ZIg2YrZj9mI2ZLZhtmP2LPZjjog77S/2YHZjtmG2Y7Yp9iv2Y7ZidmwINmB2ZDZiiDZsdmE2LjZkdmP2YTZj9mF2Y7ZsNiq2ZAg2KPZjtmGINmE2ZHZjtin2ZMg2KXZkNmE2Y7ZsNmH2Y4g2KXZkNmE2ZHZjtin2ZMg2KPZjtmG2KrZjiDYs9mP2Kjbodit2Y7ZsNmG2Y7Zg9mOINil2ZDZhtmR2ZDZiiDZg9mP2YbYqtmPINmF2ZDZhtmOINmx2YTYuNmR2Y7ZsNmE2ZDZhdmQ2YrZhtmO77S+wrvYjCDYq9mP2YXZjtmROiDCq9ij2Y7ZhNmS2YLZjtin2ZLZh9mPINin2ZLZhNmS2K3Zj9mI2ZLYqtmPINi52Y7ZhNmO2YnZkiDYtNmO2KfZkti32ZDYptmQINin2ZLZhNmS2KjZjtit2ZLYsdmQINio2ZDYs9mO2YTZjtin2ZLZhQ=="},
  {"q":29290,"lesson":2805,"f":"opt","oid":1598499,"md5_old":"b55ace59647baab4a234f2195637768e","md5_new":"a6f352af07fb8990ba02f0e2b947a511","at":42,"len":44,"b":"2Iwg2YjZjtij2Y7ZhdmS2LHZjyDYp9mE2YTZjtmR2YfZkCDZhNmO2YfZjyDYqNmQ2LDZkNmD2ZLYsdmQ2YfZkCDZiNmO2KrZjtiz2ZLYqNmQ2YrYrdmQ2Yc="},
  {"q":29290,"lesson":2805,"f":"ex","oid":null,"md5_old":"4586697c2427d6ae368d224a476f67a4","md5_new":"a2116b16a68145472dd2b86e83a65ebd","at":246,"len":71,"b":"2YLZjtin2ZLZhNmOINin2ZLZhNmE2Y7ZkdmA2YfZjyDZhNmO2YfZjzog77S/2YjZjtmx2LDbodmD2Y/YsSDYsdmR2Y7YqNmR2Y7Zg9mOINmD2Y7Yq9mQ2YrYsdmX2Kcg2YjZjtiz2Y7YqNmR2ZDYrduhINio2ZDZsdmE26HYudmO2LTZkNmK2ZHZkCDZiNmO2bHZhNuh2KXZkNio26HZg9mO2bDYsdmQ77S+"}
]$kf$::jsonb)
             as x(q bigint, lesson bigint, f text, oid bigint, k text, md5_old text, md5_new text, at int, len int, b text)
  loop
    if not exists (select 1 from items i join questions x on x.quiz_id = i.quiz_id where i.lesson_id = r.lesson and x.id = r.q) then
      raise exception 'السؤال % ليس من الكتاب % — لا يُكتب شيء', r.q, r.lesson; end if;
    if r.f = 'stem' then select x.body into b from questions x where x.id = r.q for update;
    elsif r.f = 'opt' then select o.body into b from options o where o.id = r.oid and o.question_id = r.q for update;
    elsif r.f = 'ex' then select k.explanation into b from question_keys k where k.question_id = r.q for update;
    elsif r.f = 'bank' then select j->>'t' into b from question_keys k cross join lateral jsonb_array_elements(k.bank) j
                             where k.question_id = r.q and j->>'k' = r.k for update of k;
    else raise exception 'حقلٌ لا يُعرف: %', r.f; end if;
    if not found then raise exception 'السؤال % (%) لا يوجد', r.q, r.f; end if;
    if md5(b) = r.md5_new then sq := sq + 1; continue; end if;
    if md5(b) is distinct from r.md5_old then
      raise exception 'السؤال % (% %): نصُّه تغيّر منذ التجربة — لا يُكتب شيء', r.q, r.f, r.oid; end if;
    b := overlay(b placing convert_from(decode(r.b, 'base64'), 'UTF8') from r.at + 1 for r.len);
    if md5(b) <> r.md5_new then raise exception 'السؤال % (%): الناتجُ غيرُ ما قِيس — لا يُكتب شيء', r.q, r.f; end if;
    if r.f = 'stem' then update questions set body = b where id = r.q;
    elsif r.f = 'opt' then update options set body = b where id = r.oid;
    elsif r.f = 'bank' then
      update question_keys k set bank = (select jsonb_agg(case when j->>'k' = r.k then jsonb_set(j, '{t}', to_jsonb(b)) else j end order by n)
                                           from jsonb_array_elements(k.bank) with ordinality as z(j, n))
       where k.question_id = r.q;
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
  raise notice '400 · الجزء 3: كُتب % كتاباً (ومن قبل %) · و% حقلاً في الأسئلة (ومن قبل %)', nb, sb, nq, sq;
end $do$;

-- ── الجزء 4 من 5: الكتب 2807 · 2808 · 2810 · 2811 · 2813 · 2817 · 2818 · 2821 · 2822 · 2823 ──
do $do$
declare
  r record; e record; b text; nb int := 0; sb int := 0; nq int := 0; sq int := 0; v_bad text;
  v_ids constant bigint[] := array[2807,2808,2810,2811,2813,2817,2818,2821,2822,2823];
  v_qids constant bigint[] := array[29309,29320,29339,29340,29591,29593,29623,29627,29628,29647]::bigint[];
  v_ok constant text[] := array['ec015c7dc7675aef239cc7e7a05225d5','cf6af914b0aefc774aae4463042749c4','a467beb08b92f6f382b1ca2b0e1b2882','b72e46046f0124a797f608f127e87b93','3bcdff0943365e0884e8140bec47d426','9be167cd0540c3715c07c4e48ea8ec90','778f92efd43927bf32c4ff47b4ada9d1','16840c8b63d24178dc05eb8b9d8cabfb','8c75b190f5ff4e14312e70a900593298','316e277288b2ab07f3241b9c6c4d5758','f0b2a8854d7b1ff8f22628ac5dcfaf6c','799e05fe65dbc4ff15bdfe1c1c659f95','d83fbf2aadc75fde91db947fb044c706','184a92ba4d0c8e670dd577fd3480509e','4439a31360ade3ac937db08d928a9727'];
begin
  if exists (select 1 from items i join questions x on x.quiz_id = i.quiz_id and x.retired_at is null
              where i.lesson_id = any(v_ids) and x.kind in ('sentence','judge')) then
    raise exception 'في أحد الكتب سؤالُ ضغطٍ أو حكم — لا يُكتب شيء'; end if;
  if exists (select 1 from answers a where a.question_id = any(v_qids)) then
    raise exception 'على سؤالٍ يُعدَّل إجاباتٌ — لا يُكتب شيء'; end if;
  if (select count(*) from questions x where x.id = any(v_qids) and x.retired_at is null) <> cardinality(v_qids) then
    raise exception 'سؤالٌ يُعدَّل لا يوجد أو متقاعد — لا يُكتب شيء'; end if;

  for r in select * from jsonb_to_recordset($kf$[
  {"item":5627,"lesson":2807,"md5_old":"7b70cc454918f418906df4b41c2c4a2a","md5_new":"11fcc26789bfc9c62f08a2bd02114a0e","edits":[{"at":773,"len":89,"b":"LgoK2YHZjtmC2Y7Yp9mS2YTZjiDZhNmO2YfZjtin2ZIg2KfZktmE2ZLZhdmO2YTZjtmD2Y86INmE2Y7Yp9mSINiq2Y7YrtmO2KfZktmB2Y/ZiNmS2Kcg2KfZktmE2ZLYttmO2ZHZitmS2LnZjtip2Y7YjCDZgdmO2KXZkNmG2Y7ZkSDZh9mO2KfZkiDZh9mP2YbZjtin2ZIg2KjZjtmK2ZLYqtmOINin2ZLZhNmE2Y7ZkdmA2YfZkNiMINmK2Y7YqNmS2YbZkNmK2ZIg2YfZjtiw2Y7Yp9mSINin2ZLZhNmS2LrZj9mE2Y7Yp9mS2YXZjyDZiNmO2KPZjtio2Y/ZiNmS2YfZj9iMINmI2Y7YpdmQ2YbZjtmRINin2ZLZhNmE2Y7ZkdmA2YfZjiDZhNmO2KfZkiDZitmP2LbZkNmK2ZLYudmPINij2Y7Zh9mS2YTZjtmH2Y8gKNix2Y7ZiNmO2KfZktmH2Y8g2KfZktmE2ZLYqNmP2K7Zjtin2ZLYsdmQ2YrZj9mRKQ=="}]},
  {"item":5628,"lesson":2808,"md5_old":"34707d38fbfc941d3343b49c455046d0","md5_new":"9024e78337a3ab9e4fc2ff76b5cc58d5","edits":[{"at":750,"len":84,"b":"2YLZjtin2ZLZhNmOINin2ZLZhNmE2Y7ZkdmA2YfZjyDYqtmO2LnZjtin2ZLZhNmO2YnZkjog77S/2YjZjtij2Y7YsdmO2KfYr9mP2YjYp9mSINio2ZDZh9mQ26Yg2YPZjtmK26HYr9mX2Kcg2YHZjtis2Y7YudmO2YTbodmG2Y7ZsNmH2Y/ZhdmPINmx2YTbodij2Y7Yrtuh2LPZjtix2ZDZitmG2Y7vtL4gW9in2YTYo9mG2KjZitin2KE6IDcwXQ=="}]},
  {"item":5630,"lesson":2810,"md5_old":"acc2acf74abc54eaad5a199580663e03","md5_new":"479cc9d5f0e35a1b098d58e014c23cd4","edits":[{"at":701,"len":150,"b":"2YLZjtin2ZLZhNmOINin2ZLZhNmE2Y7ZkdmH2Y8g2KrZjti52Y7Yp9mS2YTZjtmJ2ZI6IO+0v9iz2Y7ZhNmO2bDZhdmMINi52Y7ZhNmO2YnZsNmTINil2ZDYqNuh2LHZjtmw2YfZkNmK2YXZju+0viBb2KfZhNi12KfZgdin2Ko6IDEwOV0="}]},
  {"item":5631,"lesson":2811,"md5_old":"eefa87e6a2a2f0b4d3bbc91b0e05dc7f","md5_new":"14996784c0be93453b1a7594c6cd9213","edits":[{"at":707,"len":121,"b":"2YLZjtin2ZLZhNmOINin2YTZhNmO2ZHZgNmH2Y8g2KrZjti52Y7Yp9mS2YTZjtmJ2ZI6IO+0v9mB2Y7YqtmO2KjZjtiz2ZHZjtmF2Y4g2LbZjtin2K3ZkNmD2ZfYpyDZhdmR2ZDZhiDZgtmO2YjbodmE2ZDZh9mO2Kcg2YjZjtmC2Y7Yp9mE2Y4g2LHZjtio2ZHZkCDYo9mO2Yjbodiy2ZDYuduh2YbZkNmK2ZMg2KPZjtmG26Eg2KPZjti026HZg9mP2LHZjiDZhtmQ2LnbodmF2Y7YqtmO2YPZjiDZsdmE2ZHZjtiq2ZDZitmTINij2Y7Zhtuh2LnZjtmF26HYqtmOINi52Y7ZhNmO2YrZkdmOINmI2Y7YudmO2YTZjtmJ2bAg2YjZjtmw2YTZkNiv2Y7ZitmR2Y4g2YjZjtij2Y7ZhtuhINij2Y7Yuduh2YXZjtmE2Y4g2LXZjtmw2YTZkNit2ZfYpyDYqtmO2LHbodi22Y7Zidmw2YfZjyDZiNmO2KPZjtiv26HYrtmQ2YTbodmG2ZDZiiDYqNmQ2LHZjtit26HZhdmO2KrZkNmD2Y4g2YHZkNmKINi52ZDYqNmO2KfYr9mQ2YPZjiDZsdmE2LXZkdmO2bDZhNmQ2K3ZkNmK2YbZju+0viBb2KfZhNmG2YXZhDogMTld"}]},
  {"item":5633,"lesson":2813,"md5_old":"b5d6789bb42669a2d56d48e0236c5a8b","md5_new":"6b9187cbbed3faa66a6c831a4ac2c626","edits":[{"at":809,"len":9,"b":""}]},
  {"item":5637,"lesson":2817,"md5_old":"f8eecf19a86b86cc245b7d0af1c01897","md5_new":"bded1467cb351fbba755098fe88a7670","edits":[{"at":745,"len":75,"b":"2YjZjtmC2Y7Yp9mS2YTZjiDYp9mS2YTZhNmO2ZHZh9mPINmE2ZDZhdmP2YjZktiz2Y7ZidmSOiDvtL/ZiNmO2KPZjtmG2Y7YpyDZsdiu26HYqtmO2LHbodiq2Y/Zg9mOINmB2Y7Zsdiz26HYqtmO2YXZkNi526Eg2YTZkNmF2Y7YpyDZitmP2YjYrdmO2YnZsNmT77S+IFvYt9mHOiAxM10="}]},
  {"item":5638,"lesson":2818,"md5_old":"2dfb9c32d04b1ab7c6b3348a32dae640","md5_new":"b6ea68850776eb547177dcc2b8435a5e","edits":[{"at":442,"len":43,"b":""},{"at":692,"len":87,"b":"2YLZjtin2ZLZhNmOINin2ZLZhNmE2Y7ZkdmH2Y8g2KrZjti52Y7Yp9mS2YTZjtmJ2ZI6IO+0v9mI2Y7YqNmO2bDYsdmO2YPbodmG2Y7YpyDYudmO2YTZjtmK26HZh9mQINmI2Y7YudmO2YTZjtmJ2bDZkyDYpdmQ2LPbodit2Y7ZsNmC2Y7bmu+0viBb2KfZhNi12KfZgdin2Ko6IDExM10="}]},
  {"item":5641,"lesson":2821,"md5_old":"4d8371e8c1e2ee77d983b78ea4bee1b4","md5_new":"6c52dd4179812cf1c2c665d0cc960845","edits":[{"at":789,"len":61,"b":"2YLZjtin2ZLZhNmOINmE2Y7Zh9mO2KfZkiDYp9mS2YTZktmF2Y7ZhNmO2YPZjzog2YTZjtin2ZIg2KrZjtiu2Y7Yp9mS2YHZj9mI2ZLYpyDYp9mS2YTZkti22Y7ZkdmK2ZLYudmO2KnZjtiMINmB2Y7YpdmQ2YbZjtmRINmH2Y7Yp9mSINmH2Y/ZhtmO2KfZkiDYqNmO2YrZktiq2Y4g2KfZktmE2YTZjtmR2YDZh9mQ2Iwg2YrZjtio2ZLZhtmQ2YrZkiDZh9mO2LDZjtin2ZIg2KfZktmE2ZLYutmP2YTZjtin2ZLZhdmPINmI2Y7Yo9mO2KjZj9mI2ZLZh9mP2Iwg2YjZjtil2ZDZhtmO2ZEg2KfZktmE2YTZjtmR2YDZh9mOINmE2Y7Yp9mSINmK2Y/YttmQ2YrZkti52Y8g2KPZjtmH2ZLZhNmO2YfZjyAo2LHZjtmI2Y7Yp9mS2YfZjyDYp9mS2YTZktio2Y/YrtmO2KfZktix2ZDZitmP2ZEp"}]},
  {"item":5642,"lesson":2822,"md5_old":"b9cb66b87345036b1adcad905ca5a235","md5_new":"4417c8c310eb1a94069b04e8158e0eb2","edits":[{"at":778,"len":167,"b":"2Y/YsdmS2LbZkNi52Y7Zh9mPINio2ZDYo9mO2YXZjtin2ZLZhtmNLgoK2YLZjtin2ZLZhNmOINin2ZLZhNmE2Y7ZkdmA2YfZjyDYqtmO2LnZjtin2ZLZhNmO2YnZkjog77S/2YHZjtix2Y7Yr9mO2K/bodmG2Y7ZsNmH2Y8g2KXZkNmE2Y7Zidmw2ZMg2KPZj9mF2ZHZkNmH2ZDbpiDZg9mO2YrboSDYqtmO2YLZjtix2ZHZjiDYudmO2YrbodmG2Y/Zh9mO2Kcg2YjZjtmE2Y7YpyDYqtmO2K3bodiy2Y7ZhtmOINmI2Y7ZhNmQ2KrZjti526HZhNmO2YXZjiDYo9mO2YbZkdmOINmI2Y7Yuduh2K/ZjiDZsdmE2YTZkdmO2YfZkCDYrdmO2YLZkdmeINmI2Y7ZhNmO2bDZg9mQ2YbZkdmOINij2Y7Zg9uh2KvZjtix2Y7Zh9mP2YXboSDZhNmO2Kcg2YrZjti526HZhNmO2YXZj9mI2YbZju+0viBb2KfZhNmC2LXYtTogMTNd"}]},
  {"item":5643,"lesson":2823,"md5_old":"76cf8fc11bb381fb154e88d18093199f","md5_new":"840aa0ed03a3c37a8e33886ecc89ff5c","edits":[{"at":76,"len":71,"b":"2YLZjtin2ZLZhNmOINmE2Y7Zh9mO2KfZkiDZgtmO2YjZktmF2Y/Zh9mO2KfZkjog77S/2YrZjtmw2YXZjtix26HZitmO2YXZjyDZhNmO2YLZjtiv26Eg2KzZkNim26HYqtmQINi02Y7Zituh2YDZlNmX2Kcg2YHZjtix2ZDZitmR2ZfYp++0viBb2YXYsdmK2YU6IDI3XS4="}]}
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
  {"q":29309,"lesson":2807,"f":"opt","oid":1598556,"md5_old":"926501333f2f119d270006a48989232c","md5_new":"06182b52e430ec06af721a1fac95053d","at":55,"len":20,"b":""},
  {"q":29309,"lesson":2807,"f":"ex","oid":null,"md5_old":"f9cc3385d2b95a178a927760df647a5c","md5_new":"3b543f3d298aab59d6efdec3ba9263d6","at":237,"len":21,"b":""},
  {"q":29320,"lesson":2808,"f":"opt","oid":1598589,"md5_old":"e42f66f0623023287a7b76423e2eee3d","md5_new":"6d4cf768e2fe3bc12a1d6451682c1d9c","at":47,"len":31,"b":""},
  {"q":29320,"lesson":2808,"f":"ex","oid":null,"md5_old":"a80d710057a249e06f2c21348886e1bb","md5_new":"80bc3ee0b02b3164a654f06a26c4d346","at":197,"len":85,"b":"2YLZjtin2ZLZhNmOINin2ZLZhNmE2Y7ZkdmA2YfZjyDYqtmO2LnZjtin2ZLZhNmO2YnZkjog77S/2YjZjtij2Y7YsdmO2KfYr9mP2YjYp9mSINio2ZDZh9mQ26Yg2YPZjtmK26HYr9mX2Kcg2YHZjtis2Y7YudmO2YTbodmG2Y7ZsNmH2Y/ZhdmPINmx2YTbodij2Y7Yrtuh2LPZjtix2ZDZitmG2Y7vtL4="},
  {"q":29339,"lesson":2810,"f":"stem","oid":null,"md5_old":"8ac04e89c5d1b79aecff5e5e4cf35e0e","md5_new":"d5f36a86306f6a0d208823a7b08e2880","at":5,"len":87,"b":"2K7Zjtiq2Y7ZhdmOINin2YTZhNmO2ZHZh9mPINmC2ZDYtdmO2ZHYqdmOINin2YTZktmB2ZDYr9mO2KfYodmQINmB2ZDZiiDYp9mE2YbZjtmR2LXZkNmR"},
  {"q":29339,"lesson":2810,"f":"opt","oid":1598644,"md5_old":"2067a55edf366cb8c41104f1c5cf3f3a","md5_new":"bf42d5f045d000850aef78351474ce2a","at":0,"len":63,"b":"2KjZkNmC2Y7ZiNmS2YTZkNmH2ZAg2KrZjti52Y7Yp9mE2Y7ZiTog77S/2LPZjtmE2Y7ZsNmF2Ywg2LnZjtmE2Y7Zidmw2ZMg2KXZkNio26HYsdmO2bDZh9mQ2YrZhdmO77S+"},
  {"q":29339,"lesson":2810,"f":"opt","oid":1598645,"md5_old":"40ae74c1defd6f0d5a47f2c40489924b","md5_new":"403cacc0c80d16b05d1055dd02de1246","at":0,"len":40,"b":"2KjZkNit2Y/YstmS2YbZkCDYpdmQ2KjZktix2Y7Yp9mH2ZDZitmF2Y4g2YjZjtiq2Y7YudmO2KjZkNmH"},
  {"q":29339,"lesson":2810,"f":"opt","oid":1598646,"md5_old":"158dc9bd5276e2a1742f1a9b0c751590","md5_new":"eace6584d51088f8587ff120dea9482b","at":0,"len":49,"b":"2KjZkNit2Y7ZitmS2LHZjtip2ZAg2KXZkNio2ZLYsdmO2KfZh9mQ2YrZhdmOINmI2Y7YrtmO2YjZktmB2ZDZh9mQINmF2ZDZhtmOINin2YTZktmF2Y7Zg9mO2KfZhtmQINin2YTZkg=="},
  {"q":29339,"lesson":2810,"f":"ex","oid":null,"md5_old":"64457df6f5729ce4b890002b86f2bf99","md5_new":"bf194b48c4419445a671c56b4722f020","at":0,"len":102,"b":"2K7Zj9iq2ZDZhdmO2KrZkCDYp9mE2ZLZgtmQ2LXZjtmR2KnZjyDYqNmQ2YLZjtmI2ZLZhNmQ2YfZkDogwqvZgtmO2KfZktmE2Y4g2KfZktmE2YTZjtmR2YfZjyDYqtmO2LnZjtin2ZLZhNmO2YnZkjog77S/2LPZjtmE2Y7ZsNmF2Ywg2LnZjtmE2Y7Zidmw2ZMg2KXZkNio26HYsdmO2bDZh9mQ2YrZhdmO77S+"},
  {"q":29340,"lesson":2810,"f":"opt","oid":1598649,"md5_old":"ffc2292a1603e558edca13681f9c9cd3","md5_new":"cfc5e3a4befa5f210041e057023c03ef","at":45,"len":44,"b":"2ZLZgdmQ2K/Zjtin2KHZkA=="},
  {"q":29340,"lesson":2810,"f":"ex","oid":null,"md5_old":"5345edd02b221b1cf976bb7c4ab2f71a","md5_new":"2b4260443c18939fa101af212d3d07ad","at":207,"len":78,"b":"2KPZjtmG2ZLYstmO2YTZjiDYp9mS2YTZhNmO2ZHZh9mPINmD2Y7YqNmS2LTZi9in2ZIg2YHZkNiv2Y7Yp9mS2KHZiyDZhNmO2YfZjzog77S/2YjZjtmB2Y7Yr9mO2YrbodmG2Y7ZsNmH2Y8g2KjZkNiw2ZDYqNuh2K3ZjSDYudmO2LjZkNmK2YXZlu+0vg=="},
  {"q":29591,"lesson":2811,"f":"opt","oid":1599420,"md5_old":"974f19b719f1cf201c1cecfb8b173c7b","md5_new":"9f00c8fa59f1838eab93cf69a26c23b0","at":10,"len":32,"b":"2YjZjtiv2Y7YudmO2Kc="},
  {"q":29591,"lesson":2811,"f":"ex","oid":null,"md5_old":"8479bae0058c10d9a4b2ce62ca9a7054","md5_new":"c0b58586fe27ee52a49657f368ba5664","at":46,"len":84,"b":"2ZLZhtmPINmD2Y7ZhNmO2KfZktmF2Y4g2KfZktmE2ZLZhtmO2ZHZhdmS2YTZjtip2ZAg2KfZktmE2ZLYrdmO2YPZkNmK2ZLZhdmO2KnZkCDZhdmQ2YbZkiDYqNmO2LnZkNmK2ZLYr9mNLsK7IMKr2YLZjtin2ZLZhNmOINin2YTZhNmO2ZHZgNmH2Y8g2KrZjti52Y7Yp9mS2YTZjtmJ2ZI6IO+0v9mB2Y7YqtmO2KjZjtiz2ZHZjtmF2Y4g2LbZjtin2K3ZkNmD2ZfYpyDZhdmR2ZDZhiDZgtmO2YjbodmE2ZDZh9mO2Kcg2YjZjtmC2Y7Yp9mE2Y4g2LHZjtio2ZHZkCDYo9mO2Yjbodiy2ZDYuduh2YbZkNmK2ZMg2KPZjtmG26Eg2KPZjti026HZg9mP2LHZjiDZhtmQ2LnbodmF2Y7YqtmO2YPZjiDZsdmE2ZHZjtiq2ZDZitmTINij2Y7Zhtuh2LnZjtmF26HYqtmOINi52Y7ZhNmO2YrZkdmOINmI2Y7YudmO2YTZjtmJ2bAg2YjZjtmw2YTZkNiv2Y7ZitmR2Y4g2YjZjtij2Y7ZhtuhINij2Y7Yuduh2YXZjtmE2Y4g2LXZjtmw2YTZkNit2ZfYpyDYqtmO2LHbodi22Y7Zidmw2YfZjyDZiNmO2KPZjtiv26HYrtmQ2YTbodmG2ZDZiiDYqNmQ2LHZjtit26HZhdmO2KrZkNmD2Y4g2YHZkNmKINi52ZDYqNmO2KfYr9mQ2YPZjiDZsdmE2LXZkdmO2bDZhNmQ2K3ZkNmK2YbZju+0vg=="},
  {"q":29593,"lesson":2811,"f":"opt","oid":1599427,"md5_old":"fef5897f611f3f0254739f4059969285","md5_new":"bb28332ef60e8e5c90c425aadad80447","at":49,"len":31,"b":"2K/Zj9i52Y7Yp9ik2Y/Zh9mPINix2Y7YqNmO2ZHZh9mP"},
  {"q":29593,"lesson":2811,"f":"ex","oid":null,"md5_old":"cbf7fff83f67971c6bedc41872658631","md5_new":"6fb31a5c41a47c615965eba15bba63b7","at":254,"len":83,"b":"2YLZjtin2ZLZhNmOINin2YTZhNmO2ZHZgNmH2Y8g2KrZjti52Y7Yp9mS2YTZjtmJ2ZI6IO+0v9mB2Y7YqtmO2KjZjtiz2ZHZjtmF2Y4g2LbZjtin2K3ZkNmD2ZfYpyDZhdmR2ZDZhiDZgtmO2YjbodmE2ZDZh9mO2Kcg2YjZjtmC2Y7Yp9mE2Y4g2LHZjtio2ZHZkCDYo9mO2Yjbodiy2ZDYuduh2YbZkNmK2ZMg2KPZjtmG26Eg2KPZjti026HZg9mP2LHZjiDZhtmQ2LnbodmF2Y7YqtmO2YPZjiDZsdmE2ZHZjtiq2ZDZitmTINij2Y7Zhtuh2LnZjtmF26HYqtmOINi52Y7ZhNmO2YrZkdmOINmI2Y7YudmO2YTZjtmJ2bAg2YjZjtmw2YTZkNiv2Y7ZitmR2Y4g2YjZjtij2Y7ZhtuhINij2Y7Yuduh2YXZjtmE2Y4g2LXZjtmw2YTZkNit2ZfYpyDYqtmO2LHbodi22Y7Zidmw2YfZjyDZiNmO2KPZjtiv26HYrtmQ2YTbodmG2ZDZiiDYqNmQ2LHZjtit26HZhdmO2KrZkNmD2Y4g2YHZkNmKINi52ZDYqNmO2KfYr9mQ2YPZjiDZsdmE2LXZkdmO2bDZhNmQ2K3ZkNmK2YbZju+0vg=="},
  {"q":29623,"lesson":2817,"f":"opt","oid":1599517,"md5_old":"2ab615a5e4b2610f649dce193c84344a","md5_new":"2e4ad4624fa86de6daa4848e7f5d7501","at":31,"len":48,"b":"2ZLYotmK2Y7Yp9iq2ZAg2KfZhNmS2KjZjtin2YfZkNix2Y7YqdmQINmI2Y7Yp9mE2ZLZhdmP2LnZktis2ZDYstmO2KfYqtmQINin2YTZktmD2Y7YqNmQ2YrYsdmO2Kk="},
  {"q":29627,"lesson":2818,"f":"ex","oid":null,"md5_old":"2806b0677dbae611d6f7bb0cf7ecfa05","md5_new":"6b7b81fb256e5e9f018ab4d6d19a69f2","at":32,"len":164,"b":"2ZLZhNmOINil2ZDYqNmS2LHZjtin2ZLZh9mQ2YrZktmF2Y86IO+0v9mI2Y7ZhdmO2YYg2YrZjtmC26HZhtmO2LfZjyDZhdmQ2YYg2LHZkdmO2K3bodmF2Y7YqdmQINix2Y7YqNmR2ZDZh9mQ26bZkyDYpdmQ2YTZkdmO2Kcg2bHZhNi22ZHZjtin2ZPZhNmR2Y/ZiNmG2Y7vtL4="},
  {"q":29628,"lesson":2818,"f":"opt","oid":1599532,"md5_old":"2c83a47fcdceda85726e4974b32e0416","md5_new":"ebcdfe859b778a9496e3aa6871560760","at":55,"len":16,"b":"2KjZkNmI2Y7ZhNmO2K/ZjQ=="},
  {"q":29628,"lesson":2818,"f":"ex","oid":null,"md5_old":"cb0ad141431e5b344760bb6b74746341","md5_new":"6f2561c209b638a2dbfabf346ae1cffe","at":277,"len":44,"b":"LsK7IMKr2YLZjtin2ZLZhNmOINin2ZLZhNmE2Y7ZkdmH2Y8g2KrZjti52Y7Yp9mS2YTZjtmJ2ZI6IO+0v9mC2Y7Yp9mE2Y/ZiNin2ZIg2YTZjtinINiq2Y7ZiNuh2KzZjtmE26Eg2KXZkNmG2ZHZjtinINmG2Y/YqNmO2LTZkdmQ2LHZj9mD2Y4g2KjZkNi62Y/ZhNmO2bDZhdmNINi52Y7ZhNmQ2YrZhdmW77S+"},
  {"q":29647,"lesson":2822,"f":"opt","oid":1599589,"md5_old":"c4930791fa0dbec25b322a20c0d3f4dc","md5_new":"192ee26b46c203677cafb7fb0b02404e","at":59,"len":22,"b":""},
  {"q":29647,"lesson":2822,"f":"ex","oid":null,"md5_old":"c4a53d4296a2f26b79906623d436de9c","md5_new":"4b13af03a7cba33d9b226cc4a384e320","at":90,"len":104,"b":"2Y/YsdmS2LbZkNi52Y7Zh9mPINio2ZDYo9mO2YXZjtin2ZLZhtmNLsK7IMKr2YLZjtin2ZLZhNmOINin2ZLZhNmE2Y7ZkdmA2YfZjyDYqtmO2LnZjtin2ZLZhNmO2YnZkjog77S/2YHZjtix2Y7Yr9mO2K/bodmG2Y7ZsNmH2Y8g2KXZkNmE2Y7Zidmw2ZMg2KPZj9mF2ZHZkNmH2ZDbpiDZg9mO2YrboSDYqtmO2YLZjtix2ZHZjiDYudmO2YrbodmG2Y/Zh9mO2Kcg2YjZjtmE2Y7YpyDYqtmO2K3bodiy2Y7ZhtmOINmI2Y7ZhNmQ2KrZjti526HZhNmO2YXZjiDYo9mO2YbZkdmOINmI2Y7Yuduh2K/ZjiDZsdmE2YTZkdmO2YfZkCDYrdmO2YLZkdmeINmI2Y7ZhNmO2bDZg9mQ2YbZkdmOINij2Y7Zg9uh2KvZjtix2Y7Zh9mP2YXboSDZhNmO2Kcg2YrZjti526HZhNmO2YXZj9mI2YbZju+0vg=="}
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
  raise notice '400 · الجزء 4: كُتب % كتاباً (ومن قبل %) · و% حقلاً في الأسئلة (ومن قبل %)', nb, sb, nq, sq;
end $do$;

-- ── الجزء 5 من 5: الكتب 2824 · 2932 · 2942 · 2943 · 3119 · 3123 · 3135 ──
do $do$
declare
  r record; e record; b text; nb int := 0; sb int := 0; nq int := 0; sq int := 0; v_bad text;
  v_ids constant bigint[] := array[2824,2932,2942,2943,3119,3123,3135];
  v_qids constant bigint[] := array[29657,29658,30365,30368,30418,30419,30420,30421,30422,30423]::bigint[];
  v_ok constant text[] := array['94a40e8dce3808576634ee9a28df03b4','7d0d81ede0ffe3596b00e6a96bc070cf','93dd0134ac306a1fee2a24172eed7b23'];
begin
  if exists (select 1 from items i join questions x on x.quiz_id = i.quiz_id and x.retired_at is null
              where i.lesson_id = any(v_ids) and x.kind in ('sentence','judge')) then
    raise exception 'في أحد الكتب سؤالُ ضغطٍ أو حكم — لا يُكتب شيء'; end if;
  if exists (select 1 from answers a where a.question_id = any(v_qids)) then
    raise exception 'على سؤالٍ يُعدَّل إجاباتٌ — لا يُكتب شيء'; end if;
  if (select count(*) from questions x where x.id = any(v_qids) and x.retired_at is null) <> cardinality(v_qids) then
    raise exception 'سؤالٌ يُعدَّل لا يوجد أو متقاعد — لا يُكتب شيء'; end if;

  for r in select * from jsonb_to_recordset($kf$[
  {"item":5644,"lesson":2824,"md5_old":"9f2c43a6de134530d4b55f0cf561545e","md5_new":"35b2d78dff79adb335212ef9607bd80e","edits":[{"at":108,"len":11,"b":""},{"at":970,"len":77,"b":"2YjZjtmC2Y7Yp9mS2YTZjiDZitmO2LnZktmC2Y/ZiNmS2KjZjyDZhNmQ2YrZj9mI2ZLYs9mP2YHZjjog77S/2YjZjtmD2Y7YsNmO2bDZhNmQ2YPZjiDZitmO2Kzbodiq2Y7YqNmQ2YrZg9mOINix2Y7YqNmR2Y/Zg9mOINmI2Y7ZitmP2LnZjtmE2ZHZkNmF2Y/Zg9mOINmF2ZDZhiDYqtmO2KPbodmI2ZDZitmE2ZAg2bHZhNuh2KPZjtit2Y7Yp9iv2ZDZitir2ZAg2YjZjtmK2Y/YqtmQ2YXZkdmPINmG2ZDYuduh2YXZjtiq2Y7Zh9mP26Ug2LnZjtmE2Y7Zituh2YPZjiDZiNmO2LnZjtmE2Y7Zidmw2ZMg2KHZjtin2YTZkCDZitmO2LnbodmC2Y/ZiNio2Y4g2YPZjtmF2Y7Yp9mTINij2Y7YqtmO2YXZkdmO2YfZjtinINi52Y7ZhNmO2YnZsNmTINij2Y7YqNmO2YjZjtmK26HZg9mOINmF2ZDZhiDZgtmO2KjbodmE2Y8g2KXZkNio26HYsdmO2bDZh9mQ2YrZhdmOINmI2Y7YpdmQ2LPbodit2Y7ZsNmC2Y7bmiDYpdmQ2YbZkdmOINix2Y7YqNmR2Y7Zg9mOINi52Y7ZhNmQ2YrZhdmMINit2Y7Zg9mQ2YrZhdme77S+IFvZitmI2LPZgTogNl0="}]},
  {"item":5900,"lesson":2932,"md5_old":"d3d4adf69b15bf144f2b036bbf05ab07","md5_new":"16e400966ab8472f01e9147d91a02ffc","edits":[{"at":50,"len":0,"b":"2LHZjti22ZDZitmOINin2YTZhNmO2ZHZh9mPINi52Y7ZhtmS2YfZjyA="}]},
  {"item":5910,"lesson":2942,"md5_old":"2ac4b12f843c23560ff3311973741c4d","md5_new":"a20a9879f383d9bf818c35ec74d5e299","edits":[{"at":866,"len":187,"b":"2YjZjtmC2Y7Yp9mS2YTZjjog77S/2LHZjtio2ZHZkCDYo9mO2Yjbodiy2ZDYuduh2YbZkNmK2ZMg2KPZjtmG26Eg2KPZjti026HZg9mP2LHZjiDZhtmQ2LnbodmF2Y7YqtmO2YPZjiDZsdmE2ZHZjtiq2ZDZitmTINij2Y7Zhtuh2LnZjtmF26HYqtmOINi52Y7ZhNmO2YrZkdmOINmI2Y7YudmO2YTZjtmJ2bAg2YjZjtmw2YTZkNiv2Y7ZitmR2Y4g2YjZjtij2Y7ZhtuhINij2Y7Yuduh2YXZjtmE2Y4g2LXZjtmw2YTZkNit2ZfYpyDYqtmO2LHbodi22Y7Zidmw2YfZjyDZiNmO2KPZjtiv26HYrtmQ2YTbodmG2ZDZiiDYqNmQ2LHZjtit26HZhdmO2KrZkNmD2Y4g2YHZkNmKINi52ZDYqNmO2KfYr9mQ2YPZjiDZsdmE2LXZkdmO2bDZhNmQ2K3ZkNmK2YbZju+0viBb2KfZhNmG2YXZhDogMTld"}]},
  {"item":5911,"lesson":2943,"md5_old":"8f203751ede68a1e4472481ee2f7ce05","md5_new":"c9c47f890d995f0aed65b0e9ba9808a4","edits":[{"at":70,"len":0,"b":"2LHZjti22ZDZitmOINin2YTZhNmO2ZHZh9mPINi52Y7ZhtmS2YfZjyA="},{"at":243,"len":0,"b":"77e6IA=="},{"at":493,"len":0,"b":"IO+3ug=="},{"at":1107,"len":0,"b":"77e6IA=="},{"at":1230,"len":0,"b":"77e6IA=="}]},
  {"item":6276,"lesson":3119,"md5_old":"5060dbf1df535bf18f6d8a7dfd42fbe8","md5_new":"a15516a4ae79aa7cf02669982b8c10f5","edits":[{"at":1100,"len":98,"b":"2YLZjtin2YTZjiDYp9mE2YTZjtmR2YfZjyDZhNmO2YfZjzog77S/2YjZjtmx2LDbodmD2Y/YsSDYsdmR2Y7YqNmR2Y7Zg9mOINmD2Y7Yq9mQ2YrYsdmX2Kcg2YjZjtiz2Y7YqNmR2ZDYrduhINio2ZDZsdmE26HYudmO2LTZkNmK2ZHZkCDZiNmO2bHZhNuh2KXZkNio26HZg9mO2bDYsdmQ77S+IFvYotmEINi52YXYsdin2YY6IDQxXQ=="}]},
  {"item":6280,"lesson":3123,"md5_old":"3f2329caa87dbcefd40236fade534cdd","md5_new":"ec93845b2cbb190ae845dff450b58b9a","edits":[{"at":1071,"len":40,"b":"2KPZjtmG2ZLYsNmO2LHZjtmH2Y/ZhdmSINi12Y7Yp9mE2ZDYrdmM"}]},
  {"item":6292,"lesson":3135,"md5_old":"7f35fb4f8fb173580777e4fd35ad49a2","md5_new":"f1de6c712ab2946f4eef55b46d0cf035","edits":[{"at":506,"len":23,"b":""},{"at":1187,"len":79,"b":""}]}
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
  {"q":29657,"lesson":2824,"f":"ex","oid":null,"md5_old":"4471670a859b41977d917f7779a5b5c0","md5_new":"5e6efb5e15ab8d7e3772a79addb4e11e","at":72,"len":11,"b":""},
  {"q":29657,"lesson":2824,"f":"bank","oid":null,"k":"1","md5_old":"39a02ce3e344b4a92faed8c367861d2e","md5_new":"aa06b67b4dd1bbcb8ec967741b0ed496","at":24,"len":21,"b":"2ZLZhdmO2K3Zjtio2Y7Zkdip"},
  {"q":29658,"lesson":2824,"f":"opt","oid":1599622,"md5_old":"62ce0822203ac1f84a4b20b597a6f5da","md5_new":"b0109c6a90a6c50a02ffa5fbf606b669","at":44,"len":32,"b":"2Iwg2YjZjtio2ZDYtNmO2KfYsdmO2KrZj9mH2Y8g2KjZkNij2Y7ZhtmO2ZEg2KfZhNmE2Y7ZkdmH2Y4g2LPZjtmK2Y7YrtmS2KrZjtin2LHZj9mH2Y8="},
  {"q":29658,"lesson":2824,"f":"ex","oid":null,"md5_old":"d13c2b043ac45d37830abaafb49cd301","md5_new":"ba1db57b64d7d08084ea6d1fcf4b6246","at":182,"len":78,"b":"2YjZjtmC2Y7Yp9mS2YTZjiDZitmO2LnZktmC2Y/ZiNmS2KjZjyDZhNmQ2YrZj9mI2ZLYs9mP2YHZjjog77S/2YjZjtmD2Y7YsNmO2bDZhNmQ2YPZjiDZitmO2Kzbodiq2Y7YqNmQ2YrZg9mOINix2Y7YqNmR2Y/Zg9mOINmI2Y7ZitmP2LnZjtmE2ZHZkNmF2Y/Zg9mOINmF2ZDZhiDYqtmO2KPbodmI2ZDZitmE2ZAg2bHZhNuh2KPZjtit2Y7Yp9iv2ZDZitir2ZAg2YjZjtmK2Y/YqtmQ2YXZkdmPINmG2ZDYuduh2YXZjtiq2Y7Zh9mP26Ug2LnZjtmE2Y7Zituh2YPZjiDZiNmO2LnZjtmE2Y7Zidmw2ZMg2KHZjtin2YTZkCDZitmO2LnbodmC2Y/ZiNio2Y4g2YPZjtmF2Y7Yp9mTINij2Y7YqtmO2YXZkdmO2YfZjtinINi52Y7ZhNmO2YnZsNmTINij2Y7YqNmO2YjZjtmK26HZg9mOINmF2ZDZhiDZgtmO2KjbodmE2Y8g2KXZkNio26HYsdmO2bDZh9mQ2YrZhdmOINmI2Y7YpdmQ2LPbodit2Y7ZsNmC2Y7bmiDYpdmQ2YbZkdmOINix2Y7YqNmR2Y7Zg9mOINi52Y7ZhNmQ2YrZhdmMINit2Y7Zg9mQ2YrZhdme77S+"},
  {"q":30365,"lesson":2932,"f":"stem","oid":null,"md5_old":"ffcaf246a609a190c7a33fcd607571d2","md5_new":"6381eb6a2e7630fba51991172a61486f","at":66,"len":0,"b":"INix2Y7YttmQ2YrZjiDYp9mE2YTZjtmR2YfZjyDYudmO2YbZktmH2Y8="},
  {"q":30365,"lesson":2932,"f":"ex","oid":null,"md5_old":"f42797949c249dc0a29000b49abd6461","md5_new":"0cc072098c9904e62a79d9203376102f","at":78,"len":0,"b":"2LHZjti22ZDZitmOINin2YTZhNmO2ZHZh9mPINi52Y7ZhtmS2YfZjyA="},
  {"q":30368,"lesson":2932,"f":"opt","oid":1601859,"md5_old":"fbfd34584bb6dbbf4bf74acabdb11b9c","md5_new":"cb4e4ab3caa80c981dc90f590911cab6","at":35,"len":9,"b":"77e6"},
  {"q":30368,"lesson":2932,"f":"opt","oid":1601860,"md5_old":"3d0d285ae7a2f6f9d378d61f4700177f","md5_new":"d8b9d90b9a80617203142bdca17566ec","at":21,"len":0,"b":"77e6IA=="},
  {"q":30418,"lesson":2942,"f":"opt","oid":1602019,"md5_old":"a487f6b8d2632540becfb57bc6263097","md5_new":"3246f6d474ea94b9039c172dd781e746","at":55,"len":18,"b":"2YjZjtiv2Y/YudmO2KfYpNmP2YfZjyDYsdmO2KjZjtmR2YfZjw=="},
  {"q":30419,"lesson":2942,"f":"opt","oid":1602022,"md5_old":"1e151409feb171cdf4538849f999266f","md5_new":"da6eaaa0b4803c860e671c3b77478c2c","at":42,"len":51,"b":"2K/Zj9i52Y7Yp9ih2ZAg2LHZjtio2ZDZkdmH2ZAg2YjZjtin2YTYsdmO2ZHYrdmS2YXZjtip2ZAg2KjZkNin2YTZkg=="},
  {"q":30419,"lesson":2942,"f":"ex","oid":null,"md5_old":"8646c91681a774493eaad289b9e4256a","md5_new":"f88d99d6082df0c0a8f4655b900e30f3","at":0,"len":131,"b":"2K/Zjti52Y7YpyDYsdmO2KjZjtmR2YfZjyDZiNmO2LHZjtmB2Y7ZgtmOINio2ZDYp9mE2YbZjtmR2YXZktmE2ZA6IMKr2YjZjtmC2Y7Yp9mS2YTZjjog77S/2LHZjtio2ZHZkCDYo9mO2Yjbodiy2ZDYuduh2YbZkNmK2ZMg2KPZjtmG26Eg2KPZjti026HZg9mP2LHZjiDZhtmQ2LnbodmF2Y7YqtmO2YPZjiDZsdmE2ZHZjtiq2ZDZitmTINij2Y7Zhtuh2LnZjtmF26HYqtmOINi52Y7ZhNmO2YrZkdmOINmI2Y7YudmO2YTZjtmJ2bAg2YjZjtmw2YTZkNiv2Y7ZitmR2Y4g2YjZjtij2Y7ZhtuhINij2Y7Yuduh2YXZjtmE2Y4g2LXZjtmw2YTZkNit2ZfYpyDYqtmO2LHbodi22Y7Zidmw2YfZjyDZiNmO2KPZjtiv26HYrtmQ2YTbodmG2ZDZiiDYqNmQ2LHZjtit26HZhdmO2KrZkNmD2Y4g2YHZkNmKINi52ZDYqNmO2KfYr9mQ2YPZjiDZsdmE2LXZkdmO2bDZhNmQ2K3ZkNmK2YbZju+0vsK7IMKr2KPZjtmF2Y7YsdmOINiz2Y/ZhNmO2YrZktmF2Y7Yp9mS2YbZjyDYrNmP2YbZj9mI2ZLYr9mO2YfZjyDYp9mS2YTYo9mO2KjZkti32Y7Yp9mE2Y4g2KjZkNin2YTZktit2Y7YsNmO2LHZkCDZiNmO2KfZhNix2ZDZkdmB2ZLZgtmQINmB2ZDZitmSINin2ZLZhNmS2LPZjtmR2YrZktix"},
  {"q":30420,"lesson":2943,"f":"stem","oid":null,"md5_old":"436839415371d29c4f19065464c0b19f","md5_new":"f940eb420dfe1305d44989c3d69ea9cc","at":67,"len":0,"b":"2LHZjti22ZDZitmOINin2YTZhNmO2ZHZh9mPINi52Y7ZhtmS2YfZjyA="},
  {"q":30420,"lesson":2943,"f":"ex","oid":null,"md5_old":"673daf8f2115ce330f2022ae53a5b445","md5_new":"11fa230003f68c8194010cbf7eeed429","at":46,"len":0,"b":"77e6IA=="},
  {"q":30421,"lesson":2943,"f":"ex","oid":null,"md5_old":"e11d0555b06a82e1732a2b53c860344b","md5_new":"faf0cf2f05ecf28bea5458580bcd58fa","at":40,"len":0,"b":"77e6IA=="},
  {"q":30422,"lesson":2943,"f":"ex","oid":null,"md5_old":"ca79ffc66235980a8fb4888b0aab1ab0","md5_new":"f50e104b2e683c2aa300da0c3e7d9eb7","at":98,"len":0,"b":"IO+3ug=="},
  {"q":30423,"lesson":2943,"f":"opt","oid":1602033,"md5_old":"023df61e20efbf7a984dc58c59dc29eb","md5_new":"65ff581fcaf1d6d1d89f782f2c8618a7","at":51,"len":0,"b":"2LHZjti22ZDZitmOINin2YTZhNmO2ZHZh9mPINi52Y7ZhtmS2YfZjyA="},
  {"q":30423,"lesson":2943,"f":"ex","oid":null,"md5_old":"cc0726aebadfa3baba416999b3f9ce7a","md5_new":"cc7f7e7981fd9708725df4e6d8416d9c","at":111,"len":68,"b":"2LHZjti22ZDZitmOINin2YTZhNmO2ZHZh9mPINi52Y7ZhtmS2YfZjyDZhdmQ2YbZkiDZhdmO2YPZjtmR2KnZjiDZhNmO2YrZktmE2KfZiy7CuyDYq9mP2YXZjtmRINiv2Y/YrtmP2YjZhNmQINin2YTYutmO2KfYsdmQINmI2Y7Yt9mO2YXZktij2Y7ZhtmO2KnZkCDYp9mE2YbZjtmR2KjZkNmK2ZDZkSDvt7o="}
]$kf$::jsonb)
             as x(q bigint, lesson bigint, f text, oid bigint, k text, md5_old text, md5_new text, at int, len int, b text)
  loop
    if not exists (select 1 from items i join questions x on x.quiz_id = i.quiz_id where i.lesson_id = r.lesson and x.id = r.q) then
      raise exception 'السؤال % ليس من الكتاب % — لا يُكتب شيء', r.q, r.lesson; end if;
    if r.f = 'stem' then select x.body into b from questions x where x.id = r.q for update;
    elsif r.f = 'opt' then select o.body into b from options o where o.id = r.oid and o.question_id = r.q for update;
    elsif r.f = 'ex' then select k.explanation into b from question_keys k where k.question_id = r.q for update;
    elsif r.f = 'bank' then select j->>'t' into b from question_keys k cross join lateral jsonb_array_elements(k.bank) j
                             where k.question_id = r.q and j->>'k' = r.k for update of k;
    else raise exception 'حقلٌ لا يُعرف: %', r.f; end if;
    if not found then raise exception 'السؤال % (%) لا يوجد', r.q, r.f; end if;
    if md5(b) = r.md5_new then sq := sq + 1; continue; end if;
    if md5(b) is distinct from r.md5_old then
      raise exception 'السؤال % (% %): نصُّه تغيّر منذ التجربة — لا يُكتب شيء', r.q, r.f, r.oid; end if;
    b := overlay(b placing convert_from(decode(r.b, 'base64'), 'UTF8') from r.at + 1 for r.len);
    if md5(b) <> r.md5_new then raise exception 'السؤال % (%): الناتجُ غيرُ ما قِيس — لا يُكتب شيء', r.q, r.f; end if;
    if r.f = 'stem' then update questions set body = b where id = r.q;
    elsif r.f = 'opt' then update options set body = b where id = r.oid;
    elsif r.f = 'bank' then
      update question_keys k set bank = (select jsonb_agg(case when j->>'k' = r.k then jsonb_set(j, '{t}', to_jsonb(b)) else j end order by n)
                                           from jsonb_array_elements(k.bank) with ordinality as z(j, n))
       where k.question_id = r.q;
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
  raise notice '400 · الجزء 5: كُتب % كتاباً (ومن قبل %) · و% حقلاً في الأسئلة (ومن قبل %)', nb, sb, nq, sq;
end $do$;

-- ── الحارسُ العامّ: الكتبُ كلُّها بعد الأجزاء ──
do $do$
declare v_bad text;
  v_ids constant bigint[] := array[2730,2731,2734,2735,2736,2737,2738,2742,2744,2745,2748,2750,2753,2754,2755,2760,2763,2764,2765,2767,2768,2770,2771,2800,2801,2804,2805,2807,2808,2810,2811,2813,2817,2818,2821,2822,2823,2824,2932,2942,2943,3119,3123,3135];
  v_ok constant text[] := array['cdf738a994b86aa1d96769d06e34683a','a8901c50515441fcf031c235a976e209','9be167cd0540c3715c07c4e48ea8ec90','4cd273d575b3a9b42726167ab5c4c891','03248920e2a15b35ce0fb6ff845af02e','a3f516f7e8e06f19d1b0e194def7431d','2566ac07e25cb99ff395cdc0a15fd2ac','3ed1252bc057d20ba9e2ad9c4e3fb5a4','c0a5de4c2549bf76b9721a4b72c6f794','7d0d81ede0ffe3596b00e6a96bc070cf','8f3a200d95b84c7adee7d06c693785e3','ba28bd2f7c0dd56e3f6358129867137f','b3dd647ff45ccf928d115a1e78f1d857','21c69d8ec0179d4e02f6edbe65677a49','734068730c469a03d73709d790b05793','324bedb879b068f0c6dace3cdf3e0ce6','ec015c7dc7675aef239cc7e7a05225d5','cf6af914b0aefc774aae4463042749c4','a467beb08b92f6f382b1ca2b0e1b2882','b72e46046f0124a797f608f127e87b93','3bcdff0943365e0884e8140bec47d426','778f92efd43927bf32c4ff47b4ada9d1','16840c8b63d24178dc05eb8b9d8cabfb','94a40e8dce3808576634ee9a28df03b4','b16d54d849161a517a7b70d1fa06fabd','2731c9403f39e1e410da55add4c7acf0','11dd532df1db3769aa80f28c0a52ede9','22f3d8deb3f00d1c676c2f47b4f066ca','a7366a09f426287be8ca3960254d9453','b8954388a9350aadc859079cfdb089d4','8fc14e2fe73ffc43a118d86722fa9792','b2736f886ec6447d493edc6e066c4497','7486e504321d14f16dd3d33d7254cd88','b3b3c7e5d96bdfb5a970879a97eefc2a','97f0f81d353d7695863d783dc15606ed','456ac5ed6a6380ebb01bf884350e4761','41721ba79ade1474bd644f46a0666336','1a0b0ec7f4f498350bb86630d41573a7','01d0b5a39749eab2bee6fb11f17d087b','cb32eeaa4357819f50060f463412140e','864993ce4f564cddcdbbc13044914f75','8c75b190f5ff4e14312e70a900593298','799e05fe65dbc4ff15bdfe1c1c659f95','1d852ef02e5c82a15ba87b7217941e16','7bc5f0ee006b0a56b1df8283e5e71232','2280e3df984efb0236790eec367680ae','316e277288b2ab07f3241b9c6c4d5758','f0b2a8854d7b1ff8f22628ac5dcfaf6c','d83fbf2aadc75fde91db947fb044c706','184a92ba4d0c8e670dd577fd3480509e','4439a31360ade3ac937db08d928a9727','93dd0134ac306a1fee2a24172eed7b23'];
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
  raise notice '400 · الحارسُ العامّ مرّ على % كتاباً', cardinality(v_ids);
end $do$;

insert into public.sql_log (n, title, applied_at)
values ('400', 'ما أُضيف إلى الأنبياء والصالحين: لفظُ «شكر» وما أُلحق بهم بلا نصٍّ يحلّ محلَّه ما يناسب موقفه من لفظ القرآن أو صحيح السنّة، والصحابةُ بالترضّي، والأسئلةُ تتبع الكتاب', now())
on conflict (n) do update set applied_at = now();
