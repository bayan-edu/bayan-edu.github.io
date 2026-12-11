/* ══════════════════════════════════════════════════════════
   412b · تغريدُ الطيور في خيارٍ خاطئ من 2973 «أيّها النمر» — تتمّةُ 412 بحكم المالك

   لماذا: حكمُ المالك (١١ ديسمبر): «سمِّ أصوات الحيوان بأسمائها، كنقيق الضفدعة وتغريد الطيور» — وهذا خيارٌ وحده
   (السؤال 30571 · الخيار 1602502 · خاطئٌ مقصود) في كتابٍ لا يتغيّر نصُّه، فلا يدخل أداةَ 412 (تكتب النصَّ كلَّه).
   «يُعَلِّمَ صِغَارَ الطُّيُورِ الغِنَاءَ» ⇐ «التَّغْرِيدَ».
   🔒 الخيارُ على بصمته قبلُ · ومن سؤالٍ حيٍّ في اختبار الدرس 2973 · والقيمةُ وصلت كما أُرسلت · وإلّا لا يُكتب شيء.
   ══════════════════════════════════════════════════════════ */
do $do$
declare
  v constant text := $e$يُرِيدُ أَنْ يُعَلِّمَ صِغَارَ الطُّيُورِ التَّغْرِيدَ فِي الصَّبَاحِ.$e$;
  n int;
begin
  if md5(v) is distinct from 'bad96e603b6c7a2ab582acba93002c19' then
    raise exception 'الخيار: وصل غيرَ ما أُرسل (القناة؟) — لا يُكتب شيء'; end if;
  if not exists (select 1 from options op join questions q on q.id = op.question_id and q.retired_at is null
                 join items iq on iq.quiz_id = q.quiz_id and iq.kind = 'quiz' and iq.lesson_id = 2973
                 where op.id = 1602502 and md5(op.body) = '379344525f7aa1cc1c4c452a2b52547a') then
    raise exception 'الخيار 1602502: ليس على بصمته أو ليس من أسئلة 2973 الحيّة — لا يُكتب شيء'; end if;
  update options set body = v where id = 1602502;
  get diagnostics n = row_count;
  if n <> 1 or (select md5(body) from options where id = 1602502) is distinct from 'bad96e603b6c7a2ab582acba93002c19' then
    raise exception 'بُدّل % خيار لا 1، أو ليس على بصمته بعدُ — لا يُكتب شيء', n; end if;
  raise notice '412b · بُدّل % خيار، وهو على بصمته بعدُ', n;
end $do$;

insert into public.sql_log (n, title, applied_at)
values ('412b', 'تغريدُ الطيور في خيارٍ خاطئ من 2973 «أيّها النمر» — تتمّةُ 412 بحكم المالك', now())
on conflict (n) do update set applied_at = now();
