# Translation Models Directory

This directory is for storing the ONNX models required for offline translation functionality.

## Required Models

For full offline functionality, you need to add the following ONNX models to this directory:

- `en-fr-model.onnx` - English to French translation
- `fr-en-model.onnx` - French to English translation  
- `en-sw-model.onnx` - English to Swahili translation
- `sw-en-model.onnx` - Swahili to English translation
- `en-rw-model.onnx` - English to Kinyarwanda translation
- `rw-en-model.onnx` - Kinyarwanda to English translation

## How to Obtain Models

1. **For French/Swahili models**: Use Google ML Kit in the bare workflow (recommended approach)
2. **For Kinyarwanda models**: Convert HuggingFace models to ONNX format using the instructions in `ModelConversionGuide.md`

### Creating ONNX Models for Kinyarwanda:

1. Install required tools:
   ```bash
   pip install transformers torch onnx optimum
   ```

2. Convert a HuggingFace translation model to ONNX:
   ```python
   from transformers import AutoTokenizer, AutoModelForSeq2SeqLM
   import torch

   # Load model
   model_name = "Helsinki-NLP/opus-mt-en-rw"  # English to Kinyarwanda
   tokenizer = AutoTokenizer.from_pretrained(model_name)
   model = AutoModelForSeq2SeqLM.from_pretrained(model_name)

   # Export to ONNX
   text = "Hello world"
   inputs = tokenizer(text, return_tensors="pt", padding=True)
   
   torch.onnx.export(
       model,
       (inputs['input_ids'], inputs['attention_mask']),
       "en-rw-model.onnx",  # Output filename must match expected name
       export_params=True,
       opset_version=13,
       input_names=['input_ids', 'attention_mask'],
       output_names=['output'],
       dynamic_axes={
           'input_ids': {0: 'batch_size', 1: 'sequence_length'},
           'attention_mask': {0: 'batch_size', 1: 'sequence_length'},
           'output': {0: 'batch_size', 1: 'sequence_length'}
       }
   )
   ```

3. **Quantize the models** for mobile performance:
   ```bash
   pip install onnxruntime-tools
   python -m onnxruntime.tools.symbolic_shape_infer --input en-rw-model.onnx --output en-rw-model-quantized.onnx
   ```

## Model Requirements

- Models must be in ONNX format
- Models should be quantized (INT8) for mobile efficiency
- Each model file should be under 100MB for best app performance
- File names must match exactly as listed above

## Integration

Once models are added to this directory, they will be automatically bundled with the app and available for offline translation without requiring network access.