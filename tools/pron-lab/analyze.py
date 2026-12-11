# مختبرُ النطق: أيُّ صيغةٍ للدرجة أقربُ إلى حكم المصحّحين؟ يقرأ ملفّ --dump من bench.mjs.
#   /tmp/venv/bin/python tools/pron-lab/analyze.py /tmp/so/tiny_int8.json
import json, sys, numpy as np, collections
d=json.load(open(sys.argv[1]))
acc=np.array([x['acc'] for x in d]); gop=np.array([max(x['gop'],-20) for x in d]); lpp=np.array([max(x['lpp'],-20) for x in d])
ph=[x['ph'] for x in d]
def pcc(a,b): return np.corrcoef(a,b)[0,1]
print('n',len(d),'PCC gop',round(pcc(gop,acc),3),'lpp',round(pcc(lpp,acc),3))
# per-phone z-normalised (phone means from this set: leaks a bit but shows ceiling)
for name,f in (('gop',gop),('lpp',lpp)):
    z=f.copy()
    for p in set(ph):
        m=np.array([q==p for q in ph]); 
        if m.sum()>5: z[m]=(f[m]-f[m].mean())/(f[m].std()+1e-6)
    print(name,'per-phone z PCC',round(pcc(z,acc),3))
err=acc<1.5; good=acc>=2
print('errors(<1.5)',err.sum(),'clean(=2)',good.sum())
for name,f in (('gop',gop),('lpp',lpp)):
  for fa_target in (0.05,0.10,0.20):
    thr=np.quantile(f[good],fa_target); rec=(f[err]<thr).mean()
    print(f'{name}: false alarm {int(fa_target*100)}% -> catches {rec*100:.0f}% of errors (thr {thr:.2f}, score {100*np.exp(thr):.0f})')
# word-level: utterance-level corr of mean
