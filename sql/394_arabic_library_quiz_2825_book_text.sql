/* ══════════════════════════════════════════════════════════
   394 · مكتبة بيان: مقطعُ اختبار «مُوسَى وَالشَّجَرَةُ الْمُبَارَكَةُ» (2825) يصير نصَّ الكتاب نفسه

   لماذا: قرارُ المالك (ع٩ · ٦ ديسمبر): «نعم، اكتب المواضع في القاعدة ثم عالج مقطع اختبار 2825»،
   على قراره القائم منذ 278 (٢٨ نوفمبر): «في اختبارات المكتبة فقط أن يكون المرجع حصراً هو الكتاب بدون نسخة أخرى».
   ما وُجد بعد 393: المقطعُ 3632 (اختبار 2903) نسخةٌ قديمة من نصّ الكتاب لم تُفرَّغ في 278 لأنّها خالفته — وخلافُها
   الآياتُ وحدها: خمسُ آياتٍ بالرسم الإملائيّ لا بخطّ المجمع، ومنها آيتان مقسومتان (طه 12 · طه 14)، وحركةٌ واحدة في
   «اْلْسَّلَاْمُ». وما سوى ذلك من فقراته بحرفه. وهو المقطعُ الوحيد في المكتبة العربية الذي فيه «﴿» (قِيس: 1 من 231).
   فلم يصله 391 ولا 392 ولا 393: كلُّها كتبت في الكتب، والطالبُ في الاختبار يقرأ هذه النسخة.
   الأسئلةُ الأربعةُ عليه (29660 · 29661 · 29663 · 29664): لا يقتبس سؤالٌ ولا خيارٌ آية، وكلُّ ما يقتبسه الشرحُ بين «»
   جملٌ في نصّ الكتاب الحاليّ بحرفها (فُحص قبله واحداً واحداً).
   ما يُكتب: يُحفظ نصُّ المقطع القديم في passage_history (يُسترجَع منه إن احتيج) ثمّ يُفرَّغ — فتقرأ الدوالُّ نصَّ
   الكتاب: coalesce(body, library_book_text(quiz)) كما في 278. صفُّ المقطع باقٍ لأنّ الأسئلة مربوطةٌ به.

   🔒 حارسان: بصمةُ المقطع = بصمتُه يومَ الفحص، وإلّا لا يُكتب شيء · وما يقرؤه الطالبُ بعده = نصُّ الكتاب (بصمتُه بعد 393).
   ♻️ يُعاد تشغيلُه: المقطعُ المفرَّغ وفي سجلّه نسختُه يُتجاوز.
   ══════════════════════════════════════════════════════════ */

do $do$
declare b text; n int;
begin
  select p.body into b from passages p where p.id = 3632 and p.quiz_id = 2903 for update;
  if not found then raise exception 'المقطع 3632 (الاختبار 2903) لا يوجد'; end if;

  if b is null then
    if not exists (select 1 from passage_history h where h.passage_id = 3632 and md5(h.body) = '8ca16ea6ce9417da6f2d849b6364d804') then
      raise exception 'المقطع 3632 مفرَّغٌ ونسختُه ليست في سجلّه — لا يُكتب شيء';
    end if;
    raise notice 'المقطع 3632 مفرَّغٌ من قبل — لا شيء يُكتب';
    return;
  end if;
  if md5(b) <> '8ca16ea6ce9417da6f2d849b6364d804' then
    raise exception 'المقطع 3632: نصُّه تغيّر منذ الفحص — لا يُكتب شيء';
  end if;
  select count(*) into n from questions q where q.passage_id = 3632 and q.retired_at is null;
  if n <> 4 then raise exception 'المقطع 3632: أسئلتُه % لا 4 كما فُحصت — لا يُكتب شيء', n; end if;

  insert into passage_history (passage_id, title, body, media_url, kind, replaced_by)
  select p.id, p.title, p.body, p.media_url, p.kind, null from passages p where p.id = 3632;

  update passages set body = null where id = 3632;

  if (select md5(coalesce(p.body, library_book_text(p.quiz_id))) from passages p where p.id = 3632)
     is distinct from '3caf50644416c65b60ac6a469b142133' then
    raise exception 'ما يقرؤه الطالبُ بعد التفريغ ليس نصَّ الكتاب — لا يُكتب شيء';
  end if;
  raise notice 'المقطع 3632: حُفظت نسختُه وفُرِّغ — الاختبارُ يقرأ الكتاب';
end $do$;

insert into public.sql_log (n, title, applied_at)
values ('394', 'مكتبة بيان: مقطعُ اختبار 2825 يصير نصَّ الكتاب نفسه — آياتُه بخطّ المجمع ولا آيةَ مقسومة', now())
on conflict (n) do update set applied_at = now();
