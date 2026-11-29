-- ══════════════════════════════════════════════════════════
-- 281 · مكتبة بيان: تفريغُ النسخ القديمة في اختبارات 28 كتاباً — المرحلةُ الثانية من `278` (٢٨ نوفمبر ٢٠٢٦)
--
-- لماذا:
--   ① **إذنُ المالك (٢٨ نوفمبر):** «نعم، فرّغها». هذه الكتبُ الـ28 بقي في اختبارها نصٌّ قديمٌ يخالف نصَّ كتابها المراجَع
--      (مراجعةُ C3 عدّلت الكتابَ ولم تبلغ الاختبار)، ولا سؤالَ ضغطٍ ولا حكمٍ فيها يقوم على أرقام جمل تلك النسخة.
--   ② **فُحصت قبلُ:** لا سؤالَ فيها يقتبس في شرحه جملةً لم تعد في الكتاب (فحصُ الاقتباسات بعد `279`، وأسئلةُ 1997 و2292 و1736
--      أُصلحت في `280` وفُرِّغت نسخُها).
--   ③ **كيف:** يُكتب نصُّ الكتاب في المقطع فيعرضه على حارس `278`، فيُفرَّغ لأنّه يطابقه. فيصير الكتابُ نسختَها الوحيدة.
--   ④ **حارس:** يُفرَّغ 28 بالضبط، ولا يبقى منها مقطعٌ بنصّ — وإلّا لا يُكتب شيء. **قابلٌ لإعادة التشغيل:** ما فُرِّغ لا يُمسّ.
-- ══════════════════════════════════════════════════════════

do $$
declare v_n int; v_left int;
  v_ids constant bigint[] := array[956,1380,1722,1763,1797,1856,1863,1892,1893,2172,2230,2293,2315,2364,2365,2366,2375,2383,2405,2464,2470,2508,2552,2574,2577,2580,2637,2671];
begin
  update passages p set body = library_book_text(p.quiz_id)
   where p.body is not null
     and p.quiz_id in (select quiz_id from items where lesson_id = any(v_ids) and quiz_id is not null)
     and not exists (select 1 from questions q where q.quiz_id = p.quiz_id and q.retired_at is null and q.kind in ('sentence','judge'));
  get diagnostics v_n = row_count;

  select count(*) into v_left from passages p
   where p.body is not null and p.quiz_id in (select quiz_id from items where lesson_id = any(v_ids) and quiz_id is not null);
  if v_left <> 0 then
    raise exception 'بقي % مقطعاً بنصّ من 28 — لا يُكتب شيء', v_left;
  end if;
  if v_n not in (0, 28) then
    raise exception 'فُرِّغ % مقطعاً لا 28 — لا يُكتب شيء', v_n;
  end if;
  perform set_config('lib281.done', v_n || ' emptied', true);
end $$;

insert into public.sql_log (n, title, applied_at)
values ('281', 'مكتبة بيان: تفريغُ النسخ القديمة في اختبارات 28 كتاباً — المرحلةُ الثانية من 278', now())
on conflict (n) do update set applied_at = now();
