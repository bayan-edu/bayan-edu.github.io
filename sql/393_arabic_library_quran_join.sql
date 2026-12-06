/* ══════════════════════════════════════════════════════════
   393 · شروطُ الاستشهاد بالآية — الخطوةُ الأولى: الآيةُ المقسومة تُضمّ، ولا ابتداءَ بمدغَم، والقائلُ كما في الآية

   لماذا: قرارُ المالك (ع٩ · ٦ ديسمبر): «الالتزام التام بشروط أهل العلم في الاستشهاد بالآية كاف … ونعم ابدأ بالخطوة الاولى».
   ما يُكتب: ١٦ آيةً مقسومةً تُضمّ مقتبَساً واحداً بإحالةٍ واحدة · ٧ تبدأ بحرفٍ مدغَمٍ تُبتدأ من موضعٍ يُبتدأ به ·
   والقائلُ كما في الآية (2815 يحيى · 2769 مريم · 3126 صالح). وهذه المرّةَ يتغيّر النثرُ حول الآية: إطارُ القول وما بين النصفين.
   ولّدته: tools/arabic_library_quran_join.mjs --sql (القراراتُ مكتوبةٌ فيه صراحةً · قبل وبعد عُرض على المالك · 2026-12-06)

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
  {"item":5343,"lesson":2741,"md5_old":"e4742267cd0510541a73cc04eff4f499","md5_new":"7b561a8290ec6915d1dc0d2107e84885","edits":[{"at":227,"len":73,"b":"2YLZjtin2ZLZhNmOINin2ZLZhNmE2Y7ZkdmH2Y8g2KrZjti52Y7Yp9mS2YTZjtmJ2ZIg2LnZjtmG2ZIg2YrZj9mI2ZLZhtmP2LPZjjog77S/2YHZjtmG2Y7Yp9iv2Y7ZidmwINmB2ZDZiiDZsdmE2LjZkdmP2YTZj9mF2Y7ZsNiq2ZAg2KPZjtmGINmE2ZHZjtin2ZMg2KXZkNmE2Y7ZsNmH2Y4g2KXZkNmE2ZHZjtin2ZMg2KPZjtmG2KrZjiDYs9mP2Kjbodit2Y7ZsNmG2Y7Zg9mO77S+IFvYp9mS2YTZktij2Y7ZhtmS2KjZkNmK2Y7Yp9mS2KHZkDogODddLg=="}]},
  {"item":5348,"lesson":2746,"md5_old":"4bee4c883f1b9bc32813d1f6d240c14e","md5_new":"17fec5f18beb7a5669bed0e12fb6c0e6","edits":[{"at":224,"len":124,"b":"77S/2YHZjtmG2Y7Yp9iv2Y7ZidmwINmB2ZDZiiDZsdmE2LjZkdmP2YTZj9mF2Y7ZsNiq2ZAg2KPZjtmGINmE2ZHZjtin2ZMg2KXZkNmE2Y7ZsNmH2Y4g2KXZkNmE2ZHZjtin2ZMg2KPZjtmG2KrZjiDYs9mP2Kjbodit2Y7ZsNmG2Y7Zg9mOINil2ZDZhtmR2ZDZiiDZg9mP2YbYqtmPINmF2ZDZhtmOINmx2YTYuNmR2Y7ZsNmE2ZDZhdmQ2YrZhtmO77S+IFvYp9mS2YTZktij2Y7ZhtmS2KjZkNmK2Y7Yp9mS2KHZkDogODddLg=="}]},
  {"item":5390,"lesson":2751,"md5_old":"4e629a6148b8314a227b2076c3ffe01b","md5_new":"c2366cc8b1fe8876f387a508b6abe36d","edits":[{"at":265,"len":65,"b":"2YLZjtin2ZLZhNmOINin2YTZhNmO2ZHZh9mPINiq2Y7YudmO2KfZktmE2Y7ZidmSINi52Y7ZhtmSINmK2Y/ZiNmS2YbZj9iz2Y46IO+0v9mB2Y7ZhtmO2KfYr9mO2YnZsCDZgdmQ2Yog2bHZhNi42ZHZj9mE2Y/ZhdmO2bDYqtmQINij2Y7ZhiDZhNmR2Y7Yp9mTINil2ZDZhNmO2bDZh9mOINil2ZDZhNmR2Y7Yp9mTINij2Y7Zhtiq2Y4g2LPZj9io26HYrdmO2bDZhtmO2YPZju+0viBb2KfZhNij2YbYqNmK2KfYoTogODddLg=="}]},
  {"item":5470,"lesson":2769,"md5_old":"e9bf19459c881a4dd6ea021dbcf4d073","md5_new":"31e064c727c9ac4d2a37134dbff2c4f6","edits":[{"at":152,"len":36,"b":"2YbZjtin2ZLYr9mO2KfZktmH2Y7Yp9mSINmF2Y/ZhtmO2KfZktiv2Y0g2YXZkNmG2ZIg2KrZjtit2ZLYqtmQ2YfZjtin2ZI="},{"at":242,"len":143,"b":"2YLZjtin2ZLZhNmOINmE2Y7Zh9mO2KfZkjog77S/2YjZjtmH2Y/YstmR2ZDZitmTINil2ZDZhNmO2YrbodmD2ZAg2KjZkNis2ZDYsNuh2LnZkCDZsdmE2YbZkdmO2K7bodmE2Y7YqdmQINiq2Y/Ys9mO2bDZgtmQ2LfboSDYudmO2YTZjtmK26HZg9mQINix2Y/Yt9mO2KjZl9inINis2Y7ZhtmQ2YrZkdmX2KfvtL4gW9mF2LHZitmFOiAyNV0u"},{"at":530,"len":74,"b":"2YLZjtin2ZLZhNmOINmE2Y7Zh9mO2KfZkjog77S/2YHZjtmD2Y/ZhNmQ2Yog2YjZjtmx2LTbodix2Y7YqNmQ2Yog2YjZjtmC2Y7YsdmR2ZDZiiDYudmO2YrbodmG2ZfYp9uW77S+IFvZhdix2YrZhTogMjZdLg=="}]},
  {"item":5476,"lesson":2775,"md5_old":"d2e2d082c52470966d8d0f63a4168aea","md5_new":"0fde786a48597c4d050c7ca8a4e8e7b5","edits":[{"at":394,"len":102,"b":"77S/2YHZjtix2Y7Yp9i62Y4g2KXZkNmE2Y7Zidmw2ZMg2KPZjtmH26HZhNmQ2YfZkNumINmB2Y7YrNmO2KfZk9ih2Y4g2KjZkNi52ZDYrNuh2YTZliDYs9mO2YXZkNmK2YbZlu+0viBb2KfZktmE2ZLYsNmO2ZHYp9ix2ZDZitmO2KfYqtmQOiAyNl0u"}]},
  {"item":5623,"lesson":2803,"md5_old":"48a3b21a005787e3d5421e2673f0064e","md5_new":"7b5a2397e79a9d41ccb35d82f536fdd5","edits":[{"at":405,"len":178,"b":"77S/2bHZhNmE2ZHZjtmH2Y/ZhdmR2Y4g2LHZjtio2ZHZjtmG2Y7Yp9mTINij2Y7Zhtiy2ZDZhNuhINi52Y7ZhNmO2YrbodmG2Y7YpyDZhdmO2KfZk9im2ZDYr9mO2KnZlyDZhdmR2ZDZhtmOINmx2YTYs9mR2Y7ZhdmO2KfZk9ih2ZAg2KrZjtmD2Y/ZiNmG2Y8g2YTZjtmG2Y7YpyDYudmQ2YrYr9mX2Kcg2YTZkdmQ2KPZjtmI2ZHZjtmE2ZDZhtmO2Kcg2YjZjtih2Y7Yp9iu2ZDYsdmQ2YbZjtinINmI2Y7YodmO2KfZitmO2KnZlyDZhdmR2ZDZhtmD2Y7blu+0viBb2KfZhNmF2KfYptiv2Kk6IDExNF0u"}]},
  {"item":5624,"lesson":2804,"md5_old":"6f29c2d3c341d55e17c037393d80c06e","md5_new":"af3797ddb89c615d056cd94db0fe7750","edits":[{"at":300,"len":97,"b":"2YLZjtin2ZLZhNmOINin2ZLZhNmE2Y7ZkdmH2Y8g2KrZjti52Y7Yp9mS2YTZjtmJ2ZIg2LnZjtmG2ZIg2YrZj9mI2ZLZhtmP2LPZjjog77S/2YHZjtmG2Y7Yp9iv2Y7ZidmwINmB2ZDZiiDZsdmE2LjZkdmP2YTZj9mF2Y7ZsNiq2ZAg2KPZjtmGINmE2ZHZjtin2ZMg2KXZkNmE2Y7ZsNmH2Y4g2KXZkNmE2ZHZjtin2ZMg2KPZjtmG2KrZjiDYs9mP2Kjbodit2Y7ZsNmG2Y7Zg9mOINil2ZDZhtmR2ZDZiiDZg9mP2YbYqtmPINmF2ZDZhtmOINmx2YTYuNmR2Y7ZsNmE2ZDZhdmQ2YrZhtmO77S+IFvYp9mE2KPZhtio2YrYp9ihOiA4N10u"}]},
  {"item":5628,"lesson":2808,"md5_old":"0af649a7cba273a0ce3feee97d3c7a25","md5_new":"34707d38fbfc941d3343b49c455046d0","edits":[{"at":505,"len":116,"b":"77S/2YLZj9mE26HZhtmO2Kcg2YrZjtmw2YbZjtin2LHZjyDZg9mP2YjZhtmQ2Yog2KjZjtix26HYr9mX2Kcg2YjZjtiz2Y7ZhNmO2bDZhdmL2Kcg2LnZjtmE2Y7Zidmw2ZMg2KXZkNio26HYsdmO2bDZh9mQ2YrZhdmO77S+IFvYp9mS2YTZktij2Y7ZhtmS2KjZkNmK2Y7Yp9mS2KHZkDogNjldLg=="}]},
  {"item":5629,"lesson":2809,"md5_old":"20a91d06b9c22e46c453ae4e6fa8b498","md5_new":"0edb1392c1b64df4d33ea8830d90a593","edits":[{"at":423,"len":114,"b":"2YLZjtin2ZLZhNmOINin2ZLZhNmE2Y7ZkdmH2Y8g2KrZjti52Y7Yp9mS2YTZjtmJ2ZIg2LnZjtmG2ZIg2YrZj9mI2ZLZhtmP2LPZjjog77S/2YHZjtmG2Y7Yp9iv2Y7ZidmwINmB2ZDZiiDZsdmE2LjZkdmP2YTZj9mF2Y7ZsNiq2ZAg2KPZjtmGINmE2ZHZjtin2ZMg2KXZkNmE2Y7ZsNmH2Y4g2KXZkNmE2ZHZjtin2ZMg2KPZjtmG2KrZjiDYs9mP2Kjbodit2Y7ZsNmG2Y7Zg9mOINil2ZDZhtmR2ZDZiiDZg9mP2YbYqtmPINmF2ZDZhtmOINmx2YTYuNmR2Y7ZsNmE2ZDZhdmQ2YrZhtmO77S+IFvYp9mE2KPZhtio2YrYp9ihOiA4N10u"}]},
  {"item":5634,"lesson":2814,"md5_old":"1d6a331908a4f14a7f5e05b447515878","md5_new":"f2b452d0f37691622d7839a394a5fb02","edits":[{"at":888,"len":128,"b":"77S/2LHZjtio2ZHZkCDYpdmQ2YbZkdmQ2Yog2LjZjtmE2Y7Zhduh2KrZjyDZhtmO2YHbodiz2ZDZiiDZiNmO2KPZjtiz26HZhNmO2YXbodiq2Y8g2YXZjti52Y4g2LPZj9mE2Y7Zituh2YXZjtmw2YbZjiDZhNmQ2YTZkdmO2YfZkCDYsdmO2KjZkdmQINmx2YTbodi52Y7ZsNmE2Y7ZhdmQ2YrZhtmO77S+IFvYp9mE2YbZhdmEOiA0NF0u"}]},
  {"item":5635,"lesson":2815,"md5_old":"90776282ebeafdb10a33f4cf0d040634","md5_new":"af65057979a517679cf24fdc71bd5480","edits":[{"at":248,"len":147,"b":"2YLZjtin2ZLZhNmOINin2ZLZhNmE2Y7ZkdmH2Y8g2KrZjti52Y7Yp9mS2YTZjtmJ2ZI6IO+0v9mK2Y7ZsNmK2Y7Yrduh2YrZjtmJ2bAg2K7Zj9iw2ZAg2bHZhNuh2YPZkNiq2Y7ZsNio2Y4g2KjZkNmC2Y/ZiNmR2Y7YqdmW25Yg2YjZjtih2Y7Yp9iq2Y7Zituh2YbZjtmw2YfZjyDZsdmE26HYrdmP2YPbodmF2Y4g2LXZjtio2ZDZitmR2ZfYp++0viBb2YXYsdmK2YU6IDEyXS4="}]},
  {"item":5644,"lesson":2824,"md5_old":"5e47d6dcff26e13da14713b54942707b","md5_new":"4febe26a1bff9aa6b0ae87effe88077a","edits":[{"at":542,"len":136,"b":"77S/2KXZkNmG2ZHZkNmKINix2Y7Yo9mO2Yrbodiq2Y8g2KPZjtit2Y7Yr9mOINi52Y7YtNmO2LHZjiDZg9mO2YjbodmD2Y7YqNmX2Kcg2YjZjtmx2YTYtNmR2Y7Zhduh2LPZjiDZiNmO2bHZhNuh2YLZjtmF2Y7YsdmOINix2Y7Yo9mO2Yrbodiq2Y/Zh9mP2YXboSDZhNmQ2Yog2LPZjtmw2KzZkNiv2ZDZitmG2Y7vtL4gW9mK2Y/ZiNmS2LPZj9mB2Y46IDRdLg=="}]},
  {"item":5645,"lesson":2825,"md5_old":"b038a35d4b5f4426660333376bcf2697","md5_new":"3caf50644416c65b60ac6a469b142133","edits":[{"at":530,"len":110,"b":"77S/2KXZkNmG2ZHZkNmK2ZMg2KPZjtmG2Y7Yp9ugINix2Y7YqNmR2Y/Zg9mOINmB2Y7Zsdiu26HZhNmO2LnboSDZhtmO2LnbodmE2Y7Zituh2YPZjiDYpdmQ2YbZkdmO2YPZjiDYqNmQ2bHZhNuh2YjZjtin2K/ZkCDZsdmE26HZhdmP2YLZjtiv2ZHZjtiz2ZAg2LfZj9mI2ZfZie+0viBb2LfZjtmH2Y46IDEyXS4="},{"at":704,"len":125,"b":"77S/2KXZkNmG2ZHZjtmG2ZDZitmTINij2Y7ZhtmO2Kcg2bHZhNmE2ZHZjtmH2Y8g2YTZjtin2ZMg2KXZkNmE2Y7ZsNmH2Y4g2KXZkNmE2ZHZjtin2ZMg2KPZjtmG2Y7Yp9ugINmB2Y7Zsdi526HYqNmP2K/bodmG2ZDZiiDZiNmO2KPZjtmC2ZDZhdmQINmx2YTYtdmR2Y7ZhNmO2YjZsNip2Y4g2YTZkNiw2ZDZg9uh2LHZkNmK2ZPvtL4gW9i32Y7Zh9mOOiAxNF0u"}]},
  {"item":6278,"lesson":3121,"md5_old":"513f37bc80ee2d1be54cb8d38e926f65","md5_new":"1a40571ace8aba888cbffc0f82ad1c83","edits":[{"at":900,"len":147,"b":"77S/2KXZkNmG26Eg2KPZj9ix2ZDZitiv2Y8g2KXZkNmE2ZHZjtinINmx2YTbodil2ZDYtduh2YTZjtmw2K3ZjiDZhdmO2Kcg2bHYs9uh2KrZjti32Y7Yuduh2KrZj9uaINmI2Y7ZhdmO2Kcg2KrZjtmI26HZgdmQ2YrZgtmQ2YrZkyDYpdmQ2YTZkdmO2Kcg2KjZkNmx2YTZhNmR2Y7Zh9mQ25og2LnZjtmE2Y7Zituh2YfZkCDYqtmO2YjZjtmD2ZHZjtmE26HYqtmP77S+IFvZh9mI2K86IDg4XS4="}]},
  {"item":6279,"lesson":3122,"md5_old":"aabef3510a91a4025a51f93f8f05f037","md5_new":"c1bb612ab775d65c49cf70c0b7e39c27","edits":[{"at":616,"len":143,"b":"77S/2KXZkNmG2ZHZjtinINix2Y/Ys9mP2YTZjyDYsdmO2KjZkdmQ2YPZjiDZhNmO2YYg2YrZjti12ZDZhNmP2YjZk9in2ZIg2KXZkNmE2Y7Zituh2YPZjtuWINmB2Y7Yo9mO2LPbodix2ZAg2KjZkNij2Y7Zh9uh2YTZkNmD2Y4g2KjZkNmC2ZDYt9uh2LnZliDZhdmR2ZDZhtmOINmx2YTZkdmO2YrbodmE2ZDvtL4gW9mH2YjYrzogODFdLg=="},{"at":983,"len":38,"b":"77S/2KXZkNmG2ZHZjtin2ZMg2KPZjtix26HYs9mO2YTbodmG2Y7YpyDYudmO2YTZjtmK26HZh9mQ2YXboSDYrdmO2KfYtdmQ2KjZi9inINil2ZDZhNmR2Y7Yp9mTINih2Y7Yp9mE2Y4g2YTZj9mI2LfZltuWINmG2ZHZjtis2ZHZjtmK26HZhtmO2bDZh9mP2YUg2KjZkNiz2Y7YrdmO2LHZlu+0viBb2KfZhNmC2YXYsTogMzRdLg=="}]},
  {"item":6280,"lesson":3123,"md5_old":"e5e451e6114dc1f7e75b13a1d548ace1","md5_new":"3f2329caa87dbcefd40236fade534cdd","edits":[{"at":585,"len":180,"b":"77S/2YfZjtmw2LDZkNmH2ZDbpiDZhtmO2KfZgtmO2KnZjyDZsdmE2YTZkdmO2YfZkCDZhNmO2YPZj9mF26Eg2KHZjtin2YrZjtip2ZfbliDZgdmO2LDZjtix2Y/ZiNmH2Y7YpyDYqtmO2KPbodmD2Y/ZhNuhINmB2ZDZitmTINij2Y7Ysduh2LbZkCDZsdmE2YTZkdmO2YfZkNuWINmI2Y7ZhNmO2Kcg2KrZjtmF2Y7Ys9mR2Y/ZiNmH2Y7YpyDYqNmQ2LPZj9mI2ZPYodmWINmB2Y7ZitmO2KPbodiu2Y/YsNmO2YPZj9mF26Eg2LnZjtiw2Y7Yp9io2Z4g2YLZjtix2ZDZitio2Z7vtL4gW9mH2YjYrzogNjRdLg=="}]},
  {"item":6281,"lesson":3124,"md5_old":"7340c8abb6cfc5611b9cc0df073bee76","md5_new":"435022bb0c999e0111234a7bd3692697","edits":[{"at":418,"len":187,"b":"77S/2YjZjtmK2Y7ZsNmC2Y7ZiNuh2YXZkCDYo9mO2YjbodmB2Y/ZiNin2ZIg2bHZhNuh2YXZkNmD26HZitmO2KfZhNmOINmI2Y7ZsdmE26HZhdmQ2YrYstmO2KfZhtmOINio2ZDZsdmE26HZgtmQ2LPbodi32ZDbliDZiNmO2YTZjtinINiq2Y7YqNuh2K7Zjtiz2Y/ZiNin2ZIg2bHZhNmG2ZHZjtin2LPZjiDYo9mO2LTbodmK2Y7Yp9mT2KHZjtmH2Y/ZhduhINmI2Y7ZhNmO2Kcg2KrZjti526HYq9mO2Yjbodin2ZIg2YHZkNmKINmx2YTbodij2Y7Ysduh2LbZkCDZhdmP2YHbodiz2ZDYr9mQ2YrZhtmO77S+IFvZh9mI2K86IDg1XS4="}]},
  {"item":6283,"lesson":3126,"md5_old":"d3181297656a43fba7835d5bdee05be2","md5_new":"b8806d02b25f7a3f14490b070711f7db","edits":[{"at":491,"len":80,"b":"2YLZjtin2YTZjiDZhNmO2YfZj9mF2ZIg2LXZjtin2YTZkNit2Yw6IO+0v9mH2Y7ZsNiw2ZDZh9mQ26Yg2YbZjtin2YLZjtip2Z4g2YTZkdmO2YfZjtinINi02ZDYsduh2KjZniDZiNmO2YTZjtmD2Y/ZhduhINi02ZDYsduh2KjZjyDZitmO2YjbodmF2ZYg2YXZkdmO2LnbodmE2Y/ZiNmF2ZbvtL4gW9in2YTYtNi52LHYp9ihOiAxNTVdLg=="}]},
  {"item":6287,"lesson":3130,"md5_old":"5f5e6a63b9a9c9871a284a4e860d99a4","md5_new":"a3b96afcdb8a3ff4286fb75245cd7b66","edits":[{"at":988,"len":151,"b":"77S/2YHZjtmG2Y7Yp9iv2Y7ZidmwINmB2ZDZiiDZsdmE2LjZkdmP2YTZj9mF2Y7ZsNiq2ZAg2KPZjtmGINmE2ZHZjtin2ZMg2KXZkNmE2Y7ZsNmH2Y4g2KXZkNmE2ZHZjtin2ZMg2KPZjtmG2KrZjiDYs9mP2Kjbodit2Y7ZsNmG2Y7Zg9mOINil2ZDZhtmR2ZDZiiDZg9mP2YbYqtmPINmF2ZDZhtmOINmx2YTYuNmR2Y7ZsNmE2ZDZhdmQ2YrZhtmO77S+IFvYp9mE2ZLYo9mO2YbZktio2ZDZitmO2KfYodmQOiA4N10u"}]},
  {"item":6288,"lesson":3131,"md5_old":"03e8d35ce3d3a5d2551cd95ed971125d","md5_new":"fe9da29e7c1c76326c5e754049ed38e4","edits":[{"at":569,"len":153,"b":"77S/2YfZjtmw2LDZkNmH2ZDbpiDZhtmO2KfZgtmO2KnZjyDZsdmE2YTZkdmO2YfZkCDZhNmO2YPZj9mF26Eg2KHZjtin2YrZjtip2ZfbliDZgdmO2LDZjtix2Y/ZiNmH2Y7YpyDYqtmO2KPbodmD2Y/ZhNuhINmB2ZDZitmTINij2Y7Ysduh2LbZkCDZsdmE2YTZkdmO2YfZkNuWINmI2Y7ZhNmO2Kcg2KrZjtmF2Y7Ys9mR2Y/ZiNmH2Y7YpyDYqNmQ2LPZj9mI2ZPYodmW77S+IFvYp9mE2ZLYo9mO2LnZktix2Y7Yp9mB2ZA6IDczXS4="}]}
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
values ('393', 'شروطُ الاستشهاد بالآية — الخطوةُ الأولى: الآيةُ المقسومة تُضمّ، ولا ابتداءَ بمدغَم، والقائلُ كما في الآية', now())
on conflict (n) do update set applied_at = now();
