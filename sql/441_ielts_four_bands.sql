-- ══════════════════════════════════════════════════════════
-- 441 · نطاقاتُ IELTS أربعةُ مستويات، كلٌّ منها نطاقٌ كامل (٢١ ديسمبر ٢٠٢٦)
--
-- لماذا:
--   قال المالك: «الفارق بين مستويين كاملين في نصف درجة قد يكون أصلاً هامش [القياس]: من يدخل الاختبار قد يحصل على 5
--   ويدخل مرّةً أخرى بلا تدريبٍ إضافيّ فيحصل على 5.5». واختبارُ التسكين عندنا أقصرُ من IELTS فخطؤه أكبر، وفحصُ حدٍّ
--   واحدٌ قصير كان يفصل 5.5 عن 6.0. ⇒ **نصفُ النطاق هدفٌ يطلبه الطالب، لا مستوى دراسة.**
--
--   🔑 **والدمجُ على حدود الاختبار القائمة لا على حدودٍ جديدة:** ملاحظاتُ `placement_routes` تقول ما يُسكَّن فيه كلُّ مستوى
--      (دون 4 · 4.5–5.0 · 5.5 · 6.0 · 6.5–7.0 · 7.5 فأعلى) — فيُجمع الثاني والثالث، والرابع والخامس، ولا يُمسّ الاختبار:
--        16  Band 4         ⇐ كما هو
--        17  Band 4.5–5.5   ⇐ 17 + 18
--        19  Band 6–7       ⇐ 19 + 20
--        21  Band 7.5+      ⇐ كما هو
--      📌 وكانت أسماءُ `440` (ومثلُها العربيّةُ قبلها) لا تطابق هذه الحدود: «6.5» يُسكَّن فيه 7.0، و«7.0+» يبدأ من 7.5.
--      والأسماءُ هنا اختارها المالك، وصُحّح «7+» إلى «7.5+» لئلّا يشترك المستويان في 7.
--
--   🔑 **ما يبقى وما يُحذف:**
--      • المستويان 17 و19 يبقيان ويتّسعان (`min_score`/`max_score` يضمّان مدى الشريك، فـ`level_from_score` تبقى متّصلة)،
--        والرتبُ تُرصّ 1–4 (`choose_my_level` وحارسُ الصعود يقارنان بالرتبة).
--      • المقرَّرُ ذو المحتوى يبقى: 37 (درسٌ واحد) يصير لـ17، و38 لـ19. والفارغان 36 و39 يُحذفان مع وحداتهما الأربع الفارغة.
--      • ومساراتُ التسكين الثمانية إلى 18 و20 تُوجَّه إلى 17 و19، وملاحظاتُها باقية (5.5 ما زال داخل 4.5–5.5).
--      • والرموزُ `code` باقية: معرّفاتٌ لا أسماء، ولا شيءَ يقرؤها (قِيس: لا دالّة، ولا `js/` ولا `tools/`).
--      ⛔ **وفيه حذفٌ على القاعدة الحيّة** (مستويان ومقرَّران وثماني وحدات) ⇒ لا يُطبَّق إلّا بإذنٍ صريح.
--
--   🔒 **والحارسُ على الحال المقيسة يوم الكتابة** (لا يُحذف ما لم يُقَس): للمستويين 18 و20 صفرٌ في كلّ ما يُشير إليهما
--      — طلّاب · جلسات · محاولات · صفوف · ملفّات شخصيّة · بطاقات · ترقيات — وفي 18 الدرسُ 3680 وحده، وفي 20 لا درس،
--      والمقرَّران 36 و39 بلا درسٍ ولا طالبٍ ولا قاعدةِ ترقيةٍ ولا رفّ ولا سجلّ استيراد، ووحداتُهما لا يشير إليها شيء.
--      وأيُّ اختلافٍ ⇒ استثناءٌ ولا يُكتب شيء. وإن وجد الدمجَ قد تمّ أخبر ومضى إلى الأسماء، فيُعاد تشغيله بلا أثر.
--
--   ⏳ **ولا يُقصَّر الاختبار هنا:** فحصا الحدّ بين 5.0/5.5 وبين 6.0/6.5 صارا يقودان إلى مستوى واحد، فوقتُهما يضيع.
--      وحذفُهما يغيّر المسارات نفسها — خطوةٌ مستقلّة بعد قراءة المسارات كلّها.
-- ══════════════════════════════════════════════════════════

do $$
declare
  bad text := '';
  n int;
begin
  if exists (select 1 from public.levels where id in (18, 20)) then

    -- ① الحالُ المقيسة
    if (select string_agg(id || ':' || rank || ':' || code, ',' order by id) from public.levels where scale_id = 7)
       is distinct from '16:1:b40,17:2:b50,18:3:b55,19:4:b60,20:5:b65,21:6:b70' then
      bad := bad || ' [المستويات الستّة ليست على رتبها ورموزها]';
    end if;
    if (select count(*) from public.student_levels    where level_id in (18,20)) > 0 then bad := bad || ' [طلّاب]';  end if;
    if (select count(*) from public.placement_sessions where level_id in (18,20)) > 0 then bad := bad || ' [جلسات]'; end if;
    if (select count(*) from public.attempts          where student_level_id in (18,20)) > 0 then bad := bad || ' [محاولات]'; end if;
    if (select count(*) from public.classes           where level_id in (18,20)) > 0 then bad := bad || ' [صفوف]';  end if;
    if (select count(*) from public.profiles          where level_id in (18,20)) > 0 then bad := bad || ' [ملفّات]'; end if;
    if (select count(*) from public.decks             where level_id in (18,20)) > 0 then bad := bad || ' [بطاقات]'; end if;
    if (select count(*) from public.level_promotions  where from_level in (18,20) or to_level in (18,20)
                                                         or course_id in (36,39)) > 0 then bad := bad || ' [ترقيات]'; end if;
    if (select coalesce(string_agg(id::text, ',' order by id), '') from public.lessons where level_id = 18) <> '3680'
       or (select course_id from public.lessons where id = 3680) is distinct from 37 then
      bad := bad || ' [دروس 18 ليست الدرس 3680 في المقرَّر 37]';
    end if;
    if (select count(*) from public.lessons where level_id = 20) > 0 then bad := bad || ' [دروس 20]'; end if;
    if (select string_agg(id || ':' || level_id, ',' order by id) from public.courses where id between 36 and 39)
       is distinct from '36:17,37:18,38:19,39:20' then
      bad := bad || ' [المقرَّرات 36–39 ليست على مستوياتها]';
    end if;
    if (select count(*) from public.courses where level_id in (17,18,19,20) and id not between 36 and 39) > 0 then
      bad := bad || ' [مقرَّرٌ آخر على 17–20]';
    end if;
    if (select count(*) from public.lessons          where course_id in (36,39)) > 0 then bad := bad || ' [دروس 36/39]'; end if;
    if (select count(*) from public.student_courses  where course_id in (36,39)) > 0 then bad := bad || ' [طلّاب مقرَّر]'; end if;
    if (select count(*) from public.promotion_rules  where course_id in (36,39)) > 0 then bad := bad || ' [قواعد ترقية]'; end if;
    if (select count(*) from public.import_log       where course_id in (36,39)) > 0 then bad := bad || ' [سجلّ استيراد]'; end if;
    if (select count(*) from public.library_shelves  where course_id in (36,39)) > 0 then bad := bad || ' [رفوف]'; end if;
    if (select count(*) from public.unit_links       where course_id in (36,39)
          or unit_id in (select id from public.units where course_id in (36,39))) > 0 then bad := bad || ' [روابط وحدات]'; end if;
    if (select count(*) from public.lessons where unit_id in (select id from public.units where course_id in (36,39))) > 0 then
      bad := bad || ' [دروس على وحدات 36/39]';
    end if;
    if (select count(*) from public.placement_routes where level_id = 18) <> 4
       or (select count(*) from public.placement_routes where level_id = 20) <> 4 then
      bad := bad || ' [مسارات 18/20 ليست أربعةً وأربعة]';
    end if;
    if bad <> '' then
      raise exception 'الحالُ ليست كما قِيست، فلم يُغيَّر شيء:%', bad;
    end if;

    -- ② المقرَّران الفارغان يُحذفان أوّلاً (ووحداتُهما الفارغة تتبعهما): `courses_uniq_grades` لا يقبل مقرَّرين للمادّة
    --    على مستوًى واحد، فلا يُنقل 37 إلى 17 والمقرَّرُ 36 قائمٌ عليه (قِيس في التجربة الجافّة الأولى).
    delete from public.courses where id in (36, 39) and not exists (select 1 from public.lessons l where l.course_id = courses.id);
    get diagnostics n = row_count;
    if n <> 2 then raise exception 'حُذف من المقرَّرين % لا ٢', n; end if;

    -- ③ النقل: المقرَّرُ ذو المحتوى ودرسُه ومساراتُ التسكين
    update public.courses          set level_id = 17 where id = 37;
    update public.lessons          set level_id = 17 where level_id = 18;
    update public.placement_routes set level_id = 17 where level_id = 18;
    update public.placement_routes set level_id = 19 where level_id = 20;

    -- ④ ثمّ المستويان، وقد خلا ما يشير إليهما
    delete from public.levels where id in (18, 20);
    get diagnostics n = row_count;
    if n <> 2 then raise exception 'حُذف من المستويين % لا ٢', n; end if;

    -- ⑤ الرتبُ مرصوصة (بالترتيب: كلُّ رتبةٍ تُشغَل بعد أن تخلو)
    update public.levels set rank = 3 where id = 19;
    update public.levels set rank = 4 where id = 21;
  else
    raise notice 'دُمجت المستويات من قبل — الأسماءُ وحدها تُراجَع';
  end if;

  -- ⑥ الأسماءُ والمدى، وعناوينُ المقرَّرات وترتيبُها (تُعاد بلا أثر)
  update public.levels l set name = v.name, min_score = v.lo, max_score = v.hi
    from (values
      (16::bigint, 'Band 4',       0, 30),
      (17::bigint, 'Band 4.5–5.5', 31, 58),
      (19::bigint, 'Band 6–7',     59, 83),
      (21::bigint, 'Band 7.5+',    84, 100)
    ) v(id, name, lo, hi)
   where l.id = v.id and l.scale_id = 7
     and (l.name, l.min_score, l.max_score) is distinct from (v.name, v.lo, v.hi);

  update public.courses c set title = v.title, position = v.pos
    from (values
      (35::bigint, 'IELTS — Band 4',       1),
      (37::bigint, 'IELTS — Band 4.5–5.5', 2),
      (38::bigint, 'IELTS — Band 6–7',     3),
      (40::bigint, 'IELTS — Band 7.5+',    4)
    ) v(id, title, pos)
   where c.id = v.id and c.subject_id = 8
     and (c.title, c.position) is distinct from (v.title, v.pos);
end $$;

insert into public.sql_log (n, title, applied_at)
values ('441', 'نطاقاتُ IELTS أربعةُ مستويات، كلٌّ منها نطاقٌ كامل', now())
on conflict (n) do update set applied_at = now();
