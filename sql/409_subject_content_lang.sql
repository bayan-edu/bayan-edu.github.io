-- ══════════════════════════════════════════════════════════════════════
--  ٤٠٩ · لغةُ محتوى المادّة في القاعدة: ما لا يُرسَل له وسمٌ يأخذ لغةَ مادّته لا «ar» — بحكم المالك
-- ══════════════════════════════════════════════════════════════════════
--
--  لماذا: `408` يصحّح ما وُسم ar ومتنُه إنجليزيّ، والعلّةُ تعيده: كلُّ كاتبٍ لا يُرسَل له وسمٌ يكتب ar. فالمادّةُ لا لغةَ لها في
--  القاعدة، والعائلةُ لا تكفي (`reading` تجمع 7 الإنجليزيّة و55 العربيّة). ولذلك وُلدت أسئلةُ STEP الـ87 كلُّها ar من المحرّر،
--  وكلُّ استيرادٍ لاختبارٍ يُنشئ مصدرَه ar (`import_quiz` لا يمرّر لغة). وحكمُ المالك (١٠ ديسمبر ٢٠٢٦): «أصلح العلّة أولاً ثم
--  طبّقهما معاً» — أي هذا الملفّ ثمّ `408` في معاملةٍ واحدة.
--
--  🔑 **العلّةُ في ثلاثة مواضع، وكلُّها هنا إلا الواجهة (`b271`):**
--     ① **الافتراض في التوقيع:** `p_lang text default 'ar'` في `save_item` · `save_passage` · `save_question` · `save_card` —
--        فالنداءُ الذي لا يذكر اللغة يأخذ ar قبل أن يبلغ أيَّ بديل. ⇐ `default null`.
--     ② **البديلُ في المتن:** `coalesce(p_lang,'ar')` عند الإنشاء ⇐ لغةُ المادّة (`subject_content_lang`). وفي استيراد الاختبار
--        والبنك والبطاقات (`import_quiz` · `import_bank` · `import_cards` · `save_cards`) البديلُ نفسُه. و`add_my_card` لا يذكر
--        اللغةَ أصلاً فتأخذ افتراضَ العمود.
--        ⛔ و`save_track_lines` يبقى en: الحوارُ المجمَّع إنجليزيٌّ في كلّ مادّة (أصواتُه en-* · `tts/core.js`) — ولغةُ المادّة
--           هناك تجعل حواراً إنجليزيّاً في مادّةٍ عربيّة يُعرض من اليمين (ناقدُ الخريطة · ١٠ ديسمبر).
--     ③ **التعديلُ يكتب فوق المخزون:** `save_card` يعيد البطاقةَ ar إن لم تُرسَل لغتُها ⇐ تبقى كما هي. (والثلاثةُ الأخرى تُبقيها من قبل.)
--
--  📏 **قيمُ المادّة قيست بحروف المحتوى لا بالأسماء:** en ‏‹eg_eng 3 · sk_read 7 · sk_ielts 8 · STP1 56› ومحتواها لاتينيٌّ إنجليزيّ،
--     و‹sk_lab 51› بلا محتوى بعدُ وهو «English Lab». والباقي ar — ومنه 55 مكتبةُ بيان العربيّة. و‹eg_fr 40› «French» بلا محتوى:
--     يبقى ar حتى يُحكم فيه.
--
--  ⚠️ **ولا يمسّ هذا الملفُّ صفّاً موجوداً** من الأسئلة والنصوص والمصادر والبطاقات — ذاك `408`. ومكتبةُ بيان (7) لغتُها en هنا
--     فيأخذها ما يُستورد إليها بعدُ بلا وسم؛ وموجودُها على حاله، ولا يُرفع `library_stamps` (لا محفّزَ على `subjects`،
--     ولا يدخل عمودٌ منها بصمةَ رفّ).
--  ⚠️ **ونموذجُ المادّة في لوحة الإدارة لا يحمل اللغةَ بعدُ:** `save_subject` يسمّي أعمدته فيُبقيها، والمادّةُ الجديدة تولد ar.
--     وحقلُها في النموذج ينتظر دمجَ `b272` (`js/admin_content.js` على فرعٍ آخر) — وحتى ذلك تُضبط مادّةٌ إنجليزيّةٌ جديدة بسطر SQL.
--
--  📌 **تعديلٌ في موضعه لا متنٌ منسوخ** (قاعدةُ الدوالّ الطويلة): الحيّةُ تُقرأ ساعةَ التطبيق، وكلُّ نصٍّ يُستبدل يُعدّ قبلُ —
--     مرّةً واحدة (أو مرّتين حيث قِيس) وإلا لا يُكتب شيء. والمنحُ بعد الاستبدال هو المنحُ قبله. وإعادةُ التشغيل تجد الجديدَ
--     في موضعه فتُخبر وتمضي.
-- ══════════════════════════════════════════════════════════════════════


-- ── حارسُ الرقم ───────────────────────────────────────────────────────
do $$
begin
  if exists (select 1 from public.sql_log where n = '409' and title not like 'لغةُ محتوى المادّة في القاعدة%') then
    raise exception 'الرقم 409 أخذه ملفٌّ آخر — يُعاد ترقيمُ هذا الملفّ قبل تطبيقه';
  end if;
end $$;


-- ══ منشأ: العمود والقيم ═════════════════════════════════════════════════
--  🔒 `alter` يقفل `subjects` قفلاً تامّاً حتى نهاية المعاملة (ومعه `408` إن طُبّقا معاً) — فكلُّ قارئٍ للموادّ ينتظر. ومعاملةٌ
--     مفتوحةٌ تقرأ الجدولَ تجعل الـ`alter` ينتظرها، ويصطفّ خلفه كلُّ قارئٍ جديد فيقف الموقع. فإن لم يُنَل القفلُ في ٥ ثوانٍ
--     فشل التطبيقُ ولم يكتب شيئاً، ويُعاد (المحقّق · ١٠ ديسمبر). و`set local` لا أثرَ له خارج معاملة.
set local lock_timeout = '5s';
alter table public.subjects add column if not exists content_lang text not null default 'ar';
alter table public.subjects drop constraint if exists subjects_content_lang_chk;
alter table public.subjects add constraint subjects_content_lang_chk check (content_lang in ('ar', 'en'));
--  ⚠️ ar وen وحدهما: قارئو الوسم لا يعرفون غيرهما — `import_cards` يرفض ما سواهما، و`reading_analyses` لا تقبل إلا إيّاهما،
--     و`reading-analyze` يجعل كلَّ ما ليس en عربيّاً. فلغةٌ ثالثة (French 40) تُفتح هنا يومَ يعرفها قارئوها، لا قبله.

comment on column public.subjects.content_lang is
  '409 · لغةُ محتوى المادّة (ar · en): بديلُ الوسم حيث لا يُرسَل — في الإنشاء والاستيراد. لا تحكم الواجهة (enSubject في ui.js بالرمز).';

do $$
declare n int;
begin
  select count(*) into n from public.subjects
   where code in ('eg_eng', 'sk_read', 'sk_ielts', 'sk_lab', 'STP1');
  if n <> 5 then
    raise exception '409 · الموادّ الإنجليزيّة الخمس: وُجد % لا 5 — لا يُكتب شيء', n;
  end if;
  update public.subjects set content_lang = 'en'
   where code in ('eg_eng', 'sk_read', 'sk_ielts', 'sk_lab', 'STP1') and content_lang <> 'en';
  /* الخمسُ بأسمائها لا عددُ ما ليس ar: مادّةٌ إنجليزيّةٌ سادسةٌ تُضبط بسطرٍ (رأسُ الملفّ) فلا تكسر إعادةَ التشغيل */
  if (select count(*) from public.subjects
       where code in ('eg_eng', 'sk_read', 'sk_ielts', 'sk_lab', 'STP1') and content_lang = 'en') <> 5 then
    raise exception '409 · الموادّ الإنجليزيّة الخمس ليست كلُّها en: %',
      (select string_agg(code || '=' || content_lang, ', ') from public.subjects
        where code in ('eg_eng', 'sk_read', 'sk_ielts', 'sk_lab', 'STP1'));
  end if;
end $$;


-- ══ منشأ: subject_content_lang ═══════════════════════════════════════════
create or replace function public.subject_content_lang(p_subject bigint)
returns text
language sql stable
set search_path to 'public'
as $$
  select coalesce((select s.content_lang from subjects s where s.id = p_subject), 'ar')
$$;
comment on function public.subject_content_lang(bigint) is '409 · لغةُ محتوى المادّة — بديلُ الوسم في الكتّاب، وar لمادّةٍ مجهولة';
revoke all on function public.subject_content_lang(bigint) from public, anon;
grant execute on function public.subject_content_lang(bigint) to authenticated, service_role;


-- ══ معدَّلةٌ لا منشأة: تسعُ دوالّ كاتبةٍ وشجرةُ المؤلّف ═══════════════════
--
--    ⚠️ و`save_cards` تكتب فوق المخزون عند التصادم (`lang = excluded.lang`) ولا تفرّق ما أُرسل ممّا لم يُرسَل: `do update` لا
--       يرى الجدولَ المشتقّ، و`not null` يُفحص قبل التصادم — فإصلاحُها إعادةُ بناءٍ لا سطر. ولا أثرَ اليوم: نداءاها يرسلان
--       لغةً دائماً (دفعةُ المحرّر، واستيرادُ البطاقات بعد بديله)، وكلُّ بطاقةٍ على لغة مادّتها (قِيس ١٠ ديسمبر).
--
--    أداةٌ مؤقّتةٌ للجلسة (`pg_temp`): تقرأ الحيّةَ (`pg_get_functiondef`)، وتعدّ كلَّ نصٍّ قديمٍ قبل استبداله، وتستبدل
--    بـ`replace` حرفيّاً (المتون فيها ( ) . | > وأسطرٌ بـCR مختلطة — والنصوصُ هنا سطرٌ واحد)، ثمّ تفحص المنحَ وأنّ كلَّ جديدٍ
--    في موضعه. كلُّ تعديلٍ ثلاثيّ: [القديم، الجديد، العددُ المقيس]. وإن وُجد الجديدُ ولا قديم ⇒ صُحّح من قبل.
create or replace function pg_temp.lang409_patch(p_name text, p_edits text[])
returns text
language plpgsql
as $f$
declare
  sig regprocedure; v text; v0 text; acl text; i int; o text; nw text; want int; n int;
  fresh int := 0; done int := 0;
begin
  select p.oid::regprocedure into strict sig
    from pg_proc p join pg_namespace ns on ns.oid = p.pronamespace
   where ns.nspname = 'public' and p.proname = p_name;
  v := pg_get_functiondef(sig); v0 := v;
  acl := coalesce((select proacl::text from pg_proc where oid = sig), '');

  for i in 1 .. array_length(p_edits, 1) loop
    o := p_edits[i][1]; nw := p_edits[i][2]; want := p_edits[i][3]::int;
    n := (length(v) - length(replace(v, o, ''))) / length(o);
    if n = want then
      v := replace(v, o, nw); fresh := fresh + 1;
    elsif n = 0 and position(nw in v) > 0 then
      done := done + 1;
    else
      raise exception '409 · % : «%» وُجد % مرّة لا % — لا يُكتب شيء', p_name, o, n, want;
    end if;
  end loop;

  if fresh = 0 then return p_name || ' — صُحّحت من قبل'; end if;
  if done > 0 then
    raise exception '409 · % : نصفُها مصحَّحٌ ونصفُها لا (% و%) — لا يُكتب شيء', p_name, done, fresh;
  end if;

  execute v;

  if coalesce((select proacl::text from pg_proc where oid = sig), '') <> acl then
    raise exception '409 · % : تغيّر المنحُ بعد الاستبدال — لا يُكتب شيء', p_name;
  end if;
  v := pg_get_functiondef(sig);
  for i in 1 .. array_length(p_edits, 1) loop
    if position(p_edits[i][2] in v) = 0 then
      raise exception '409 · % : الجديد «%» غائبٌ بعد الاستبدال — لا يُكتب شيء', p_name, p_edits[i][2];
    end if;
  end loop;
  return p_name || ' — ' || fresh || ' تعديلاً';
end
$f$;

do $do$
declare r text; outs text := '';
begin
  -- ① save_item: الافتراضُ null · الإنشاءُ بلغة المادّة (v_subject من الدرس) · التعديلُ يُبقي المخزونَ إن لم تُرسَل
  r := pg_temp.lang409_patch('save_item', array[
    [$x$p_lang text DEFAULT 'ar'::text$x$,      $x$p_lang text DEFAULT NULL::text$x$,                                        '1'],
    [$x$coalesce(p_lang,'ar')$x$,               $x$coalesce(nullif(btrim(p_lang),''), subject_content_lang(v_subject))$x$,  '1'],
    [$x$lang = coalesce(p_lang, lang)$x$,       $x$lang = coalesce(nullif(btrim(p_lang),''), lang)$x$,                       '1']]);
  outs := outs || r || E'\n';

  -- ② save_passage: لا مادّةَ فيها ⇒ من اختبار النصّ (v_quiz)
  r := pg_temp.lang409_patch('save_passage', array[
    [$x$p_lang text DEFAULT 'ar'::text$x$,      $x$p_lang text DEFAULT NULL::text$x$,                                        '1'],
    [$x$coalesce(p_lang,'ar')$x$,               $x$coalesce(nullif(btrim(p_lang),''), subject_content_lang((select z.subject_id from quizzes z where z.id = v_quiz)))$x$, '1'],
    [$x$lang = coalesce(p_lang, lang)$x$,       $x$lang = coalesce(nullif(btrim(p_lang),''), lang)$x$,                       '1']]);
  outs := outs || r || E'\n';

  -- ③ save_question: v_subject من الاختبار (السطر ١٧)، وتُرفض الدالّةُ قبل الإنشاء إن غاب
  r := pg_temp.lang409_patch('save_question', array[
    [$x$p_lang text DEFAULT 'ar'::text$x$,      $x$p_lang text DEFAULT NULL::text$x$,                                        '1'],
    [$x$coalesce(p_lang,'ar')$x$,               $x$coalesce(nullif(btrim(p_lang),''), subject_content_lang(v_subject))$x$,  '1'],
    [$x$lang = coalesce(p_lang, lang)$x$,       $x$lang = coalesce(nullif(btrim(p_lang),''), lang)$x$,                       '1']]);
  outs := outs || r || E'\n';

  -- ④ save_card: التعديلُ كان يعيد البطاقة ar ⇒ يُبقيها · والإنشاءُ بلغة مادّة المجموعة
  r := pg_temp.lang409_patch('save_card', array[
    [$x$p_lang text DEFAULT 'ar'::text$x$,      $x$p_lang text DEFAULT NULL::text$x$,                                        '1'],
    [$x$lang        = coalesce(nullif(btrim(p_lang),''), 'ar')$x$,
     $x$lang        = coalesce(nullif(btrim(p_lang),''), lang)$x$,                                                              '1'],
    [$x$coalesce(nullif(btrim(p_lang),''), 'ar'), auth.uid())$x$,
     $x$coalesce(nullif(btrim(p_lang),''), subject_content_lang(v_subject)), auth.uid())$x$,                                   '1']]);
  outs := outs || r || E'\n';

  -- ⑤ save_cards: صفٌّ بلا لغة ⇒ لغةُ مادّة المجموعة
  r := pg_temp.lang409_patch('save_cards', array[
    [$x$coalesce(nullif(btrim(coalesce(e->>'lang','')),''),'ar') as lang,$x$,
     $x$coalesce(nullif(btrim(coalesce(e->>'lang','')),''),subject_content_lang(v_subject)) as lang,$x$,                      '1']]);
  outs := outs || r || E'\n';

  -- ⑥ add_my_card: كان لا يذكر اللغةَ فتأخذ افتراضَ العمود ar
  r := pg_temp.lang409_patch('add_my_card', array[
    [$x$insert into cards (deck_id, front, back, created_by)$x$,
     $x$insert into cards (deck_id, front, back, created_by, lang)$x$,                                                          '1'],
    [$x$values (v_deck, btrim(p_front), btrim(p_back), v_uid)$x$,
     $x$values (v_deck, btrim(p_front), btrim(p_back), v_uid, subject_content_lang(p_subject))$x$,                             '1']]);
  outs := outs || r || E'\n';

  -- ⑦ import_quiz: النصُّ والسؤالُ بلا وسمٍ ⇒ لغةُ المادّة (والمصدرُ يأخذها من save_item بلا تمرير)
  r := pg_temp.lang409_patch('import_quiz', array[
    [$x$coalesce(nullif(trim(r.q->>'lang'),''), 'ar')$x$,
     $x$coalesce(nullif(trim(r.q->>'lang'),''), subject_content_lang(v_subject))$x$,                                           '2']]);
  outs := outs || r || E'\n';

  -- ⑧ import_bank
  r := pg_temp.lang409_patch('import_bank', array[
    [$x$coalesce(nullif(btrim(r.q->>'lang'), ''), 'ar')$x$,
     $x$coalesce(nullif(btrim(r.q->>'lang'), ''), subject_content_lang(v_subject))$x$,                                         '2']]);
  outs := outs || r || E'\n';

  -- ⑨ import_cards
  r := pg_temp.lang409_patch('import_cards', array[
    [$x$lower(coalesce(nullif(btrim(coalesce(t.e->>'lang','')),''), 'ar'))$x$,
     $x$lower(coalesce(nullif(btrim(coalesce(t.e->>'lang','')),''), subject_content_lang(v_subject)))$x$,                     '1']]);
  outs := outs || r || E'\n';

  -- (و`save_track_lines` لا يُمسّ: الحوارُ إنجليزيٌّ في كلّ مادّة — رأسُ الملفّ)

  -- ⑩ author_tree: لغةُ المادّة إلى المحرّر — فنماذجُ النصّ والمصدر والبطاقة تبدأ بها
  r := pg_temp.lang409_patch('author_tree', array[
    [$x$'icon', s.icon, 'family', s.family)$x$,
     $x$'icon', s.icon, 'family', s.family, 'content_lang', s.content_lang)$x$,                                                '1']]);
  outs := outs || r;

  perform set_config('dr.out409', outs, true);
  raise notice E'409 ·\n%', outs;
end $do$;


-- ══ الفحصُ بعد: لا افتراضَ ar في توقيع، ولا بديلَ ar في متنٍ من التسع ══════════
do $$
declare bad text;
begin
  select string_agg(distinct p.proname || ' «' || nd || '»', ' · ') into bad
    from pg_proc p join pg_namespace ns on ns.oid = p.pronamespace and ns.nspname = 'public'
   cross join unnest(array[
     $x$p_lang text DEFAULT 'ar'::text$x$,
     $x$coalesce(p_lang,'ar')$x$,
     $x$coalesce(nullif(btrim(p_lang),''), 'ar')$x$,
     $x$coalesce(nullif(btrim(coalesce(e->>'lang','')),''),'ar')$x$,
     $x$coalesce(nullif(trim(r.q->>'lang'),''), 'ar')$x$,
     $x$coalesce(nullif(btrim(r.q->>'lang'), ''), 'ar')$x$,
     $x$coalesce(nullif(btrim(coalesce(t.e->>'lang','')),''), 'ar')$x$]) nd
   where p.proname in ('save_item','save_passage','save_question','save_card','save_cards','add_my_card',
                       'import_quiz','import_bank','import_cards')
     and position(nd in pg_get_functiondef(p.oid)) > 0;
  if bad is not null then
    raise exception '409 · بقي بديلُ ar في: % — لا يُكتب شيء', bad;
  end if;
end $$;


insert into public.sql_log (n, title, applied_at)
values ('409', 'لغةُ محتوى المادّة في القاعدة: ما لا يُرسَل له وسمٌ يأخذ لغةَ مادّته لا «ar» — بحكم المالك', now())
on conflict (n) do update set applied_at = now();
