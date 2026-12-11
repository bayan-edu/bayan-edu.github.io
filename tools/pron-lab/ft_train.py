# مختبرُ النطق — تدريبُ النموذج الصوتيّ نفسه (٢): الطبقاتُ العليا فقط، على ما نُطق فعلاً.
# المدخل: مخرجُ ft_prep.py. الطبقاتُ الدنيا (حتى K) والمستخلِصُ الصوتيّ ثابتة، فيتعلّم النموذج نطقَ المتعلّم
# دون أن ينسى نطقَ أهل اللغة. المخرج: مجلّدٌ بأوزانٍ كاملة يقرؤه export_real.py كما يقرأ الأصل.
#   /tmp/venv/bin/python tools/pron-lab/ft_train.py /tmp/hf/tiny /tmp/ft 3 1200_2500 /tmp/ft/tiny_ft 3 3e-5
import sys, json, shutil, numpy as np, torch
from transformers import Wav2Vec2Config, Wav2Vec2ForCTC
src, d, K, tag, out, epochs, lr = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4], sys.argv[5], int(sys.argv[6]), float(sys.argv[7])
torch.manual_seed(0); torch.set_num_threads(4)
cfg = Wav2Vec2Config.from_pretrained(src); cfg.layerdrop = 0.0
m = Wav2Vec2ForCTC(cfg)
m.load_state_dict(torch.load(f'{src}/pytorch_model.bin', map_location='cpu'), strict=False)
H = np.load(f'{d}/H{K}_{tag}.npy'); L = np.load(f'{d}/L_{tag}.npy'); lens = np.load(f'{d}/len_{tag}.npy')
offs = np.concatenate([[0], np.cumsum(lens)])
utt = [(offs[i], offs[i + 1]) for i in range(len(lens))]
rng = np.random.RandomState(0); order = rng.permutation(len(utt))
nval = max(20, len(utt) // 20); val, trn = [utt[i] for i in order[:nval]], [utt[i] for i in order[nval:]]
for p in m.parameters(): p.requires_grad = False
top = list(m.wav2vec2.encoder.layers[K:]) + [m.lm_head]
params = [p for mod in top for p in mod.parameters()]
for p in params: p.requires_grad = True
opt = torch.optim.AdamW(params, lr=lr, weight_decay=0.01)
ce = torch.nn.CrossEntropyLoss(ignore_index=-100)
def run(a, b, train):
    h = torch.from_numpy(H[a:b].astype(np.float32))[None]
    for layer in m.wav2vec2.encoder.layers[K:]:
        o = layer(h); h = o[0] if isinstance(o, tuple) else o   # بعضُ إصدارات transformers تعيد tuple
    if train: h = m.dropout(h)
    return m.lm_head(h)[0]
def evaluate():
    m.eval(); ok = n = 0; loss = 0.0
    with torch.no_grad():
        for a, b in val:
            lg = run(a, b, False); y = torch.from_numpy(L[a:b]); keep = y != -100
            loss += ce(lg, y).item(); ok += (lg.argmax(-1)[keep] == y[keep]).sum().item(); n += keep.sum().item()
    return loss / len(val), ok / max(n, 1)
print('trainable', sum(p.numel() for p in params), 'utts', len(trn), 'val', len(val))
print('epoch 0 val', evaluate(), flush=True)
steps = epochs * len(trn); acc = 8; step = 0
sched = torch.optim.lr_scheduler.LambdaLR(opt, lambda s: min(1.0, (s + 1) / 20) * max(0.0, 1 - s / (steps / acc)))
for ep in range(1, epochs + 1):
    m.train()
    for j, i in enumerate(rng.permutation(len(trn))):
        a, b = trn[i]; y = torch.from_numpy(L[a:b])
        if (y != -100).sum() == 0: continue
        (ce(run(a, b, True), y) / acc).backward()
        if (j + 1) % acc == 0: opt.step(); sched.step(); opt.zero_grad()
    print(f'epoch {ep} val', evaluate(), flush=True)
import os; os.makedirs(out, exist_ok=True)
shutil.copy(f'{src}/config.json', f'{out}/config.json')
torch.save(m.state_dict(), f'{out}/pytorch_model.bin')
print('saved', out)
