-- ══════════════════════════════════════════════════════════
-- 435 · السؤالُ الشفهيّ: يجيب عنه الطالب بتسجيلٍ صوتيّ، ويقدّره معلّمُه (١٩ ديسمبر ٢٠٢٦)
--
-- لماذا:
--   طلب المالك «نوع السؤال الذي يطلب من الطالب مقطعاً صوتياً مسجلاً»، واختار له **نوعاً مستقلّاً**
--   في قائمة «سؤال جديد» لا مفتاحاً في نموذج المقاليّ («نوع مستقلّ» · ١٩ ديسمبر). واسمُه في الواجهة
--   «شفهي» — نظيرُ «مقالي»: كلاهما جوابٌ يُنتجه الطالب ولا يُصحَّح آليّاً، والفرقُ أنّ هذا يُقال لا يُكتب.
--
--   📌 **والأساسُ مبنيٌّ منذ `171`–`173` ولم يُمسّ هنا:** `speaking` محجوزٌ في `questions_kind_check`،
--      و`start_recording(سؤال, صيغة)` تُصدر المسار بعد أن تتحقّق من النوع والوصول وخمسٍ في اليوم،
--      والمخزنُ الخاصّ يحرسه `recording_upload_ok` و`can_hear_recording` (صاحبُه ومعلّمُه في المادّة —
--      لا المشرفُ بصفته · الخصوصية §٥)، والكنّاسُ يحذف الملفّ بعد خمسة أيام ويختم `deleted_at`.
--      ⇒ هذا الملفّ يُدخل النوعَ في الاختبار وحده: الحفظ · الجاهزيّة · التسليم · المراجعة · عدّادُ التصحيح ·
--      وما يُستبعد منه كما يُستبعد المقاليّ (التدرّبُ بلا حساب · اختبارُ المستوى).
--
--   🔑 **قالبُه المقاليُّ في كلّ موضع، فلا قاعدةَ جديدة تُتعلَّم:**
--      ① إجابةٌ نموذجيّةٌ لازمة — بها يقارن الطالبُ نفسَه بعد التسليم، وبها يقدّر المعلّم.
--      ② خارج `score/total`: الدرجةُ الآليّة وعتبةُ النجاح للموضوعيّ وحده، وتقديرُه `essay_score` من المعلّم
--         كالمقاليّ — فلا عمودَ ولا شاشةَ تصحيحٍ ثانية.
--      ③ يُستبعد حيث لا مصحِّح: جلسةُ التدرّب (`practice_snapshot_quiz` تحصر الأنواعَ بقائمةٍ موجبة منذ
--         `211` فلم تُمسّ، وعدُّ المستبعَد يشمله الآن) واختبارُ المستوى (لا يُقدَّر به).
--
--   🔑 **والجوابُ معرّفُ التسجيل في `answers.meta.rec` لا مسارُه:** صفُّ `recordings` يبقى بعد حذف ملفّه
--      (`deleted_at`)، فتعرف الواجهةُ «حُذف بعد خمسة أيام» من «لم يصل تسجيل» — ومسارٌ منسوخٌ لا يعرف ذلك.
--      ويُقبل المعرّفُ بأربعة شروط: لصاحب المحاولة · لهذا السؤال · حيٌّ · **ملفُّه في المخزن** (صفٌّ صدر
--      مسارُه ولم يُرفع ملفُّه لا يُحسب جواباً). وإلّا `{}` — كمقاليٍّ تُرك فارغاً، فلا تسقط المحاولة.
--
--   ⚠️ **والصوتُ يُحذف بعد خمسة أيام** (`173` · وعدُ الخصوصية سبعة): يبقى بعدها تقديرُ المعلّم وملاحظتُه
--      والإجابةُ النموذجيّة، ولا يبقى الصوت. والشاشةُ تقول ذلك للمعلّم قبل أن يفوته (خطوةُ الواجهة).
--
-- كيف — بالمرساة لا بإعادة الكتابة (المهارة §٣ · «تعديلُ دالّةٍ طويلة»):
--   كلُّ دالّةٍ تُقرأ حيّةً (`pg_get_functiondef`) وتُبدَّل فيها نصوصٌ حرفيّةٌ (`replace` لا regex) بعددٍ قِيس
--   على القاعدة الحيّة يوم كُتب الملفّ (١٩ ديسمبر). والبديلُ الموجودُ ⇒ «طُبّق من قبل» ويمضي (الملفّ يُعاد)،
--   والعددُ المخالف ⇒ استثناءٌ فلا يُكتب شيء. ثمّ تُعاد كلُّ دالّةٍ بنصّها المعدَّل كاملاً.
--   📌 والمنحُ باقٍ: `create or replace` لا يمسّ صلاحيّات الدالّة، ولا دالّةَ جديدة هنا تحتاج `grant`.
--
-- المعدَّلة لا المنشأة (تسع دوالّ · لا جدول · لا قيد · لا سياسة):
--   save_question · submit_attempt · attempt_review · quiz_readiness · my_counts ·
--   create_practice_session · placement_items · placement_passed · placement_bank_issues
-- وما لم يُمسّ عمداً:
--   get_quiz · quiz_for_edit — تُرجعان السؤالَ بنوعه أيّاً كان (قِيس: لا قائمةَ أنواعٍ فيهما) ·
--   practice_snapshot_quiz — قائمتُها موجبة فلا يدخلها · list_quizzes — عدّادا mcq/essay لشاشةٍ قديمة ·
--   quiz_detail — «تفاصيل الاختبار» لا تعرض جوابَ المقاليّ ولا الشفهيّ إلا نصّاً؛ وموضعُ الصوت شاشةُ التصحيح.
-- ══════════════════════════════════════════════════════════

do $patch$
declare
  p record; v_fn text; v text; v0 text; sig regprocedure; n int; done int := 0; skipped int := 0;
begin
  for v_fn in select distinct t.fn from (values
      ('save_question'), ('submit_attempt'), ('attempt_review'), ('quiz_readiness'), ('my_counts'),
      ('create_practice_session'), ('placement_items'), ('placement_passed'), ('placement_bank_issues')) t(fn)
  loop
    select pr.oid::regprocedure into strict sig from pg_proc pr
      join pg_namespace ns on ns.oid = pr.pronamespace
     where ns.nspname = 'public' and pr.proname = v_fn;
    v := pg_get_functiondef(sig);  v0 := v;

    for p in select * from (values

      /* ── save_question: الشفهيُّ كالمقاليّ — إجابةٌ نموذجيّة لازمة، ولا خيارات ── */
      ('save_question', 1,
       $o$if p_kind = 'essay' then$o$,
       $n$if p_kind in ('essay', 'speaking') then   /* 435 · والشفهيُّ كالمقاليّ: إجابةٌ نموذجيّة يقارن بها الطالبُ نفسَه */$n$),
      ('save_question', 1,
       $o$'error', 'السؤال المقالي يحتاج إجابة نموذجية — بها يقارن الطالب بنفسه');$o$,
       $n$'error', case when p_kind = 'speaking' then 'السؤال الشفهي يحتاج إجابة نموذجية — بها يقارن الطالب بنفسه'
                         else 'السؤال المقالي يحتاج إجابة نموذجية — بها يقارن الطالب بنفسه' end);$n$),

      /* ── submit_attempt: الشفهيُّ يمرّ بفرع المقاليّ (خارج الدرجة)، ومعه معرّفُ تسجيله ── */
      ('submit_attempt', 1,
       $o$insert into answers (attempt_id, question_id, essay_text, seconds)$o$,
       $n$insert into answers (attempt_id, question_id, essay_text, seconds, meta)$n$),
      ('submit_attempt', 1,
       $o$values (v_attempt, v_q, a->>'essay', coalesce((a->>'sec')::int,0));$o$,
       $n$values (v_attempt, v_q, a->>'essay', coalesce((a->>'sec')::int,0),
              /* 435 · والشفهيُّ جوابُه تسجيلٌ لا نصّ: يُقبل معرّفُه إن كان لصاحب المحاولة ولهذا السؤال، حيّاً وملفُّه
                 في المخزن — وإلّا {} كمقاليٍّ تُرك فارغاً، فلا تسقط المحاولةُ بتسجيلٍ لم يصل. */
              coalesce(case when k.kind = 'speaking' then (
                select jsonb_build_object('rec', r.id) from recordings r
                 where r.id = case when (a->>'rec') ~ '^[0-9]{1,18}$' then (a->>'rec')::bigint end
                   and r.student_id = auth.uid() and r.question_id = v_q and r.deleted_at is null
                   and exists (select 1 from storage.objects o
                                where o.bucket_id = 'recordings' and o.name = r.path)) end,
                '{}'::jsonb));$n$),

      /* ── attempt_review: مسارُ تسجيله ما دام حيّاً — يسمعه صاحبُه بجوار الإجابة النموذجيّة ── */
      ('attempt_review', 1,
       $o$'explanation', qk.explanation, 'model', qk.model_answer,$o$,
       $n$'explanation', qk.explanation, 'model', qk.model_answer,
        /* 435 · الشفهيّ: مسارُ التسجيل ما دام حيّاً (والمخزنُ يحرسه can_hear_recording) — وبعد الحذف null */
        'recording', case when q.kind = 'speaking' then (select r.path from recordings r
                          where r.id = (ans.meta ->> 'rec')::bigint and r.deleted_at is null) end,$n$),

      /* ── quiz_readiness: نوعٌ مبنيٌّ لا «غيرُ مبنيّ» — وبلا إجابةٍ نموذجيّة ناقصٌ كالمقاليّ ── */
      ('quiz_readiness', 1,
       $o$and kind not in ('mcq','msq','gap','essay','matching','cloze','sentence','judge','ordering');$o$,
       $n$and kind not in ('mcq','msq','gap','essay','speaking','matching','cloze','sentence','judge','ordering');   /* 435 */$n$),
      ('quiz_readiness', 1,
       $o$where x.id = any(v_pool) and x.retired_at is null and x.kind='essay'$o$,
       $n$where x.id = any(v_pool) and x.retired_at is null and x.kind in ('essay', 'speaking')   /* 435 */$n$),
      ('quiz_readiness', 1,
       $o$' سؤالاً مقالياً بلا إجابة نموذجية'$o$,
       $n$' سؤالاً مقالياً أو شفهياً بلا إجابة نموذجية'$n$),

      /* ── my_counts: الشفهيُّ ينتظر أذنَ المعلّم كما ينتظر المقاليُّ عينَه ── */
      ('my_counts', 1,
       $o$and q.kind = 'essay');$o$,
       $n$and q.kind in ('essay', 'speaking'));   /* 435 */$n$),

      /* ── create_practice_session: لا مصحِّح في جلسة التدرّب — فالمستبعَدُ يُعدّ ويُقال ── */
      ('create_practice_session', 1,
       $o$and retired_at is null and kind = 'essay';$o$,
       $n$and retired_at is null and kind in ('essay', 'speaking');   /* 435 · ولا حسابَ فيها يُسجَّل به */$n$),
      ('create_practice_session', 1,
       $o$'لا سؤال يُتدرَّب عليه — والمقاليُّ لا يدخل جلسة التدرّب'$o$,
       $n$'لا سؤال يُتدرَّب عليه — والمقاليُّ والشفهيُّ لا يدخلان جلسة التدرّب'$n$),

      /* ── اختبارُ المستوى: لا يُقدَّر بما لا يُصحَّح آليّاً ── */
      ('placement_items', 1,
       $o$and q.kind <> 'essay'$o$,
       $n$and q.kind not in ('essay', 'speaking')   /* 435 */$n$),
      ('placement_passed', 1,
       $o$and q.kind <> 'essay'$o$,
       $n$and q.kind not in ('essay', 'speaking')   /* 435 */$n$),
      ('placement_bank_issues', 1,
       $o$and retired_at is null and kind = 'essay';$o$,
       $n$and retired_at is null and kind in ('essay', 'speaking');   /* 435 */$n$),
      ('placement_bank_issues', 1,
       $o$'أسئلةٌ مقاليّة لا يُقدَّر بها: '$o$,
       $n$'أسئلةٌ مقاليّة أو شفهيّة لا يُقدَّر بها: '$n$)

    ) t(f, expect, old_t, new_t) where t.f = v_fn
    loop
      if position(p.new_t in v) > 0 then
        skipped := skipped + 1;                         -- طُبّق من قبل
        continue;
      end if;
      n := (length(v) - length(replace(v, p.old_t, ''))) / length(p.old_t);
      if n <> p.expect then
        raise exception '435 · في % وُجد النصّ % مرّة لا % — لا يُستبدل على الظنّ: %', v_fn, n, p.expect, left(p.old_t, 80);
      end if;
      v := replace(v, p.old_t, p.new_t);
      done := done + 1;
    end loop;

    if v <> v0 then execute v; end if;
  end loop;

  raise notice '435 · بُدِّل % نصّاً، و% طُبّق من قبل', done, skipped;
  if done + skipped <> 15 then
    raise exception '435 · المتوقَّع ١٥ تبديلاً، والمحسوب %', done + skipped;
  end if;
end $patch$;

insert into public.sql_log (n, title, applied_at)
values ('435', 'السؤالُ الشفهيّ: يجيب عنه الطالب بتسجيلٍ صوتيّ، ويقدّره معلّمُه', now())
on conflict (n) do update set applied_at = now();
