-- ══════════════════════════════════════════════════════════
-- 443 · بطاقةُ الطالب تحمل مستواه ومصدرَه وتوصيةَ آخرِ اختبار (٢١ ديسمبر ٢٠٢٦)
--
-- لماذا:
--   قرارُ المالك ق٦ في `spec-exam-path.md`: «المعلّمُ يرى السطرين: نتيجةَ الاختبار، وما اختاره المتعلّم».
--   والخطوةُ ١·٣ قالت «موضعُ مستوى الطالب في شاشات المعلّم يُقاس أوّلاً» — فقِيس (٢١ ديسمبر):
--     • **لا شاشةَ معلّمٍ تعرض المستوى اليوم.** لا دالّةَ يقرؤها المعلّم تمسّ `student_levels`: `student_performance`
--       (بطاقةُ الطالب) و`students_overview` (القائمة) لا تذكرانه، و`student.level` في البطاقة صفُّ الملفّ لا مستوى المادّة.
--     • فمنذ `b332` يختار طالبُ IELTS مستواه بنفسه، والمعلّمُ لا يعلم أاختاره أم أوصى به الاختبار.
--   ⇒ يُضاف إلى `student_performance` مفتاحٌ واحد `levels`، والبطاقةُ (`b333`) ترسمه في رأسها للمعلّم.
--
--   🔑 **لكلّ مادّةٍ بابُها اختبار** (`subjects.placement = 'test'` — IELTS · Bayan Library · مكتبة بيان العربية):
--      المستوى المحفوظ (`student_levels` على مقياس المادّة) ومصدرُه، وآخرُ جلسةِ تسكينٍ أنهاها بأداتها ومستواها وتاريخها.
--      ومادّةٌ لا مستوى فيها ولا اختبار لا تُذكر. وفلترُ المادّة (`p_subject`) يحكمه كما يحكم سائرَ البطاقة.
--   🔑 **والمعرّفان مع الاسمين** (`level_id` · `test_id`): الواجهةُ تقارن بالمعرّف أوافق الاختيارُ التوصيةَ — لا بالاسم.
--   🔒 **بصلاحيّة القارئ كسائر الدالّة** (ليست `security definer`): `student_levels` و`placement_sessions` يقرؤهما
--      الطالبُ نفسُه ومن `teaches(user_id)` وحدهم (قِيس) — فلا يرى أحدٌ بهذا ما لا يراه بغيره.
--
--   📌 **ولا تُنسخ الدالّةُ في الملفّ:** يُدرج المفتاحُ قبل `'filter'` في نصّها الحيّ (الموضعُ مرّةً واحدة، قِيس)،
--      فلا يُجمَّد باقيها على يوم النسخ. وإن وجد العلامةَ أخبر ومضى، فيُعاد تشغيله بلا أثر.
-- ══════════════════════════════════════════════════════════

do $$
declare
  v   text;
  n   int;
  ins text := $ins$
  -- 🆕 443 · المستوى ومصدرُه، وتوصيةُ آخرِ اختبارٍ أنهاه — لكلّ مادّةٍ بابُها اختبار (spec-exam-path.md ق٦)
  --    🔒 بصلاحيّة القارئ: `student_levels` و`placement_sessions` للطالب نفسِه ولمن `teaches` وحدهم.
  'levels', coalesce((
    select jsonb_agg(jsonb_build_object(
             'subject_id', s.id,
             'subject',    s.name,
             'level_id',   l.id,
             'level',      l.name,
             'source',     sl.source,
             'test_id',    t.id,
             'test',       t.name,
             'test_at',    to_char(t.at, 'YYYY-MM-DD'))
           order by s.id)
      from subjects s
      cross join me
      left join student_levels sl on sl.user_id = me.uid and sl.scale_id = s.scale_id
      left join levels l on l.id = sl.level_id
      left join lateral (
        select lv.id, lv.name, ps.finished_at as at
          from placement_sessions ps
          join levels lv on lv.id = ps.level_id
         where ps.user_id = me.uid and ps.tool = s.tool and ps.finished_at is not null
         order by ps.finished_at desc
         limit 1) t on true
     where s.active and s.placement = 'test'
       and (p_subject is null or s.id = p_subject)
       and (l.id is not null or t.id is not null)), '[]'::jsonb),
$ins$;
begin
  v := pg_get_functiondef('public.student_performance(uuid,bigint,bigint)'::regprocedure);
  if position('-- 🆕 443 ·' in v) > 0 then
    raise notice 'student_performance تحمل المستوى من قبل';
    return;
  end if;
  n := (select count(*) from regexp_matches(v, '\n  ''filter'', jsonb_build_object\(', 'g'));
  if n <> 1 then
    raise exception 'وُجد موضعُ الإدراج في student_performance % مرّة لا ١ — لم يُغيَّر شيء', n;
  end if;
  execute replace(v, E'\n  ''filter'', jsonb_build_object(',
                     ins || E'\n  ''filter'', jsonb_build_object(');
end $$;

insert into public.sql_log (n, title, applied_at)
values ('443', 'بطاقةُ الطالب تحمل مستواه ومصدرَه وتوصيةَ آخرِ اختبار', now())
on conflict (n) do update set applied_at = now();
