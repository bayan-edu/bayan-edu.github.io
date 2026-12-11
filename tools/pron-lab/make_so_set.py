# مختبرُ النطق: عيّنةٌ من speechocean762 (نطقُ متعلّمين لغتُهم الأمّ الصينيّة، ٦–٤٣ سنة، وكلُّ صوتٍ قيّمه مصحّحون ٠–٢).
# الرخصة: CC BY 4.0 في إصدارها الأصليّ، وApache-2.0 على نسخة Hugging Face. للقياس فقط، لا تُرفع التسجيلات إلى المستودع.
#   curl -L -o /tmp/so/test.parquet https://huggingface.co/datasets/mispeech/speechocean762/resolve/main/data/test-00000-of-00001.parquet
#   /tmp/venv/bin/python tools/pron-lab/make_so_set.py /tmp/so/test.parquet /tmp/so 300
# يكتب wav/*.wav وset300.json (النصّ، وأصواتُ كلّ كلمةٍ كما كتبها المصحّحون في dict، ودرجةُ كلّ صوتٍ في phones).
import sys, json, random, re, os
import pyarrow.parquet as pq
src, out, n = sys.argv[1], sys.argv[2], int(sys.argv[3])
os.makedirs(f'{out}/wav', exist_ok=True)
t = pq.read_table(src).to_pylist()
random.seed(7)
items = []
for i in random.sample(range(len(t)), n):
    r = t[i]; fn = f'wav/{i}.wav'
    open(f'{out}/{fn}', 'wb').write(r['audio']['bytes'])
    ph, d = [], {}
    for w in r['words']:
        d[w['text'].lower()] = ' '.join(re.sub(r'\d', '', p) for p in w['phones'])
        ph += [{'ph': re.sub(r'\d', '', p), 'acc': a} for p, a in zip(w['phones'], w['phones-accuracy'])]
    items.append({'wav': fn, 'text': r['text'].lower(), 'dict': d, 'phones': ph, 'age': r['age']})
json.dump(items, open(f'{out}/set{n}.json', 'w'))
