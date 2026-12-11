# مختبرُ النطق: نماذجُ بالبنية نفسِها وأوزانٍ عشوائيّة — لقياس الحجم والسرعة قبل تنزيل الحقيقيّ (Hugging Face محجوبٌ عن جلسة البناء).
# البنيةُ من config.json لنموذجَي charsiu (إطارُ ١٠ م.ث: آخرُ طبقة التفاف بخطوة ١). ⚠️ لا يقيس الدقّة — الأوزانُ عشوائيّة.
#   python3 -m venv /tmp/venv && /tmp/venv/bin/pip install torch transformers onnx onnxruntime
#   /tmp/venv/bin/python tools/pron-lab/make_shapes.py /tmp/shapes
import sys, torch, os
from transformers import Wav2Vec2Config, Wav2Vec2ForCTC
from onnxruntime.quantization import quantize_dynamic, QuantType
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
common = dict(vocab_size=42, conv_stride=[5,2,2,2,2,2,1], feat_extract_norm='group', do_stable_layer_norm=False, conv_bias=False)
cfgs = {'fc10_base': Wav2Vec2Config(hidden_size=768, num_hidden_layers=12, num_attention_heads=12, intermediate_size=3072, **common),
        'fc10_tiny': Wav2Vec2Config(hidden_size=384, num_hidden_layers=6, num_attention_heads=6, intermediate_size=3072, **common)}
for name, cfg in cfgs.items():
    torch.manual_seed(0)
    m = Wav2Vec2ForCTC(cfg).eval()
    n = sum(p.numel() for p in m.parameters())
    f = f'{out}/{name}.onnx'
    torch.onnx.export(m, (torch.randn(1, 80000),), f, input_names=['input_values'], output_names=['logits'],
                      dynamic_axes={'input_values': {1: 'n'}, 'logits': {1: 't'}}, opset_version=17, dynamo=False)
    quantize_dynamic(f, f'{out}/{name}_int8_all.onnx', weight_type=QuantType.QUInt8)
    quantize_dynamic(f, f'{out}/{name}_int8_matmul.onnx', weight_type=QuantType.QUInt8, op_types_to_quantize=['MatMul'])
    print(name, f'{n/1e6:.1f}M', {k: round(os.path.getsize(f'{out}/{k}')/1e6,1) for k in sorted(os.listdir(out)) if k.startswith(name)})
