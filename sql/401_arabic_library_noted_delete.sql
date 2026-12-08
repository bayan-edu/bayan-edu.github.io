/* ══════════════════════════════════════════════════════════
   401 · حذفُ ما عليه ملاحظاتٌ في ثمانية كتب: زمزمُ على خلاف البخاري، ويونسُ على خلاف «وهو سقيم»، وعلّةُ شجرة اليقطين بلا نصّ، ونثرٌ يكاد يطابق الآية، وأخطاءٌ في الطريق — والأسئلةُ تتبع الكتاب

   لماذا: حكمُ المالك (ع٩ · ٨ ديسمبر) على فحص ما بقي بعد 400: «احذف جميع ما به ملاحظات».
   الميزانُ حكمُ 395: ما نُسب إلى نبيٍّ أو صالحٍ ولم يرد يُستبدل بلفظ القرآن أو بما صحّ في السنّة أو يُحذف — واختير الحذف.
   ما يُكتب: 8 كتبٍ من «مكتبة بيان» العربيّة — تُحذف منها الفقراتُ التي عليها ملاحظة: زمزمُ على خلاف البخاري 3364،
   ويونسُ «سليماً» على خلاف ﴿وَهُوَ سَقِيمٞ﴾، و«لِتُظِلَّهُ» علّةً بلا نصّ، ونثرٌ يكاد يطابق ص 36 والنمل 19، وأخطاءٌ لفظيّة ·
   ويُسمّى قائلُ النمل 19 في 2760 · و51 حقلاً في 18 سؤالاً تتبع الكتاب (قرار 278).
   ولّدته: tools/arabic_library_noted_delete.mjs --sql (القراراتُ فيه صراحةً · قبل وبعد عُرض على المالك · 2026-12-08)

   2 أجزاءٍ ثمّ حارسٌ عامّ: كلُّ جزءٍ كتبٌ مع أسئلتها في معاملةٍ واحدة — فلا يُرى كتابٌ معدَّلٌ وأسئلتُه قديمة.
   تُرسل الأجزاءُ واحداً واحداً لحجمها، ويُشغَّل الملفُّ كلُّه مرّةً واحدةً إن شئت (فيكون معاملةً واحدة).
   🔒 حرّاس: كلُّ نصٍّ وحقلٍ بصمتُه بصمتُه يومَ التجربة، وبصمةُ الناتج ما قِيس · لا سؤالَ ضغطٍ أو حكمٍ في هذه الكتب ·
      لا إجابةَ على سؤالٍ يُعدَّل · وفي آخر كلّ جزءٍ وفي الحارس العامّ: كلُّ ما يقتبسه شرحٌ بين «» في الكتاب، وكلُّ آيةٍ في
      سؤالٍ نصُّ المجمع (بصمتُها من المسموح)، ولا نسخةَ قديمةً في مقطع — وإلّا لا يُكتب شيءٌ من ذلك الجزء.
   ♻️ يُعاد تشغيلُه: ما بصمتُه بصمةُ الناتج يُتجاوز.
   🔤 النصوصُ بـbase64: توحيدُ يونيكود في قناةٍ يمرّ بها الملفّ يقلب ترتيبَ الحركات في نصّ المجمع.
   ══════════════════════════════════════════════════════════ */

-- ── الجزء 1 من 2: الكتب 2760 · 2800 · 2801 · 2804 ──
do $do$
declare
  r record; e record; b text; nb int := 0; sb int := 0; nq int := 0; sq int := 0; v_bad text;
  v_ids constant bigint[] := array[2760,2800,2801,2804];
  v_qids constant bigint[] := array[28829,28830,28831,29238,29240,29248,29249,29277,29279,29280,29281]::bigint[];
  v_ok constant text[] := array['7d0d81ede0ffe3596b00e6a96bc070cf','b3dd647ff45ccf928d115a1e78f1d857','8f3a200d95b84c7adee7d06c693785e3','21c69d8ec0179d4e02f6edbe65677a49','8cbb9bc8f165c2202a69de3440e41bf9','2566ac07e25cb99ff395cdc0a15fd2ac','2731c9403f39e1e410da55add4c7acf0','ba28bd2f7c0dd56e3f6358129867137f'];
begin
  if exists (select 1 from items i join questions x on x.quiz_id = i.quiz_id and x.retired_at is null
              where i.lesson_id = any(v_ids) and x.kind in ('sentence','judge')) then
    raise exception 'في أحد الكتب سؤالُ ضغطٍ أو حكم — لا يُكتب شيء'; end if;
  if exists (select 1 from answers a where a.question_id = any(v_qids)) then
    raise exception 'على سؤالٍ يُعدَّل إجاباتٌ — لا يُكتب شيء'; end if;
  if (select count(*) from questions x where x.id = any(v_qids) and x.retired_at is null) <> cardinality(v_qids) then
    raise exception 'سؤالٌ يُعدَّل لا يوجد أو متقاعد — لا يُكتب شيء'; end if;

  for r in select * from jsonb_to_recordset($kf$[
  {"item":5399,"lesson":2760,"md5_old":"d9d84da9392de3c6c88b327acf16c7dd","md5_new":"6637828c961d7597b15d914200f25926","edits":[{"at":240,"len":355,"b":"2YLZjtin2ZLZhNmOINiz2Y/ZhNmO2YrZktmF2Y7Yp9mS2YbZjzog77S/2LHZjtio2ZHZkCDYo9mO2Yjbodiy2ZDYuduh2YbZkNmK2ZMg2KPZjtmG26Eg2KPZjti026HZg9mP2LHZjiDZhtmQ2LnbodmF2Y7YqtmO2YPZjiDZsdmE2ZHZjtiq2ZDZitmTINij2Y7Zhtuh2LnZjtmF26HYqtmOINi52Y7ZhNmO2YrZkdmOINmI2Y7YudmO2YTZjtmJ2bAg2YjZjtmw2YTZkNiv2Y7ZitmR2Y4g2YjZjtij2Y7ZhtuhINij2Y7Yuduh2YXZjtmE2Y4g2LXZjtmw2YTZkNit2ZfYpyDYqtmO2LHbodi22Y7Zidmw2YfZjyDZiNmO2KPZjtiv26HYrtmQ2YTbodmG2ZDZiiDYqNmQ2LHZjtit26HZhdmO2KrZkNmD2Y4g2YHZkNmKINi52ZDYqNmO2KfYr9mQ2YPZjiDZsdmE2LXZkdmO2bDZhNmQ2K3ZkNmK2YbZju+0viBb2KfZktmE2ZLZhtmO2ZHZhdmS2YTZkDogMTld"}]},
  {"item":5620,"lesson":2800,"md5_old":"d1746c568c451845443fb679a4caf575","md5_new":"87dd9a2c04658ca8f21f63c2b51fee2b","edits":[{"at":533,"len":204,"b":""}]},
  {"item":5621,"lesson":2801,"md5_old":"96c14e87178a2d51d67ee85f149a4d24","md5_new":"1453cd4d63a9685c614730481ebdc90c","edits":[{"at":75,"len":70,"b":""}]},
  {"item":5624,"lesson":2804,"md5_old":"e41c32b4bc68d33fbd076a1d03b17c9e","md5_new":"199728e70c1c85857aba661a75202d0c","edits":[{"at":463,"len":128,"b":""}]}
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
  {"q":28829,"lesson":2760,"f":"stem","oid":null,"md5_old":"ebcf0a4029db3b19d2494816a3321c13","md5_new":"77c31847b342e71684b041ea691d306e","at":26,"len":48,"b":"2KjZjti52ZLYr9mOINij2Y7ZhtmSINiz2Y7ZhdmQ2LnZjiDYp9mE2YbZjtmR2YXZktmE2Y7YqdmO"},
  {"q":28829,"lesson":2760,"f":"opt","oid":1597091,"md5_old":"9d542a67d447e1047c7f3b99a3b6e275","md5_new":"8996a7b1cb8c735fc3947e5aa8e9717b","at":0,"len":33,"b":"2K/Zjti52Y7YpyDYsdmO2KjZjtmR2YfZjw=="},
  {"q":28829,"lesson":2760,"f":"ex","oid":null,"md5_old":"002f879c2b48734d3d429e73051d47bb","md5_new":"637269b7f4bb5bba294e44ea878a5092","at":28,"len":68,"b":"2YLZjtin2ZLZhNmOINiz2Y/ZhNmO2YrZktmF2Y7Yp9mS2YbZjzog77S/2LHZjtio2ZHZkCDYo9mO2Yjbodiy2ZDYuduh2YbZkNmK2ZMg2KPZjtmG26Eg2KPZjti026HZg9mP2LHZjiDZhtmQ2LnbodmF2Y7YqtmO2YPZjiDZsdmE2ZHZjtiq2ZDZitmTINij2Y7Zhtuh2LnZjtmF26HYqtmOINi52Y7ZhNmO2YrZkdmOINmI2Y7YudmO2YTZjtmJ2bAg2YjZjtmw2YTZkNiv2Y7ZitmR2Y4g2YjZjtij2Y7ZhtuhINij2Y7Yuduh2YXZjtmE2Y4g2LXZjtmw2YTZkNit2ZfYpyDYqtmO2LHbodi22Y7Zidmw2YfZjyDZiNmO2KPZjtiv26HYrtmQ2YTbodmG2ZDZiiDYqNmQ2LHZjtit26HZhdmO2KrZkNmD2Y4g2YHZkNmKINi52ZDYqNmO2KfYr9mQ2YPZjiDZsdmE2LXZkdmO2bDZhNmQ2K3ZkNmK2YbZju+0vg=="},
  {"q":28830,"lesson":2760,"f":"opt","oid":1597095,"md5_old":"1842dd87ca3717d22c91495d925198c5","md5_new":"eb12738949f08655afd619a612ac67d8","at":0,"len":29,"b":"2K/Zjti52Y7YpyDYs9mP2YTZjtmK2ZLZhdmO2KfZhtmP"},
  {"q":28830,"lesson":2760,"f":"ex","oid":null,"md5_old":"b8c7062de15557254edb75dba966916f","md5_new":"c9ebdb1076189af4727ff4c3c556319c","at":145,"len":34,"b":"2K/Zjti52Y7YpyDYsdmO2KjZjtmR2YfZjzogwqvZgtmO2KfZktmE2Y4g2LPZj9mE2Y7ZitmS2YXZjtin2ZLZhtmP"},
  {"q":28831,"lesson":2760,"f":"stem","oid":null,"md5_old":"841da86e53610e2b6c0c5e2db2fcc395","md5_new":"3232ef5fd8b11e16c2103b788fc0cc10","at":9,"len":42,"b":"2K3Zjtiw2Y7Zkdix2Y7YqtmQINin2YTZhtmO2ZHZhdmS2YTZjtip2Y8g2YLZjtmI2ZLZhdmO2YfZjtin"},
  {"q":28831,"lesson":2760,"f":"opt","oid":1597098,"md5_old":"9103928d6af9038a12d2e05704e6750d","md5_new":"34d31995a7fbfa3ed14ae6bd96af1c73","at":11,"len":46,"b":"2K7Zjtin2YHZjtiq2ZIg2KPZjtmG2ZIg2YrZjtiv2Y/ZiNiz2Y7Zh9mP2YXZkiDYs9mP2YTZjtmK2ZLZhdmO2KfZhtmPINiv2Y/ZiNmG2Y4g2YLZjti12ZLYrw=="},
  {"q":28831,"lesson":2760,"f":"ex","oid":null,"md5_old":"8d6cb0bdbc6148990cff0bafb7a17b8d","md5_new":"f0bad27991db18194e85b57c90fa31b4","at":0,"len":66,"b":"2LDZjtmD2Y7YsdmOINin2YTZhtmO2ZHYtdmP2ZEg2LPZjtio2Y7YqNmOINiq2Y7YrdmS2LDZkNmK2LHZkNmH2Y7Ypw=="},
  {"q":29238,"lesson":2800,"f":"stem","oid":null,"md5_old":"65cbaa7added4b8767a461f72711a158","md5_new":"16c2c3dcc00de176edc1b11d4c8d05b6","at":0,"len":58,"b":"2KjZkNij2Y7ZhdmS2LHZkCDZhdmO2YbZkiDYqtmO2LHZjtmD2Y4g2KXZkNio2ZLYsdmO2KfZh9mQ2YrZhdmPINmH2Y7Yp9is2Y7YsdmOINmI2Y7Yp9io2ZLZhtmO2YfZjyDYpdmQ2LPZktmF2Y7Yp9i52ZDZitmE2Y4g2YHZkNmKINmF2Y7Zg9mO2ZHYqQ=="},
  {"q":29238,"lesson":2800,"f":"opt","oid":1598341,"md5_old":"a4aaa4e3a3eb3b866d0a2dfddd70cb67","md5_new":"da4b42dab5d221c49367b12cf480570b","at":0,"len":56,"b":"2KjZkNi32Y7ZhNmO2KjZjSDZhdmQ2YbZkiDYo9mO2YfZktmE2ZAg2KfZhNmC2Y7ZiNmO2KfZgdmQ"},
  {"q":29238,"lesson":2800,"f":"opt","oid":1598342,"md5_old":"2b36f685106833d569a89586646e492a","md5_new":"2dc75079d7bde945170f92b4a762755d","at":1,"len":62,"b":"2ZDYo9mO2YXZktix2ZAg2KfZhNmE2Y7ZkdmH2ZAg2KrZjti52Y7Yp9mE2Y7ZiQ=="},
  {"q":29238,"lesson":2800,"f":"opt","oid":1598343,"md5_old":"4eb6a3c1a1388ed44ed1ed7f8426d260","md5_new":"262b70c16cbef073b58b05e205cb8b4a","at":0,"len":59,"b":"2KjZkNix2Y7YutmS2KjZjtip2Y0g2YXZkNmG2ZIg2YfZjtin2KzZjtix2Y4="},
  {"q":29238,"lesson":2800,"f":"ex","oid":null,"md5_old":"f98f58ca30018a7e819145fa19a20b4e","md5_new":"efb158b95a1087bec192ae2c2aff49f1","at":11,"len":164,"b":"2LXZjtix2ZDZkdit2Y8g2KjZkNiw2Y7ZhNmQ2YPZjjogwqvYqtmO2LHZjtmD2Y4g2YfZjtin2ZLYrNmO2LHZjiDZiNmO2KfYqNmS2YbZjtmH2Y8g2KXZkNiz2ZLZhdmO2KfZkti52ZDZitmS2YTZjiDYp9mE2LXZjtmR2LrZkNmK2ZLYsdmOINmH2Y/ZhtmO2KfZktmD2Y4g2KjZkNij2Y7ZhdmS2LHZkCDYp9mS2YTZhNmO2ZHZh9mQLsK7"},
  {"q":29240,"lesson":2800,"f":"stem","oid":null,"md5_old":"b7533e2c69b8f90ba4d3ceb9a7b9e74e","md5_new":"51cf66015b8d787b9331da84ea90d1af","at":3,"len":80,"b":"2LDZjtinINit2Y7Yr9mO2KvZjiDZgdmQ2Yog2YXZjtmD2Y7Zkdip2Y4g2YHZkNmKINiu2ZDYqtmO2KfZhdmQINin2YTZgtmQ2LXZjtmR2KnZkA=="},
  {"q":29248,"lesson":2801,"f":"stem","oid":null,"md5_old":"a3fc88425012905a6e8ba7d154c95561","md5_new":"97a5fb311a4a30e98ae264e8868f9c7d","at":0,"len":44,"b":"2YXZjtmG2ZAg2KfZhNmO2ZHYsNmQ2Yog2YjZjtmH2Y7YqNmO2YfZjyDYp9mE2YTZjtmR2YfZjyDYqtmO2LnZjtin2YTZjtmJINmE2ZDYr9mO2KfZiNmP2K8="},
  {"q":29248,"lesson":2801,"f":"opt","oid":1598371,"md5_old":"c346b5748d0ac22af317a5bd640f9721","md5_new":"94325b08d84d852b1c30c229041071f4","at":0,"len":29,"b":"2YrZj9mI2LPZj9mB2Y8g2LnZjtmE2Y7ZitmS2YfZkCDYp9mE2LPZjtmR2YTZjtin2YXZjw=="},
  {"q":29248,"lesson":2801,"f":"opt","oid":1598372,"md5_old":"754df939c4c8167ee8a9b72381fa7b10","md5_new":"c4401a45a03cdd25d5c21baf40b2c25f","at":0,"len":26,"b":"2LPZj9mE2Y7ZitmS2YXZjtin2YbZjyDYudmO2YTZjtmK2ZLZh9mQINin2YTYs9mO2ZHZhNmO2KfZhdmP"},
  {"q":29248,"lesson":2801,"f":"opt","oid":1598373,"md5_old":"1a7b0ec439316b54ca6afae04ce918a7","md5_new":"8c16649ccc9f28c156cdc1b741247100","at":0,"len":36,"b":"2YrZj9mI2YbZj9iz2Y8g2LnZjtmE2Y7ZitmS2YfZkCDYp9mE2LPZjtmR2YTZjtin2YXZjw=="},
  {"q":29248,"lesson":2801,"f":"ex","oid":null,"md5_old":"92f60bc2067b5e9bb7e5cd567b032b3d","md5_new":"0e50db8b1c58a8463cfb01fcf744dab9","at":11,"len":90,"b":"2K7Zktiq2ZDZhdmPINio2ZDYsNmO2YTZkNmD2Y46IMKr2YjZjtmC2Y7Yp9mS2YTZjiDYqtmO2LnZjtin2ZLZhNmO2YnZkjog77S/2YjZjtmI2Y7Zh9mO2KjbodmG2Y7YpyDZhNmQ2K/Zjtin2YjZj9ul2K/ZjiDYs9mP2YTZjtmK26HZhdmO2bDZhtmO25og2YbZkNi526HZhdmOINmx2YTbodi52Y7YqNuh2K/ZjyDYpdmQ2YbZkdmO2YfZj9ul2ZMg2KPZjtmI2ZHZjtin2KjZjO+0vsK7"},
  {"q":29249,"lesson":2801,"f":"opt","oid":1598374,"md5_old":"b319b06032c7b9df40dc616cc0386133","md5_new":"12da48d9b08aca71da74d16588915c39","at":0,"len":22,"b":"2YXZj9mE2ZLZg9mPINiz2Y/ZhNmO2YrZktmF2Y7Yp9mG2Y4="},
  {"q":29249,"lesson":2801,"f":"bank","oid":null,"k":"1","md5_old":"1a25a05c51964b6718265798c6535304","md5_new":"55c02941a1af8f7339781e237c55bb51","at":0,"len":35,"b":"2YHZkNmK2YfZkCDZhtmQ2LnZjtmF2Ywg2YPZjtir2ZDZitix2Y7YqdmMINmF2ZDZhtmSINix2Y7YqNmQ2ZHZh9mQ"},
  {"q":29249,"lesson":2801,"f":"ex","oid":null,"md5_old":"5421e756fdc78ad19aa22f5faa0e5d8b","md5_new":"e196fac63a6dc224655d3d912f3459a9","at":20,"len":269,"b":"2KPZjtmG2ZLYudmO2YXZjiDYp9mS2YTZhNmO2ZHZgNmH2Y8g2LnZjtmE2Y7ZidmSINiz2Y/ZhNmO2YrZktmF2Y7Yp9mS2YbZjiDYqNmQ2YbZkNi52Y7ZhdmNINmD2Y7Yq9mQ2YrZktix2Y7YqdmNINmB2ZDZitmSINmF2Y/ZhNmS2YPZkNmH2ZAuwrvYjCDZiNmOwqvYo9mO2LPZjtin2ZLZhNmOINmE2Y7Zh9mPINin2YTZhtmP2ZHYrdmO2KfZktiz2Y4g2YPZjtin2ZLZhNmF2Y7Yp9mS2KHZkCDZhNmQ2YrZjtio2ZLZhtmQ2YrZjiDZhdmO2K3Zjtin2ZLYsdmQ2YrZktio2Y4g2KzZjtmF2ZDZitmS2YTZjtip2Ysg2YXZj9it2ZLZg9mO2YXZjtip2YsuwrvYjCDZiNmOwqvZgtmO2KfZktmE2Y4g2KfZktmE2YTZjtmR2YDZh9mPINiq2Y7YudmO2KfZktmE2Y7ZidmSOiDvtL/Zsdi526HZhdmO2YTZj9mI2ZPYp9mSINih2Y7Yp9mE2Y4g2K/Zjtin2YjZj9ul2K/ZjiDYtNmP2YPbodix2ZfYp9uaINmI2Y7ZgtmO2YTZkNmK2YTZniDZhdmR2ZDZhtuhINi52ZDYqNmO2KfYr9mQ2YrZjiDZsdmE2LTZkdmO2YPZj9mI2LHZj++0vsK7"},
  {"q":29277,"lesson":2804,"f":"stem","oid":null,"md5_old":"9588cf298a2d67afeb53746cef639bdb","md5_new":"7b8c428993722bc64922cc4e783b3bbb","at":0,"len":113,"b":"2KXZkNmE2Y7Yp9mF2Y4g2K/Zjti52Y7YpyDZitmP2YjZhtmP2LPZjyDYudmO2YTZjtmK2ZLZh9mQINin2YTYs9mO2ZHZhNmO2KfZhdmPINmC2Y7ZiNmS2YXZjtmH2Y8g2KjZjti52ZLYr9mOINij2Y7ZhtmSINi52Y7Yp9iv2Y4g2KXZkNmE2Y7ZitmS2YfZkNmF2ZI="},
  {"q":29277,"lesson":2804,"f":"opt","oid":1598458,"md5_old":"6f38398f52edb36464941ef6de656d16","md5_new":"2a0605869b45957eb2b6d489fda2a7e6","at":0,"len":23,"b":"2KXZkNmE2Y7ZiSDYp9mE2KXZkNmK2YXZjtin2YbZkA=="},
  {"q":29277,"lesson":2804,"f":"opt","oid":1598459,"md5_old":"b8cc0d1b4c8a22cd3f702b21a07f8893","md5_new":"fcfbdc27d4a5688d78561ff08e558ffa","at":0,"len":21,"b":"2KXZkNmE2Y7ZiSDYp9mE2KrZkNmR2KzZjtin2LHZjtip2ZAg2YHZkNmKINin2YTYqNmO2K3Zktix2ZA="},
  {"q":29277,"lesson":2804,"f":"opt","oid":1598460,"md5_old":"780f96b60987725f8b0b76e89d72ed1e","md5_new":"ae5cd4cfe62f25c08639b95fc602af33","at":0,"len":22,"b":"2KXZkNmE2Y7ZiSDYp9mE2LHZjtmR2K3ZkNmK2YTZkCDYudmO2YbZkiDYqNmO2YTZktiv2Y7YqtmQ2YfZkNmF2ZI="},
  {"q":29277,"lesson":2804,"f":"ex","oid":null,"md5_old":"415f8a87751c8e253a6cc78e9d246ef4","md5_new":"d16988ca2d9ea2bedd2f965bd0867775","at":11,"len":104,"b":"2K7Zktiq2ZDZhdmPINio2ZDYsNmO2YTZkNmD2Y46IMKr2LnZjtin2ZLYr9mOINmK2Y/ZiNmS2YbZj9iz2Y8g2KXZkNmE2Y7ZidmSINmC2Y7ZiNmS2YXZkNmH2ZAg2YrZjtiv2ZLYudmP2YjZktmH2Y/ZhdmSINil2ZDZhNmO2YnZkiDYp9mS2YTYpdmQ2YrZktmF2Y7Yp9mS2YbZkC7Cuw=="},
  {"q":29279,"lesson":2804,"f":"opt","oid":1598466,"md5_old":"12697dfbf7eb1bc23581f2fedf3e1155","md5_new":"b61d6fa28f1561edd5b155847828808a","at":23,"len":44,"b":"2KPZjtmG2ZIg2YrZjtmC2ZLYsNmQ2YHZjtmH2Y8="},
  {"q":29279,"lesson":2804,"f":"ex","oid":null,"md5_old":"b4878d8ac0c7aacb8a165c621909d3eb","md5_new":"33f1974e1b548b8165a5fd8315f1c683","at":119,"len":63,"b":"wrs="},
  {"q":29280,"lesson":2804,"f":"opt","oid":1598468,"md5_old":"9bde3936fd94f93a356bb09bff545d82","md5_new":"94dd6bfe23525e8d3760118709df948a","at":47,"len":36,"b":"2KPZjtmF2ZLYsdmPINin2YTZhNmO2ZHZh9mQINin2YTYrdmP2YjYqtmOINij2Y7ZhtmSINmK2Y7ZgtmS2LDZkNmB2Y7Zh9mP"},
  {"q":29280,"lesson":2804,"f":"ex","oid":null,"md5_old":"d48418987f7cda07a92c2420ac48a969","md5_new":"93ab73de9596a6a3074366e0633fe82b","at":276,"len":59,"b":"2LPZjtmF2ZDYudmOINin2ZLZhNmE2Y7ZkdmH2Y8g2K/Zj9i52Y7Yp9mS2KHZjtmH2Y8g2KfZktmE2ZLYrtmO2KfZktmE2ZDYtdmOINmB2Y7Yo9mO2YXZjtix2Y4g2KfZktmE2ZLYrdmP2YjZktiq2Y4g2KPZjtmG2ZIg2YrZjtmC2ZLYsNmQ2YHZjtmH2Y8="},
  {"q":29281,"lesson":2804,"f":"stem","oid":null,"md5_old":"92b7f3b15e5b56e4f8570de161ce8ea4","md5_new":"f27446b4804098b10923483d16620024","at":0,"len":98,"b":"2LnZjtmE2Y7Yp9mF2Y4g2YrZjtiv2Y/ZhNmP2ZEg2YLZjtmI2ZLZhNmP2YfZjyDYqtmO2LnZjtin2YTZjtmJINmB2ZDZiiDYrtmO2KjZjtix2ZAg2YrZj9mI2YbZj9iz2Y46IO+0v9mI2Y7Zg9mO2LDZjtmw2YTZkNmD2Y4g2YbZj9mA26jYrNmQ2Yog2bHZhNuh2YXZj9ik26HZhdmQ2YbZkNmK2YbZju+0vg=="},
  {"q":29281,"lesson":2804,"f":"opt","oid":1598470,"md5_old":"6898ff8072e808e59ee5e932fa8f1a0e","md5_new":"960ee28addf297557e3564cb073216db","at":0,"len":50,"b":"2LnZjtmE2Y7ZiSDYo9mO2YbZjtmRINin2YTYr9mP2ZHYudmO2KfYodmOINmE2Y7YpyDZitmO2YbZktmB2Y7YudmPINmB2ZDZiiDYp9mE2LTZjtmR2K/Zjtin2KbZkNiv2ZA="},
  {"q":29281,"lesson":2804,"f":"opt","oid":1598471,"md5_old":"ee62e7f1bd5fc2f0ef7fa8c7f46af042","md5_new":"41c5f4a8164f1b5e473da8b003c7f895","at":0,"len":42,"b":"2LnZjtmE2Y7ZiSDYo9mO2YbZjtmRINin2YTZhtmO2ZHYrNmO2KfYqdmOINmD2Y7Yp9mG2Y7YqtmSINmE2ZDZitmP2YjZhtmP2LPZjiDZiNmO2K3Zktiv2Y7Zh9mP"},
  {"q":29281,"lesson":2804,"f":"opt","oid":1598472,"md5_old":"ef2b4950be1786556939dbc031a6c727","md5_new":"69fc6a5b0cd5c6232a6cdf4d2580f416","at":0,"len":46,"b":"2LnZjtmE2Y7ZiSDYo9mO2YbZjtmRINin2YTZhNmO2ZHZh9mOINmK2Y/ZhtmS2YLZkNiw2Y8g2LnZkNio2Y7Yp9iv2Y7Zh9mPINin2YTZhdmP2KTZktmF2ZDZhtmQ2YrZhtmOINmD2Y7ZhdmO2Kcg2KPZjtmG2ZLZgtmO2LDZjiDZitmP2YjZhtmP2LPZjg=="},
  {"q":29281,"lesson":2804,"f":"ex","oid":null,"md5_old":"f92ae2eb896a024cccd75318a57acd8c","md5_new":"091fe700d8f37eaf5987a12eb0ea6b60","at":0,"len":115,"b":"2K7Zj9iq2ZDZhdmOINiu2Y7YqNmO2LHZjyDZhtmO2KzZjtin2KrZkNmH2ZAg2KjZkNmC2Y7ZiNmS2YTZkNmH2ZA6IMKr2YLZjtin2ZLZhNmOINin2ZLZhNmE2Y7ZkdmH2Y8g2KrZjti52Y7Yp9mS2YTZjtmJ2ZI6IO+0v9mB2Y7Zsdiz26HYqtmO2KzZjtio26HZhtmO2Kcg2YTZjtmH2Y/bpSDZiNmO2YbZjtis2ZHZjtmK26HZhtmO2bDZh9mPINmF2ZDZhtmOINmx2YTbodi62Y7ZhdmR2ZDbmiDZiNmO2YPZjtiw2Y7ZsNmE2ZDZg9mOINmG2Y/ZgNuo2KzZkNmKINmx2YTbodmF2Y/YpNuh2YXZkNmG2ZDZitmG2Y7vtL7Cuw=="}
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
  raise notice '401 · الجزء 1: كُتب % كتاباً (ومن قبل %) · و% حقلاً في الأسئلة (ومن قبل %)', nb, sb, nq, sq;
end $do$;

-- ── الجزء 2 من 2: الكتب 2807 · 2809 · 2942 · 3130 ──
do $do$
declare
  r record; e record; b text; nb int := 0; sb int := 0; nq int := 0; sq int := 0; v_bad text;
  v_ids constant bigint[] := array[2807,2809,2942,3130];
  v_qids constant bigint[] := array[29307,29309,29329,29330,29331,30416,30418]::bigint[];
  v_ok constant text[] := array['21c69d8ec0179d4e02f6edbe65677a49','7d0d81ede0ffe3596b00e6a96bc070cf'];
begin
  if exists (select 1 from items i join questions x on x.quiz_id = i.quiz_id and x.retired_at is null
              where i.lesson_id = any(v_ids) and x.kind in ('sentence','judge')) then
    raise exception 'في أحد الكتب سؤالُ ضغطٍ أو حكم — لا يُكتب شيء'; end if;
  if exists (select 1 from answers a where a.question_id = any(v_qids)) then
    raise exception 'على سؤالٍ يُعدَّل إجاباتٌ — لا يُكتب شيء'; end if;
  if (select count(*) from questions x where x.id = any(v_qids) and x.retired_at is null) <> cardinality(v_qids) then
    raise exception 'سؤالٌ يُعدَّل لا يوجد أو متقاعد — لا يُكتب شيء'; end if;

  for r in select * from jsonb_to_recordset($kf$[
  {"item":5627,"lesson":2807,"md5_old":"11fcc26789bfc9c62f08a2bd02114a0e","md5_new":"85f8bbae11e51c36cf391e3b9b1a09bc","edits":[{"at":666,"len":110,"b":""}]},
  {"item":5629,"lesson":2809,"md5_old":"0edb1392c1b64df4d33ea8830d90a593","md5_new":"ace59e490fdf360c9cb1650e798b641f","edits":[{"at":587,"len":248,"b":""}]},
  {"item":5910,"lesson":2942,"md5_old":"a20a9879f383d9bf818c35ec74d5e299","md5_new":"7c3ee9c00c4f4e49ceee12a4dcd803ad","edits":[{"at":449,"len":76,"b":""},{"at":795,"len":71,"b":""}]},
  {"item":6287,"lesson":3130,"md5_old":"aac5ca31ac5fcf0453d7547fbc41525a","md5_new":"1621acbec0c091ca4e43f032854e2116","edits":[{"at":1060,"len":178,"b":""}]}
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
  {"q":29307,"lesson":2807,"f":"stem","oid":null,"md5_old":"8493eb51df3990c311fabd1383fb7f39","md5_new":"30873317f3dcc041fcc4db675118b55e","at":0,"len":59,"b":"2KjZkNmF2Y4g2LfZjtmF2ZLYo9mO2YbZjiDYp9mE2YXZjtmE2Y7Zg9mPINmH2Y7Yp9is2Y7YsdmO"},
  {"q":29307,"lesson":2807,"f":"opt","oid":1598548,"md5_old":"4a436ddae27243f79e27c2a0bf0e3fcd","md5_new":"dd848252cd44138ea05380e55da5ade1","at":0,"len":32,"b":"2KjZkNij2Y7ZhtmO2ZEg2YLZjtin2YHZkNmE2Y7YqdmLINiz2Y7YqtmO2K3ZktmF2ZDZhNmP2YfZj9mF2ZIg2KXZkNmE2Y7ZiSDYqNmQ2YTZjtin2K/ZjSDYo9mP2K7Zktix2Y7ZiQ=="},
  {"q":29307,"lesson":2807,"f":"opt","oid":1598549,"md5_old":"2a7ec2798200f5f68126cfe5a0606a11","md5_new":"9fd5e1961d75aaa9792f0bca16d06238","at":0,"len":27,"b":"2KjZkNij2Y7ZhNmO2ZHYpyDZitmO2K7Zjtin2YHZj9mI2Kcg2KfZhNi22Y7ZkdmK2ZLYudmO2Kk="},
  {"q":29307,"lesson":2807,"f":"opt","oid":1598550,"md5_old":"f87a8d4765b999f16fa5e2a5c15fabe8","md5_new":"1239714f823810430e185b7f624bc9cb","at":0,"len":28,"b":"2KjZkNij2Y7ZhtmO2ZEg2KfZhNmF2Y7Yt9mO2LHZjiDYs9mO2YrZjtmG2ZLYstmQ2YTZjyDYudmO2YTZjtmJINin2YTZiNmO2KfYr9mQ2Yog2YLZjtix2ZDZitio2YvYpw=="},
  {"q":29307,"lesson":2807,"f":"ex","oid":null,"md5_old":"2338fcc6c61b7395ce67498a21aa8818","md5_new":"61ac0381a42e95c22e8682536a398002","at":0,"len":123,"b":"2KzZjtin2KHZjiDZgdmQ2Yog2KfZhNmG2Y7Zkdi12ZDZkTogwqvZgdmO2YLZjtin2ZLZhNmOINmE2Y7Zh9mO2KfZkiDYp9mS2YTZktmF2Y7ZhNmO2YPZjzog2YTZjtin2ZIg2KrZjtiu2Y7Yp9mS2YHZj9mI2ZLYpyDYp9mS2YTZkti22Y7ZkdmK2ZLYudmO2KnZjtiMINmB2Y7YpdmQ2YbZjtmRINmH2Y7Yp9mSINmH2Y/ZhtmO2KfZkiDYqNmO2YrZktiq2Y4g2KfZktmE2YTZjtmR2YDZh9mQ2Iwg2YrZjtio2ZLZhtmQ2YrZkiDZh9mO2LDZjtin2ZIg2KfZktmE2ZLYutmP2YTZjtin2ZLZhdmPINmI2Y7Yo9mO2KjZj9mI2ZLZh9mP2Iwg2YjZjtil2ZDZhtmO2ZEg2KfZktmE2YTZjtmR2YDZh9mOINmE2Y7Yp9mSINmK2Y/YttmQ2YrZkti52Y8g2KPZjtmH2ZLZhNmO2YfZj8K7"},
  {"q":29309,"lesson":2807,"f":"opt","oid":1598556,"md5_old":"06182b52e430ec06af721a1fac95053d","md5_new":"512c7714d0385cb379c26471ad721d00","at":0,"len":55,"b":"2LfZjtmF2ZLYo9mO2YbZjtip2Y8g2KfZhNmF2Y7ZhNmO2YPZkCDZhNmQ2YfZjtin2KzZjtix2Y4="},
  {"q":29309,"lesson":2807,"f":"ex","oid":null,"md5_old":"3b543f3d298aab59d6efdec3ba9263d6","md5_new":"377ec019faf51f07e56a149424f3a33a","at":200,"len":38,"b":"2YHZjtmC2Y7Yp9mS2YTZjiDZhNmO2YfZjtin2ZIg2KfZktmE2ZLZhdmO2YTZjtmD2Y86INmE2Y7Yp9mSINiq2Y7YrtmO2KfZktmB2Y/ZiNmS2Kcg2KfZktmE2ZLYttmO2ZHZitmS2LnZjtip2Y4="},
  {"q":29329,"lesson":2809,"f":"stem","oid":null,"md5_old":"0599df9ac14cc47f5c280ae9e4c052b0","md5_new":"38fcb8bdc260e2032ae89c2a35ff4be8","at":59,"len":9,"b":""},
  {"q":29330,"lesson":2809,"f":"opt","oid":1598619,"md5_old":"75176c81d202d8694cb23104d5d72fdb","md5_new":"89c749c365970f1e022da0e65fd685e2","at":0,"len":80,"b":"2LnZjtmI2ZLYr9mO2KnZjyDZitmP2YjZhtmP2LPZjiDYpdmQ2YTZjtmJINmC2Y7ZiNmS2YXZkNmH2ZAg2YjZjtmH2ZDYr9mO2KfZitmO2KnZjyDYp9mE2YTZjtmR2YfZkCDZhNmO2YfZj9mF2ZI="},
  {"q":29330,"lesson":2809,"f":"ex","oid":null,"md5_old":"550b82a771222e36695bc6da8067849f","md5_new":"4c5ce3c207cd18a73c918818d81d66f3","at":211,"len":76,"b":"2LnZjtin2ZLYr9mOINmK2Y/ZiNmS2YbZj9iz2Y8g2KXZkNmE2Y7ZidmSINmC2Y7ZiNmS2YXZkNmH2ZAg2YHZjtmH2Y7Yr9mO2KfZktmH2Y/ZhdmPINin2ZLZhNmE2Y7ZkdmH2Y8g2KzZjtmF2ZDZitmS2LnZi9in2ZIg2KXZkNmE2Y7ZidmSINin2YTYpdmQ2YrZktmF2Y7Yp9mS2YbZkA=="},
  {"q":29331,"lesson":2809,"f":"ex","oid":null,"md5_old":"4d3017672013c9e82153d8c097c09460","md5_new":"8c473d40a346133f959db1e7e9fa640f","at":0,"len":275,"b":"2YPZjtin2YbZjiDZitmO2LDZktmD2Y/YsdmPINix2Y7YqNmO2ZHZh9mPINmI2Y7ZitmP2LPZjtio2ZDZkdit2Y/Zh9mPOiDCq9i52Y7Yp9mS2LTZjiDZitmP2YjZktmG2Y/Ys9mPINmB2ZDZitmSINi42Y/ZhNmP2YXZjtin2ZLYqtmQINio2Y7Yt9mS2YbZkCDYp9mS2YTZktit2Y/ZiNmS2KrZkCDZitmO2LDZktmD2Y/YsdmPINix2Y7YqNmO2ZHZh9mPLsK7IMKr2YLZjtin2ZLZhNmOINin2ZLZhNmE2Y7ZkdmH2Y8g2KrZjti52Y7Yp9mS2YTZjtmJ2ZIg2LnZjtmG2ZIg2YrZj9mI2ZLZhtmP2LPZjjog77S/2YHZjtmG2Y7Yp9iv2Y7ZidmwINmB2ZDZiiDZsdmE2LjZkdmP2YTZj9mF2Y7ZsNiq2ZAg2KPZjtmGINmE2ZHZjtin2ZMg2KXZkNmE2Y7ZsNmH2Y4g2KXZkNmE2ZHZjtin2ZMg2KPZjtmG2KrZjiDYs9mP2Kjbodit2Y7ZsNmG2Y7Zg9mOINil2ZDZhtmR2ZDZiiDZg9mP2YbYqtmPINmF2ZDZhtmOINmx2YTYuNmR2Y7ZsNmE2ZDZhdmQ2YrZhtmO77S+wrsg2KvZj9mF2Y7ZkSDCq9i52Y7Yp9mS2K/ZjiDZitmP2YjZktmG2Y/Ys9mPINil2ZDZhNmO2YnZkiDZgtmO2YjZktmF2ZDZh9mQwrs="},
  {"q":30416,"lesson":2942,"f":"stem","oid":null,"md5_old":"15db3e96110680f35d75cad0ef655885","md5_new":"c3716c4824aaa9fa526816a4e1114575","at":16,"len":46,"b":"2KrZjtit2ZLYsNmQ2YrYsdmPINin2YTZhtmO2ZHZhdmS2YTZjtip2ZAg2YTZkNmC2Y7ZiNmS2YXZkNmH2Y7Ypw=="},
  {"q":30416,"lesson":2942,"f":"ex","oid":null,"md5_old":"f8658baee8deeaabaf374493caf00ab3","md5_new":"b78efda67711e7eda33ebbc691ddc0a3","at":102,"len":75,"b":""},
  {"q":30418,"lesson":2942,"f":"opt","oid":1602019,"md5_old":"3246f6d474ea94b9039c172dd781e746","md5_new":"78b725137aa07ca42bd1854da85efb26","at":43,"len":14,"b":""},
  {"q":30418,"lesson":2942,"f":"ex","oid":null,"md5_old":"8465d1084ddf598350307352cb30a1b7","md5_new":"0b4b055bd119458e9e09f8ae4f1ae860","at":209,"len":11,"b":"2K/Zj9i52Y7Yp9im2ZDZh9mQINix2Y7YqNmO2ZHZh9mP"}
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
  raise notice '401 · الجزء 2: كُتب % كتاباً (ومن قبل %) · و% حقلاً في الأسئلة (ومن قبل %)', nb, sb, nq, sq;
end $do$;

-- ── الحارسُ العامّ: الكتبُ كلُّها بعد الأجزاء ──
do $do$
declare v_bad text;
  v_ids constant bigint[] := array[2760,2800,2801,2804,2807,2809,2942,3130];
  v_ok constant text[] := array['7d0d81ede0ffe3596b00e6a96bc070cf','b3dd647ff45ccf928d115a1e78f1d857','8f3a200d95b84c7adee7d06c693785e3','21c69d8ec0179d4e02f6edbe65677a49','8cbb9bc8f165c2202a69de3440e41bf9','2566ac07e25cb99ff395cdc0a15fd2ac','2731c9403f39e1e410da55add4c7acf0','ba28bd2f7c0dd56e3f6358129867137f'];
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
  raise notice '401 · الحارسُ العامّ مرّ على % كتاباً', cardinality(v_ids);
end $do$;

insert into public.sql_log (n, title, applied_at)
values ('401', 'حذفُ ما عليه ملاحظاتٌ في ثمانية كتب: زمزمُ على خلاف البخاري، ويونسُ على خلاف «وهو سقيم»، وعلّةُ شجرة اليقطين بلا نصّ، ونثرٌ يكاد يطابق الآية، وأخطاءٌ في الطريق — والأسئلةُ تتبع الكتاب', now())
on conflict (n) do update set applied_at = now();
