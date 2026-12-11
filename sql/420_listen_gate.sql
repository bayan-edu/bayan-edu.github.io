-- ══════════════════════════════════════════════════════════════════════
--  ٤٢٠ · الاستماعُ الأوّل بوابةُ التدرّب: لا نصَّ ولا تدرّبَ صوتيّاً قبله — وفي المقطع ذي السؤال قبلَ الإجابة عنه
-- ══════════════════════════════════════════════════════════════════════
--
--  حكمُ المالك (١١ ديسمبر) بعد لقطةٍ من «التدرّب بصوتك»:
--    «لا مشكلة ان يتاح النص مباشرة بعد الاستماع الاول المصاحب لسؤال الفهم، فلا نص إذا كان هناك سؤال استماع … ولو اجاب
--     الطالب على سؤال الفهم في المرة الاولى، ثم زار الصفحة مرة ثانية يكون النص متاحا له مباشرة»
--    «في حالة عدم الاجابة على السؤال يبقى النص غير متاح … حتى لو زار الصفحة عدة مرات، التدريب الصوتي لا يكون متاحا اصلا
--     طالما لم يستمع الاستماع الاول»
--
--  وأحكام:
--  ① **الاستماعُ الأوّل** في مقطعٍ له سؤالُ فكرةٍ عامّة (`items.gist` · 202) = **تسليمُ الإجابة**، وفي مقطعٍ بلا سؤال = سماعُه
--     كاملاً (`item_progress.status = 'completed'` كما في 198 ①). وقبله: لا نصَّ يُرسل، ولا يُفتح التدرّبُ الصوتيّ (`practice`).
--  ② **«أجاب» علامةٌ لا جواب** (`item_progress.gist_at`): متى سلّم، لا ما اختار. وهذا ينقض حكمَ 202 «لا يُسجَّل جوابُه» في هذه
--     العلامة وحدها، وبإذن المالك («ابنِه في فرع» · ١١ ديسمبر) — فالبوابةُ في القاعدة لا في المتصفّح (198 ②)، وتصحّ على كلّ جهاز.
--     والتسليمُ لا يُفعَّل إلا عند `ended` (`gist.js`)، فالعلامةُ تكتب «سُمع كاملاً» معها إن لم تُكتب بعد.
--  ③ **وخيارُ المعلّم باقٍ فوق البوابة** (198 ①): `never` لا نصّ أبداً (والتدرّبُ يُفتح بالبوابة، بالنبرة وحدها) · `after` النصُّ
--     بالبوابة · `open` متاحٌ من البداية — **إلا في مقطعٍ له سؤال**: «فلا نص إذا كان هناك سؤال استماع». وللمعلّمين كلُّه دائماً.
--
--  📐 «معدَّلة»: `item_lines` و`item_gist` — من نصّيهما الحيّين (`pg_get_functiondef`، ١١ ديسمبر)، والزيادةُ وحدها هي الفرق.
--     «منشأة»: `answer_gist` وعمودُ `item_progress.gist_at`.
--  ⚠️ **كُتب ٤١٥ ثمّ طُبّق ٤١٦، وكلاهما رقمٌ لجلسة «ضبطُ الصنف ب»** التي تعدّ دفعاتها على القاعدة نفسها (١١ ديسمبر) — فنُقل إلى ٤٢٠
--     بعيداً عن عدّها. والملفُّ يُعاد بلا ضرر.
-- ══════════════════════════════════════════════════════════════════════


-- ═══════════════════ منشأة ① — العلامة ═══════════════════

alter table public.item_progress add column if not exists gist_at timestamptz;

comment on column public.item_progress.gist_at is
  'متى سلّم الطالبُ إجابةَ سؤال الفكرة العامة (420 ②) — علامةٌ لا جواب: لا يُحفظ ما اختار. بها يُفتح نصُّ المقطع وتدرّبُه';


-- ═══════════════════ منشأة ② — التسليم ═══════════════════

/* ⇒ { ok, answered: true } أو { ok: false, error } — ويُعاد بلا ضرر: الوقتُ الأوّلُ يبقى */
create or replace function public.answer_gist(p_item bigint)
returns jsonb language plpgsql security definer set search_path to 'public'
as $fn$
declare v_seen boolean; v_gist jsonb;
begin
  if auth.uid() is null then return jsonb_build_object('ok', false, 'error', 'يلزم تسجيل الدخول'); end if;

  select (is_teacher() or can_access_lesson(i.lesson_id)) and can_see_item(i.created_by, i.visibility, i.reviewed_at, i.id),
         case when i.kind = 'audio' then i.gist end
    into v_seen, v_gist
    from items i where i.id = p_item;
  if v_seen is not true then return jsonb_build_object('ok', false, 'error', 'العنصر غير موجود'); end if;
  if v_gist is null then return jsonb_build_object('ok', false, 'error', 'لا سؤال لهذا المقطع'); end if;

  insert into item_progress (user_id, item_id, status, seconds_spent, completed_at, gist_at)
  values (auth.uid(), p_item, 'completed', 0, now(), now())
  on conflict (user_id, item_id) do update
    set status       = 'completed',
        completed_at = coalesce(item_progress.completed_at, now()),
        gist_at      = coalesce(item_progress.gist_at, now());
  return jsonb_build_object('ok', true, 'answered', true);
end $fn$;

comment on function public.answer_gist(bigint) is
  'يسجّل أنّ الطالب سلّم إجابةَ سؤال الفكرة العامة (420 ②) — العلامةُ وحدها لا الخيار — ومعها «سُمع كاملاً». بشرط رؤية المقطع.';


-- ═══════════════════ معدَّلة ① — item_lines ═══════════════════
--  الزيادة: `gist` · `answered` · `practice` في الردّ، والنصُّ بالبوابة (③). والباقي كما في 198 بحرفه.

create or replace function public.item_lines(p_item bigint)
returns jsonb language plpgsql stable security definer set search_path to 'public'
as $fn$
declare v_url text; v_kind text; v_seen boolean; v_sid bigint; v_lang text; v_reveal text; v_text boolean;
        v_has_gist boolean; v_heard boolean; v_answered boolean; v_open boolean;
begin
  if auth.uid() is null then return jsonb_build_object('ok', false, 'error', 'يلزم تسجيل الدخول'); end if;

  select i.url, i.kind,
         (is_teacher() or can_access_lesson(i.lesson_id)) and can_see_item(i.created_by, i.visibility, i.reviewed_at, i.id),
         i.kind = 'audio' and i.gist is not null
    into v_url, v_kind, v_seen, v_has_gist
    from items i where i.id = p_item;
  if v_seen is not true then return jsonb_build_object('ok', false, 'error', 'العنصر غير موجود'); end if;

  select s.id, s.lang, s.reveal into v_sid, v_lang, v_reveal
    from audio_scripts s where v_kind = 'audio' and s.track_key = v_url;
  if v_sid is null then return jsonb_build_object('ok', true, 'script', null, 'lines', '[]'::jsonb); end if;

  select coalesce(bool_or(p.status = 'completed'), false), coalesce(bool_or(p.gist_at is not null), false)
    into v_heard, v_answered
    from item_progress p where p.user_id = auth.uid() and p.item_id = p_item;

  -- ① البوابة: الإجابةُ إن كان سؤال، والسماعُ كاملاً إن لم يكن
  v_open := is_teacher() or case when v_has_gist then v_answered else v_heard end;
  -- ③ النصّ: خيارُ المعلّم فوق البوابة، و«متاح» لا يتخطّى سؤالاً لم يُجَب
  v_text := is_teacher()
            or (v_reveal = 'open' and (v_open or not v_has_gist))
            or (v_reveal = 'after' and v_open);

  return jsonb_build_object('ok', true, 'script', v_sid, 'lang', v_lang, 'reveal', v_reveal, 'text', v_text,
    'gist', v_has_gist, 'answered', v_answered, 'practice', v_open,
    'lines', coalesce((select jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
                         'n', l.n, 'speaker', l.speaker, 'start_ms', l.start_ms, 'end_ms', l.end_ms,
                         'text', case when v_text then l.body end)) order by l.n)
                         from audio_lines l where l.script_id = v_sid), '[]'::jsonb));
end $fn$;


-- ═══════════════════ معدَّلة ② — item_gist ═══════════════════
--  الزيادة: `answered` — فلا تُعرض بطاقةُ سؤالٍ أُجيب عنه، على أيّ جهاز. والباقي كما في 202 بحرفه.

create or replace function public.item_gist(p_item bigint)
returns jsonb language plpgsql stable security definer set search_path to 'public'
as $fn$
declare v_seen boolean; v_gist jsonb; v_lang text; v_answered boolean;
begin
  if auth.uid() is null then return jsonb_build_object('ok', false, 'error', 'يلزم تسجيل الدخول'); end if;

  select (is_teacher() or can_access_lesson(i.lesson_id)) and can_see_item(i.created_by, i.visibility, i.reviewed_at, i.id),
         case when i.kind = 'audio' then i.gist end, i.lang
    into v_seen, v_gist, v_lang
    from items i where i.id = p_item;
  if v_seen is not true then return jsonb_build_object('ok', false, 'error', 'العنصر غير موجود'); end if;

  select exists (select 1 from item_progress p where p.user_id = auth.uid() and p.item_id = p_item and p.gist_at is not null)
    into v_answered;

  return jsonb_build_object('ok', true, 'gist', v_gist, 'lang', coalesce(v_lang, 'ar'), 'answered', v_answered);
end $fn$;


-- ═══════════════════ المنح ═══════════════════

revoke all on function public.answer_gist(bigint) from public, anon;
grant execute on function public.answer_gist(bigint) to authenticated, service_role;


-- ═══════════════════ الختم ═══════════════════

insert into public.sql_log (n, title, applied_at)
values ('420', 'الاستماعُ الأوّل بوابةُ التدرّب: لا نصَّ ولا تدرّبَ صوتيّاً قبله — وفي المقطع ذي السؤال قبلَ الإجابة عنه', now())
on conflict (n) do update set applied_at = now();
