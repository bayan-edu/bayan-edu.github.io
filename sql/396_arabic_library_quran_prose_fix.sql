/* ══════════════════════════════════════════════════════════
   396 · القرآنُ في النثر خارج الأقواس: ما قيل بلفظ آيةٍ يُنقل بنصّ المصحف وإحالته، وما تغيّر معناه في السرد يُصحَّح، والأسئلةُ تتبع الكتاب

   لماذا: طلبُ المالك (ع٩ · ٧ ديسمبر): «أبدأ بفحص ألفاظ القرآن الكريم التي وردت في النثر خارج الأقواس أولا»، ثمّ «نعم».
   ما يُكتب: 17 كتاباً من «مكتبة بيان» العربيّة — القولُ على لسان أحدٍ بلفظ آيةٍ يُنقل بنصّ المصحف بين قوسين
   بإحالته (يبدأ بعد «قال» ويقف على علامة وقف)، والقائلُ قائلُه · والسردُ الذي غيّر معنى الآية أو أُلصقت به كلمةٌ يُصحَّح ·
   و23 حقلاً في 13 سؤالاً تتبع الكتاب (قرار 278): ما يقتبسه الشرحُ في الكتاب بحرفه، وكلُّ آيةٍ بنصّ المجمع.
   ولّدته: tools/arabic_library_quran_prose_fix.mjs --sql (القراراتُ فيه صراحةً · قبل وبعد عُرض على المالك · 2026-12-07)

   1 أجزاءٍ ثمّ حارسٌ عامّ: كلُّ جزءٍ كتبٌ مع أسئلتها في معاملةٍ واحدة — فلا يُرى كتابٌ معدَّلٌ وأسئلتُه قديمة.
   تُرسل الأجزاءُ واحداً واحداً لحجمها، ويُشغَّل الملفُّ كلُّه مرّةً واحدةً إن شئت (فيكون معاملةً واحدة).
   🔒 حرّاس: كلُّ نصٍّ وحقلٍ بصمتُه بصمتُه يومَ التجربة، وبصمةُ الناتج ما قِيس · لا سؤالَ ضغطٍ أو حكمٍ في هذه الكتب ·
      لا إجابةَ على سؤالٍ يُعدَّل · وفي آخر كلّ جزءٍ وفي الحارس العامّ: كلُّ ما يقتبسه شرحٌ بين «» في الكتاب، وكلُّ آيةٍ في
      سؤالٍ نصُّ المجمع (بصمتُها من المسموح)، ولا نسخةَ قديمةً في مقطع — وإلّا لا يُكتب شيءٌ من ذلك الجزء.
   ♻️ يُعاد تشغيلُه: ما بصمتُه بصمةُ الناتج يُتجاوز.
   🔤 النصوصُ بـbase64: توحيدُ يونيكود في قناةٍ يمرّ بها الملفّ يقلب ترتيبَ الحركات في نصّ المجمع.
   ══════════════════════════════════════════════════════════ */

-- ── الجزء 1 من 1: الكتب 2738 · 2739 · 2748 · 2767 · 2801 · 2802 · 2803 · 2810 · 2813 · 2825 · 2945 · 3119 · 3121 · 3122 · 3128 · 3129 · 3133 ──
do $do$
declare
  r record; e record; b text; nb int := 0; sb int := 0; nq int := 0; sq int := 0; v_bad text;
  v_ids constant bigint[] := array[2738,2739,2748,2767,2801,2802,2803,2810,2813,2825,2945,3119,3121,3122,3128,3129,3133];
  v_qids constant bigint[] := array[28662,28665,28666,28707,28899,29248,29249,29267,29338,29602,29603,29664,30432]::bigint[];
  v_ok constant text[] := array['cb32eeaa4357819f50060f463412140e','708c268b54d1a1c73d27828230cffd87','11dd532df1db3769aa80f28c0a52ede9','799e05fe65dbc4ff15bdfe1c1c659f95','88f8fcec449190602aae33cf5a698d04','316e277288b2ab07f3241b9c6c4d5758','ac71ef17ebfe171ef2f1b1760768d24e','2eaca971de48d28ed080a62155d130e5','8fc14e2fe73ffc43a118d86722fa9792','97f0f81d353d7695863d783dc15606ed','b039d43a5bc26262fe9be767a0610eea','a467beb08b92f6f382b1ca2b0e1b2882','f0b2a8854d7b1ff8f22628ac5dcfaf6c','d83fbf2aadc75fde91db947fb044c706','8899e8bee776c7e217567f575cae161a','765d6882cb40c2ac7a76d60abebff601','229b7e2b5639eef34e18ab6fdea5b68f'];
begin
  if exists (select 1 from items i join questions x on x.quiz_id = i.quiz_id and x.retired_at is null
              where i.lesson_id = any(v_ids) and x.kind in ('sentence','judge')) then
    raise exception 'في أحد الكتب سؤالُ ضغطٍ أو حكم — لا يُكتب شيء'; end if;
  if exists (select 1 from answers a where a.question_id = any(v_qids)) then
    raise exception 'على سؤالٍ يُعدَّل إجاباتٌ — لا يُكتب شيء'; end if;
  if (select count(*) from questions x where x.id = any(v_qids) and x.retired_at is null) <> cardinality(v_qids) then
    raise exception 'سؤالٌ يُعدَّل لا يوجد أو متقاعد — لا يُكتب شيء'; end if;

  for r in select * from jsonb_to_recordset($kf$[
  {"item":5340,"lesson":2738,"md5_old":"9c9d4df593af9699ba33c74707b65831","md5_new":"d6e973cd52de9f83844dde33618a4e12","edits":[{"at":124,"len":5,"b":"2KrZjtmD2Y7ZhNmO2ZHZhQ=="}]},
  {"item":5341,"lesson":2739,"md5_old":"a320c5c8a9621684b531947da317ebe7","md5_new":"c029338e3c8b8d90ad9af160298c504c","edits":[{"at":206,"len":31,"b":"77S/2LPZj9io26HYrdmO2bDZhtmO2YPZjiDZhNmO2Kcg2LnZkNmE26HZhdmOINmE2Y7ZhtmO2KfZkyDYpdmQ2YTZkdmO2Kcg2YXZjtinINi52Y7ZhNmR2Y7Zhduh2KrZjtmG2Y7Yp9mT25bvtL4gW9in2ZLZhNmS2KjZjtmC2Y7YsdmO2KnZkDogMzJd"}]},
  {"item":5350,"lesson":2748,"md5_old":"beac06117d3b54c0f998c47e75001897","md5_new":"2f50e66f751ef54e8e4960d50f888530","edits":[{"at":338,"len":32,"b":"OiDvtL/Ys9mP2Kjbodit2Y7ZsNmG2Y7Zg9mOINmE2Y7YpyDYudmQ2YTbodmF2Y4g2YTZjtmG2Y7Yp9mTINil2ZDZhNmR2Y7YpyDZhdmO2Kcg2LnZjtmE2ZHZjtmF26HYqtmO2YbZjtin2ZPblu+0viBb2KfZktmE2ZLYqNmO2YLZjtix2Y7YqdmQOiAzMl0="}]},
  {"item":5468,"lesson":2767,"md5_old":"31fa06577dc5ee8559d891f66b3b3362","md5_new":"757b5163d060e22fbabc72656cc2fee9","edits":[{"at":305,"len":29,"b":"OiDvtL/Ys9mO2YDZlNmO2KfZiNmQ2YrZkyDYpdmQ2YTZjtmJ2bAg2KzZjtio2Y7ZhNmWINmK2Y7Yuduh2LXZkNmF2Y/ZhtmQ2Yog2YXZkNmG2Y4g2bHZhNuh2YXZjtin2ZPYodmQ25rvtL4gW9mH2YjYrzogNDNd"}]},
  {"item":5621,"lesson":2801,"md5_old":"cbb24d753019783a227511693bbc9d80","md5_new":"937194f60d0746e6af82adff72375fd9","edits":[{"at":127,"len":28,"b":"2K3ZjtmK2ZLYq9mPINij2Y7YsdmO2KfZktiv2Y4uCgrZgtmO2KfZktmE2Y4g2KfZktmE2YTZjtmR2YDZh9mPINiq2Y7YudmO2KfZktmE2Y7ZidmS"}]},
  {"item":5622,"lesson":2802,"md5_old":"bae152b5578c2252760d7b1b594b54ff","md5_new":"c94cb858734cd78861e0001936235bcc","edits":[{"at":141,"len":46,"b":"77S/2bHZhduh2YPZj9ir2Y/ZiNmT2KfZkiDYpdmQ2YbZkdmQ2YrZkyDYodmO2KfZhtmO2LPbodiq2Y8g2YbZjtin2LHZl9inINmE2ZHZjti52Y7ZhNmR2ZDZitmTINih2Y7Yp9iq2ZDZitmD2Y/ZhSDZhdmR2ZDZhtuh2YfZjtinINio2ZDZgtmO2KjZjtiz2Y0g2KPZjtmI26Eg2KPZjtis2ZDYr9mPINi52Y7ZhNmO2Ykg2bHZhNmG2ZHZjtin2LHZkCDZh9mP2K/Zl9mJ77S+IFvYt9mHOiAxMF0="}]},
  {"item":5623,"lesson":2803,"md5_old":"7b5a2397e79a9d41ccb35d82f536fdd5","md5_new":"370c8d502f3f0a4d80f7e71c83d0b599","edits":[{"at":176,"len":63,"b":"77S/2YfZjtmE26Eg2YrZjtiz26HYqtmO2LfZkNmK2LnZjyDYsdmO2KjZkdmP2YPZjiDYo9mO2YYg2YrZj9mG2Y7YstmR2ZDZhNmOINi52Y7ZhNmO2YrbodmG2Y7YpyDZhdmO2KfZk9im2ZDYr9mO2KnZlyDZhdmR2ZDZhtmOINmx2YTYs9mR2Y7ZhdmO2KfZk9ih2ZDblu+0viBb2KfZhNmF2KfYptiv2Kk6IDExMl0u"}]},
  {"item":5630,"lesson":2810,"md5_old":"e9950b908557095d0aa73cc28759dba6","md5_new":"acc2acf74abc54eaad5a199580663e03","edits":[{"at":246,"len":33,"b":"77S/2YrZjtmw2ZPYo9mO2KjZjtiq2ZAg2bHZgduh2LnZjtmE26Eg2YXZjtinINiq2Y/YpNuh2YXZjtix2Y/blu+0viBb2KfZhNi12KfZgdin2Ko6IDEwMl0="}]},
  {"item":5633,"lesson":2813,"md5_old":"6e4205fab476d76b8b857d243061b396","md5_new":"b5d6789bb42669a2d56d48e0236c5a8b","edits":[{"at":363,"len":9,"b":""},{"at":774,"len":16,"b":""}]},
  {"item":5645,"lesson":2825,"md5_old":"3caf50644416c65b60ac6a469b142133","md5_new":"ce680a6ec6921bb507d919da8eb01c7c","edits":[{"at":169,"len":74,"b":"77S/2bHZhduh2YPZj9ir2Y/ZiNmT2KfZkiDYpdmQ2YbZkdmQ2YrZkyDYodmO2KfZhtmO2LPbodiq2Y8g2YbZjtin2LHZl9inINmE2ZHZjti52Y7ZhNmR2ZDZitmTINih2Y7Yp9iq2ZDZitmD2Y/ZhSDZhdmR2ZDZhtuh2YfZjtinINio2ZDYrtmO2KjZjtix2Y0g2KPZjtmI26Eg2KzZjtiw26HZiNmO2KnZliDZhdmR2ZDZhtmOINmx2YTZhtmR2Y7Yp9ix2ZAg2YTZjti52Y7ZhNmR2Y7Zg9mP2YXboSDYqtmO2LXbodi32Y7ZhNmP2YjZhtmO77S+IFvYp9mE2YLYtdi1OiAyOV0="}]},
  {"item":5913,"lesson":2945,"md5_old":"d89c5f3713c82fa21aef6a709dfd745f","md5_new":"2e52bf2560ee92fe496543d4a793bfbe","edits":[{"at":295,"len":40,"b":"77S/2YXZjtmG26Eg2KPZjti02Y7Yr9mR2Y8g2YXZkNmG2ZHZjtinINmC2Y/ZiNmR2Y7YqdmL25bvtL4gW9mB2LXZhNiqOiAxNV0="}]},
  {"item":6276,"lesson":3119,"md5_old":"5e9b2ca25403765bdeca816196b99765","md5_new":"5060dbf1df535bf18f6d8a7dfd42fbe8","edits":[{"at":983,"len":75,"b":"2KzZjti52Y7ZhNmOINin2YTZhNmO2ZHZh9mPINmE2Y7Zh9mPINi52Y7ZhNmO2KfZhdmO2KnZizog2KPZjtmE2Y7ZkdinINmK2Y7Ys9mS2KrZjti32ZDZiti52Y4g2KPZjtmG2ZIg2YrZj9mD2Y7ZhNmQ2ZHZhdmOINin2YTZhtmO2ZHYp9iz2Y4g2KvZjtmE2Y7Yp9ir2Y7YqdmOINij2Y7ZitmO2ZHYp9mF2Y0g2KXZkNmE2Y7ZkdinINio2ZDYp9mE2ZLYpdmQ2LTZjtin2LHZjtip2ZA="}]},
  {"item":6278,"lesson":3121,"md5_old":"48d7d93f6da3996a3e8cfaf38ba160f3","md5_new":"55f79e0a7ad9ba86a242517075f6a0f3","edits":[{"at":653,"len":73,"b":"77S/2YrZjtmw2LTZj9i52Y7Zituh2KjZjyDYo9mO2LXZjtmE2Y7ZiNmw2KrZj9mD2Y4g2KrZjtij26HZhdmP2LHZj9mD2Y4g2KPZjtmGINmG2ZHZjtiq26HYsdmP2YPZjiDZhdmO2Kcg2YrZjti526HYqNmP2K/ZjyDYodmO2KfYqNmO2KfZk9ik2Y/ZhtmO2KfZkyDYo9mO2YjboSDYo9mO2YYg2YbZkdmO2YHbodi52Y7ZhNmOINmB2ZDZitmTINij2Y7Zhduh2YjZjtmw2YTZkNmG2Y7YpyDZhdmO2Kcg2YbZjti02Y7ZsNmT2KTZj9in2ZLblu+0viBb2YfZiNivOiA4N10u"}]},
  {"item":6279,"lesson":3122,"md5_old":"c1bb612ab775d65c49cf70c0b7e39c27","md5_new":"4e6ba1b16b8ae886d6eb59219002d4aa","edits":[{"at":429,"len":59,"b":"2KjZkNin2LPZktiq2ZDZg9mS2KjZjtin2LHZjTog77S/2KPZjtiu26HYsdmQ2KzZj9mI2ZPYp9mSINih2Y7Yp9mE2Y4g2YTZj9mI2LfZliDZhdmR2ZDZhiDZgtmO2LHbodmK2Y7YqtmQ2YPZj9mF26Hblu+0viBb2KfZhNmG2YXZhDogNTZd"}]},
  {"item":6285,"lesson":3128,"md5_old":"1856d5f3cb2084c3f61dc11f34203a88","md5_new":"b28924c49ad869e278a406eb56127eea","edits":[{"at":1053,"len":60,"b":"2YrZj9mI2LPZj9mB2Y86IO+0v9ix2Y7YqNmR2ZAg2bHZhNiz2ZHZkNis26HZhtmPINij2Y7YrdmO2KjZkdmPINil2ZDZhNmO2YrZkdmOINmF2ZDZhdmR2Y7YpyDZitmO2K/bodi52Y/ZiNmG2Y7ZhtmQ2YrZkyDYpdmQ2YTZjtmK26HZh9mQ25bvtL4gW9mK2Y/ZiNiz2Y/ZgdmOOiAzM10="}]},
  {"item":6286,"lesson":3129,"md5_old":"5e95e7453a29f56dea914b9f382f3d19","md5_new":"138544539a2899e2c576872935cfe4a8","edits":[{"at":765,"len":67,"b":"2LfZjtmF2ZLYo9mO2YbZjtiq2ZLZh9mPINin2YTZktmF2Y7ZhNmO2KfYptmQ2YPZjtip2Y8g2YjZjtij2Y7YrtmS2KjZjtix2Y7YqtmS2YfZjyDYo9mO2YbZjtmR2YfZj9mF2ZIg2LHZj9iz2Y/ZhNmPINin2YTZhNmO2ZHZgNmH2ZA="}]},
  {"item":6290,"lesson":3133,"md5_old":"935e177c3d623d8d92e50f6a52efa568","md5_new":"4429fbb83ad7b192d0cf695d7ae4c2c4","edits":[{"at":1153,"len":64,"b":"77S/2YjZjtmK26HZhNmO2YPZj9mF26Eg2KvZjtmI2Y7Yp9io2Y8g2bHZhNmE2ZHZjtmH2ZAg2K7ZjtmK26HYsdmeINmE2ZHZkNmF2Y7ZhtuhINih2Y7Yp9mF2Y7ZhtmOINmI2Y7YudmO2YXZkNmE2Y4g2LXZjtmw2YTZkNit2ZfYp9ua77S+IFvYp9mE2YLYtdi1OiA4MF0="}]}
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
  {"q":28662,"lesson":2739,"f":"ex","oid":null,"md5_old":"02f5579d1eac2adf8814a470fd994eda","md5_new":"d292dd0279f5f5864341fdb1bf9f6fba","at":78,"len":32,"b":"77S/2LPZj9io26HYrdmO2bDZhtmO2YPZjiDZhNmO2Kcg2LnZkNmE26HZhdmOINmE2Y7ZhtmO2KfZkyDYpdmQ2YTZkdmO2Kcg2YXZjtinINi52Y7ZhNmR2Y7Zhduh2KrZjtmG2Y7Yp9mT25bvtL4="},
  {"q":28662,"lesson":2739,"f":"opt","oid":1596590,"md5_old":"f4e0b9e36806aa67629f0232edf42f4d","md5_new":"fdb3a9f1d5c841272d046f93b4ee05ad","at":0,"len":35,"b":"77S/2YfZkNmK2Y4g2LnZjti12Y7Yp9mK2Y4g2KPZjtiq2Y7ZiNmO2YPZkdmO2KTZj9in2ZIg2LnZjtmE2Y7Zituh2YfZjtin77S+"},
  {"q":28662,"lesson":2739,"f":"opt","oid":1596591,"md5_old":"4e57aad5e081b2a059e75eab86cee457","md5_new":"079d7e16143556bbf3ce83daabffcd4b","at":0,"len":29,"b":"77S/2LPZj9io26HYrdmO2bDZhtmO2YPZjiDZhNmO2Kcg2LnZkNmE26HZhdmOINmE2Y7ZhtmO2KfZkyDYpdmQ2YTZkdmO2Kcg2YXZjtinINi52Y7ZhNmR2Y7Zhduh2KrZjtmG2Y7Yp9mT25bvtL4="},
  {"q":28665,"lesson":2739,"f":"opt","oid":1596599,"md5_old":"aaee3a9ffa3198543b76395c2633dff9","md5_new":"f71f3418edfa27e13bcd77f3b4454f1f","at":0,"len":39,"b":"2KfYudmS2KrZjtix2Y7ZgdmO2KrZkCDYp9mE2ZLZhdmO2YTZjtin2KbZkNmD2Y7YqdmPINio2ZDYo9mO2YbZjtmR2YfZjtinINmE2Y7YpyDYqtmO2LnZktmE2Y7ZhdmPINil2ZDZhNmO2ZHYpyDZhdmO2Kcg2LnZjtmE2Y7ZkdmF2Y7Zh9mO2Kcg2KfZhNmE2Y7ZkdmH2Y8="},
  {"q":28666,"lesson":2739,"f":"ex","oid":null,"md5_old":"efc0f4acc1170a8dafb1bc721b7aaf0b","md5_new":"81b16ced56abc0ee337e13fda6bd06cf","at":92,"len":32,"b":"77S/2LPZj9io26HYrdmO2bDZhtmO2YPZjiDZhNmO2Kcg2LnZkNmE26HZhdmOINmE2Y7ZhtmO2KfZkyDYpdmQ2YTZkdmO2Kcg2YXZjtinINi52Y7ZhNmR2Y7Zhduh2KrZjtmG2Y7Yp9mT25bvtL4="},
  {"q":28707,"lesson":2748,"f":"ex","oid":null,"md5_old":"798112819cc0751ea822db0a492b7e82","md5_new":"cea45a57659db68805570478a2aaebce","at":52,"len":33,"b":"OiDvtL/Ys9mP2Kjbodit2Y7ZsNmG2Y7Zg9mOINmE2Y7YpyDYudmQ2YTbodmF2Y4g2YTZjtmG2Y7Yp9mTINil2ZDZhNmR2Y7YpyDZhdmO2Kcg2LnZjtmE2ZHZjtmF26HYqtmO2YbZjtin2ZPblu+0vg=="},
  {"q":28707,"lesson":2748,"f":"opt","oid":1596725,"md5_old":"76f7b0eef266408c30130c2f7ca7189a","md5_new":"4f6ace6c523920d0f1e3aaa38f985e9e","at":0,"len":25,"b":"77S/2KXZkNmG2ZHZkNmKINi52Y7YqNuh2K/ZjyDZsdmE2YTZkdmO2YfZkO+0vg=="},
  {"q":28707,"lesson":2748,"f":"opt","oid":1596726,"md5_old":"4e57aad5e081b2a059e75eab86cee457","md5_new":"079d7e16143556bbf3ce83daabffcd4b","at":0,"len":29,"b":"77S/2LPZj9io26HYrdmO2bDZhtmO2YPZjiDZhNmO2Kcg2LnZkNmE26HZhdmOINmE2Y7ZhtmO2KfZkyDYpdmQ2YTZkdmO2Kcg2YXZjtinINi52Y7ZhNmR2Y7Zhduh2KrZjtmG2Y7Yp9mT25bvtL4="},
  {"q":28899,"lesson":2767,"f":"ex","oid":null,"md5_old":"747e03e429546cf2ba6a38626b4a2c29","md5_new":"15735dcfe8b29f39aae0b5dc184d0408","at":47,"len":30,"b":"OiDvtL/Ys9mO2YDZlNmO2KfZiNmQ2YrZkyDYpdmQ2YTZjtmJ2bAg2KzZjtio2Y7ZhNmWINmK2Y7Yuduh2LXZkNmF2Y/ZhtmQ2Yog2YXZkNmG2Y4g2bHZhNuh2YXZjtin2ZPYodmQ25rvtL4="},
  {"q":28899,"lesson":2767,"f":"opt","oid":1597307,"md5_old":"b1537f3c709dd7f744cc4cb2aa42bb57","md5_new":"d831b42ab913442417d5341cb8992153","at":13,"len":5,"b":"2YrZjti52ZLYtdmQ2YXZj9mH2Y8g2YXZkNmG2Y4g2KfZhNmS2YXZjtin2KHZkA=="},
  {"q":29248,"lesson":2801,"f":"ex","oid":null,"md5_old":"bb022d758c894a807b22ca06eb749861","md5_new":"92f60bc2067b5e9bb7e5cd567b032b3d","at":83,"len":19,"b":"2K3ZjtmK2ZLYq9mPINij2Y7YsdmO2KfZktiv2Y4="},
  {"q":29248,"lesson":2801,"f":"stem","oid":null,"md5_old":"356745a4a3b940c5d219e7e39f0cef2c","md5_new":"a3fc88425012905a6e8ba7d154c95561","at":65,"len":18,"b":""},
  {"q":29249,"lesson":2801,"f":"ex","oid":null,"md5_old":"2870362f681f3dae05340e513ba4b0df","md5_new":"3290ad4dbe544b7f7b903d61d6ef7de2","at":72,"len":19,"b":"2K3ZjtmK2ZLYq9mPINij2Y7YsdmO2KfZktiv2Y4="},
  {"q":29267,"lesson":2803,"f":"ex","oid":null,"md5_old":"94072052514ab2aba6ade8daa2d4bd4e","md5_new":"5ed43e4584e4a874721cfecdc1293102","at":43,"len":63,"b":"77S/2YfZjtmE26Eg2YrZjtiz26HYqtmO2LfZkNmK2LnZjyDYsdmO2KjZkdmP2YPZjiDYo9mO2YYg2YrZj9mG2Y7YstmR2ZDZhNmOINi52Y7ZhNmO2YrbodmG2Y7YpyDZhdmO2KfZk9im2ZDYr9mO2KnZlyDZhdmR2ZDZhtmOINmx2YTYs9mR2Y7ZhdmO2KfZk9ih2ZDblu+0vg=="},
  {"q":29338,"lesson":2810,"f":"ex","oid":null,"md5_old":"234a229ae72585565f7a6792f36e6196","md5_new":"d30ba6a4d5172dfb67c94c9f42811430","at":62,"len":34,"b":"77S/2YrZjtmw2ZPYo9mO2KjZjtiq2ZAg2bHZgduh2LnZjtmE26Eg2YXZjtinINiq2Y/YpNuh2YXZjtix2Y/blu+0viDigKY="},
  {"q":29602,"lesson":2813,"f":"ex","oid":null,"md5_old":"18e14ee68f2895959eb30061d68cc2b8","md5_new":"17ea0a77f2a3a537bf93f7153aa7c54b","at":91,"len":16,"b":""},
  {"q":29602,"lesson":2813,"f":"opt","oid":1599453,"md5_old":"01e9b88a30fe917b9331e846e6ab3dd8","md5_new":"664da410e00c9eb43967e338477984d6","at":53,"len":13,"b":""},
  {"q":29603,"lesson":2813,"f":"ex","oid":null,"md5_old":"79a2e159c98ede182c2f965661fe8f5f","md5_new":"878e26a4c2e7052951aa609b036aa46c","at":162,"len":9,"b":""},
  {"q":29664,"lesson":2825,"f":"ex","oid":null,"md5_old":"7ec7552fd4396f8bb8e41980a03c7e18","md5_new":"6eb6531a6a59487761e971af3f500d40","at":61,"len":75,"b":"77S/2bHZhduh2YPZj9ir2Y/ZiNmT2KfZkiDYpdmQ2YbZkdmQ2YrZkyDYodmO2KfZhtmO2LPbodiq2Y8g2YbZjtin2LHZl9inINmE2ZHZjti52Y7ZhNmR2ZDZitmTINih2Y7Yp9iq2ZDZitmD2Y/ZhSDZhdmR2ZDZhtuh2YfZjtinINio2ZDYrtmO2KjZjtix2Y0g2KPZjtmI26Eg2KzZjtiw26HZiNmO2KnZliDZhdmR2ZDZhtmOINmx2YTZhtmR2Y7Yp9ix2ZAg2YTZjti52Y7ZhNmR2Y7Zg9mP2YXboSDYqtmO2LXbodi32Y7ZhNmP2YjZhtmO77S+"},
  {"q":29664,"lesson":2825,"f":"opt","oid":1599640,"md5_old":"ba858d198ce42a172995137e64885445","md5_new":"1a3f5bcf5bb93e283adda63850f556e8","at":35,"len":48,"b":"2KPZjtmI2ZIg2KzZjtiw2ZLZiNmO2KnZjSDZhdmQ2YbZjiDYp9mE2YbZjtmR2KfYsdmQINmK2Y7Ys9mS2KrZjtiv2ZLZgdmQ2KbZj9mI2YbZjiDYqNmQ2YfZjtin"},
  {"q":29664,"lesson":2825,"f":"stem","oid":null,"md5_old":"ed21a4e550143d00b6fa335d4074e0de","md5_new":"0b2b783522d2e071a1f52e177b71cb89","at":9,"len":42,"b":"2LfZjtmE2Y7YqNmOINmF2Y/ZiNiz2Y7ZiSDZhdmQ2YbZkiDYo9mO2YfZktmE2ZDZh9mQINij2Y7ZhtmSINmK2Y7ZhdmS2YPZj9ir2Y/ZiNin2Iw="},
  {"q":30432,"lesson":2945,"f":"ex","oid":null,"md5_old":"5e96c570391e5c174541fb692b93719c","md5_new":"ac90aabea1518fa1cff444cd11d16ddc","at":136,"len":41,"b":"77S/2YXZjtmG26Eg2KPZjti02Y7Yr9mR2Y8g2YXZkNmG2ZHZjtinINmC2Y/ZiNmR2Y7YqdmL25bvtL4="},
  {"q":30432,"lesson":2945,"f":"stem","oid":null,"md5_old":"fdc330193fed9ca031ac46d9e1323e45","md5_new":"2b23f4830d79937867519232ef06102a","at":37,"len":42,"b":"77S/2YXZjtmG26Eg2KPZjti02Y7Yr9mR2Y8g2YXZkNmG2ZHZjtinINmC2Y/ZiNmR2Y7YqdmL25bvtL4="}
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
  raise notice '396 · الجزء 1: كُتب % كتاباً (ومن قبل %) · و% حقلاً في الأسئلة (ومن قبل %)', nb, sb, nq, sq;
end $do$;

-- ── الحارسُ العامّ: الكتبُ كلُّها بعد الأجزاء ──
do $do$
declare v_bad text;
  v_ids constant bigint[] := array[2738,2739,2748,2767,2801,2802,2803,2810,2813,2825,2945,3119,3121,3122,3128,3129,3133];
  v_ok constant text[] := array['cb32eeaa4357819f50060f463412140e','708c268b54d1a1c73d27828230cffd87','11dd532df1db3769aa80f28c0a52ede9','799e05fe65dbc4ff15bdfe1c1c659f95','88f8fcec449190602aae33cf5a698d04','316e277288b2ab07f3241b9c6c4d5758','ac71ef17ebfe171ef2f1b1760768d24e','2eaca971de48d28ed080a62155d130e5','8fc14e2fe73ffc43a118d86722fa9792','97f0f81d353d7695863d783dc15606ed','b039d43a5bc26262fe9be767a0610eea','a467beb08b92f6f382b1ca2b0e1b2882','f0b2a8854d7b1ff8f22628ac5dcfaf6c','d83fbf2aadc75fde91db947fb044c706','8899e8bee776c7e217567f575cae161a','765d6882cb40c2ac7a76d60abebff601','229b7e2b5639eef34e18ab6fdea5b68f'];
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
  raise notice '396 · الحارسُ العامّ مرّ على % كتاباً', cardinality(v_ids);
end $do$;

insert into public.sql_log (n, title, applied_at)
values ('396', 'القرآنُ في النثر خارج الأقواس: ما قيل بلفظ آيةٍ يُنقل بنصّ المصحف وإحالته، وما تغيّر معناه في السرد يُصحَّح، والأسئلةُ تتبع الكتاب', now())
on conflict (n) do update set applied_at = now();
