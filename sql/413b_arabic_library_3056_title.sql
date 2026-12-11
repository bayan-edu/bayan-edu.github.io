/* ══════════════════════════════════════════════════════════
   413b · عنوانُ 3056: «لا للعتف» ⇐ «لا للعنف» (خطأ طباعة: التاء مكان النون)

   لماذا: حكمُ المالك (١١ ديسمبر): «اصلح كل ما يحتاج اصلاح» — والعنوانُ في ثلاثة مواضع: الدرس 3056 ·
   مادّةُ نصّه 6163 · اختبارُه 3166. وأداةُ 413 لا تكتب العناوين، فهذا ملحقُها.

   🔒 كلٌّ من الثلاثة على «لا للعتف» حرفاً بحرف قبلُ · ويُبدَّل صفٌّ واحدٌ بالضبط · وبعدُ «لا للعنف».
   ══════════════════════════════════════════════════════════ */
do $do$
declare n int; o text := 'لا للعتف'; t text := 'لا للعنف';
begin
  if md5(t) <> '3dd4aff97e818fbb75a4300800c96356' or md5(o) <> 'd5a07a4546bc1e609db3745f047a32b2' then
    raise exception 'وصل العنوانُ غيرَ ما أُرسل (القناة؟) — لا يُكتب شيء'; end if;

  update lessons set title = t where id = 3056 and title = o;
  get diagnostics n = row_count; if n <> 1 then raise exception 'الدرس 3056: % صفّاً لا واحداً — لا يُكتب شيء', n; end if;

  update items set title = t where id = 6163 and lesson_id = 3056 and kind = 'text' and title = o;
  get diagnostics n = row_count; if n <> 1 then raise exception 'المادّة 6163: % صفّاً لا واحداً — لا يُكتب شيء', n; end if;

  update quizzes set title = t where id = 3166 and title = o
    and id = (select quiz_id from items where lesson_id = 3056 and kind = 'quiz');
  get diagnostics n = row_count; if n <> 1 then raise exception 'الاختبار 3166: % صفّاً لا واحداً — لا يُكتب شيء', n; end if;

  if (select count(*) from lessons where id = 3056 and title = t) + (select count(*) from items where id = 6163 and title = t)
     + (select count(*) from quizzes where id = 3166 and title = t) <> 3 then raise exception 'بعدُ: ليست الثلاثة «لا للعنف»'; end if;
  --DRY raise exception '413b · تجربةٌ جافّة — لم يُكتب شيء: بُدّلت المواضعُ الثلاثة';
end $do$;

insert into public.sql_log (n, title, applied_at)
values ('413b', 'عنوانُ 3056: «لا للعتف» ⇐ «لا للعنف» (الدرس · مادّةُ النصّ · الاختبار)', now())
on conflict (n) do update set applied_at = now();
