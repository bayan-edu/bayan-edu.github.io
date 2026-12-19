# The Summit — لعبة موادّ الإنجليزيّة (b320)

صفحةٌ مستقلّة تُفتح في إطارٍ من `js/card_game_summit.js` بدل «كلمة × معنى» في موادّ الإنجليزيّة (`enSubject`).

- `index.html`: اللعبة كما بُنيت مع Gemini (Neon · حساب أجيال)، النسخة v5 مع تعديلات v6 الصوتيّة وتعديلات الدمج:
  الرزمة من `sessionStorage['bayan-summit-input']`، ومثالٌ غيرُ الأخير لكلّ بطاقة (`bayan_thesummit_lastex_v1`)،
  وأفضلُ ارتفاعٍ لكلّ مادّة، وزرُّ خروجٍ يرسل `bayan-summit-exit` إلى الصفحة الأمّ.
- `compa.scorm.js`: نورو الرسميّ من `bayan-edu/compa` عند `9a84a452a83e20a6be76cb59a5447b517c82ef16` (MIT).
- `sfx/*.mp3`: أصواتُ compa من المرجع نفسه (Kenney · CC0)، وارتفاعُها مُعادَلٌ في الصفحة (`LOUDNESS_GAINS`).
- `vo/*.mp3`: ثلاثٌ وخمسون جملةً عامّة بصوت Achird (Gemini)، مستخرجةٌ من النسخة المدمجة.
