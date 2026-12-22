/* 457 · 2841: بقيّةُ 453 في الحقل bank (قائمةُ أسئلة المطابقة) — فُحصت قوائمُ كتب 453 كلُّها فلم يبقَ غيرُه */
do $do$
declare v jsonb;
begin
  if (select md5(bank::text) from question_keys where question_id = 29862) is distinct from 'e4080252c96e83becf95983a6cfdf65b' then raise exception '457: تغيّر منذ القراءة'; end if;
  update question_keys set bank = jsonb_set(bank, '{0,t}', to_jsonb('نَظَّارَةً فَاخِرَةً لِيَحْيَى'::text)) where question_id = 29862 returning bank into v;
  if jsonb_array_length(v) <> 3 or v::text like '%شِينْتُو%' then raise exception '457: غيرُ المراد %', v; end if;
  raise notice '457 · كُتبت: %', v;
end
$do$;

insert into public.sql_log (n, title, applied_at)
values ('457', '2841: قائمةُ المطابقة «نَظَّارَةَ شِينْتُو فَاخِرَةً» ⇐ «نَظَّارَةً فَاخِرَةً لِيَحْيَى» — بقيّةُ 453 (الحقل bank)', now())
on conflict (n) do update set applied_at = now();
