# مختبرُ النطق: طبقةُ تقييمٍ صغيرة تتعلّم من حكم المصحّحين (speechocean762 · قسمُ التدريب)، وتُقاس على قسم الاختبار (متكلّمون آخرون).
# المدخل: ملفّا --dump من bench.mjs. المخرج: أوزانٌ في JSON تُحسب في المتصفّح بضربٍ وجمعٍ فقط.
#   /tmp/venv/bin/python tools/pron-lab/train_scorer.py /tmp/so/tr/dump.json /tmp/so/te/dump.json tools/pron-lab/scorer_tiny.json
import sys, json, numpy as np
from sklearn.linear_model import LogisticRegression, Ridge
from sklearn.neural_network import MLPRegressor, MLPClassifier
tr_p, te_p, out = sys.argv[1], sys.argv[2], sys.argv[3]
V = 42
def feats(d):
    X, y, ids = [], [], []
    for i, r in enumerate(d):
        v = np.maximum(np.array(r['vec']), -20.0)
        onehot = np.zeros(V); onehot[r['id']] = 1
        lpp = max(r['lpp'], -20.0); gop = max(r['gop'], -20.0)
        fr = r['frames']
        # الجيرانُ في الجملة نفسِها: ضعفُ جارٍ يفسّر ضعفاً زائفاً (محاذاةٌ مزاحة)
        prev = d[i-1] if i and d[i-1]['wav'] == r['wav'] else None
        nxt = d[i+1] if i + 1 < len(d) and d[i+1]['wav'] == r['wav'] else None
        nb = [max(prev['lpp'], -20.0) if prev else 0.0, max(nxt['lpp'], -20.0) if nxt else 0.0, float(prev is None), float(nxt is None)]
        X.append(np.concatenate([v, [lpp, gop, np.log(fr + 1), float(fr <= 3)], nb, onehot]))
        y.append(r['acc'])
    return np.array(X), np.array(y)
tr, te = json.load(open(tr_p)), json.load(open(te_p))
Xtr, ytr = feats(tr); Xte, yte = feats(te)
mu, sd = Xtr.mean(0), Xtr.std(0)
sd = np.where(sd < 1e-3, 1.0, sd)  # خصائصُ لا تتغيّر (صوتٌ لا يقع في المعجم) ⇒ لا قسمةَ على صفر
Ztr, Zte = (Xtr - mu) / sd, (Xte - mu) / sd
err_te, good_te = yte < 1.5, yte >= 2
def report(name, s):
    # s: كلّما زاد كان الصوتُ أسلم
    pcc = np.corrcoef(s, yte)[0, 1]
    out_ = [f'{name}: PCC {pcc:.3f}']
    for fa in (0.05, 0.10, 0.20):
        thr = np.quantile(s[good_te], fa); out_.append(f'FA{int(fa*100)}%→{(s[err_te] < thr).mean()*100:.0f}%')
    print(' · '.join(out_)); return pcc
print('train phones', len(ytr), 'test phones', len(yte), 'test errors', err_te.sum())
report('baseline lpp', np.maximum([r['lpp'] for r in te], -20))
rg = Ridge(alpha=10).fit(Ztr, ytr); report('ridge', rg.predict(Zte))
lr = LogisticRegression(C=0.1, max_iter=3000, class_weight='balanced').fit(Ztr, ytr >= 1.5); report('logistic', lr.predict_proba(Zte)[:, 1])
mlp = MLPRegressor(hidden_layer_sizes=(32,), alpha=1e-2, max_iter=400, early_stopping=True, random_state=0).fit(Ztr, ytr); report('mlp32', mlp.predict(Zte))
# نحفظ الطبقة الخفيّة الصغيرة (٣٢ خليّة · نحو ثلاثة آلاف رقم): أفضلُ ما قيس بلا ثقلٍ يُذكر في المتصفّح.
# حدُّ «راجِعه» من قسم التدريب لا الاختبار: إنذارٌ كاذبٌ ١٠٪ على الأصوات السليمة فيه.
ptr = mlp.predict(Ztr)
weak = float(np.quantile(ptr[ytr >= 2], 0.10))
pte = mlp.predict(Zte); print(f'weakBelow {weak:.3f} on test: catches {(pte[err_te] < weak).mean()*100:.0f}% of errors, false alarm {(pte[good_te] < weak).mean()*100:.0f}%')
json.dump({'kind': 'mlp', 'V': V, 'mu': mu.round(5).tolist(), 'sd': sd.round(5).tolist(),
           'W1': mlp.coefs_[0].round(5).tolist(), 'b1': mlp.intercepts_[0].round(5).tolist(),
           'W2': mlp.coefs_[1].ravel().round(5).tolist(), 'b2': float(mlp.intercepts_[1][0]), 'weakBelow': round(weak, 4),
           'test': {'preds': pte[:200].round(5).tolist()},
           'features': 'vec42(clip -20) · lpp · gop · log(frames+1) · frames<=3 · prev lpp · next lpp · no prev · no next · onehot42',
           'trainedOn': 'speechocean762 train (1200 utts, seed 7) · charsiu en_w2v2_tiny_fc_10ms int8'}, open(out, 'w'))
