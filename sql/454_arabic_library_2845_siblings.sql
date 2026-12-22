/* ══════════════════════════════════════════════════════════
   454 · بقايا 2845 «إخوتي» بعد 451 و453: السؤالُ والخيارُ يذكران الصداقة ⇐ الإخوة والأخوّة · «يَفْضِّلُ» ⇐ «يُفَضِّلُ» · وهُدى والقراءةُ التي سقطت من مشاركة يحيى (والمفتاحُ يتبع)

   لماذا: 451 جعل الأصدقاءَ الأربعة إخوةً، و453 عرّب أسماءهم — وبقي في الأسئلة ما يذكر الصداقة، وخطأٌ إملائيّ، ونقصٌ في النصّ نفسه.
     i2845 · يقول «أُحبّ أن أفعل كلَّ الأشياء التي يحبّونها» ثمّ يُسقط هُدى والقراءة — والختامُ يدعو إليها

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
    (0,'i',2845,'13f295a86dad1ff95f4e6fc08cbeb251','2YjZjtij2Y7ZhNmS2LnZjtio2Y8g2KfZhNmS2LrZj9mF2Y7ZkdmK2ZLYttmO2KnZjiDZhdmO2LnZjiDZhdmP2YjYs9mO2Yku','2YjZjtij2Y7ZhNmS2LnZjtio2Y8g2KfZhNmS2LrZj9mF2Y7ZkdmK2ZLYttmO2KnZjiDZhdmO2LnZjiDZhdmP2YjYs9mO2YkuCgrZiNmO2KPZjtmC2ZLYsdmO2KPZjyDZhdmO2LnZjiDZh9mP2K/ZjtmJLg=='),
    (1,'q',29881,'886a912a8e6492aa7685caf5a55783ae','2YXZjti52Y4g2KPZjti12ZLYr9mQ2YLZjtin2KbZkNmH2ZAg2KfZhNij2Y7YsdmS2KjZjti52Y7YqdmQ','2YXZjti52Y4g2KXZkNiu2ZLZiNmO2KrZkNmH2ZAg2KfZhNij2Y7YsdmS2KjZjti52Y7YqdmQ'),
    (2,'o',1600323,'7c26a171edabb44d2ef34a12f8e765b7','2K3Zj9iz2ZLZhtmQINin2YTYtdmO2ZHYr9mO2KfZgtmO2KnZkA==','2K3Zj9iz2ZLZhtmQINin2YTYo9mP2K7Zj9mI2Y7Zkdip2ZA='),
    (3,'o',1600314,'7330c3056d6ba288b4c3001520cc85da','2YrZjtmB2ZLYttmQ2ZHZhNmP','2YrZj9mB2Y7YttmQ2ZHZhNmP'),
    (4,'k',29884,'eeb318529299780f9729176d5b857bb7','2YjZjtij2Y7ZhNmS2LnZjtio2Y8g2KfZhNmS2LrZj9mF2Y7ZkdmK2ZLYttmO2KnZjiDZhdmO2LnZjiDZhdmP2YjYs9mO2Ykuwrs=','2YjZjtij2Y7ZhNmS2LnZjtio2Y8g2KfZhNmS2LrZj9mF2Y7ZkdmK2ZLYttmO2KnZjiDZhdmO2LnZjiDZhdmP2YjYs9mO2YkuINmI2Y7Yo9mO2YLZktix2Y7Yo9mPINmF2Y7YudmOINmH2Y/Yr9mO2Ykuwrs=')) e(k, t, id, md5_old, w, n) order by k loop
    v_tg := normalize(convert_from(decode(r.w,'base64'),'UTF8'), NFC);
    v_now := convert_from(decode(r.n,'base64'),'UTF8');
    v_txt := case r.t when 'i' then (select body from items where lesson_id = r.id and kind = 'text')
                      when 'q' then (select body from questions where id = r.id)
                      when 'o' then (select body from options where id = r.id)
                      when 'k' then (select explanation from question_keys where question_id = r.id)
                      when 'L' then (select title from lessons where id = r.id)
                      when 'I' then (select title from items where id = r.id)
                      when 'Z' then (select title from quizzes where id = r.id) end;
    if v_txt is null then raise exception '454: % % غائب — لا يُكتب شيء', r.t, r.id; end if;
    if not (r.t || r.id = any(v_seen)) then
      if md5(v_txt) <> r.md5_old then raise exception '454: % % تغيّر منذ القياس — لا يُكتب شيء', r.t, r.id; end if;
      v_seen := v_seen || (r.t || r.id); n_obj := n_obj + 1;
    end if;
    v_nt := normalize(v_txt, NFC);
    if (length(v_nt) - length(replace(v_nt, v_tg, ''))) / length(v_tg) <> 1 then
      raise exception '454: المقطع % في % % ليس مرّةً واحدة — لا يُكتب شيء', r.k, r.t, r.id; end if;
    v_p := strpos(v_nt, v_tg); v_l := length(v_tg); v_s := null;
    <<find>> for s in greatest(1, v_p - 40) .. v_p + 40 loop
      for ln in greatest(1, v_l - 8) .. v_l + 8 loop
        if s + ln - 1 <= length(v_txt) and normalize(substr(v_txt, s, ln), NFC) = v_tg
           and (s = 1 or substr(v_txt, s, 1) !~ v_cm) and substr(v_txt, s + ln, 1) !~ v_cm then
          if v_s is not null and (v_s <> s or v_ln <> ln) then
            raise exception '454: المقطع % في % % له أكثرُ من موضعٍ خامّ — لا يُكتب شيء', r.k, r.t, r.id; end if;
          v_s := s; v_ln := ln;
        end if;
      end loop;
    end loop;
    if v_s is null then raise exception '454: المقطع % في % % لم يُعثر على خامّه — لا يُكتب شيء', r.k, r.t, r.id; end if;
    v_txt := substr(v_txt, 1, v_s - 1) || v_now || substr(v_txt, v_s + v_ln);
    if v_now <> '' and (length(v_txt) - length(replace(v_txt, v_now, ''))) / length(v_now) <> 1 then
      raise exception '454: الجديدُ % في % % ليس مرّةً واحدة بعد التبديل — لا يُكتب شيء', r.k, r.t, r.id; end if;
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
  if n_done <> 5 or n_obj <> 5 then raise exception '454: العدُّ غيرُ المتوقَّع (% · %)', n_done, n_obj; end if;
  raise notice '454 · كُتبت: % تبديلاً في % موضعاً — البصماتُ الجديدة: %', n_done, n_obj, v_new;
end
$do$;

insert into public.sql_log (n, title, applied_at)
values ('454', 'بقايا 2845 «إخوتي» بعد 451 و453: السؤالُ والخيارُ يذكران الصداقة ⇐ الإخوة والأخوّة · «يَفْضِّلُ» ⇐ «يُفَضِّلُ» · وهُدى والقراءةُ التي سقطت من مشاركة يحيى (والمفتاحُ يتبع)', now())
on conflict (n) do update set applied_at = now();
