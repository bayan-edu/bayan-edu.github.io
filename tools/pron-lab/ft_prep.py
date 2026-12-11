# مختبرُ النطق — تدريبُ النموذج الصوتيّ نفسه (١): البيانات والمحاذاة.
# لكلّ تسجيلٍ من قسم التدريب في speechocean762: نبني تسلسلَ الأصوات التي نُطقت فعلاً
# (الاستبدالُ الموسوم يحلّ محلّ المكتوب، والمحذوفُ يسقط، والمشوَّه أو المجهول لا يُعلَّم)،
# ثمّ نحاذيه على إطارات النموذج الحاليّ، ونحفظ مخرجَ الطبقات الدنيا المثبَّتة حتى يتدرّب ما فوقها سريعاً.
#   /tmp/venv/bin/python tools/pron-lab/ft_prep.py /tmp/hf/tiny /tmp/so/train.parquet /tmp/so/tr/set2500.json 1200 2500 /tmp/ft 3
import sys, json, re, wave, numpy as np, torch
import pyarrow.parquet as pq
from transformers import Wav2Vec2Config, Wav2Vec2ForCTC

src, parq, setf, lo, hi, out, K = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]), int(sys.argv[5]), sys.argv[6], int(sys.argv[7])
torch.set_num_threads(4)
vocab = json.load(open('tools/pron-lab/vocab_en.json'))
SIL, IGN = vocab['[SIL]'], -100
cfg = Wav2Vec2Config.from_pretrained(src)
m = Wav2Vec2ForCTC(cfg).eval()
m.load_state_dict(torch.load(f'{src}/pytorch_model.bin', map_location='cpu'), strict=False)
rows = pq.read_table(parq, columns=['words']).to_pylist()
items = json.load(open(setf))[lo:hi]
sd = lambda p: re.sub(r'\d', '', p)

def realized(words):
    """[(align_phone_id, label_id, word_index)] — ما نُطق فعلاً، وما لا يُعلَّم يأخذ IGN."""
    seq, stat = [], {'sub': 0, 'del': 0, 'ign': 0, 'keep': 0}
    for wi, w in enumerate(words):
        mis = {x['index']: x['pronounced-phone'] for x in w['mispronunciations']}
        for k, (p, a) in enumerate(zip(w['phones'], w['phones-accuracy'])):
            p = sd(p); said = mis.get(k)
            if said == '<DEL>': stat['del'] += 1; continue
            if said is not None and said != p:
                parts = said.split()
                if all(q in vocab for q in parts):
                    for q in parts: seq.append((vocab[q], vocab[q], wi))
                    stat['sub'] += 1; continue
                seq.append((vocab[p], IGN, wi)); stat['ign'] += 1; continue   # <unk> أو صوتٌ مشوَّه T*
            if a < 1.5: seq.append((vocab[p], IGN, wi)); stat['ign'] += 1; continue  # خطأٌ بلا وسمٍ لما نُطق
            seq.append((vocab[p], vocab[p], wi)); stat['keep'] += 1
    return seq, stat

def viterbi(lp, seq):
    """محاذاةٌ رتيبة: صمتٌ اختياريّ في الأوّل والآخر وبين الكلمات، وكلُّ صوتٍ إطارٌ واحد على الأقلّ."""
    st = [(SIL, 'opt')]
    for i, (pid, _, wi) in enumerate(seq):
        st.append((pid, i))
        nxt = seq[i + 1][2] if i + 1 < len(seq) else None
        if nxt != wi: st.append((SIL, 'opt'))
    S, T = len(st), lp.shape[0]
    NEG = -1e9
    D = np.full((T, S), NEG, np.float32); B = np.zeros((T, S), np.int32)
    em = lp[:, [s[0] for s in st]]
    D[0, 0] = em[0, 0]; D[0, 1] = em[0, 1]
    for t in range(1, T):
        stay = D[t - 1]
        step = np.concatenate([[NEG], D[t - 1, :-1]])
        skip = np.full(S, NEG, np.float32)   # تجاوزُ صمتٍ اختياريّ: من صوتٍ إلى الصوت الذي يليه مباشرةً
        for s in range(2, S):
            if st[s - 1][1] == 'opt': skip[s] = D[t - 1, s - 2]
        best = np.stack([stay, step, skip]); arg = best.argmax(0)
        D[t] = best.max(0) + em[t]; B[t] = arg
    ends = [S - 1, S - 2]; s = max(ends, key=lambda e: D[T - 1, e])
    if D[T - 1, s] < NEG / 2: return None
    path = np.zeros(T, np.int32)
    for t in range(T - 1, -1, -1):
        path[t] = s; s -= [0, 1, 2][B[t, s]]
    lab = np.full(T, SIL, np.int64)
    for t in range(T):
        tag = st[path[t]][1]
        if tag != 'opt': lab[t] = seq[tag][1]
    return lab

def pcm(path):
    w = wave.open(path); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    return (x - x.mean()) / np.sqrt(x.var() + 1e-7)

H, L, tot = [], [], {'sub': 0, 'del': 0, 'ign': 0, 'keep': 0, 'skipped': 0, 'frames': 0}
setdir = setf.rsplit('/', 1)[0]
for n, it in enumerate(items):
    idx = int(re.search(r'(\d+)\.wav', it['wav']).group(1))
    seq, stat = realized(rows[idx]['words'])
    for k in stat: tot[k] += stat[k]
    x = torch.from_numpy(pcm(f"{setdir}/{it['wav']}"))[None]
    with torch.no_grad():
        o = m(x, output_hidden_states=True)
    lp = torch.log_softmax(o.logits[0], -1).numpy()
    lab = viterbi(lp, seq) if seq else None
    if lab is None: tot['skipped'] += 1; continue
    H.append(o.hidden_states[K][0].numpy().astype(np.float16)); L.append(lab); tot['frames'] += len(lab)
    if n % 100 == 0: print(n, tot, flush=True)
np.save(f'{out}/H{K}_{lo}_{hi}.npy', np.concatenate(H)); np.save(f'{out}/L_{lo}_{hi}.npy', np.concatenate(L))
np.save(f'{out}/len_{lo}_{hi}.npy', np.array([len(l) for l in L]))
print('done', tot)
