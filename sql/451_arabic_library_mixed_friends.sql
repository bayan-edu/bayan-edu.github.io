/* ══════════════════════════════════════════════════════════
   451 · صداقاتُ الجنسين في وقت الفراغ تصير قرابة (3 كتب): 2787 · 2845 (وعنوانُه «إخوتي») · 2971 — والأسئلةُ تتبع (21 حقلاً) — بحكم المالك

   لماذا: السياسة (graded-reading-author §٩): «Male and female characters who are not family meet only in settings such as a
   classroom, shop… never as friends spending free time together, at any age» — ولم تحسم ما يُصنع بالكتاب، فرُفع فحكم المالك
   (٢٢ ديسمبر): «يصيرون إخوة أو أبناء عمّ» ⇐ تبقى القصّة، وتُبدَّل الكلمةُ التي تصف الصلة، وكلُّ حقلٍ يذكرها يتبع.
     i2787 · أصدقاءُ من الجنسين يلعبون معاً ⇐ إخوة
     i2845 · صداقةُ ولدٍ وبنات يلعبون ويسبحون معاً ⇐ إخوة
     i2845 · ويتبعه
     i2971 · ولدان يدعوان بنتاً بلا قرابة إلى اللعب ⇐ إخوتُها
     i2971 · ويتبعه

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
    (0,'i',2787,'d7a5d4b5cd4b1f39a2df8eee70971ea7','2KPZjtix2ZLYqNmO2LnZjtip2Y8g2KPZjti12ZLYr9mQ2YLZjtin2KHZjiDZitmP2LHZkNmK2K/Zj9mI2YbZjg==','2KPZjtix2ZLYqNmO2LnZjtip2Y8g2KXZkNiu2ZLZiNmO2KnZjSDZitmP2LHZkNmK2K/Zj9mI2YbZjg=='),
    (1,'i',2845,'8181a7576efccb66e5f7f093e4de60d0','2YTZjtiv2Y7ZitmO2ZEg2KPZjtix2ZLYqNmO2LnZjtip2Y8g2KPZjti12ZLYr9mQ2YLZjtin2KHZji4=','2YTZjtiv2Y7ZitmO2ZEg2KPZjtix2ZLYqNmO2LnZjtip2Y8g2KXZkNiu2ZLZiNmO2KnZjS4='),
    (2,'i',2845,'8181a7576efccb66e5f7f093e4de60d0','2LXZjtiv2ZDZitmC2Y7YqtmQ2Yog2LLZkNmK2LLZj9mI','2KPZj9iu2ZLYqtmQ2Yog2LLZkNmK2LLZj9mI'),
    (3,'i',2971,'7ce079f38f01d207293943e6692aea33','2YPZjtin2YbZjtinINi12Y7Yr9mQ2YrZgtmO2YrZktmG2ZAg2YXZj9mC2Y7YsdmO2ZHYqNmO2YrZktmG2ZA=','2YPZjtin2YbZjtinINij2Y7YrtmO2YjZjtmK2ZLZhtmQINmF2Y/YqtmO2K3Zjtin2KjZjtmR2YrZktmG2ZA='),
    (4,'i',2971,'7ce079f38f01d207293943e6692aea33','2LHZjtij2Y7YqtmS2YfZj9mF2Y7YpyDZhdmP2YjZhtmS2YrZjtinINmK2Y7Ys9mQ2YrYsdmO2KfZhtmQ','2LHZjtij2Y7YqtmS2YfZj9mF2Y7YpyDYo9mP2K7Zktiq2Y/Zh9mP2YXZjtinINmF2Y/ZiNmG2ZLZitmO2Kcg2YrZjtiz2ZDZitix2Y7Yp9mG2ZA='),
    (5,'k',29100,'92d04b18a1ff81935f67a8207093e979','2KPZjtix2ZLYqNmO2LnZjtip2Y8g2KPZjti12ZLYr9mQ2YLZjtin2KHZjQ==','2KPZjtix2ZLYqNmO2LnZjtip2Y8g2KXZkNiu2ZLZiNmO2KnZjQ=='),
    (6,'o',1597915,'94e6a9fd3f4b1f71df6e2f34c75f3417','2LPZjtio2ZLYudmO2KnZjyDYo9mO2LXZktiv2ZDZgtmO2KfYodmN','2LPZjtio2ZLYudmO2KnZjyDYpdmQ2K7ZktmI2Y7YqdmN'),
    (7,'o',1597916,'b471c2e2d1c48adab9f3500ed1394d6c','2KPZjtix2ZLYqNmO2LnZjtip2Y8g2KPZjti12ZLYr9mQ2YLZjtin2KHZjQ==','2KPZjtix2ZLYqNmO2LnZjtip2Y8g2KXZkNiu2ZLZiNmO2KnZjQ=='),
    (8,'o',1597917,'388581dd8000cc5ea51b0565796eb120','2LnZjti02Y7YsdmO2KnZjyDYo9mO2LXZktiv2ZDZgtmO2KfYodmN','2LnZjti02Y7YsdmO2KnZjyDYpdmQ2K7ZktmI2Y7YqdmN'),
    (9,'o',1597921,'53b31bc4d937db2db118598ae250f4f4','2KfZhNij2Y7YtdmS2K/ZkNmC2Y7Yp9ih2ZA=','2KfZhNil2ZDYrtmS2YjZjtip2ZA='),
    (10,'q',29100,'e60a8abe6c27386fa28786b790249c7f','2YPZjtmF2ZIg2LXZjtiv2ZDZitmC2YvYpyDYo9mO2LHZjtin2K/Zj9mI2Kc=','2YPZjtmF2ZIg2LnZjtiv2Y7Yr9mPINin2YTYpdmQ2K7ZktmI2Y7YqdmQINin2YTZjtmR2LDZkNmK2YbZjiDYo9mO2LHZjtin2K/Zj9mI2Kc='),
    (11,'q',29103,'4cb6d3c5e9f8699885cec041be7d3d59','2LXZkNmE2ZIg2YPZj9mE2Y7ZkSDYtdmO2K/ZkNmK2YLZjQ==','2LXZkNmE2ZIg2YPZj9mE2Y7ZkSDZiNmO2KfYrdmQ2K/ZjSDZhdmQ2YbZjiDYp9mE2KXZkNiu2ZLZiNmO2KnZkA=='),
    (12,'q',29104,'5a90ba47c162afa72546f69af41b4caa','2KzZjtmF2ZDZiti52ZAg2KfZhNij2Y7YtdmS2K/ZkNmC2Y7Yp9ih2ZA=','2KzZjtmF2ZDZiti52ZAg2KfZhNil2ZDYrtmS2YjZjtip2ZA='),
    (13,'k',29880,'79d1b2bd041935d0881b573fc9dd6126','2YTZjtiv2Y7ZitmO2ZEg2KPZjtix2ZLYqNmO2LnZjtip2Y8g2KPZjti12ZLYr9mQ2YLZjtin2KHZji4=','2YTZjtiv2Y7ZitmO2ZEg2KPZjtix2ZLYqNmO2LnZjtip2Y8g2KXZkNiu2ZLZiNmO2KnZjS4='),
    (14,'k',29882,'fd75c13821afa27ff74b0536ccb84c28','2LXZjtiv2ZDZitmC2Y7YqtmQ2Yog2LLZkNmK2LLZj9mI','2KPZj9iu2ZLYqtmQ2Yog2LLZkNmK2LLZj9mI'),
    (15,'o',1600309,'a56e5be54ab882ff77d9621ef2d4dd1d','2KPZjtix2ZLYqNmO2LnZjtip2Y8g2KPZjti12ZLYr9mQ2YLZjtin2KHZjg==','2KPZjtix2ZLYqNmO2LnZjtip2Y8g2KXZkNiu2ZLZiNmO2KnZjQ=='),
    (16,'o',1600310,'71fbf21ce0ccb0be0be88455bc00e93c','2KvZjtmE2Y7Yp9ir2Y7YqdmPINij2Y7YtdmS2K/ZkNmC2Y7Yp9ih2Y4=','2KvZjtmE2Y7Yp9ir2Y7YqdmPINil2ZDYrtmS2YjZjtip2Y0='),
    (17,'o',1600311,'45d24cf5b05ce378d72cec4a0c08cb93','2LPZjtio2ZLYudmO2KnZjyDYo9mO2LXZktiv2ZDZgtmO2KfYodmO','2LPZjtio2ZLYudmO2KnZjyDYpdmQ2K7ZktmI2Y7YqdmN'),
    (18,'o',1600322,'6d428752a6d47e6be15358a3bf24d637','2KfZhNi12Y7Zkdiv2ZDZitmC2Y4g2YrZjtis2ZDYqNmPINij2Y7ZhtmSINmK2Y/YrNmS2KjZkNix2Y4g2KPZjti12ZLYr9mQ2YLZjtin2KHZjtmH2Y8=','2KfZhNij2Y7YrtmOINmK2Y7YrNmQ2KjZjyDYo9mO2YbZkiDZitmP2KzZktio2ZDYsdmOINil2ZDYrtmS2YjZjtiq2Y7Zh9mP'),
    (19,'q',29880,'c24393ee0b4f7d38a76da43b79f96266','2YPZjtmF2ZIg2LXZjtiv2ZDZitmC2YvYpyDZhNmO2K/ZjtmJINiz2ZDZitmF2Y/ZiA==','2YPZjtmF2ZIg2LnZjtiv2Y7Yr9mPINil2ZDYrtmS2YjZjtip2ZAg2LPZkNmK2YXZj9mI'),
    (20,'q',29882,'994626da97ea84e3f6b1742f63997039','2LXZkNmE2ZIg2YPZj9mE2Y7ZkSDYtdmO2K/ZkNmK2YLZjSDZhdmQ2YbZkiDYo9mO2LXZktiv2ZDZgtmO2KfYodmQINiz2ZDZitmF2Y/ZiA==','2LXZkNmE2ZIg2YPZj9mE2Y7ZkSDZiNmO2KfYrdmQ2K/ZjSDZhdmQ2YbZkiDYpdmQ2K7ZktmI2Y7YqdmQINiz2ZDZitmF2Y/ZiA=='),
    (21,'q',29884,'e7791b40f8a162c5095f3e8ec235384f','2YXZj9i02Y7Yp9ix2Y7Zg9mO2KnZkCDZg9mP2YTZkNmRINi12Y7Yr9mQ2YrZgtmN','2YXZj9i02Y7Yp9ix2Y7Zg9mO2KnZkCDZg9mP2YTZkNmRINmI2Y7Yp9it2ZDYr9mNINmF2ZDZhtmSINil2ZDYrtmS2YjZjtiq2ZDZh9mQ'),
    (22,'o',1602476,'80ffee307c2fa2f01780ca801c54edc0','2KjZkNi12Y7Yr9mQ2YrZgtmQ2YfZkCDYqtmP2LTZj9mI2LHZj9mI','2KjZkNij2Y7YrtmQ2YrZh9mQINiq2Y/YtNmP2YjYsdmP2Yg='),
    (23,'o',1602477,'77c6d31990cf4eaa40e5db73f1b18ec3','2YTZkNmE2LXZjtmR2K/ZkNmK2YLZjtmK2ZLZhtmQ','2YTZkNij2Y7YrtmO2YjZjtmK2ZLZh9mO2Kc='),
    (24,'o',1602482,'8b404208a116f2b531c1ed39ecf93d70','2LXZkNmG2Y7Zkdin2LHZjtin2KrZkCDYp9mE2LXZjtmR2K/ZkNmK2YLZjtmK2ZLZhtmQ','2LXZkNmG2Y7Zkdin2LHZjtin2KrZkCDYo9mO2K7ZjtmI2Y7ZitmS2YfZjtin'),
    (25,'q',30564,'0ce718aa214274fc956780fdf4dd0d88','2LHZjtij2Y7YqtmSINi12Y7Yr9mQ2YrZgtmO2YrZktmH2Y7Ypw==','2LHZjtij2Y7YqtmSINij2Y7YrtmO2YjZjtmK2ZLZh9mO2Kc='),
    (26,'L',2845,'029f6e1196e2d12f187b1b6ebf382e5f','2KPZjti12ZLYr9mQ2YLZjtin2KHZjw==','2KXZkNiu2ZLZiNmO2KrZkNmK'),
    (27,'I',5665,'029f6e1196e2d12f187b1b6ebf382e5f','2KPZjti12ZLYr9mQ2YLZjtin2KHZjw==','2KXZkNiu2ZLZiNmO2KrZkNmK'),
    (28,'Z',2944,'029f6e1196e2d12f187b1b6ebf382e5f','2KPZjti12ZLYr9mQ2YLZjtin2KHZjw==','2KXZkNiu2ZLZiNmO2KrZkNmK')) e(k, t, id, md5_old, w, n) order by k loop
    v_tg := normalize(convert_from(decode(r.w,'base64'),'UTF8'), NFC);
    v_now := convert_from(decode(r.n,'base64'),'UTF8');
    v_txt := case r.t when 'i' then (select body from items where lesson_id = r.id and kind = 'text')
                      when 'q' then (select body from questions where id = r.id)
                      when 'o' then (select body from options where id = r.id)
                      when 'k' then (select explanation from question_keys where question_id = r.id)
                      when 'L' then (select title from lessons where id = r.id)
                      when 'I' then (select title from items where id = r.id)
                      when 'Z' then (select title from quizzes where id = r.id) end;
    if v_txt is null then raise exception '451: % % غائب — لا يُكتب شيء', r.t, r.id; end if;
    if not (r.t || r.id = any(v_seen)) then
      if md5(v_txt) <> r.md5_old then raise exception '451: % % تغيّر منذ القياس — لا يُكتب شيء', r.t, r.id; end if;
      v_seen := v_seen || (r.t || r.id); n_obj := n_obj + 1;
    end if;
    v_nt := normalize(v_txt, NFC);
    if (length(v_nt) - length(replace(v_nt, v_tg, ''))) / length(v_tg) <> 1 then
      raise exception '451: المقطع % في % % ليس مرّةً واحدة — لا يُكتب شيء', r.k, r.t, r.id; end if;
    v_p := strpos(v_nt, v_tg); v_l := length(v_tg); v_s := null;
    <<find>> for s in greatest(1, v_p - 40) .. v_p + 40 loop
      for ln in greatest(1, v_l - 8) .. v_l + 8 loop
        if s + ln - 1 <= length(v_txt) and normalize(substr(v_txt, s, ln), NFC) = v_tg
           and (s = 1 or substr(v_txt, s, 1) !~ v_cm) and substr(v_txt, s + ln, 1) !~ v_cm then
          if v_s is not null and (v_s <> s or v_ln <> ln) then
            raise exception '451: المقطع % في % % له أكثرُ من موضعٍ خامّ — لا يُكتب شيء', r.k, r.t, r.id; end if;
          v_s := s; v_ln := ln;
        end if;
      end loop;
    end loop;
    if v_s is null then raise exception '451: المقطع % في % % لم يُعثر على خامّه — لا يُكتب شيء', r.k, r.t, r.id; end if;
    v_txt := substr(v_txt, 1, v_s - 1) || v_now || substr(v_txt, v_s + v_ln);
    if v_now <> '' and (length(v_txt) - length(replace(v_txt, v_now, ''))) / length(v_now) <> 1 then
      raise exception '451: الجديدُ % في % % ليس مرّةً واحدة بعد التبديل — لا يُكتب شيء', r.k, r.t, r.id; end if;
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
  if n_done <> 29 or n_obj <> 27 then raise exception '451: العدُّ غيرُ المتوقَّع (% · %)', n_done, n_obj; end if;
  raise notice '451 · كُتبت: % تبديلاً في % موضعاً — البصماتُ الجديدة: %', n_done, n_obj, v_new;
end
$do$;

insert into public.sql_log (n, title, applied_at)
values ('451', 'صداقاتُ الجنسين في وقت الفراغ تصير قرابة (3 كتب): 2787 · 2845 (وعنوانُه «إخوتي») · 2971 — والأسئلةُ تتبع (21 حقلاً) — بحكم المالك', now())
on conflict (n) do update set applied_at = now();
