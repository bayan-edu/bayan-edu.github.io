-- ══════════════════════════════════════════════════════════════════════
--  ٤٣٢ · «تذكّرها» تُري ما سيقع قبل أن يقع: مدّةُ كلِّ تقدير، وما يعود في الأيام السبعة
-- ══════════════════════════════════════════════════════════════════════
--
--  طلبُ المالك ١٥ ديسمبر: إعادةُ تصميم «تذكّرها» على ما في Anki وQuizlet وأمثالهما، ثمّ «ابن التصميم».
--
--  ① `card_intervals(p_cards)` — **ما يعرضه كلُّ زرِّ تقدير قبل الضغط** («بعد ٣ أيام» تحت «بسهولة»). فلا يُكتب في الواجهة
--     رقمٌ من عندها: الحسابُ نفسُه الذي يُجريه `review_card` (`fsrs_next` بحال البطاقة والزمنِ منذ آخر مراجعة)، ولا يُكتب شيء.
--     ودفعةٌ واحدة لبطاقات الجلسة كلِّها: نداءٌ لكلّ بطاقةٍ ينتظره الطالبُ بين القلب والتقدير.
--  ② `cards_forecast()` — **ما يعود في الأيام السبعة القادمة** لكلّ مادّة (أعمدةُ الرزمة)، وأقربُ موعدٍ لما لا شيء له اليوم،
--     وما راجعه الطالبُ اليوم (حلقةُ الرأس). والأيامُ بتوقيت الرياض لا UTC: «غداً» عند الطالب يبدأ منتصفَ ليله.
--
--  🔒 قراءةٌ لا كتابة، وبهويّة المستدعي وحده (`auth.uid()`)، وما لا يراه من البطاقات (`can_see_deck`) يسقط.
--  📐 «منشأة»: الدالّتان. ولا شيء يُعدَّل.
-- ══════════════════════════════════════════════════════════════════════


-- ═══════════════════ منشأة — card_intervals ═══════════════════

create or replace function public.card_intervals(p_cards bigint[])
returns jsonb language plpgsql stable security definer set search_path to 'public'
as $fn$
declare
  v_uid uuid := auth.uid();
  v_id bigint; v_deck bigint; cur record; nx record; v_el bigint; g int;
  one jsonb; res jsonb := '{}'::jsonb;
begin
  if v_uid is null or p_cards is null then return res; end if;
  foreach v_id in array p_cards[1:60] loop
    select c.deck_id into v_deck from cards c where c.id = v_id;
    continue when v_deck is null or not can_see_deck(v_deck);
    select r.state, r.stability, r.difficulty, r.last_review into cur
      from card_reviews r where r.user_id = v_uid and r.card_id = v_id;
    v_el := case when cur.last_review is null then 0
                 else extract(epoch from (now() - cur.last_review))::bigint end;
    one := '{}'::jsonb;
    for g in 1..3 loop
      select * into nx from fsrs_next(coalesce(cur.state, 'new'), cur.stability, cur.difficulty, g, v_el);
      one := one || jsonb_build_object(g::text, nx.interval_sec);
    end loop;
    res := res || jsonb_build_object(v_id::text, one);
  end loop;
  return res;
end $fn$;

comment on function public.card_intervals(bigint[]) is
  '432 · مدّةُ كلِّ تقديرٍ (١..٣) بالثواني لبطاقات الجلسة — حسابُ review_card نفسُه بلا كتابة';
revoke all on function public.card_intervals(bigint[]) from public, anon;
grant execute on function public.card_intervals(bigint[]) to authenticated, service_role;


-- ═══════════════════ منشأة — cards_forecast ═══════════════════

create or replace function public.cards_forecast()
returns jsonb language sql stable security definer set search_path to 'public'
as $fn$
  with today as (select (now() at time zone 'Asia/Riyadh')::date as d),
  mine as (
    select d.subject_id as sid, ((r.due at time zone 'Asia/Riyadh')::date - (select d from today)) as k, r.due
      from card_reviews r
      join cards c on c.id = r.card_id
      join decks d on d.id = c.deck_id
     where r.user_id = auth.uid()
  ),
  subj as (
    select m.sid,
           jsonb_build_array(
             count(*) filter (where k = 1), count(*) filter (where k = 2), count(*) filter (where k = 3),
             count(*) filter (where k = 4), count(*) filter (where k = 5), count(*) filter (where k = 6),
             count(*) filter (where k = 7)) as days,
           min(m.due) filter (where m.due > now()) as next_due
      from mine m group by m.sid
  )
  select jsonb_build_object(
    'today', (select count(distinct l.card_id) from card_review_log l
               where l.user_id = auth.uid()
                 and (l.reviewed_at at time zone 'Asia/Riyadh')::date = (select d from today)),
    'subjects', coalesce((select jsonb_agg(jsonb_build_object('subject_id', s.sid, 'days', s.days, 'next_due', s.next_due)) from subj s), '[]'::jsonb));
$fn$;

comment on function public.cards_forecast() is
  '432 · ما يعود في الأيام السبعة القادمة لكلّ مادّة، وأقربُ موعد، وما رُوجع اليوم — بتوقيت الرياض';
revoke all on function public.cards_forecast() from public, anon;
grant execute on function public.cards_forecast() to authenticated, service_role;
