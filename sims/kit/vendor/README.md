# three-bayan.min.js

الأجزاء التي يستعملها قالب محاكيات بيان من three.js ‏r188 (رخصة MIT، نصّها في آخر الملفّ)، مجمّعةً في سكربتٍ عاديّ واحد (`window.THREE`)، لأنّ المحاكاة تعمل في إطارٍ `sandbox="allow-scripts"` لا تُحمَّل فيه وحدات الموقع.

إعادة البناء (Node 20+):

```sh
npm install three@0.188.0 esbuild@0.28.2
npx esbuild three-bayan.entry.js --bundle --format=iife --global-name=THREE --minify --target=es2019 --legal-comments=eof --outfile=three-bayan.min.js
```

`three-bayan.entry.js` يسمّي ما يُصدَّر؛ وما يحتاجه القالب من غيره يُضاف إليه ثم يُعاد البناء.
