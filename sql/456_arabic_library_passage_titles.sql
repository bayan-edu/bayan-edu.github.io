/* 456 · عنوانُ مقطع الاختبار يتبع عنوانَ الكتاب (26 — فات 418 و451 و453) · و3291 «المدرسبة» ⇐ «المدرسة»
   لماذا: passages.title نسخةٌ من عنوان الكتاب تُعرض للطالب فوق أسئلته (js/quiz.js)، ولم تمسّها دفعاتُ العناوين ⇐ بقي فيها «ألوان مايكو» و«أَصْدِقَاءُ». */
do $do$
declare n int; m int := 0; c int; z int;
  v_p constant bigint[] := array[3529,3672,3679,3789,3879,3891,3951,3959,3988,3995,3997,4001,4005,4008,4011,4012,4016,4201,4208,4213,4214,4222,4231,4234,4236,4242]::bigint[];
begin
  if (select count(*) from passages p join items it on it.quiz_id = p.quiz_id and it.kind = 'quiz' join lessons l on l.id = it.lesson_id join subjects s on s.id = l.subject_id
       where p.id = any(v_p) and s.code = 'sk_read_ar' and p.body is null and not l.published and p.title is distinct from l.title) <> 26 then
    raise exception '456: المقاطعُ ليست كما قِيست — لا يُكتب شيء'; end if;
  update lessons set title = 'يوم هُدى الأول في المدرسة' where id = 3291 and title = 'يوم هُدى الأول في المدرسبة'; get diagnostics c = row_count; m := m + c;
  update items set title = 'يوم هُدى الأول في المدرسة' where lesson_id = 3291 and kind = 'text' and title = 'يوم هُدى الأول في المدرسبة'; get diagnostics c = row_count; m := m + c;
  update quizzes q set title = 'يوم هُدى الأول في المدرسة' from items it where it.lesson_id = 3291 and it.quiz_id = q.id and q.title = 'يوم هُدى الأول في المدرسبة'; get diagnostics c = row_count; m := m + c;
  update passages p set title = l.title from items it join lessons l on l.id = it.lesson_id
   where p.id = any(v_p) and it.kind = 'quiz' and it.quiz_id = p.quiz_id; get diagnostics n = row_count;
  select count(*) into z from passages p join items it on it.quiz_id = p.quiz_id and it.kind = 'quiz' join lessons l on l.id = it.lesson_id join subjects s on s.id = l.subject_id
   where s.code = 'sk_read_ar' and normalize(p.title, NFC) is distinct from normalize(l.title, NFC);
  if n <> 26 or m <> 3 or z <> 0 then raise exception '456: العدُّ غيرُ المتوقَّع (% · % · %)', n, m, z; end if;
  raise notice '456 · كُتبت: % · % · %', n, m, z;
end
$do$;

insert into public.sql_log (n, title, applied_at)
values ('456', 'عنوانُ مقطع الاختبار يتبع عنوانَ الكتاب (26 — فات 418 و451 و453) · و3291 «المدرسبة» ⇐ «المدرسة»', now())
on conflict (n) do update set applied_at = now();
