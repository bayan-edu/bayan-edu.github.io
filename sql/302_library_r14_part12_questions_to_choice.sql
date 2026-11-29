-- 302_library_r14_part12_questions_to_choice.sql
-- مكتبة بيان · المستوى الرابع عشر (الدفعة الثانية عشرة): أسئلةُ الضغط والحكم تصير اختياراً من متعدّد
--
-- لماذا: المستوى الرابع عشر، الدفعة الثانية عشرة (1474 · 2319، بعد حكم المالك بتعديلهما) من اثنتي عشرة — تتمّةُ 241–288 بالقرار نفسه (المالك · ٢٦–٢٧ نوفمبر ٢٠٢٦)، وبإذنه أن يمضي
--   كلُّ مستوىً بالترتيب ويُطبَّق مباشرة، وقولِه يومَ ٢٨ نوفمبر «نعم، ابدأ R14». يكتبها وكلاءُ فرعيّون على دليلٍ واحد
--   (AGENT_BRIEF.md · AGENT_BRIEF_R14.md) وبالبوّابات نفسها، على نصّ الكتاب نفسه (`278`)، ويقرأ القائدُ عيّنةً من كلّ وكيل.
--   الكتب 2 (مستوردة، لم تُنشر): 12 سؤالَ ضغطٍ وحكمٍ تصير اختياراً من متعدّد (48 خياراً)، ويُصحَّح وسمُ 0 سؤالاً باقياً.
--   وأوسمةُ الكتب المستوردة أُخذت من مستواها القديم، فوُسم كلُّ سؤالٍ بهدفٍ من مدى R14 يوافق ما يسأله؛ وهدفا الاستخراج (P1) فيه P1.SIMILAR وP1.FEATURES.
--   وأسئلةُ الترتيب الباقية تحمل P3.ORDER: لا هدفَ للترتيب في الفهرس فوق R9، والسؤالُ الذي يوافق هدفَه يبقى عليه ولو كان من مستوىً أدنى.
--   وسؤالُ الحكم مفتاحُه واحد: الحكمُ الذي يسنده النصّ، ولا يُعرض الآخر إلا بسببٍ ينقضه النصّ.
--   وما تركه الوكلاءُ من كتبٍ لم يُمسّ، ويُعرض على المالك مع ملاحظات الكتب المحوَّلة.
--
-- كيف: يتحوّل السؤالُ في موضعه — المعرّفُ والترتيبُ والنصُّ المشترك كما هي — فتُحذف خياراتُه وتُكتب الجديدة ويُعاد مفتاحُه.
--   mcq: خياراتٌ ومفتاحٌ واحد وأكوادُ تشخيص. matching: البنودُ خياراتٌ بمفاتيح a… والمقابلاتُ في bank والأزواجُ في accept.pairs، ودرجتُه بعدد بنوده.
--   relabel: سؤالٌ باقٍ يُصحَّح هدفُه وحده. ولا طالبَ أجاب: الحارسُ يوقف الملفَّ إن وُجدت إجابةٌ واحدة على سؤالٍ يتحوّل.
--   وإعادةُ التشغيل آمنة: ما تحوّل بنصّه الجديد يُتخطّى، وسؤالٌ على غير نمطه المقيس يرفع استثناءً فلا يُكتب شيء.
--   والمصدر خارج المستودع (فيه نصوصُ الكتب): Reading project/library-drafts/q-rewrite/R14_12.py ← gen_sql2.py

do $$
declare
  spec jsonb := $spec$[
{"q": 17811, "quiz": 1283, "obj": "P1.SIMILAR", "kind": "mcq", "was": "sentence", "body": "The text tells about many ways people misuse medicine. How do most teens get medicine they should not take?", "why": "بين طرقٍ متشابهة لسوء استعمال الدواء في عدّة فقرات، الجواب في جملة المسح: «The most common way teens get medications they aren’t supposed to be taking is from a friend or a relative».", "opts": [{"t": "From old pills at the back of a cabinet.", "dx": "ECHO", "key": false}, {"t": "From cough medicine in a shop.", "dx": "MIX", "key": false}, {"t": "From a pharmacist, without a prescription.", "dx": "MIX", "key": false}, {"t": "From a friend or a relative.", "dx": null, "key": true}]},
{"q": 17812, "quiz": 1283, "obj": "P2.CHAIN_STEP", "kind": "mcq", "was": "sentence", "body": "You stop your antibiotics too soon. What can happen to the bacteria?", "why": "السلسلة: علاجٌ ناقص ← تكاثر ← بكتيريا لا يؤثّر فيها الدواء: «When bacteria are undertreated, they have a chance to multiply» ثم «You get bacteria that no longer respond to the antibiotic.»", "opts": [{"t": "They multiply, and the drug stops working on them.", "dx": null, "key": true}, {"t": "They leave the body with the last pills.", "dx": "JUMP", "key": false}, {"t": "They stay the same until you get sick again.", "dx": "JUMP", "key": false}, {"t": "They die on their own after three days.", "dx": "REV", "key": false}]},
{"q": 17813, "quiz": 1283, "obj": "P2.UNSIGNALLED", "kind": "mcq", "was": "sentence", "body": "Why can it be dangerous to take two different cough medicines at the same time?", "why": "السبب لا تصرّح به أداة ربط، بل يُستنتج من جملتين: «they often have the same or similar ingredients» و«can make you stop breathing if you take too much.»", "opts": [{"t": "They only work with a doctor's prescription.", "dx": "REV", "key": false}, {"t": "They often have the same ingredient, so you take too much.", "dx": null, "key": true}, {"t": "They have different names, so they stop working.", "dx": "MIX", "key": false}, {"t": "They take away all your symptoms too fast.", "dx": "REV", "key": false}]},
{"q": 17814, "quiz": 1283, "obj": "P3.EXAMPLE", "kind": "mcq", "was": "sentence", "body": "The writer says drugs can interact with other drugs, foods or vitamins. Which drink is the example?", "why": "الشرح العامّ «drugs can interact with other drugs, foods, or vitamins» ومثاله المشروب: «Grapefruit juice affects a number of medicines»؛ أمّا الحديد والفيتامينات فمثالان على غير الشراب.", "opts": [{"t": "Cold medicine.", "dx": null, "key": false}, {"t": "Vitamins for athletes.", "dx": "TASK", "key": false}, {"t": "Grapefruit juice.", "dx": null, "key": true}, {"t": "Iron supplements.", "dx": "TASK", "key": false}]},
{"q": 17815, "quiz": 1283, "obj": "P3.SUMMARY", "kind": "mcq", "was": "sentence", "body": "Which sentence best sums up the text?", "why": "فكرة النص كلّه في مطلعه: «Medicines can help people fight illnesses» ثم «But if they aren’t taken correctly, medicines may cause more harm than good.»", "opts": [{"t": "Medicines can help us, but only if we take them the right way.", "dx": null, "key": true}, {"t": "Cough medicines are the only medicines that can hurt us.", "dx": "PART", "key": false}, {"t": "Medicines are dangerous, so we should never take them.", "dx": "REV", "key": false}, {"t": "Teens should share their medicines only with friends.", "dx": "REV", "key": false}]},
{"q": 17816, "quiz": 1283, "obj": "P4.REASON_SUPPORTS", "kind": "mcq", "was": "judge", "body": "The writer says taking someone else's medicine can put that person's health in danger. Does the text give a good reason?", "why": "السبب مذكور وهو يسند الادّعاء: «that person won’t have enough of it. Pharmacists cannot refill a prescription if a medication has been used up before it should have been.»", "opts": [{"t": "No. The text says the medicine is safe for everyone.", "dx": "REV", "key": false}, {"t": "No. The text says pharmacists can refill any medicine at any time.", "dx": "REV", "key": false}, {"t": "No. The text only says it is illegal and gives no other reason.", "dx": "PART", "key": false}, {"t": "Yes. That person will not have enough, and the pharmacist cannot refill it early.", "dx": null, "key": true}]},
{"q": 22979, "quiz": 2148, "obj": "P1.SIMILAR", "kind": "mcq", "was": "sentence", "body": "Several animals show different forces in the race. Which animal used friction?", "why": "بين حيواناتٍ متشابهة في فقرات متتالية، الاحتكاك عند الراكون: «Rosie the Raccoon slid to a stop using her paws against the ground, showing the force of friction.»", "opts": [{"t": "The acrobatic squirrels.", "dx": "MIX", "key": false}, {"t": "Henry the Hedgehog.", "dx": "MIX", "key": false}, {"t": "Rosie the Raccoon.", "dx": null, "key": true}, {"t": "Bella the Bunny.", "dx": null, "key": false}]},
{"q": 22980, "quiz": 2148, "obj": "P2.WORD_MORPH", "kind": "mcq", "was": "sentence", "body": "Sammy stands \"beside his creation.\" The word has two parts: create + -ion. What is his \"creation\"?", "why": "‏create يصنع، و-ion تجعل الفعل اسماً للشيء المصنوع؛ والسياق قبلها يذكر ما صنعه: «Sammy had spent weeks crafting his wooden cart».", "opts": [{"t": "The cart he made.", "dx": null, "key": true}, {"t": "The friend he helped.", "dx": null, "key": false}, {"t": "The hill he climbed.", "dx": null, "key": false}, {"t": "The race he ran in.", "dx": "MIX", "key": false}]},
{"q": 22981, "quiz": 2148, "obj": "P2.UNSIGNALLED", "kind": "mcq", "was": "sentence", "body": "Near the end of the race, why did Sammy need Bella's help?", "why": "السبب في الجملة السابقة بلا أداة ربط: «In the final stretch of the race, Sammy's cart stumbled onto a steep slope of a hill.»", "opts": [{"t": "His cart was on a steep hill, and it was hard to move alone.", "dx": null, "key": true}, {"t": "Professor Ollie said he needed help.", "dx": "MIX", "key": false}, {"t": "Bella wanted to win the race with him.", "dx": "JUMP", "key": false}, {"t": "His cart lost a wheel near the finish line.", "dx": "JUMP", "key": false}]},
{"q": 22982, "quiz": 2148, "obj": "P3.EXAMPLE", "kind": "mcq", "was": "sentence", "body": "Sammy says a force is a push or a pull. Which event is an example of Sammy's muscular force?", "why": "الشرح «a push or a pull» ومثاله: «With a swift push, Sammy propelled the cart forward using his muscular force.»", "opts": [{"t": "He gives the cart a swift push, and it moves ahead.", "dx": null, "key": true}, {"t": "He spends weeks on the wheels of his cart.", "dx": "TASK", "key": false}, {"t": "He smiles at Bella at the end of the day.", "dx": null, "key": false}, {"t": "He stands proudly beside his wooden cart.", "dx": null, "key": false}]},
{"q": 22983, "quiz": 2148, "obj": "P3.SUMMARY", "kind": "mcq", "was": "sentence", "body": "Which sentence best sums up the story?", "why": "القصّة سباقٌ يشرح فيه سامي القوى لبيلا، وتقول بيلا في آخرها: «Sammy, thank you for teaching me about force.»", "opts": [{"t": "In a forest race, Henry's machine wins against all the animals.", "dx": "JUMP", "key": false}, {"t": "In a forest race, Sammy teaches Bella about forces.", "dx": null, "key": true}, {"t": "In a forest race, Bella wins with help from Professor Ollie.", "dx": "REV", "key": false}, {"t": "In a forest race, the animals stop to build a new cart.", "dx": "JUMP", "key": false}]},
{"q": 22984, "quiz": 2148, "obj": "P4.REASON_SUPPORTS", "kind": "mcq", "was": "judge", "body": "Sammy says that by combining forces, we can do great things. Does the story agree with him?", "why": "القصّة تسند قوله: «Together, they pulled the cart» ثم «Sammy crossed it with his wooden cart, feeling proud.»", "opts": [{"t": "Yes. Together, Sammy and Bella get the cart to the finish line.", "dx": null, "key": true}, {"t": "No. The cart stops on the hill and never finishes.", "dx": "REV", "key": false}, {"t": "No. Sammy finishes only because Henry pushes his cart.", "dx": "MIX", "key": false}, {"t": "No. Bella does not help Sammy with the cart.", "dx": "REV", "key": false}]}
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

  if n_done + n_skip <> 12 then raise exception 'عُدِّل % وتُخطّي % والمنتظر 12', n_done, n_skip; end if;
  raise notice '302: عُدِّل % سؤالاً · تُخطّي %', n_done, n_skip;
end $$;

insert into public.sql_log (n, title, applied_at)
values ('302', 'مكتبة بيان · المستوى الرابع عشر (الدفعة الثانية عشرة): أسئلةُ الضغط والحكم تصير اختياراً من متعدّد', now())
on conflict (n) do update set applied_at = now();
