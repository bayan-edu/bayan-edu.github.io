-- 371_library_r17_part12_questions_to_choice.sql
-- مكتبة بيان · المستوى السابع عشر (الدفعة الثانية عشرة): أسئلةُ الضغط والحكم تصير اختياراً من متعدّد
--
-- لماذا: المستوى السابع عشر، الدفعة الثانية عشرة (1848، بعد حكم المالك بقطع بقايا الموقع من آخره) من اثنتي عشرة — تتمّةُ 241–357 بالقرار نفسه (المالك · ٢٦–٢٧ نوفمبر ٢٠٢٦)، وبإذنه أن يمضي
--   كلُّ مستوى بالترتيب ويُطبَّق مباشرة، وقولِه يومَ ٢٨ نوفمبر «نعم، ابدأ R14» ثمّ «نعم، ابدأ R15» و«نعم، ابدأ R16» و«ابدأ R17» يومَ ٢٩ نوفمبر. يكتبها وكلاءُ فرعيّون على دليلٍ واحد
--   (AGENT_BRIEF.md · AGENT_BRIEF_R17.md) وبالبوّابات نفسها، على نصّ الكتاب نفسه (`278`)، ويقرأ القائدُ عيّنةً من كلّ وكيل.
--   الكتب 1 (مستوردة، لم تُنشر): 6 سؤالَ ضغطٍ وحكمٍ تصير اختياراً من متعدّد (24 خياراً)، ويُصحَّح وسمُ 0 سؤالاً باقياً.
--   وأوسمةُ الكتب المستوردة أُخذت من مستواها القديم، فوُسم كلُّ سؤالٍ بهدفٍ من مدى R17 يوافق ما يسأله؛ وهدفا الاستخراج (P1) فيه P1.SIMILAR وP1.QUALIFIER وP1.COMBINE.
--   وأسئلةُ الترتيب الباقية تحمل P3.ORDER: لا هدفَ للترتيب في الفهرس فوق R9، والسؤالُ الذي يوافق هدفَه يبقى عليه ولو كان من مستوى أدنى.
--   وسؤالُ الحكم مفتاحُه واحد: الحكمُ الذي يسنده النصّ، ولا يُعرض الآخر إلا بسببٍ ينقضه النصّ.
--   وما تركه الوكلاءُ من كتبٍ لم يُمسّ، ويُعرض على المالك مع ملاحظات الكتب المحوَّلة.
--
-- كيف: يتحوّل السؤالُ في موضعه — المعرّفُ والترتيبُ والنصُّ المشترك كما هي — فتُحذف خياراتُه وتُكتب الجديدة ويُعاد مفتاحُه.
--   mcq: خياراتٌ ومفتاحٌ واحد وأكوادُ تشخيص. matching: البنودُ خياراتٌ بمفاتيح a… والمقابلاتُ في bank والأزواجُ في accept.pairs، ودرجتُه بعدد بنوده.
--   relabel: سؤالٌ باقٍ يُصحَّح هدفُه وحده. ولا طالبَ أجاب: الحارسُ يوقف الملفَّ إن وُجدت إجابةٌ واحدة على سؤالٍ يتحوّل.
--   وإعادةُ التشغيل آمنة: ما تحوّل بنصّه الجديد يُتخطّى، وسؤالٌ على غير نمطه المقيس يرفع استثناءً فلا يُكتب شيء.
--   والمصدر خارج المستودع (فيه نصوصُ الكتب): Reading project/library-drafts/q-rewrite/R17_12.py ← gen_sql2.py

do $$
declare
  spec jsonb := $spec$[
{"q": 20031, "quiz": 1654, "obj": "P1.SIMILAR", "kind": "mcq", "was": "sentence", "body": "The book tells what two words mean. What does \"waste\" mean?", "why": "في النص تعريفان متشابهان، للبيئة وللنفاية، والمطلوب الثاني: «Waste is anything we throw away or get rid of, that doesn’t get used.»", "opts": [{"t": "The plants and man-made things around us.", "dx": "MIX", "key": false}, {"t": "Everything around us, like air, water and land.", "dx": "MIX", "key": false}, {"t": "Things we use again and again every day.", "dx": "REV", "key": false}, {"t": "Anything we throw away and do not use.", "dx": null, "key": true}]},
{"q": 20032, "quiz": 1654, "obj": "P2.CHAIN_STEP", "kind": "mcq", "was": "sentence", "body": "Waste can harm the environment. Why can that also harm your health?", "why": "الحلقة الناقصة في الجملة الثالثة: «you need a healthy environment for your own health and happiness»، فما يضرّ البيئة يضرّك.", "opts": [{"t": "You need a healthy environment to be healthy and happy.", "dx": null, "key": true}, {"t": "Your health and the environment are the same thing.", "dx": "JUMP", "key": false}, {"t": "You get sick when you reduce, reuse and recycle.", "dx": "REV", "key": false}, {"t": "Waste goes into your food when you throw it away.", "dx": "GAP", "key": false}]},
{"q": 20033, "quiz": 1654, "obj": "P2.MOTIVE_SPREAD", "kind": "mcq", "was": "sentence", "body": "The writer says the three R's can be fun and asks you to learn \"right now.\" Why?", "why": "الأدلّة متفرّقة: «it can also be fun too» و«let's take a minute right now»، فهو يريد أن يبدأ القارئ العمل الآن.", "opts": [{"t": "To get readers to stop all their games.", "dx": "JUMP", "key": false}, {"t": "To show that waste is not a big problem.", "dx": "REV", "key": false}, {"t": "To get readers to start helping soon.", "dx": null, "key": true}, {"t": "To get readers to throw more things away.", "dx": "REV", "key": false}]},
{"q": 20034, "quiz": 1654, "obj": "P3.THEME", "kind": "mcq", "was": "sentence", "body": "What is this text mostly about?", "why": "الفكرة التي تجمع النص: «You can help by learning about and practicing the three R's of waste management» لتصير «a key player in making our world a safe and healthy place».", "opts": [{"t": "How big factories make man-made things for people.", "dx": "JUMP", "key": false}, {"t": "What the word \"environment\" means and what it has in it.", "dx": "PART", "key": false}, {"t": "How each of us can help with waste and keep the world healthy.", "dx": null, "key": true}, {"t": "Why waste always does good things for the world.", "dx": "REV", "key": false}]},
{"q": 20035, "quiz": 1654, "obj": "P4.LOADED", "kind": "mcq", "was": "sentence", "body": "The writer puts \"YOU\" in big letters. What does this do?", "why": "الحروف الكبيرة تشدّ القارئ إلى نفسه: «why effective waste management is so important to YOU and everyone else».", "opts": [{"t": "It shows the reader that waste is the reader's problem too.", "dx": null, "key": true}, {"t": "It tells the reader to read the word very loudly.", "dx": "LITR", "key": false}, {"t": "It shows that only the writer cares about waste.", "dx": "REV", "key": false}, {"t": "It shows that \"you\" is a new and hard word.", "dx": "JUMP", "key": false}]},
{"q": 20036, "quiz": 1654, "obj": "P4.AUDIENCE", "kind": "mcq", "was": "mcq", "body": "Who is this text for, and what tells you?", "why": "يخاطب النص قارئاً صغيراً بلطف: «that's YOUR environment» و«it can also be fun too».", "opts": [{"t": "Factory workers. It tells them how to build big machines.", "dx": "JUMP", "key": false}, {"t": "Scientists. It gives many numbers about waste in the world.", "dx": "JUMP", "key": false}, {"t": "Young readers. It talks to the reader as \"you\" again and again.", "dx": null, "key": true}, {"t": "Doctors. It tells them how to help sick people.", "dx": "GAP", "key": false}]}
]$spec$::jsonb;
  e jsonb; o jsonb; r record;
  v_q bigint; v_obj bigint; v_id bigint; v_key bigint; v_dx jsonb; i int; n int;
  n_done int := 0; n_skip int := 0;
begin
  /* ── الحرّاس: كلُّ سؤالٍ في اختباره، من مكتبة المادّة ٧، وما يتحوّل بلا إجابة ── */
  for r in select (x->>'q')::bigint q, (x->>'quiz')::bigint quiz from jsonb_array_elements(spec) x loop
    if not exists (select 1 from questions qq join items it on it.quiz_id = qq.quiz_id join lessons l on l.id = it.lesson_id
                    join courses c on c.id = l.course_id
                    where qq.id = r.q and qq.quiz_id = r.quiz and c.subject_id = 7 and qq.retired_at is null) then
      raise exception 'السؤال % ليس في الاختبار % من مكتبة المادّة ٧', r.q, r.quiz;
    end if;
  end loop;
  select count(*) into n from answers a
   where a.question_id in (select (x->>'q')::bigint from jsonb_array_elements(spec) x where x->>'kind' <> 'relabel');
  if n > 0 then raise exception 'على الأسئلة % إجابة — لا يُحوَّل سؤالٌ أجاب عنه أحد', n; end if;

  for e in select * from jsonb_array_elements(spec) loop
    v_q := (e->>'q')::bigint;
    select kind, body, objective_id into r from questions where id = v_q;
    select id into strict v_obj from objectives where subject_id = 7 and code = e->>'obj';

    if e->>'kind' = 'relabel' then
      if r.objective_id is distinct from v_obj then update questions set objective_id = v_obj where id = v_q; n_done := n_done + 1;
      else n_skip := n_skip + 1; end if;
      continue;
    end if;

    if r.kind = e->>'kind' and r.body = e->>'body' then n_skip := n_skip + 1; continue; end if;
    if r.kind <> e->>'was' then raise exception 'السؤال % نمطُه % لا %', v_q, r.kind, e->>'was'; end if;

    update question_keys set correct_id = null, correct_ids = null where question_id = v_q;
    delete from options where question_id = v_q;

    if e->>'kind' = 'mcq' then
      v_key := null; v_dx := '{}'::jsonb; i := 0;
      for o in select * from jsonb_array_elements(e->'opts') loop
        i := i + 1;
        insert into options (question_id, position, body) values (v_q, i, o->>'t') returning id into v_id;
        if (o->>'key')::boolean then v_key := v_id;
        elsif o->>'dx' is not null then v_dx := v_dx || jsonb_build_object(v_id::text, o->>'dx'); end if;
      end loop;
      if v_key is null then raise exception 'السؤال % بلا مفتاح', v_q; end if;
      update questions set kind = 'mcq', body = e->>'body', objective_id = v_obj where id = v_q;
      update question_keys set correct_id = v_key, correct_ids = null, accept = null, bank = null, wrong_map = null,
             dx_map = v_dx, explanation = e->>'why' where question_id = v_q;
    else   -- matching
      i := 0;
      for o in select * from jsonb_array_elements(e->'prompts') loop
        i := i + 1;
        insert into options (question_id, position, body, item_key) values (v_q, i, o->>'t', o->>'k');
      end loop;
      update questions set kind = 'matching', body = e->>'body', objective_id = v_obj, points = i where id = v_q;
      update question_keys set correct_id = null, correct_ids = null, wrong_map = null, dx_map = '{}'::jsonb,
             bank = e->'bank', accept = jsonb_build_object('pairs', e->'pairs'), explanation = e->>'why' where question_id = v_q;
    end if;
    get diagnostics n = row_count;
    if n <> 1 then raise exception 'السؤال % بلا سطر مفتاح', v_q; end if;
    n_done := n_done + 1;
  end loop;

  if n_done + n_skip <> 6 then raise exception 'عُدِّل % وتُخطّي % والمنتظر 6', n_done, n_skip; end if;
  raise notice '371: عُدِّل % سؤالاً · تُخطّي %', n_done, n_skip;
end $$;

insert into public.sql_log (n, title, applied_at)
values ('371', 'مكتبة بيان · المستوى السابع عشر (الدفعة الثانية عشرة): أسئلةُ الضغط والحكم تصير اختياراً من متعدّد', now())
on conflict (n) do update set applied_at = now();
