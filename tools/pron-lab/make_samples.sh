#!/bin/sh
# مختبرُ النطق: جملٌ مصنوعةٌ بصوت flite (داخل ffmpeg · بلا رخصةٍ تُقيّد) — سليمةً، ومعها نسخٌ أُبدل فيها صوتٌ واحد
# مما يقع فيه المتعلّمُ العربيّ (P⇐B · V⇐F · TH⇐S). ⚠️ صوتٌ آليٌّ لا طالب: يقيس أنّ السلسلة تعمل وأنّ الإبدال يُكشف، ولا يقيس الدقّة
# مع لكنةٍ حقيقيّة. الملفّاتُ تُكتب في المجلّد المعطى (افتراضاً samples/ بجوار هذا الملفّ) ولا تُودَع.
#   sh tools/pron-lab/make_samples.sh [مجلّد]
out=${1:-$(dirname "$0")/samples}
mkdir -p "$out"
while IFS='|' read -r name said; do
  ffmpeg -nostdin -v error -y -f lavfi -i "flite=text='$said':voice=slt" -ar 16000 -ac 1 "$out/$name.wav"
done <<'LIST'
salt_ok|Could you pass the salt, please?
park_ok|Park the car near the gate.
park_b|Bark the car near the gate.
very_ok|It is very good.
very_f|It is fery good.
think_ok|I think so.
think_s|I sink so.
LIST
echo "$out"
