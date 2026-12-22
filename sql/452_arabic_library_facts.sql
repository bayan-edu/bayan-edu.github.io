/* ══════════════════════════════════════════════════════════
   452 · أخطاءُ المعلومات المقطوعُ بها بعد فحص المكتبة (15 كتاباً): الفصولُ الأربعة · النحلُ والجيف · الرصاصُ في القلم · العلقةُ في الحلق · الأخوان رايت · سيشل · السطحُ المائل … — والأسئلةُ تتبع (حقلان) — بحكم المالك

   لماذا: فحصُ المكتبة (٢٢ ديسمبر · `.tts-compare/audit-446/`) ثمّ «الأسماء والأخطاء» من المالك — أخطاءُ المعلومات أوّلاً، ما يُقطع
   به منها وحده: معلومةٌ علميّةٌ أو تاريخيّةٌ خاطئة، أو تناقضٌ في النصّ نفسه، أو نسبةٌ لا تثبت. وما يحتاج تحقيقاً (3388 القطيعيّ ·
   3400 إبراهيم بن المهدي · 3482 التوقيع · 3639 · 3571 · 3046) مؤجَّل.
     i2798 · النصّ يورد سطرين لا ثلاثة
     i2798 · ويتبعه
     i3325 · ترجمةٌ خاطئة لـinclined plane («طائرة» aeroplane) ⇐ السطحُ المائل، الآلةُ البسيطة
     i3347 · سيشل ليست جزرَ القمر — دولتان مختلفتان
     i3348 · فصولُ السنة أربعة؛ والرياحُ الموسميّة فصلٌ محلّيّ يذكره النصّ بعدها للهند
     i3362 · النحلُ لا يبيض في الجيف — الذبابُ يفعل
     i3362 · ويتبعه
     i3362 · ويتبعه
     i3527 · قلمُ الرصاص لا رصاصَ فيه، لبُّه من الغرافيت
     i3549 · الأخوان رايت لم يطوّرا محرّكَ الاحتراق الداخليّ، بل استعملا محرّكاً منه في طائرتهما
     i3553 · شيتا خالةُ فافا (والنصّ: «ابن خالتي الجديد») ⇐ زوجُها زوجُ خالته لا عمُّه
     i3286 · «أوّلُ موسوعةٍ في العالم» غيرُ صحيح · وأسماءٌ بالحروف اللاتينيّة لا تفيد القارئ
     i3286 · حرفٌ لاتينيّ
     i3559 · هواتفُ الحقيبة في الثمانينيّات خلويّةٌ عبر الأبراج لا عبر الأقمار الصناعيّة
     i3561 · ملعقةٌ ونصفٌ كبيرة من الملح مقدارٌ مفرطٌ ضارّ
     i3643 · العلقةُ تعلق بالحلق ولا تعيش في المعدة (وكذا في الأصل)
     i3643 · ويتبعه
     i3425 · نسبةُ مثلٍ عامّيٍّ حديث («على رأسه ريشة») إلى الحكاية تأصيلٌ لا يثبت
     i3433 · سنةُ ٣٤٢ جُعلت للموسمين معاً — تناقض
     i3465 · زعمُ أنّ الليمون ترياقٌ للسموم لا يُنفى صراحةً في النصّ

   الطريقة: النصوصُ مخزّنةٌ بترتيبين للشدّة والحركة (بعضُها ليس NFC)، فلا يُطابَق القديمُ بحروفه بل بعد التطبيع: يُعثر على المقطع
   مرّةً واحدةً في النصّ المطبَّع، ثمّ على مقطعه الخامّ الذي يطابقه تطبيعاً ولا يشطر حرفاً عن حركاته، فيُبدَّل وحدَه ويبقى ما حوله
   بحروفه (وفيه آياتُ المجمع التي ليست NFC عن قصد). الحرّاس: البصمةُ القديمة لكلّ نصٍّ وحقل · مرّةً واحدة · وكلُّ جديدٍ مرّةً واحدة بعده.
   ══════════════════════════════════════════════════════════ */
do $do$
declare
  r record; v_txt text; v_nt text; v_tg text; v_now text; v_p int; v_l int; s int; ln int; v_s int; v_ln int;
  v_seen text[] := '{}'; v_new jsonb := '{}'; n_done int := 0; n_obj int := 0; n_mv int := 0; c text;
  v_cm constant text := '[\u064B-\u065F\u0670\u06D6-\u06ED]';
begin
  for r in select * from (values
    (0,'i',2798,'8991f86fec5a70f2341b6ffc4e1c9f65','2YHZjtmI2Y7YrNmO2K/ZjiDZgdmQ2YrZh9mO2Kcg2KvZjtmE2Y7Yp9ir2Y7YqdmOINij2Y7Ys9mS2LfZj9ix2Y0u','2YHZjtmI2Y7YrNmO2K/ZjiDZgdmQ2YrZh9mO2Kcg2LPZjti32ZLYsdmO2YrZktmG2ZAu'),
    (1,'i',2798,'8991f86fec5a70f2341b6ffc4e1c9f65','2YPZjtin2YbZjtiq2ZAg2KfZhNmS2KPZjtiz2ZLYt9mP2LHZjyDZhdmO2YPZktiq2Y/ZiNio2Y7YqdmL','2YPZjtin2YbZjiDYp9mE2LPZjtmR2LfZktix2Y7Yp9mG2ZAg2YXZjtmD2ZLYqtmP2YjYqNmO2YrZktmG2ZA='),
    (2,'i',3325,'4739112fe996fe03186b6604a46c6204','MS0g2LfZjtin2KbZkNix2Y7YqdmMINmF2Y7Yp9im2ZDZhNmO2KnZjA==','MS0g2LPZjti32ZLYrdmMINmF2Y7Yp9im2ZDZhNmM'),
    (3,'i',3347,'28114ffdf7456244e5dc17984c78d097','2YjZjtin2YTYs9mQ2ZHZiti02ZDZitmE2ZIgKNis2Y/YstmP2LHZkCDYp9mE2ZLZgtmP2YXZjtix2ZApLg==','2YjZjtiz2ZDZiti02ZDZhNmOLg=='),
    (4,'i',3348,'6828cd492cb0772d271c1ed846b1f166','2K3ZjtmI2ZLZhNmOINin2YTZkti52Y7Yp9mE2Y7ZhdmQINmK2Y/ZiNis2Y7Yr9mPINiu2Y7ZhdmS2LPZjtip2Y8g2YHZj9i12Y/ZiNmE2Y06INin2YTYsdmO2ZHYqNmQ2YrYudmP2Iwg2YjZjtin2YTYtdmO2ZHZitmS2YHZj9iMINmI2Y7Yp9mE2LHZkNmR2YrZjtin2K3ZjyDYp9mE2ZLZhdmO2YjZktiz2ZDZhdmQ2YrZjtmR2KnZj9iMINmI2Y7Yp9mE2ZLYrtmO2LHZkNmK2YHZj9iMINmI2Y7Yp9mE2LTZkNmR2KrZjtin2KHZjy4=','2YHZkNmKINij2Y7Zg9mS2KvZjtix2ZAg2KjZj9mE2ZLYr9mO2KfZhtmQINin2YTZkti52Y7Yp9mE2Y7ZhdmQINij2Y7YsdmS2KjZjti52Y7YqdmPINmB2Y/YtdmP2YjZhNmNOiDYp9mE2LHZjtmR2KjZkNmK2LnZj9iMINmI2Y7Yp9mE2LXZjtmR2YrZktmB2Y/YjCDZiNmO2KfZhNmS2K7Zjtix2ZDZitmB2Y/YjCDZiNmO2KfZhNi02ZDZkdiq2Y7Yp9ih2Y8u'),
    (5,'i',3362,'33f609c9541d88f323ee939a55bce65d','2aIuINin2YTZhtmO2ZHYrdmS2YTZjtip2Y8u','2aIuINin2YTYsNmP2ZHYqNmO2KfYqNmO2KnZjy4='),
    (6,'i',3362,'33f609c9541d88f323ee939a55bce65d','2KfZhNmE2Y7ZkdmC2ZLZhNmO2YLZjyDZiNmO2KfZhNmG2Y7Zkdit2ZLZhNmP','2KfZhNmE2Y7ZkdmC2ZLZhNmO2YLZjyDZiNmO2KfZhNiw2Y/Zkdio2Y7Yp9io2Y8='),
    (7,'i',3362,'33f609c9541d88f323ee939a55bce65d','2KrZjtij2ZLYqtmQ2Yog2KfZhNmG2Y7Zkdit2ZLZhNmPINmI2Y7YqtmO2LPZktiq2Y7YrtmS2K/ZkNmF2Y8g2KfZhNmE2Y/Zkdit2Y/ZiNmF2Y4g2KfZhNmS2YXZjtmK2ZLYqtmO2KnZjiDZg9mO2YXZjtij2ZLZiNmL2Ykg2YTZkNio2Y7ZitmS2LbZkNmH2Y7Ypy4=','2YrZjtij2ZLYqtmQ2Yog2KfZhNiw2Y/Zkdio2Y7Yp9io2Y8g2YjZjtmK2Y7YttmO2LnZjyDYqNmO2YrZkti22Y7Zh9mPINmB2ZDZiiDYp9mE2YTZj9mR2K3Zj9mI2YXZkCDYp9mE2ZLZhdmO2YrZktiq2Y7YqdmQLg=='),
    (8,'i',3527,'f718c8f02f15dd44a5942a4cbfb7abd7','2LfZjti52ZLZhdmOINin2YTZktiu2Y7YtNmO2KjZkCDZiNmO2KfZhNix2Y7Zkdi12Y7Yp9i12ZA=','2LfZjti52ZLZhdmOINin2YTZktiu2Y7YtNmO2KjZkA=='),
    (9,'i',3549,'b9b71046da4a7253ef26fa5963203582','2LfZjtmI2Y7Zkdix2Y4g2KfZhNmS2KPZjtiu2Y7ZiNmO2KfZhtmQINix2Y7Yp9mK2ZLYqtmSINmH2Y7YsNmO2Kcg2KfZhNmS2YXZj9it2Y7YsdmQ2ZHZg9mOINmI2Y7YudmO2YXZkNmE2Y7YpyDYudmO2YTZjtmK2ZLZh9mQINit2Y7YqtmO2ZHZiSDZitmO2KrZjtmF2Y7Zg9mO2ZHZhtmO2Kcg2YXZkNmG2ZIg2KrZjti02ZLYutmQ2YrZhNmQINin2YTYt9mO2ZHYp9im2ZDYsdmO2KfYqtmQLg==','2YjZjtin2LPZktiq2Y7YudmS2YXZjtmE2Y4g2KfZhNmS2KPZjtiu2Y7ZiNmO2KfZhtmQINix2Y7Yp9mK2ZLYqtmSINmF2Y/YrdmO2LHZkNmR2YPZi9inINmF2ZDZhtmS2YfZjyDZhNmQ2KrZjti02ZLYutmQ2YrZhNmQINij2Y7ZiNmO2ZHZhNmQINi32Y7Yp9im2ZDYsdmO2KnZjS4='),
    (10,'i',3553,'840280539fd8a043988ac40110b4967c','2YjZjti52Y7ZhdmP2ZHZg9mOINmH2Y/ZiNmOINin2YTZktij2Y7YqNmP','2YjZjtiy2Y7ZiNmS2KzZjyDYrtmO2KfZhNmO2KrZkNmD2Y4g2YfZj9mI2Y4g2KfZhNmS2KPZjtio2Y8='),
    (11,'i',3286,'9ff484dd95d791d528cfaff297ff3dfd','2YHZkNmKINij2Y7ZiNmO2ZHZhNmQINmF2Y7ZiNmS2LPZj9mI2LnZjtip2Y0g2YHZkNmKINin2YTZkti52Y7Yp9mE2Y7ZhdmQ2Iwg2YjZjtmH2ZDZitmOINij2Y7YqNmQ2YrZhNmO2KfYtNmS2KrZjtin2LHZktiq2ZIg2KrZkti02ZDZitmG2ZLYqtmO2KfZhdmO2KfZhtmQ2YogKEFiaGlsYXNoaXRhcnRoIGNoaW50YW1hbmkpINij2Y7ZiNmSINmF2Y7Yp9mG2Y7Yp9iz2Y/ZiNmE2Y7Yp9iz2ZIgKE1hbmFzb2xsYXMpINin2YTZktmF2Y7Zg9mS2KrZj9mI2KjZjtip2ZAg2YHZkNmKINin2YTZktmC2Y7YsdmS2YbZkCDYp9mE2KvZjtmR2KfZhtmQ2YrZjiDYudmO2LTZjtix2Y4g2KjZkNmK2Y7Yr9mQINin2YTZktmF2Y7ZhNmQ2YPZkCDYs9mP2YjZhdmQ2YrYtNmS2YjZjtin2LHZjiAoU29tZXNod2FyKdiMINmB2Y7YpdmQ2YbZjtmRINi02Y7ZitmS2KbZi9inINmF2Y/YtNmO2KfYqNmQ2YfZi9inINmE2ZDZhNmS2KjZj9mI2LHZkNmKINi12Y/ZhtmQ2LnZjiDZgdmQ2Yog2LDZjtmE2ZDZg9mOINin2YTZktmI2Y7ZgtmS2KrZkCDZiNmO2YPZjtin2YbZjiDZitmP2LPZjtmF2Y7ZkdmJINio2Y7Yp9mH2Y7Yp9mE2ZDZitmD2Y7YpyAocGFoYWxpa2Ep2Iw=','2YHZkNmKINmF2Y7ZiNmS2LPZj9mI2LnZjtip2Y0g2YfZkNmG2ZLYr9mQ2YrZjtmR2KnZjSDZgtmO2K/ZkNmK2YXZjtip2Y0g2YPZj9iq2ZDYqNmO2KrZkiDZgdmQ2Yog2KfZhNmS2YLZjtix2ZLZhtmQINin2YTYq9mO2ZHYp9mG2ZDZitmOINi52Y7YtNmO2LHZjtiMINmB2Y7YpdmQ2YbZjtmRINi02Y7ZitmS2KbZi9inINmF2Y/YtNmO2KfYqNmQ2YfZi9inINmE2ZDZhNmS2KjZj9mI2LHZkNmKINi12Y/ZhtmQ2LnZjiDZgdmQ2Yog2LDZjtmE2ZDZg9mOINin2YTZktmI2Y7ZgtmS2KrZkNiM'),
    (12,'i',3286,'9ff484dd95d791d528cfaff297ff3dfd','2KfZhNmS2KjZkNmK2YTZjyAoQmhlbCk6','2KfZhNmS2KjZkNmK2YTZjzo='),
    (13,'i',3559,'7bb911a014df5233136200d1f6e73290','2YPZjtin2YbZjiDZh9mO2LDZjtinINin2YTZktmH2Y7Yp9iq2ZDZgdmPINmK2Y7YudmS2YXZjtmE2Y8g2KjZkNin2YTZktij2Y7ZgtmS2YXZjtin2LHZkCDYp9mE2LXZkNmR2YbZjtin2LnZkNmK2Y7Zkdip2ZDYjCDYqNmQ2K3ZjtmK2ZLYq9mPINmK2Y/ZhdmS2YPZkNmG2Y/Zh9mPINin2YTZkNin2KrZkNmR2LXZjtin2YTZjyDYqNmQ2YfZjtmI2Y7Yp9iq2ZDZgdmOINij2Y/YrtmS2LHZjtmJINio2ZDYp9iz2ZLYqtmQ2K7Zktiv2Y7Yp9mF2ZAg2KfZhNmS2KPZjtmC2ZLZhdmO2KfYsdmQINin2YTYtdmQ2ZHZhtmO2KfYudmQ2YrZjtmR2KnZkC4=','2YPZjtin2YbZjiDZh9mO2LDZjtinINin2YTZktmH2Y7Yp9iq2ZDZgdmPINmK2Y7YqtmO2ZHYtdmQ2YTZjyDYqNmQ2KPZjtio2ZLYsdmO2KfYrNmNINmC2Y7YsdmQ2YrYqNmO2KnZjSDYqtmO2YbZktmC2Y/ZhNmPINmF2Y/Zg9mO2KfZhNmO2YXZjtin2KrZkNmH2ZAg2KXZkNmE2Y7ZiSDYp9mE2ZLZh9mO2YjZjtin2KrZkNmB2ZAg2KfZhNmS2KPZj9iu2ZLYsdmO2Yku'),
    (14,'i',3561,'330d72dba4aaf4041c8cef406f51e53e','2YXZkNmE2ZLYrdmMIC0gMSDZiNmOIDEvMiDZhdmQ2YTZkti52Y7ZgtmO2KnZjSDZg9mO2KjZkNmK2LHZjtip2Y0u','2YXZkNmE2ZLYrdmMIC0gMSDZiNmOIDEvMiDZhdmQ2YTZkti52Y7ZgtmO2KnZjSDYtdmO2LrZkNmK2LHZjtip2Y0u'),
    (15,'i',3643,'d043969847298b683934f21c5572e58f','2YHZjtmC2Y7Yr9mQINin2LPZktiq2Y7ZgtmO2LHZjtmRINmB2ZDZiiDZhdmO2LnZkNiv2Y7YqdmQINin2YTYtNmO2ZHYp9io2ZDZkQ==','2YHZjtmC2Y7Yr9mQINin2LPZktiq2Y7ZgtmO2LHZjtmRINmB2ZDZiiDYrdmO2YTZktmC2ZAg2KfZhNi02Y7Zkdin2KjZkNmR'),
    (16,'i',3643,'d043969847298b683934f21c5572e58f','2KrZjtix2Y7Zg9mO2KrZkiDYrNmQ2K/Zjtin2LHZjiDYp9mE2ZLZhdmO2LnZkNiv2Y7YqdmQ','2KrZjtix2Y7Zg9mO2KrZkiDYrdmO2YTZktmC2Y7Zh9mP'),
    (17,'i',3425,'5ba02a8093163aeeb33b5921bb19c110','2YjZhdmG2ZIg2YfYsNmH2ZAg2KfZhNit2YrZhNip2ZAg2KfZhNiw2Y7ZkdmD2YrZjtmR2KnZkNiMINmB2YrZhdmO2Kcg2YrZj9mC2Y7Yp9mE2Y/YjCDYp9mG2LfZhNmC2Y4g2YHZkNmKINmD2YTYp9mF2ZAg2KfZhNi52LHYqNmQINmI2KrYsdin2KvZh9mF2Y8g2KfZhNmF2KvZhNmPINin2YTYtNmO2ZHZh9mK2LHZjzogwqvYudmE2Y7ZiSDYsdij2LPZh9mQINix2YrYtNip2YwhwrvYjCDZg9mF2Y7YpyDZgtin2YTZj9mI2Kcg2YLYr9mK2YXZi9inOg==','2YjZgdmQ2Yog2YXYq9mE2ZAg2YfYsNmH2ZAg2KfZhNit2YrZhNip2ZAg2YLYp9mE2KrZkCDYp9mE2LnYsdio2Y8g2YLYr9mK2YXZi9inOg=='),
    (18,'i',3433,'2af707e4f621643ebe2a5b86b1a414d6','2YjYrdmE2Y7ZkSDZhdmI2LPZhdmPINin2YTYrdis2ZDZkSDYp9mE2KzYr9mK2K/ZjyDYs9mG2KnZjiDYp9ir2YbYqtmK2YbZkCDZiNij2LHYqNi52YrZhtmO2Iw=','2YjYrdmE2Y7ZkSDZhdmI2LPZhdmPINin2YTYrdis2ZDZkSDYp9mE2KzYr9mK2K/Zj9iM'),
    (19,'i',3465,'47567983990b2620b88222ba86bca0f7','2YTZitmP2LnYt9mJINin2YTZhdmO2LXZktmE2Y4g2KfZhNmF2LbYp9iv2Y7ZkSDZhNmE2LPZj9mR2YXZkNmRLg==','2YTZitmP2LnYt9mJINin2YTZhdmO2LXZktmE2Y4g2KfZhNmF2LbYp9iv2Y7ZkSDZhNmE2LPZj9mR2YXZkNmR2Jsg2YHYp9mE2YTZjtmR2YrZhdmI2YbZjyDZhNinINmK2Y/YqNi32YTZjyDYs9mF2Y7ZkSDYp9mE2KPZgdi52Yku'),
    (20,'k',29220,'93b56fab317ddf648a761d0018c857c6','2YHZjtmI2Y7YrNmO2K/ZjiDZgdmQ2YrZh9mO2Kcg2KvZjtmE2Y7Yp9ir2Y7YqdmOINij2Y7Ys9mS2LfZj9ix2Y0u','2YHZjtmI2Y7YrNmO2K/ZjiDZgdmQ2YrZh9mO2Kcg2LPZjti32ZLYsdmO2YrZktmG2ZAu'),
    (21,'q',35593,'88f706f643af1907db6af1acab7cd17e','2YHZkNmKINmF2Y7YudmQ2K/Zjtip2ZAg2KfZhNi02Y7Zkdin2KjZkNmR','2YHZkNmKINit2Y7ZhNmS2YLZkCDYp9mE2LTZjtmR2KfYqNmQ2ZE=')) e(k, t, id, md5_old, w, n) order by k loop
    v_tg := normalize(convert_from(decode(r.w,'base64'),'UTF8'), NFC);
    v_now := convert_from(decode(r.n,'base64'),'UTF8');
    v_txt := case r.t when 'i' then (select body from items where lesson_id = r.id and kind = 'text')
                      when 'q' then (select body from questions where id = r.id)
                      when 'o' then (select body from options where id = r.id)
                      when 'k' then (select explanation from question_keys where question_id = r.id)
                      when 'L' then (select title from lessons where id = r.id)
                      when 'I' then (select title from items where id = r.id)
                      when 'Z' then (select title from quizzes where id = r.id) end;
    if v_txt is null then raise exception '452: % % غائب — لا يُكتب شيء', r.t, r.id; end if;
    if not (r.t || r.id = any(v_seen)) then
      if md5(v_txt) <> r.md5_old then raise exception '452: % % تغيّر منذ القياس — لا يُكتب شيء', r.t, r.id; end if;
      v_seen := v_seen || (r.t || r.id); n_obj := n_obj + 1;
    end if;
    v_nt := normalize(v_txt, NFC);
    if (length(v_nt) - length(replace(v_nt, v_tg, ''))) / length(v_tg) <> 1 then
      raise exception '452: المقطع % في % % ليس مرّةً واحدة — لا يُكتب شيء', r.k, r.t, r.id; end if;
    v_p := strpos(v_nt, v_tg); v_l := length(v_tg); v_s := null;
    <<find>> for s in greatest(1, v_p - 40) .. v_p + 40 loop
      for ln in greatest(1, v_l - 8) .. v_l + 8 loop
        if s + ln - 1 <= length(v_txt) and normalize(substr(v_txt, s, ln), NFC) = v_tg
           and (s = 1 or substr(v_txt, s, 1) !~ v_cm) and substr(v_txt, s + ln, 1) !~ v_cm then
          if v_s is not null and (v_s <> s or v_ln <> ln) then
            raise exception '452: المقطع % في % % له أكثرُ من موضعٍ خامّ — لا يُكتب شيء', r.k, r.t, r.id; end if;
          v_s := s; v_ln := ln;
        end if;
      end loop;
    end loop;
    if v_s is null then raise exception '452: المقطع % في % % لم يُعثر على خامّه — لا يُكتب شيء', r.k, r.t, r.id; end if;
    v_txt := substr(v_txt, 1, v_s - 1) || v_now || substr(v_txt, v_s + v_ln);
    if v_now <> '' and (length(v_txt) - length(replace(v_txt, v_now, ''))) / length(v_now) <> 1 then
      raise exception '452: الجديدُ % في % % ليس مرّةً واحدة بعد التبديل — لا يُكتب شيء', r.k, r.t, r.id; end if;
    case r.t when 'i' then update items set body = v_txt where lesson_id = r.id and kind = 'text';
             when 'q' then update questions set body = v_txt where id = r.id;
             when 'o' then update options set body = v_txt where id = r.id;
             when 'k' then update question_keys set explanation = v_txt where question_id = r.id;
             when 'L' then update lessons set title = v_txt where id = r.id;
             when 'I' then update items set title = v_txt where id = r.id;
             when 'Z' then update quizzes set title = v_txt where id = r.id; end case;
    n_done := n_done + 1;
    v_new := v_new || jsonb_build_object(r.t || r.id, left(md5(v_txt), 8));
  end loop;
  if n_done <> 22 or n_obj <> 17 then raise exception '452: العدُّ غيرُ المتوقَّع (% · %)', n_done, n_obj; end if;
  raise notice '452 · كُتبت: % تبديلاً في % موضعاً — البصماتُ الجديدة: %', n_done, n_obj, v_new;
end
$do$;

insert into public.sql_log (n, title, applied_at)
values ('452', 'أخطاءُ المعلومات المقطوعُ بها بعد فحص المكتبة (15 كتاباً): الفصولُ الأربعة · النحلُ والجيف · الرصاصُ في القلم · العلقةُ في الحلق · الأخوان رايت · سيشل · السطحُ المائل … — والأسئلةُ تتبع (حقلان) — بحكم المالك', now())
on conflict (n) do update set applied_at = now();
