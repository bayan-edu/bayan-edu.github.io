/* ══════════════════════════════════════════════════════════
   404 · قاعدةُ التشكيل في نصوص المكتبة العربيّة — البنودُ التي لا اجتهادَ فيها (② حرفُ المدّ · ③ اللامُ الشمسيّة · ④ همزةُ الوصل · ⑤ التطويل) والعلامةُ المكرّرة، ومقطعا 2979 · 2988 يقرآن الكتاب — بحكم المالك

   لماذا: حكمُ المالك (ع١٠ · ٨ ديسمبر): «أصلح مسألة الحركات حسب المتفق عليه في جميع النصوص» — والمتّفقُ عليه قاعدةُ
   spec-arabic-library.md §٢-ب. وهذه الدفعةُ ما تحذفه القاعدةُ وحده (لا تضيف علامة، ولا تمسّ حرفاً):
     ② سكونُ حرف المدّ («قَاْلَ» ⇐ «قَالَ» · «فِيْ» ⇐ «فِي» · «نُوْحٌ» ⇐ «نُوحٌ») · ③ سكونُ اللام الشمسيّة («الْسَّلَامُ» ⇐ «السَّلَامُ») ·
     ④ علامةُ همزة الوصل («اْللَّهُ» ⇐ «اللَّهُ» · «اِسْتَمَرَّ» ⇐ «اسْتَمَرَّ» — والثانيةُ في ١٤ كلمةً قُرئت واحدةً واحدة) ·
     ⑤ التطويلُ داخلَ الكلمة («اللَّـهِ» ⇐ «اللَّهِ» — ويبقى «بِـ» وحدها وسطرُ الشكل) · والعلامةُ المكرّرة («آدََمُ» ⇐ «آدَمُ»).
   وما بين ﴿ ﴾ نصُّ المصحف لا يُمسّ (⑥). وما تضيفه القاعدة (① كلُّ حرفٍ بحركته) دفعةٌ بعدها.
   76 كتاباً من 244. ومقطعا اختبار 2979 · 2988 نسختان قديمتان من الكتاب (حروفُهما حروفُه) ⇐ تُحفظان في
   passage_history وتُفرَّغان فيقرأ الاختبارُ الكتاب (كما في 394).

   🔒 لكلّ كتاب: بصمتُه قبلُ = ما قِيس · ثمّ تُطبَّق الأنماطُ نفسُها هنا خارج ﴿ ﴾ (بمحارف \uXXXX لا تمسّها القناة)
      وبصمةُ الناتج = بصمتُه في الأداة (tools/arabic_library_tashkeel_fix.mjs) · وإلّا لا يُكتب شيء.
   ══════════════════════════════════════════════════════════ */
do $do$
declare
  r record; b text; v_new text; k int; nb int := 0; np int := 0;
begin
  for r in select * from (values
    (2730,'593d7057ef01a77c5d2b3938024b59bd','49102f937237928feaac3e6e4d354d6d'),
    (2731,'4b852ca1f63963d0e6de28ff1263551c','d58f99aecc5f7053efe2749d887bd85d'),
    (2732,'17a4e4cc136e9756505a076fa237b3b5','0cc33b79680dcd34fd29480c0b2a7b25'),
    (2733,'fc550e5ae451f59ce4ccc1d0cfb5453c','fc858728c6208a67644290c71f5e0fb4'),
    (2734,'2532ca6d34d8c092fad59fb7392d6499','12126d8989e6607a647e788cb78dd433'),
    (2735,'e1c5e8d62ff565b3792bda4d4ae5c201','f39b797b86f5aae59fa1ec22842ab07b'),
    (2736,'3f138cd15f3cf0684f8217c58cab8f7c','a7304f1262664b8697d54588f9f40aa8'),
    (2737,'18e91f12e8b05b3fe5224e8d4e91ee41','c398e182818d83c647e3548154158c75'),
    (2738,'cc80a8afd40a1072996f85a9cf04dcf4','5082e1ab0884d078826fc3a79385dbd9'),
    (2739,'c029338e3c8b8d90ad9af160298c504c','db588c2f355e206448b0f7bbec587db1'),
    (2740,'8a9d88a7d59ca492743c05d1e535ae87','dc401f6b8339ea9e4abd024c3689e6c5'),
    (2741,'e2823ace1b9a2a87d60f7694e9dd681d','2d3f78d182d61cf10a3217eedbdf12fa'),
    (2742,'38a0053eb36fddc81b7a49b3bd1dbfa1','ec32d1f8462c84bf6ee7862f0b767e04'),
    (2743,'2fa06a86ba340d8cfdff5997954004a7','c473482e2a27ff917ddc4837dca10919'),
    (2744,'32c2dd4a4cd3dd3f3fc3c1ab53b90063','c6682f4a1b4d260cd90581b39f59fe2d'),
    (2745,'6b96d194f65d9195b121409d06b14220','581a6b0b2087ddb14fe5fc22e0a7c2bb'),
    (2746,'8247b8a122eae8a25c45f1ec44a26b0e','9d642944bf53d7f5ab25dfc4b5999832'),
    (2747,'74f3d08aab9afcd0b056df2f7f20a29a','85a9e7a85fef8e73f8f926a2afc7475d'),
    (2748,'2a8c88386c824e2dc5831c35155e9a02','ab1216dad3b51c591197c224d2348cff'),
    (2749,'00e4dcdec689ba59a627a8a13b2363a8','891aecb4ff68dab27cf286047f09671d'),
    (2750,'32a03fde18663047aeaea11c8131bb9f','b073de5d12ce1ff1dc2d8c328e9f64f0'),
    (2751,'b5c0a96e37b0a49ac55aab32fc4676f8','2a3e1000bd51ab9f82dabf708fffc608'),
    (2752,'0673025e2cfffd08c8141fe49cb04cc6','bc1ae98f588a078995a6309dc8732abf'),
    (2753,'766c54848e2edb0d207b92ad9bfbe00a','200bd0290d9f298675c5546e3b83c789'),
    (2754,'b1abb9ea3f8ee22bdfe58b248f13997a','729d5ec6a995c0a55633715d7df7640d'),
    (2755,'8bd8e43689fda8144fe7e45aedc0fb6f','4d8381ede5bf00ee4705f9b2f5873398'),
    (2756,'1b6517ceac5368482247ba0ad53965b2','eb0812e2f3c560c2709db360bc0b8bf0'),
    (2757,'de15b64dc48062a0852ea208be9afda1','d60dcd7dad9ca492c3c2c6577cb84cd3'),
    (2758,'5d7a13fb610c16f2cdc48d951e38efa9','6adeddbc41ef734821a746e701f8f847'),
    (2759,'6051040151a01fe2fd811c9ea676fb26','164e8e047f04629197d4cc43a9c11215'),
    (2761,'0e53b877da71cd49eded1b1171a871c8','d030982aece0a1dca54ba038602aae57'),
    (2762,'5ba145b203576e06f1c200ff9c7febd8','aba5540bbadd7481a306d9be9184c4f6'),
    (2763,'af7b5b3488f39f43c7da0797c2bc7fe7','a194c2a6116b641390f291738c359496'),
    (2764,'5c8b2166494edf83d349e16bbf5319df','206afb8385d8f306f0ca4e76e26dda53'),
    (2765,'5c7ec270af2597ada0ab525aca1a48da','522e10bd06a88f42b41a7c86e1e90c2a'),
    (2767,'29336e4b14dc9efb8507374515a465f9','92493469b1739abbbbef85f028560035'),
    (2768,'f010146eb5ccfaf44966e0f506dcf20b','5ba215306b010949e206e372b762178a'),
    (2769,'15a3c411c711c8a75d01e682547fa137','a1f0128a56f716d4007373c4ce7f472c'),
    (2770,'c8b6cd0831e0e0771d43d9feba70530e','50f67e326c5de8093ea8bae3b10f2c8c'),
    (2771,'78fa06b191dfa284cd12474d6e632785','c78d118c981c4d5583a7f415fe64c526'),
    (2772,'3e0048eb8a29e2dd126e75bcbd189306','95df2997d066d2b6bbf98458f84165e2'),
    (2773,'346853a2c9b53e3d3a48794290040479','af258fc59a06d2649fa060127d8f493e'),
    (2774,'a88bb0521e3c3810981b708cf733e1c8','4f003533e8ca3150a1d2f536577a931c'),
    (2775,'ab1491ed3ec9c22f454d8de43c8bd7c3','305e7f015577f38accbd4af2848d0f3d'),
    (2802,'c94cb858734cd78861e0001936235bcc','8ae963498b61bb5682abf9772b980725'),
    (2803,'370c8d502f3f0a4d80f7e71c83d0b599','e7eccf7be26c69d5ce44c976e700e8bd'),
    (2805,'8d2c4c08ac9949633be7c3afa12542df','d7b8a111fa97b22e99e39e6141c0cdec'),
    (2806,'d5b8619d9dc6f784536d0db3d7e29df3','92ef220d8c44912fd96214e61293bd29'),
    (2808,'9024e78337a3ab9e4fc2ff76b5cc58d5','2640a68153beae7b1b13939d489a68d1'),
    (2810,'479cc9d5f0e35a1b098d58e014c23cd4','8ff90096ed7008a2f566beacf78f9774'),
    (2811,'14996784c0be93453b1a7594c6cd9213','8755b24f8f30af80b2abc18287249527'),
    (2812,'a6469678172c235f27b362c1013ddeff','df6a0f51f5555f7743d40a622c911bc8'),
    (2813,'6b9187cbbed3faa66a6c831a4ac2c626','87bc36872c438b3c9d09708d2f3c4e98'),
    (2814,'c68de46f32b905c3634f43970d3fd863','2c210febf77ba76dc203ba68aa4392ef'),
    (2815,'af65057979a517679cf24fdc71bd5480','06679b72f8ef1ec2b74c2822fb93237c'),
    (2816,'6bbb6f08f61fa1fd64fe1769d0f4718e','f117fb14335e562c946069803b22655b'),
    (2817,'bded1467cb351fbba755098fe88a7670','bf561157b48a49c0f7c9dac7d2a4537f'),
    (2818,'b6ea68850776eb547177dcc2b8435a5e','a76450460ad0ede518221ead06dd2d6a'),
    (2819,'802068652a423f62df1a3f50bdfbd8f2','67bd027cf64ad8c298ca0ae9259b11e7'),
    (2820,'af3e0aa507ef2fcb7f4dc9257c8720d9','a0c64f04daf36098148a6fd2c26d37e5'),
    (2821,'6c52dd4179812cf1c2c665d0cc960845','69580c0ecebb5eb5805767efa761a17b'),
    (2822,'4417c8c310eb1a94069b04e8158e0eb2','50e2fe6478189b2b25757557f74646ff'),
    (2823,'840aa0ed03a3c37a8e33886ecc89ff5c','10c6d2e66497c3565162d5194e7e5ef3'),
    (2824,'35b2d78dff79adb335212ef9607bd80e','130019048b8eb1cea5a52e5b6a01c7b4'),
    (2825,'ce680a6ec6921bb507d919da8eb01c7c','644fc956b3d04058d6ac5c70f0b6c9a2'),
    (2826,'2408a44a811f13abd4d39708cadc9484','6f295aff491de02b6a56e0cf1344a2b5'),
    (2852,'4394872adc02fc885968f28f912ffc4b','7b8b8c7051c52cc67de57013beab0d4b'),
    (2853,'7ca3ff43dc831c0806b79325f6b4fa73','4f7ba512a4b8e9b083ff8fb234365abd'),
    (2939,'4ff568eacc98dd1f192b75489ea3cd1e','72046869b1eedc516f7dea326eeddab1'),
    (2947,'11ba17884f1ccaca4bea68851499dbeb','0b0ac67cacf122a0a7a576b2bd199610'),
    (2986,'68b9f4392114324e0e4d27391b60979d','a6e78cbddbaf1617fffd779d7c68948a'),
    (2988,'2a96e9a6ae099b0111a29d904df523ed','140b9127ac991bd2f4ac3c0515aba81f'),
    (3039,'183833fe4c377809589d02c44f750f9b','2b64ee81fbfa4098bc9a825ad6b32d3d'),
    (3060,'ce013faae44f6a45b912210c9c60a00c','4c7841e2398f46f2da9ec341f871824d'),
    (3129,'138544539a2899e2c576872935cfe4a8','080a90293d4252679c694c2d51a3bc8a'),
    (3131,'884566df52ce0933a310434740ff52a8','a0b067e022adb54645cc3f1df2b4e9f4')
  ) v(l, o, n) loop
    select count(*) into k from items where lesson_id = r.l and kind = 'text';
    if k <> 1 then raise exception 'الكتاب %: موادُّ نصّه % لا واحدة — لا يُكتب شيء', r.l, k; end if;
    select i.body into b from items i where i.lesson_id = r.l and i.kind = 'text' for update;
    if md5(b) is distinct from r.o then raise exception 'الكتاب %: نصُّه تغيّر منذ القياس — لا يُكتب شيء', r.l; end if;
    select string_agg(coalesce(m[1], regexp_replace(regexp_replace(regexp_replace(regexp_replace(regexp_replace(regexp_replace(regexp_replace(regexp_replace(regexp_replace(m[2], '(^|[^\u0621-\u063A\u0641-\u064A\u0671\u064B-\u0652\u0670\u0640])((?:[\u0648\u0641][\u064B-\u0652\u0670]*)?)\u0627[\u064F\u0650](?=(?:\u0628\u0646\u064A|\u0628\u0652\u062A\u064E\u0644\u064E\u0649\u0652|\u0628\u0652\u062A\u0650\u0644\u064E\u0627\u0652\u0621\u064B|\u062B\u0652\u0646\u064E\u064A\u0652\u0646\u0650|\u062D\u0652\u062A\u064E\u0627\u0652\u0644\u064E|\u062E\u0652\u062A\u064E\u0627\u0631\u064E\u062A\u0652|\u062E\u0652\u062A\u064E\u0641\u064E\u0649|\u0633\u0652\u062A\u064E\u0634\u064E\u0627\u0637\u064E|\u0633\u0652\u062A\u064E\u0645\u064E\u0631\u0651\u064E|\u0634\u0652\u062A\u064E\u0631\u064E\u0627\u0652\u0647\u064F|\u0642\u0652\u062A\u064E\u0631\u064E\u0628\u064E|\u0645\u0652\u0631\u064E\u0623\u064E\u062A\u064E\u0647\u064F|\u0646\u0652\u062A\u064E\u0642\u064E\u0644\u064E|\u0646\u0652\u0638\u064F\u0631\u0652)(?![\u0621-\u063A\u0641-\u064A\u0671\u064B-\u0652\u0670\u0640]))', '\1\2' || U&'\0627', 'g'), '(?<=[\u0621-\u063A\u0641-\u064A\u0671\u064B-\u0652\u0670])\u0640+(?=[\u0621-\u063A\u0641-\u064A\u0671])', '', 'g'), '([\u064B-\u0652])\1', '\1', 'g'), '([\u0627\u0649])\u0652', '\1', 'g'), '(\u064F\u0651?|\u0651\u064F)\u0648\u0652', '\1' || U&'\0648', 'g'), '(\u0650\u0651?|\u0651\u0650)\u064A\u0652', '\1' || U&'\064A', 'g'), '(^|[^\u0621-\u063A\u0641-\u064A\u0671\u064B-\u0652\u0670\u0640])((?:[\u0648\u0641\u0628\u0643][\u064B-\u0652\u0670]*)?[\u0627\u0671][\u064B-\u0652\u0670]*\u0644)\u0652(?=[\u062A\u062B\u062F\u0630\u0631\u0632\u0633\u0634\u0635\u0636\u0637\u0638\u0644\u0646](?:\u0651|[\u064B-\u0650]\u0651))', '\1\2', 'g'), '(^|[^\u0621-\u063A\u0641-\u064A\u0671\u064B-\u0652\u0670\u0640])((?:[\u0648\u0641][\u064B-\u0652\u0670]*)?\u0644\u0650\u0644)\u0652(?=[\u062A\u062B\u062F\u0630\u0631\u0632\u0633\u0634\u0635\u0636\u0637\u0638\u0644\u0646](?:\u0651|[\u064B-\u0650]\u0651))', '\1\2', 'g'), '(^|[^\u0621-\u063A\u0641-\u064A\u0671\u064B-\u0652\u0670\u0640])((?:[\u0648\u0641\u0628\u0643][\u064B-\u0652\u0670]*)?)(?:\u0671[\u064B-\u0652\u0670]*|\u0627[\u064B-\u0652\u0670]+)(?=\u0644)', '\1\2' || U&'\0627', 'g')), '' order by ord) into v_new
      from regexp_matches(b, '(\uFD3F[^\uFD3E]*\uFD3E)|([^\uFD3F]+)', 'g') with ordinality as t(m, ord);
    if md5(v_new) is distinct from r.n then raise exception 'الكتاب %: الناتجُ هنا غيرُ ما قِيس في الأداة — لا يُكتب شيء', r.l; end if;
    update items set body = v_new where lesson_id = r.l and kind = 'text';
    nb := nb + 1;
  end loop;
  if nb <> 76 then raise exception 'كُتب % كتاباً لا 76 — لا يُكتب شيء', nb; end if;

  /* المقطعان: يُحفظان ثمّ يُفرَّغان — وما يقرؤه الطالبُ بعدهما نصُّ الكتاب بعد هذه الدفعة */
  for r in select * from (values
    (3812,3085,'d30829d0881467a84741f1a4742d14d0',4,'94e1405a43d3d67fac58bdaca5659619'),
    (3821,3094,'61022a1c60869f22ac90ffad4cab9949',5,'140b9127ac991bd2f4ac3c0515aba81f')
  ) v(id, quiz, o, q, book) loop
    select p.body into b from passages p where p.id = r.id and p.quiz_id = r.quiz for update;
    if not found then raise exception 'المقطع % (الاختبار %) لا يوجد — لا يُكتب شيء', r.id, r.quiz; end if;
    if md5(b) is distinct from r.o then raise exception 'المقطع %: نصُّه تغيّر منذ الفحص — لا يُكتب شيء', r.id; end if;
    select count(*) into k from questions q where q.passage_id = r.id and q.retired_at is null;
    if k <> r.q then raise exception 'المقطع %: أسئلتُه % لا % كما فُحصت — لا يُكتب شيء', r.id, k, r.q; end if;
    insert into passage_history (passage_id, title, body, media_url, kind, replaced_by)
    select p.id, p.title, p.body, p.media_url, p.kind, null from passages p where p.id = r.id;
    update passages set body = null where id = r.id;
    if (select md5(coalesce(p.body, library_book_text(p.quiz_id))) from passages p where p.id = r.id) is distinct from r.book then
      raise exception 'المقطع %: ما يقرؤه الطالبُ بعد التفريغ ليس نصَّ الكتاب — لا يُكتب شيء', r.id; end if;
    np := np + 1;
  end loop;

  raise notice '404 · % كتاباً على بصمة الناتج، و% مقطعين يقرآن الكتاب', nb, np;
end $do$;

insert into public.sql_log (n, title, applied_at)
values ('404', 'قاعدةُ التشكيل في نصوص المكتبة العربيّة — البنودُ التي لا اجتهادَ فيها (② حرفُ المدّ · ③ اللامُ الشمسيّة · ④ همزةُ الوصل · ⑤ التطويل) والعلامةُ المكرّرة، ومقطعا 2979 · 2988 يقرآن الكتاب — بحكم المالك', now())
on conflict (n) do update set applied_at = now();
