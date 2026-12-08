/* ══════════════════════════════════════════════════════════
   398 · مكتبة بيان: العنوانُ يتبع النصَّ الذي تحته، وكلُّ نبيٍّ يُسمّى فيه يُسلَّم عليه

   لماذا: طلبُ المالك (ع٩ · ٧ ديسمبر): «نعم افحصها وراعي مقام الأنبياء في التسمية»، ثمّ على المقترح:
   «نعم، ولكن جمل (ج) احذفها بالكامل» ⇐ (أ) و(ب) وحدهما.
   (أ) 4 عناوين لقصّةٍ غيرِ التي تحتها (2765 · 2811 · 3119 · 3135) ⇐ العنوانُ وسطرُ المصدر يتبعان النصَّ وأسئلتَه، و3135
       لا يسمّي «الرَّجُلَ الصَّالِحَ» ولا يُثبت له نبوّةً (القرآنُ لم يسمِّه · أبو داود 4674).
   (ب) 8 عناوين سُمّي فيها نبيٌّ بلا تسليم (2735 · 2740 · 2749 · 2753 · 2773 · 2805 · 2818 · 2819) ⇐ «عَلَيْهِ / عَلَيْهِمَا السَّلَامُ» بضبط عنوانه.
   ما يُكتب: العنوانُ في نسخه الأربع معاً — الدرس · مادّةُ النصّ · الاختبار · المقطعُ المفرَّغ — ويُحفظ عنوانُ المقطع
   القديم في passage_history · وسطرُ المصدر في 2765 · 2811 · 3119.
   والسببُ لكلّ كتابٍ في tools/arabic_library_titles_fix.mjs (WHY) · والفحصُ في tools/arabic_library_titles.mjs.

   🔒 حرّاس: كلُّ نسخةٍ بصمتُها بصمةُ يوم الفحص أو بصمةُ الناتج، وإلّا لا يُكتب شيء · وبعد الكتابة النسخُ الأربع = الناتج.
   ♻️ يُعاد تشغيلُه: ما صار ناتجاً يُتجاوز، ولا يُحفظ في السجلّ مرّتين.
   (2026-12-08)
   ══════════════════════════════════════════════════════════ */

do $do$
declare
  r record; t text; s text; c text; pr record; nl int := 0; nk int := 0; nh int := 0; ns int := 0; v_bad text;
begin
  if exists (select 1 from lessons where id = any(array[2735,2740,2749,2753,2765,2773,2805,2811,2818,2819,3119,3135]::bigint[]) and (pass_mark is null or pass_mark < 80)) then
    raise exception 'حدُّ الإنجاز في أحد الكتب دون ٨٠ — حارسُه يرفض التحديث · لا يُكتب شيء'; end if;
  if exists (select 1 from passages p join items i on i.quiz_id = p.quiz_id
              where i.lesson_id = any(array[2735,2740,2749,2753,2765,2773,2805,2811,2818,2819,3119,3135]::bigint[]) and p.body is not null) then
    raise exception 'مقطعٌ بنصٍّ قديم في أحد الكتب — لا يُكتب شيء'; end if;

  for r in select * from jsonb_to_recordset($kf$[
  {"lesson":2735,"item":5337,"quiz":2704,"passages":[3434],"md5_old":"d7544fc080aaa5e51f7afec13a599dc8","md5_new":"1b3d5a0bb3eb135fd4304385854850bf","b":"2LbZjtmK2ZLZgdmPINil2ZDYqNmS2LHZjtin2YfZkNmK2YXZjiDYp9mE2ZLZhdmP2YPZktix2Y7ZhdmP2YjZhtmOINmI2Y7YqNmQ2LTZjtin2LHZjtip2Y8g2KXZkNiz2ZLYrdmO2KfZgtmOINi52Y7ZhNmO2YrZktmH2ZDZhdmO2Kcg2KfZhNiz2Y7ZkdmE2Y7Yp9mF2Y8=","s_md5_old":null,"s_md5_new":null,"s":null},
  {"lesson":2740,"item":5342,"quiz":2709,"passages":[3439],"md5_old":"cf369d8ec0edcf4ac2edffc5c9abd727","md5_new":"4f4e8ad6b9e31735553b1b1335991704","b":"2LLZjtmD2Y7YsdmQ2YrZjtmR2Kcg2YjZjtio2ZDYtNmO2KfYsdmO2KnZjyDZitmO2K3ZktmK2Y7ZiSDYudmO2YTZjtmK2ZLZh9mQ2YXZjtinINin2YTYs9mO2ZHZhNmO2KfZhdmP","s_md5_old":null,"s_md5_new":null,"s":null},
  {"lesson":2749,"item":5388,"quiz":2719,"passages":[3449],"md5_old":"0efb1b8d1873e8a08e7aa0876f347569","md5_new":"034b4f1e6e06e87ca16d2fbacfc7ab19","b":"2LPZjtmB2ZDZitmS2YbZjtip2Y8g2YbZj9mI2ZLYrdmNINi52Y7ZhNmO2YrZktmH2ZAg2KfZhNiz2Y7ZkdmE2Y7Yp9mS2YXZjyDZiNmO2YbZjtis2Y7Yp9mS2KnZjyDYp9mE2ZLZhdmP2KTZktmF2ZDZhtmQ2YrZktmG2Y4=","s_md5_old":null,"s_md5_new":null,"s":null},
  {"lesson":2753,"item":5392,"quiz":2727,"passages":[3457],"md5_old":"1db75648326bd0f4a6ea9fe692b4cc5c","md5_new":"c724ad60fbca6bc982b5889f26969bf2","b":"2KXZkNio2ZLYsdmO2KfZktmH2ZDZitmS2YXZjyDZiNmO2KXZkNiz2ZLZhdmO2KfZkti52ZDZitmS2YTZjyDYudmO2YTZjtmK2ZLZh9mQ2YXZjtinINin2ZLZhNmS2LPZjtmR2YTZjtin2ZLZhdmPINmI2Y7YqNmQ2YbZjtin2ZLYodmPINin2ZLZhNmS2YPZjti52ZLYqNmO2KnZkA==","s_md5_old":null,"s_md5_new":null,"s":null},
  {"lesson":2765,"item":5404,"quiz":2751,"passages":[3481],"md5_old":"2f024ef2d8e0989dac3c7fc935a56058","md5_new":"9aa10362ae4c37df9a78d343869a30d6","b":"2K/Zjtin2YjZj9iv2Y8g2LnZjtmE2Y7ZitmS2YfZkCDYp9mE2LPZjtmR2YTZjtin2YXZjyDZiNmO2KfZhNmS2K3Zjtiv2ZDZitiv2Y8g2KfZhNmE2Y7ZkdmK2ZDZkdmG2Y8=","s_md5_old":"bd7b1a41d27243d8825ef7c9e6cb8acc","s_md5_new":"672176d439f9f2b29b098986cd902105","s":"2LPZiNix2Kkg2LPYqNijICgxMOKAkzExKdiMINiz2YjYsdipINin2YTYo9mG2KjZitin2KEgKDc54oCTODAp"},
  {"lesson":2773,"item":5474,"quiz":2767,"passages":[3497],"md5_old":"9ad3fa2c04f431fc5ced0d319dcab9b8","md5_new":"a02efc3d8fffa0217e8ac2c208c02d91","b":"2YbZjtio2ZDZitmP2ZEg2KfZhNmE2Y7ZkdmH2ZAg2LXZjtin2YTZkNit2Ywg2LnZjtmE2Y7ZitmS2YfZkCDYp9mE2LPZjtmR2YTZjtin2YXZjyDZiNmO2YbZjtin2YLZjtip2Y8g2KfZhNmE2Y7ZkdmH2ZAg2KfZhNmS2YXZj9io2Y7Yp9ix2Y7Zg9mO2KnZjw==","s_md5_old":null,"s_md5_new":null,"s":null},
  {"lesson":2805,"item":5625,"quiz":2831,"passages":[3561],"md5_old":"d9d335d454731c92363d85910b923206","md5_new":"827207d6bbb5b307ec6c68db70ed0e4f","b":"2LLZjtmD2Y7YsdmQ2YrZjtmR2KfZkiDZiNmO2KjZkNi02Y7Yp9mS2LHZjtip2Y8g2KfZktmE2ZLZhdmO2YTZjtin2ZLYptmQ2YPZjtip2ZAg2KjZkNmK2Y7YrdmS2YrZjtmJ2ZIg2LnZjtmE2Y7ZitmS2YfZkNmF2Y7YpyDYp9mS2YTZktiz2Y7ZkdmE2Y7Yp9mS2YXZjw==","s_md5_old":null,"s_md5_new":null,"s":null},
  {"lesson":2811,"item":5631,"quiz":2889,"passages":[3618],"md5_old":"0b70150a81c9d9f438e410ffb85f58e1","md5_new":"870c6ab68f57a0c1845de2800177ba59","b":"2LPZj9mE2Y7ZitmS2YXZjtin2YbZjyDYudmO2YTZjtmK2ZLZh9mQINin2YTYs9mO2ZHZhNmO2KfZhdmPINmI2Y7Yp9mE2YbZjtmR2YXZktmE2Y7YqdmPINin2YTZktit2Y7Zg9mQ2YrZhdmO2KnZjw==","s_md5_old":"e6c6ab6ac8e7f6b5d4f0c1bc6a4a5e73","s_md5_new":"9484494a8d48ebf9843192b2bc93c3af","s":"2LPZiNix2Kkg2KfZhNmG2YXZhCAoMTbigJMxOSk="},
  {"lesson":2818,"item":5638,"quiz":2896,"passages":[3625],"md5_old":"908e8c4cbff6e0f23aa01069ac99224f","md5_new":"fd7255c6d151d96b32db67bd08b3f9fc","b":"2LbZjtmK2ZLZgdmPINil2ZDYqNmS2LHZjtin2YfZkNmK2YXZjiDZiNmO2KjZkNi02Y7Yp9ix2Y7YqdmPINil2ZDYs9mS2K3Zjtin2YLZjiDYudmO2YTZjtmK2ZLZh9mQ2YXZjtinINin2YTYs9mO2ZHZhNmO2KfZhdmP","s_md5_old":null,"s_md5_new":null,"s":null},
  {"lesson":2819,"item":5639,"quiz":2897,"passages":[3626],"md5_old":"75a0d179406eb730b85b1de5c2e8da49","md5_new":"beedbd08324458fe5083800e1b35106d","b":"2LLZjtmD2Y7YsdmQ2YrZjtmR2Kcg2YjZjtmK2Y7YrdmS2YrZjtmJINi52Y7ZhNmO2YrZktmH2ZDZhdmO2Kcg2KfZhNiz2Y7ZkdmE2Y7Yp9mF2Y8g2YjZjtin2YTZktio2ZDYtNmO2KfYsdmO2KnZjyDZgdmQ2Yog2KfZhNmS2YXZkNit2ZLYsdmO2KfYqNmQ","s_md5_old":null,"s_md5_new":null,"s":null},
  {"lesson":3119,"item":6276,"quiz":null,"passages":[],"md5_old":"bcbc18bb298153ef26d3e3ea5dabbad5","md5_new":"8c95595d5c6fa488a5d5da80706a525e","b":"2LLZjtmD2Y7YsdmQ2YrZjtmR2Kcg2LnZjtmE2Y7ZitmS2YfZkCDYp9mE2LPZjtmR2YTZjtin2YXZjyDZiNmO2KfZhNiv2Y/Zkdi52Y7Yp9ih2Y8g2KfZhNmS2YXZj9iz2ZLYqtmO2KzZjtin2KjZjw==","s_md5_old":"0bd2a5f875faa4bbaadb2a79e1b2ab9b","s_md5_new":"9b9bc5444c393bdc44c21ccc3aa4917b","s":"2LPZiNix2Kkg2KLZhCDYudmF2LHYp9mGICgzOOKAkzQxKdiMINiz2YjYsdipINmF2LHZitmFICgy4oCTMTUp"},
  {"lesson":3135,"item":6292,"quiz":null,"passages":[],"md5_old":"03eda43e913bbea44ec8a2a299826363","md5_new":"01388c90e23f435954476ede56c51ded","b":"2KfZhNix2Y7Zkdis2Y/ZhNmPINin2YTYtdmO2ZHYp9mE2ZDYrdmPINmI2Y7YotmK2Y7YqdmPINin2YTZktil2ZDYrdmS2YrZjtin2KHZkCDYqNmO2LnZktiv2Y4g2YXZkNin2KbZjtip2ZAg2LnZjtin2YXZjQ==","s_md5_old":null,"s_md5_new":null,"s":null}
]$kf$::jsonb)
             as x(lesson bigint, item bigint, quiz bigint, passages jsonb, md5_old text, md5_new text, b text,
                  s_md5_old text, s_md5_new text, s text)
  loop
    t := convert_from(decode(r.b, 'base64'), 'UTF8');
    if md5(t) <> r.md5_new then raise exception 'الدرس %: العنوانُ في الحمولة غيرُ ما قِيس — لا يُكتب شيء', r.lesson; end if;

    /* ① الدرس */
    select l.title into c from lessons l where l.id = r.lesson for update;
    if not found then raise exception 'الدرس % لا يوجد', r.lesson; end if;
    if md5(c) is distinct from r.md5_new then
      if md5(c) is distinct from r.md5_old then raise exception 'الدرس %: عنوانُه تغيّر منذ الفحص — لا يُكتب شيء', r.lesson; end if;
      update lessons set title = t where id = r.lesson; nl := nl + 1;
    end if;
    if r.s is not null then
      s := convert_from(decode(r.s, 'base64'), 'UTF8');
      if md5(s) <> r.s_md5_new then raise exception 'الدرس %: المصدرُ في الحمولة غيرُ ما قِيس', r.lesson; end if;
      select l.summary into c from lessons l where l.id = r.lesson;
      if md5(c) is distinct from r.s_md5_new then
        if md5(c) is distinct from r.s_md5_old then raise exception 'الدرس %: سطرُ المصدر تغيّر منذ الفحص — لا يُكتب شيء', r.lesson; end if;
        update lessons set summary = s where id = r.lesson; ns := ns + 1;
      end if;
    end if;

    /* ② مادّةُ النصّ */
    select i.title into c from items i where i.id = r.item and i.lesson_id = r.lesson and i.kind = 'text' for update;
    if not found then raise exception 'الدرس %: مادّةُ النصّ % لا توجد', r.lesson, r.item; end if;
    if md5(c) is distinct from r.md5_new then
      if md5(c) is distinct from r.md5_old then raise exception 'الدرس %: عنوانُ مادّة النصّ تغيّر — لا يُكتب شيء', r.lesson; end if;
      update items set title = t where id = r.item; nk := nk + 1;
    end if;

    /* ③ الاختبار ④ المقطع */
    if r.quiz is not null then
      if not exists (select 1 from items i where i.lesson_id = r.lesson and i.quiz_id = r.quiz) then
        raise exception 'الدرس %: الاختبارُ % ليس منه', r.lesson, r.quiz; end if;
      select q.title into c from quizzes q where q.id = r.quiz for update;
      if md5(c) is distinct from r.md5_new then
        if md5(c) is distinct from r.md5_old then raise exception 'الدرس %: عنوانُ الاختبار تغيّر — لا يُكتب شيء', r.lesson; end if;
        update quizzes set title = t where id = r.quiz; nk := nk + 1;
      end if;
      if (select count(*) from passages x where x.quiz_id = r.quiz) <> jsonb_array_length(r.passages) then
        raise exception 'الدرس %: مقاطعُ الاختبار غيرُ ما فُحص — لا يُكتب شيء', r.lesson; end if;
      for pr in select x.* from passages x where x.quiz_id = r.quiz
                  and x.id in (select (e)::bigint from jsonb_array_elements_text(r.passages) e) for update
      loop
        if md5(pr.title) is distinct from r.md5_new then
          if md5(pr.title) is distinct from r.md5_old then raise exception 'المقطع %: عنوانُه تغيّر — لا يُكتب شيء', pr.id; end if;
          insert into passage_history (passage_id, title, body, media_url, kind, replaced_by)
          values (pr.id, pr.title, pr.body, pr.media_url, pr.kind, null);
          update passages set title = t where id = pr.id; nh := nh + 1;
        end if;
      end loop;
    end if;
  end loop;

  /* بعد الكتابة: النسخُ الأربع واحدة، وهي الناتج */
  select string_agg(x, ' · ') into v_bad from (
    select l.id || ' ' || z.k x
      from lessons l
      cross join lateral (select 'مادّةُ النصّ' k, i.title v from items i where i.lesson_id = l.id and i.kind = 'text'
                          union all select 'الاختبار', q.title from items i join quizzes q on q.id = i.quiz_id where i.lesson_id = l.id
                          union all select 'المقطع', p.title from items i join passages p on p.quiz_id = i.quiz_id where i.lesson_id = l.id) z
     where l.id = any(array[2735,2740,2749,2753,2765,2773,2805,2811,2818,2819,3119,3135]::bigint[]) and z.v is distinct from l.title
  ) g;
  if v_bad is not null then raise exception 'نسخُ العنوان لا تتّفق — لا يُكتب شيء: %', v_bad; end if;
  if (select md5(string_agg(l.id || '|' || l.title || '|' || coalesce(l.summary, ''), E'\n' order by l.id)) from lessons l
       where l.id = any(array[2735,2740,2749,2753,2765,2773,2805,2811,2818,2819,3119,3135]::bigint[])) <> '2ea0f1a01b84c0d1d1b850b7c2a36683' then
    raise exception 'العناوينُ وسطورُ المصدر بعد الكتابة غيرُ ما قِيس — لا يُكتب شيء'; end if;
  raise notice '398 · الدروس % · مادّةُ النصّ والاختبار % · المقاطع % (حُفظ القديمُ في السجلّ) · سطورُ المصدر %', nl, nk, nh, ns;
end $do$;

insert into public.sql_log (n, title, applied_at)
values ('398', 'مكتبة بيان: العنوانُ يتبع النصَّ الذي تحته (2765 · 2811 · 3119 · 3135)، وكلُّ نبيٍّ يُسمّى فيه يُسلَّم عليه', now())
on conflict (n) do update set applied_at = now();
