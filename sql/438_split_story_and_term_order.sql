-- ══════════════════════════════════════════════════════════
-- 438 · قصّةُ الإنجليزيّ للصفّ الأوّل مقسومةً من جديد، ودروسُ الوحدة بترتيب فصلها (٢٠ ديسمبر ٢٠٢٦)
--
-- لماذا:
--   ① **فصولُ القصّة ١–٦ ظهرت تحت الفصل الدراسي الثاني.** استوردت خريطةُ الإنجليزيّ للفصل الثاني
--      (`import_log` 5940، الساعة ١١:٥٩ بتوقيت الرياض) الفصولَ ٧–١٢ إلى وحدة «STORY · The Old Man and the Sea»
--      (35) ووسمت كلّاً منها بالفصل الثاني، والوحدةُ على الأوّل منذ `437`. وكان هذا صحيحاً: وحدةٌ مقسومة.
--      ثمّ غُيّر فصلُ الوحدة نفسها إلى الثاني من قائمتها في المحرّر (`set_unit_term`)، فانتقل معها كلُّ درسٍ
--      يرثها — الفصولُ ١–٦ — ومُسح وسمُ ٧–١٢ لأنّه صار مثلَها. ولا يُكتب ذلك في سجلّ، لكنّه الطريقُ الوحيد
--      إلى الحال التي وُجدت: الوحدةُ على ٢ ودروسُها الاثنا عشر بلا فصلٍ خاصّ.
--      والأرجحُ أنّ الدافعَ خللٌ في المحرّر: في «العام كاملاً» كانت الوحدةُ المقسومة تظهر تحت عنوان فصلها
--      وحده بدروسها كلّها ⇐ يُصلحه `b330` (الوحدةُ تحت عنوانَي الفصلين، والسؤالُ قبل نقلها).
--      ⇒ تعود الوحدةُ إلى الأوّل، وتُوسم الفصولُ ٧–١٢ بالثاني. والمالك: «نعم، ابدأ» (٢٠ ديسمبر).
--
--   ② **و«Chapter 7» قبل «Chapter 1».** الخريطةُ تكتب `order` من ١ في كلّ فصلٍ دراسيّ، والاستيرادُ يجعله
--      `position`، فدخلت ٧–١٢ (المواضع ٧ · ١٤ · ٢١ · ٢٩ · ٣٦ · ٤٣) بين ١–٦ (٨ · ١٦ · ٢٣ · ٣١ · ٣٨ · ٤٥).
--      وكان هذا مكتوباً في `STATE.md` (قيد `436`) قبل أن يقع.
--      🔑 **والإصلاحُ في الترتيب لا في المواضع:** دروسُ الوحدة تُرتَّب بفصلها ثمّ بموضعها. ولم تُرفع مواضعُ
--         الفصل الثاني (+1000 مثلاً) عن قصد، لأمرين:
--           • الموضعُ يراه المؤلّف رقماً في صفحة الدرس (`editor_items.js` · خانة الترتيب).
--           • و`course_state` يسلّمه لخطّ الإنتاج `order`ً — فخريطةٌ تُولَّد منه ثمّ تُستورد تزيده ألفاً كلَّ مرّة.
--         ⇒ والترتيبُ بالفصل يُصلح القصّةَ هنا، و«عنترة» يوم تُكتب خريطةُ العربيّة للفصل الثاني (فصولها ٩–١٦)،
--           وكلَّ وحدةٍ تنقسم بعدهما — بلا لمسٍ للاستيراد ولا للمواضع.
--      والفصلُ هو الفعليّ: `coalesce(l.term, u.term, 0)` — ودرسُ طوال العام (0) أوّلاً في وحدته.
--
-- كيف:
--   ① تحديثٌ مباشر لا `set_unit_term` / `set_lesson_term`: ملفٌّ يُشغَّل بلا `auth.uid()` (كما في `437`).
--      والدروسُ الستّة بأرقامها **ومفاتيحها ووحدتها معاً** — فإن خالف شيءٌ منها لم يُكتب شيء.
--   ② `author_lessons` (المحرّر) و`list_lessons` (الطالب): يُعدَّل سطرُ الترتيب وحده في الدالّة الحيّة،
--      بعدد مطابقاتٍ مقيس عليها (١ في كلٍّ). صفرٌ والسطرُ الجديد فيها ⇐ طُبّق من قبل. وغيرُ ذلك يُرفع.
--      📌 ولا يُمسّ `library_preview` وفيه السطرُ نفسُه: كتبُ المكتبة لا فصلَ لها.
--      📌 ولا `list_quizzes` ولا `objectives_tree` ولا `course_state`: الأولى لا ترتّب بالوحدة أصلاً، والثانية
--         شاشةُ أهدافٍ للمؤلّف، والثالثةُ لخطّ الإنتاج وترتيبُه ترتيبُ الخريطة.
--
-- يُعاد تشغيله بلا أثر. ولا يمسّ طوابعَ المكتبة: الإنجليزيّ مادّةٌ دراسيّة لا مكتبة.
-- ══════════════════════════════════════════════════════════

-- ① القصّة
do $story$
declare v_ok int; v_unit int; v_less int; v_same int;
begin
  select count(*) into v_ok
    from lessons l
    join (values (3694::bigint, 'NOVEL.CH7'), (3701, 'NOVEL.CH8'), (3708, 'NOVEL.CH9'),
                 (3716, 'NOVEL.CH10'), (3723, 'NOVEL.CH11'), (3730, 'NOVEL.CH12')) k(id, akey)
      on k.id = l.id and k.akey = l.author_key
   where l.unit_id = 35 and l.course_id = 4;
  if v_ok <> 6 or not exists (select 1 from units where id = 35 and course_id = 4
                                and title = 'STORY · The Old Man and the Sea') then
    raise exception '438 · وُجد من فصول القصّة ٧–١٢ في وحدتها % من ٦، أو تغيّرت الوحدة — لم يُكتب شيء', v_ok;
  end if;

  update units set term = 1 where id = 35 and term is distinct from 1;
  get diagnostics v_unit = row_count;

  update lessons set term = 2
   where id in (3694, 3701, 3708, 3716, 3723, 3730) and term is distinct from 2;
  get diagnostics v_less = row_count;

  -- ولا يبقى على درسٍ في الوحدة فصلٌ يساويها (رأسُ `436` ②)
  update lessons set term = null where unit_id = 35 and term = 1;
  get diagnostics v_same = row_count;

  raise notice '438 ① · الوحدة: % · الفصول ٧–١٢ على الثاني: % · فصلٌ مساوٍ مُسح: %', v_unit, v_less, v_same;
end $story$;

-- ② ترتيبُ دروس الوحدة بفصلها
do $order$
declare
  r record; v text; n int; sig regprocedure;
begin
  for r in select * from (values
      ('author_lessons',
       'order by mem\.unit_pos, l\.position\)',
       'order by mem.unit_pos, coalesce(l.term, u.term, 0), l.position)',
       'order by mem.unit_pos, coalesce(l.term, u.term, 0), l.position)'),
      ('list_lessons',
       '\(x->>''unit_pos''\)::int, \(x->>''position''\)::int\)',
       '(x->>''unit_pos'')::int, coalesce((x->>''term'')::int, 0), (x->>''position'')::int)',
       '(x->>''unit_pos'')::int, coalesce((x->>''term'')::int, 0), (x->>''position'')::int)')
    ) t(fn, pat, rep, done)
  loop
    select p.oid::regprocedure into sig from pg_proc p
      join pg_namespace ns on ns.oid = p.pronamespace
     where ns.nspname = 'public' and p.proname = r.fn;
    v := pg_get_functiondef(sig);
    n := (select count(*) from regexp_matches(v, r.pat, 'g'));
    if n = 0 and position(r.done in v) > 0 then
      raise notice '438 ② · % رُتّبت بالفصل من قبل', r.fn;
      continue;
    end if;
    if n <> 1 then
      raise exception '438 ② · سطرُ الترتيب في % وُجد % مرّة لا مرّة — لم يُكتب شيء', r.fn, n;
    end if;
    execute regexp_replace(v, r.pat, r.rep);
    raise notice '438 ② · % تُرتّب دروسَ الوحدة بفصلها', r.fn;
  end loop;
end $order$;

insert into public.sql_log (n, title, applied_at)
values ('438', 'قصّةُ الإنجليزيّ للصفّ الأوّل مقسومةً من جديد، ودروسُ الوحدة بترتيب فصلها', now())
on conflict (n) do update set applied_at = now();
