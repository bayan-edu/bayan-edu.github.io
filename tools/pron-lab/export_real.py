# مختبرُ النطق: تصديرُ نموذج charsiu الحقيقيّ إلى ONNX وتصغيرُه int8، ثمّ مقارنةُ المخرَج بـ PyTorch.
#   /tmp/venv/bin/python tools/pron-lab/export_real.py /tmp/hf/tiny /tmp/real charsiu_tiny
import sys, os, torch, numpy as np
from transformers import Wav2Vec2Config, Wav2Vec2ForCTC
from onnxruntime.quantization import quantize_dynamic, QuantType
import onnxruntime as ort
src, out, name = sys.argv[1], sys.argv[2], sys.argv[3]
cfg = Wav2Vec2Config.from_pretrained(src)
m = Wav2Vec2ForCTC(cfg).eval()
sd = torch.load(f'{src}/pytorch_model.bin', map_location='cpu')
missing, unexpected = m.load_state_dict(sd, strict=False)
print('missing', missing, 'unexpected', unexpected)
f = f'{out}/{name}.onnx'
torch.onnx.export(m, (torch.randn(1, 80000),), f, input_names=['input_values'], output_names=['logits'],
                  dynamic_axes={'input_values': {1: 'n'}, 'logits': {1: 't'}}, opset_version=17, dynamo=False)
q = f'{out}/{name}_int8.onnx'
quantize_dynamic(f, q, weight_type=QuantType.QUInt8)
x = np.random.RandomState(1).randn(1, 48000).astype('float32'); x = (x - x.mean())/x.std()
with torch.no_grad(): ref = m(torch.from_numpy(x)).logits.numpy()
for p in (f, q):
    o = ort.InferenceSession(p).run(None, {'input_values': x})[0]
    print(os.path.basename(p), round(os.path.getsize(p)/1e6,1), 'MB', 'shape', o.shape, 'argmax agree', float((o.argmax(-1)==ref.argmax(-1)).mean()))
