/* ══════════════════════════════════════════════════════════
   392 · الآياتُ الثماني عشرة التي رُوجعت بالعين بنصّ مجمع الملك فهد — رسمٌ ١٥ وتصحيحٌ ٣، وكلُّ نصٍّ ببصمته

   لماذا: قرارُ المالك (ع٩ · ٦ ديسمبر): «نعم اكتبها من المصحف مباشرة» — الثماني عشرة التي تركها `391` للمراجعة بالعين.
   قُرئت كلمةً كلمة: 15 الفرقُ فيها رسمٌ عثمانيٌّ وحده (الكلماتُ كلماتُ المصحف بترتيبها وحدودها)،
   و3 لفظُها غيرُ لفظ الآية فتُصحَّح: 2740 (سقط «مِن لَّدُنكَ» و«طَيِّبَةً») · 2946 («قَالُوا» ⇐ «قَالَ») ·
   3121 («ٱلۡكَيۡلَ» ⇐ «ٱلۡمِكۡيَالَ» — هود ٨٥ قولُ شعيب). ما بين القوسين وحده، والإحالةُ وما خارجهما بحرفه.
   ولّدته: tools/arabic_library_quran_reviewed.mjs --sql (القراراتُ مكتوبةٌ فيه صراحةً · براهينُه · 2026-12-06)

   🔒 حارسان لكلّ نصّ: بصمتُه (md5) = بصمتُه يومَ التجربة، وإلّا رُفع استثناءٌ فلا يُكتب شيء — وبصمةُ الناتج = ما قِيس.
   ♻️ يُعاد تشغيلُه: نصٌّ بصمتُه بصمةُ الناتج يُتجاوز.
   🔤 والآياتُ في JSON بـbase64 (بايتاتُ UTF-8): توحيدُ يونيكود (NFC) في قناةٍ يمرّ بها الملفّ يقلب ترتيبَ الشدّة والكسرة في نصّ المجمع
      ويجمع «ا ٓ» في «آ» — فيُحفظ النصُّ بترتيبه حرفاً بحرف (ردّ الحارسُ أوّلَ تشغيلٍ بهذا السبب، ولم يُكتب شيء).
   أثرُه، مقيساً قبله: لا مقطعَ صوتيّاً يبطل (voice_clips صفر) · لا quran_refs · ومشغّلاتُ items لا تختم اللقطةَ للنصّ
   (library_stamp_touch) · وlibrary_items_sync يعرض مقاطعَ الاختبار على حارسها فلا يتغيّر منها شيء.
   ══════════════════════════════════════════════════════════ */

do $do$
declare r record; e record; b text; done int := 0; skip int := 0;
begin
  for r in select * from jsonb_to_recordset($kf$[
  {"item":5342,"lesson":2740,"md5_old":"7047c98685f8d0ca66d3310624c5dfaa","md5_new":"9881eaf98b3f03903dff560ba586d6bf","edits":[{"at":46,"len":29,"b":"77S/2LHZjtio2ZHZkCDZh9mO2KjboSDZhNmQ2Yog2YXZkNmGINmE2ZHZjtiv2Y/ZhtmD2Y4g2LDZj9ix2ZHZkNmK2ZHZjtip2Zcg2LfZjtmK2ZHZkNio2Y7YqdmL25bvtL4="}]},
  {"item":5347,"lesson":2745,"md5_old":"52f3ca10f3b4ed577ce34c06493b1792","md5_new":"1b79fd7001a7f0a97e7c180ddd40d709","edits":[{"at":225,"len":29,"b":"77S/2KjZkNiz26HZhdmQINmx2YTZhNmR2Y7Zh9mQINmF2Y7YrNuh2LHZnNmJ2bDZh9mO2KfvtL4="}]},
  {"item":5395,"lesson":2756,"md5_old":"5f24d1a0a58240c92358f274fd8071d3","md5_new":"9073fca09491fec176929276a9a9b108","edits":[{"at":249,"len":73,"b":"77S/2YjZjtil2ZDYsNuhINmK2Y7Ysduh2YHZjti52Y8g2KXZkNio26HYsdmO2bDZh9mQ2YDbp9mF2Y8g2bHZhNuh2YLZjtmI2Y7Yp9i52ZDYr9mOINmF2ZDZhtmOINmx2YTbodio2Y7Zituh2KrZkCDZiNmO2KXZkNiz26HZhdmO2bDYudmQ2YrZhNmP77S+"}]},
  {"item":5472,"lesson":2771,"md5_old":"5216617ddba91f72f7bfad438ce95967","md5_new":"44593604eef2d5f02f6453e8a55617df","edits":[{"at":208,"len":45,"b":"77S/2KPZjtmD26HYsdmQ2YXZkNmKINmF2Y7Yq9uh2YjZjtmJ2bDZh9mPINi52Y7Ys9mO2YnZsNmTINij2Y7ZhiDZitmO2YbZgdmO2LnZjtmG2Y7Yp9mT77S+"}]},
  {"item":5473,"lesson":2772,"md5_old":"629cff09f6cf98acc7a9492fd54413af","md5_new":"8631bd51a70fba936b36259453a1d41a","edits":[{"at":285,"len":44,"b":"77S/2YTZjtinINiq2Y7Zgtuh2LXZj9i126Eg2LHZj9ih26HZitmO2KfZg9mOINi52Y7ZhNmO2YnZsNmTINil2ZDYrtuh2YjZjtiq2ZDZg9mO77S+"}]},
  {"item":5630,"lesson":2810,"md5_old":"c1882568f65f6d0297f681366510e2fe","md5_new":"e9950b908557095d0aa73cc28759dba6","edits":[{"at":546,"len":30,"b":"77S/2YLZjtiv26Eg2LXZjtiv2ZHZjtmC26HYqtmOINmx2YTYsdmR2Y/Yoduh2YrZjtin2ZPbmu+0vg=="}]},
  {"item":5632,"lesson":2812,"md5_old":"ee5534598ab852bda9fd69b3e1612cd5","md5_new":"c14996bdd4bef163549997019f1c9a56","edits":[{"at":602,"len":46,"b":"77S/2YLZj9mE26HZhtmO2Kcg2YTZjtmH2Y/ZhduhINmD2Y/ZiNmG2Y/ZiNin2ZIg2YLZkNix2Y7Yr9mO2KnZiyDYrtmO2bDYs9mQ2YDZlNmQ2YrZhtmO77S+"}]},
  {"item":5637,"lesson":2817,"md5_old":"ed7b19f1eebcaca6481e574292b9d8f2","md5_new":"f8eecf19a86b86cc245b7d0af1c01897","edits":[{"at":174,"len":70,"b":"77S/2KXZkNiw26Eg2LHZjtih2Y7YpyDZhtmO2KfYsdmX2Kcg2YHZjtmC2Y7Yp9mE2Y4g2YTZkNij2Y7Zh9uh2YTZkNmH2ZAg2bHZhduh2YPZj9ir2Y/ZiNmT2KfZkiDYpdmQ2YbZkdmQ2YrZkyDYodmO2KfZhtmO2LPbodiq2Y8g2YbZjtin2LHZl9in77S+"}]},
  {"item":5643,"lesson":2823,"md5_old":"0ad7c3fdceeea5a00cf5d5d732050f1e","md5_new":"44453a6bb11fa724cd1a17e3ed138f49","edits":[{"at":461,"len":66,"b":"77S/2KXZkNmG2ZHZkNmKINi52Y7YqNuh2K/ZjyDZsdmE2YTZkdmO2YfZkCDYodmO2KfYqtmO2YnZsNmG2ZDZitmOINmx2YTbodmD2ZDYqtmO2bDYqNmOINmI2Y7YrNmO2LnZjtmE2Y7ZhtmQ2Yog2YbZjtio2ZDZitmR2ZfYp++0vg=="}]},
  {"item":5644,"lesson":2824,"md5_old":"121bd2f10341e412d1193d204dda49ae","md5_new":"5e47d6dcff26e13da14713b54942707b","edits":[{"at":916,"len":55,"b":"77S/2YrZjtmw2KjZj9mG2Y7ZitmR2Y4g2YTZjtinINiq2Y7Zgtuh2LXZj9i126Eg2LHZj9ih26HZitmO2KfZg9mOINi52Y7ZhNmO2YnZsNmTINil2ZDYrtuh2YjZjtiq2ZDZg9mO77S+"}]},
  {"item":5645,"lesson":2825,"md5_old":"70f4684101dde9c591226ef203ca88b8","md5_new":"b038a35d4b5f4426660333376bcf2697","edits":[{"at":784,"len":33,"b":"77S/2YjZjtij2Y7ZgtmQ2YXZkCDZsdmE2LXZkdmO2YTZjtmI2bDYqdmOINmE2ZDYsNmQ2YPbodix2ZDZitmT77S+"}]},
  {"item":5914,"lesson":2946,"md5_old":"599d8081ed79dd47a11996bff5bb6cf0","md5_new":"c7f39f5e963667479a03ad0d9089200d","edits":[{"at":1007,"len":39,"b":"77S/2YLZjtin2YTZjiDZitmO2bDYqNmP2LTbodix2Y7ZidmwINmH2Y7ZsNiw2Y7YpyDYutmP2YTZjtmw2YXZntua77S+"}]},
  {"item":6277,"lesson":3120,"md5_old":"24aa0f542109467ec56f6ec391a5cbfe","md5_new":"5357a19765a1c096a507530638bb3690","edits":[{"at":645,"len":96,"b":"77S/2YjZjtis2Y7Yp9mT2KHZjiDZhdmQ2YbboSDYo9mO2YLbodi12Y7YpyDZsdmE26HZhdmO2K/ZkNmK2YbZjtip2ZAg2LHZjtis2Y/ZhNmeINmK2Y7Ys9uh2LnZjtmJ2bAg2YLZjtin2YTZjiDZitmO2bDZgtmO2YjbodmF2ZAg2bHYqtmR2Y7YqNmQ2LnZj9mI2KfZkiDZsdmE26HZhdmP2LHbodiz2Y7ZhNmQ2YrZhtmO77S+"}]},
  {"item":6278,"lesson":3121,"md5_old":"2b32e3ad923032b69f52b3d2cd214276","md5_new":"513f37bc80ee2d1be54cb8d38e926f65","edits":[{"at":206,"len":46,"b":"77S/2KPZjtmI26HZgdmP2YjYp9mSINmx2YTbodmF2ZDZg9uh2YrZjtin2YTZjiDZiNmO2bHZhNuh2YXZkNmK2LLZjtin2YbZjiDYqNmQ2bHZhNuh2YLZkNiz26HYt9mQ25bvtL4="}]},
  {"item":6279,"lesson":3122,"md5_old":"b9d106f18e167f97af76338030b27130","md5_new":"aabef3510a91a4025a51f93f8f05f037","edits":[{"at":703,"len":45,"b":"77S/2YHZjtij2Y7Ys9uh2LHZkCDYqNmQ2KPZjtmH26HZhNmQ2YPZjiDYqNmQ2YLZkNi326HYudmWINmF2ZHZkNmG2Y4g2bHZhNmR2Y7Zituh2YTZkO+0vg=="}]},
  {"item":6282,"lesson":3125,"md5_old":"182f40c2572458990eab021c2c578449","md5_new":"5cdded735b9c29651007daab019cd7da","edits":[{"at":414,"len":93,"b":"77S/2YjZjtis2Y7Yp9mT2KHZjiDZhdmQ2YbboSDYo9mO2YLbodi12Y7YpyDZsdmE26HZhdmO2K/ZkNmK2YbZjtip2ZAg2LHZjtis2Y/ZhNmeINmK2Y7Ys9uh2LnZjtmJ2bAg2YLZjtin2YTZjiDZitmO2bDZgtmO2YjbodmF2ZAg2bHYqtmR2Y7YqNmQ2LnZj9mI2KfZkiDZsdmE26HZhdmP2LHbodiz2Y7ZhNmQ2YrZhtmO77S+"}]},
  {"item":6290,"lesson":3133,"md5_old":"bb6009a8c8c4d44ef2ea6ecd62f4dedc","md5_new":"935e177c3d623d8d92e50f6a52efa568","edits":[{"at":523,"len":53,"b":"77S/2YjZjtmx2Kjbodiq2Y7YutmQINmB2ZDZitmF2Y7Yp9mTINih2Y7Yp9iq2Y7Zidmw2YPZjiDZsdmE2YTZkdmO2YfZjyDZsdmE2K/ZkdmO2KfYsdmOINmx2YTbodij2ZPYrtmQ2LHZjtip2Y7blu+0vg=="}]},
  {"item":6292,"lesson":3135,"md5_old":"f356caf51fbccdc14f58ec43b991429d","md5_new":"42f7845e48fedfd5b4cd03a9e16e49b3","edits":[{"at":280,"len":54,"b":"77S/2YLZjtin2YTZjiDYo9mO2YbZkdmO2YnZsCDZitmP2K3bodmK2ZDbpiDZh9mO2bDYsNmQ2YfZkCDZsdmE2YTZkdmO2YfZjyDYqNmO2Lnbodiv2Y4g2YXZjtmI26HYqtmQ2YfZjtin25bvtL4="}]}
]$kf$::jsonb)
             as x(item bigint, lesson bigint, md5_old text, md5_new text, edits jsonb)
  loop
    select i.body into b from items i where i.id = r.item and i.lesson_id = r.lesson and i.kind = 'text' for update;
    if not found then raise exception 'المادّة % (الدرس %) لا توجد', r.item, r.lesson; end if;
    if md5(b) = r.md5_new then skip := skip + 1; continue; end if;
    if md5(b) is distinct from r.md5_old then
      raise exception 'المادّة % (الدرس %): نصُّها تغيّر منذ التجربة الجافّة — لا يُكتب شيء', r.item, r.lesson;
    end if;
    for e in select (x->>'at')::int as at, (x->>'len')::int as len, convert_from(decode(x->>'b', 'base64'), 'UTF8') as t
               from jsonb_array_elements(r.edits) x order by (x->>'at')::int desc
    loop
      b := overlay(b placing e.t from e.at + 1 for e.len);
    end loop;
    if md5(b) <> r.md5_new then
      raise exception 'المادّة % (الدرس %): الناتجُ غيرُ ما قِيس — لا يُكتب شيء', r.item, r.lesson;
    end if;
    update items set body = b where id = r.item;
    done := done + 1;
  end loop;
  raise notice 'كُتب % نصّاً · وكان مكتوباً من قبل %', done, skip;
end $do$;

insert into public.sql_log (n, title, applied_at)
values ('392', 'الآياتُ الثماني عشرة التي رُوجعت بالعين بنصّ مجمع الملك فهد — رسمٌ ١٥ وتصحيحٌ ٣، وكلُّ نصٍّ ببصمته', now())
on conflict (n) do update set applied_at = now();
