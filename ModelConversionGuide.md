# Model Conversion Guide for Offline Translation

This document explains how to convert HuggingFace translation models to ONNX format for use in the offline translation app, specifically for Kinyarwanda translation.

## Required Tools

```bash
pip install transformers torch onnx onnxruntime optimum
```

## Step 1: Select the Right Model

For Kinyarwanda translation, we recommend using models from the Helsinki-NLP translation collection:

```python
from transformers import AutoTokenizer, AutoModelForSeq2SeqLM

# Recommended model for English to Kinyarwanda
model_name = "Helsinki-NLP/opus-mt-en-rw"
tokenizer = AutoTokenizer.from_pretrained(model_name)
model = AutoModelForSeq2SeqLM.from_pretrained(model_name)
```

## Step 2: Model Conversion to ONNX

Here's a complete conversion script that handles the technical details:

```python
import torch
from transformers import AutoTokenizer, AutoModelForSeq2SeqLM

def convert_model_to_onnx(model_name, output_path):
    """
    Convert a HuggingFace translation model to ONNX format
    """
    # Load the model and tokenizer
    tokenizer = AutoTokenizer.from_pretrained(model_name)
    model = AutoModelForSeq2SeqLM.from_pretrained(model_name)
    
    # Set model to evaluation mode
    model.eval()
    
    # Prepare sample input for tracing
    sample_text = "Hello world"
    inputs = tokenizer(
        sample_text,
        return_tensors="pt", 
        padding=True, 
        truncation=True, 
        max_length=512
    )
    
    # Create dynamic axes for variable length sequences
    dynamic_axes = {
        'input_ids': {0: 'batch_size', 1: 'sequence_length'},
        'attention_mask': {0: 'batch_size', 1: 'sequence_length'},
        'output': {0: 'batch_size', 1: 'sequence_length'}
    }
    
    # Perform the ONNX export
    torch.onnx.export(
        model,
        (inputs['input_ids'], inputs['attention_mask']),
        output_path,
        export_params=True,
        opset_version=13,  # Use opset 13 for better sequence operations
        input_names=['input_ids', 'attention_mask'],
        output_names=['output'],
        dynamic_axes=dynamic_axes,
        do_constant_folding=True,  # Optimize the model
        use_external_data_format=True  # For models > 2GB
    )
    
    print(f"Model successfully converted to ONNX format: {output_path}")
    
    # Save tokenizer separately (needed for preprocessing)
    tokenizer.save_pretrained("./tokenizer/")
    
    return output_path

# Convert the model
model_path = convert_model_to_onnx(
    "Helsinki-NLP/opus-mt-en-rw", 
    "kinyarwanda_model.onnx"
)
```

## Step 3: Model Optimization

After conversion, optimize the model for mobile deployment:

```python
from optimum.onnxruntime import ORTQuantizer, ORTOptimizer
from optimum.onnxruntime.configuration import AutoQuantizationConfig

def optimize_onnx_model(onnx_model_path):
    """
    Optimize the ONNX model for mobile deployment
    """
    # Quantization: Reduce model size and improve speed
    qconfig = AutoQuantizationConfig.arm64(is_static=False, per_channel=True)
    quantizer = ORTQuantizer.from_pretrained(onnx_model_path)
    
    quantized_model_path = quantizer.quantize(
        save_dir="./quantized_model/",
        quantization_config=qconfig
    )
    
    print(f"Quantized model saved to: {quantized_model_path}")
    
    # Further optimization
    optimizer = ORTOptimizer.from_pretrained(quantized_model_path)
    optimized_model_path = optimizer.optimize(
        save_dir="./optimized_model/",
        optimization_level=2  # Apply all optimizations
    )
    
    print(f"Optimized model saved to: {optimized_model_path}")
    return optimized_model_path

# Optimize the converted model
optimized_path = optimize_onnx_model("kinyarwanda_model.onnx")
```

## Step 4: Model Validation

Verify that the converted model works correctly:

```python
import onnxruntime as ort
import numpy as np

def validate_onnx_model(original_model_path, onnx_model_path):
    """
    Validate that the ONNX model produces the same results as the original
    """
    # Load original model for comparison
    from transformers import AutoTokenizer, AutoModelForSeq2SeqLM
    import torch
    
    tokenizer = AutoTokenizer.from_pretrained(original_model_path)
    original_model = AutoModelForSeq2SeqLM.from_pretrained(original_model_path)
    original_model.eval()
    
    # Prepare test input
    test_text = "Hello, how are you?"
    inputs = tokenizer(test_text, return_tensors="pt", padding=True)
    
    # Get original model output
    with torch.no_grad():
        original_output = original_model(
            input_ids=inputs['input_ids'],
            attention_mask=inputs['attention_mask']
        )
        original_result = original_output.logits
    
    # Get ONNX model output
    session = ort.InferenceSession(onnx_model_path)
    onnx_output = session.run(
        None, 
        {
            'input_ids': inputs['input_ids'].numpy(),
            'attention_mask': inputs['attention_mask'].numpy()
        }
    )
    
    # Compare results (they should be very similar)
    onnx_result = np.array(onnx_output[0])
    
    similarity = np.allclose(original_result.numpy(), onnx_result, rtol=1e-3)
    
    if similarity:
        print("✅ ONNX model validation passed!")
    else:
        print("❌ ONNX model validation failed!")
        print(f"Max difference: {np.max(np.abs(original_result.numpy() - onnx_result))}")
    
    return similarity

# Validate the model
is_valid = validate_onnx_model(
    "Helsinki-NLP/opus-mt-en-rw", 
    "kinyarwanda_model.onnx"
)
```

## Step 5: Mobile-Specific Considerations

For mobile deployment, consider these additional optimizations:

```python
def create_mobile_optimized_model():
    """
    Create a model optimized specifically for mobile inference
    """
    # 1. Reduce model size by limiting sequence length
    max_seq_length = 256  # Reduced for mobile
    
    # 2. Use INT8 quantization for maximum size reduction
    quantization_type = "int8"
    
    # 3. Remove unnecessary operations
    # (This is handled automatically by Optimum tools)
    
    # 4. Validate memory usage
    import os
    
    model_size = os.path.getsize("kinyarwanda_model.onnx")
    print(f"Model size: {model_size / (1024*1024):.2f} MB")
    
    if model_size > 500 * 1024 * 1024:  # 500MB
        print("⚠️ Model is very large, consider using a smaller model or more aggressive quantization")

create_mobile_optimized_model()
```

## Complete Conversion Script

Here's the complete script that combines all steps:

```python
import torch
from transformers import AutoTokenizer, AutoModelForSeq2SeqLM
from optimum.onnxruntime import ORTQuantizer, ORTOptimizer
from optimum.onnxruntime.configuration import AutoQuantizationConfig
import onnxruntime as ort
import os

def complete_model_conversion():
    """
    Complete pipeline for converting, optimizing, and validating
    a HuggingFace model for mobile offline translation
    """
    model_name = "Helsinki-NLP/opus-mt-en-rw"
    output_dir = "./mobile_models/"
    
    # Create output directory
    os.makedirs(output_dir, exist_ok=True)
    
    print("Step 1: Converting HuggingFace model to ONNX...")
    
    # Load model and tokenizer
    tokenizer = AutoTokenizer.from_pretrained(model_name)
    model = AutoModelForSeq2SeqLM.from_pretrained(model_name)
    model.eval()
    
    # Prepare sample input
    sample_text = "Hello world"
    inputs = tokenizer(sample_text, return_tensors="pt", padding=True, truncation=True, max_length=256)
    
    # Export to ONNX
    onnx_path = os.path.join(output_dir, "kinyarwanda_model.onnx")
    torch.onnx.export(
        model,
        (inputs['input_ids'], inputs['attention_mask']),
        onnx_path,
        export_params=True,
        opset_version=13,
        input_names=['input_ids', 'attention_mask'],
        output_names=['output'],
        dynamic_axes={
            'input_ids': {0: 'batch_size', 1: 'sequence_length'},
            'attention_mask': {0: 'batch_size', 1: 'sequence_length'},
            'output': {0: 'batch_size', 1: 'sequence_length'}
        },
        do_constant_folding=True
    )
    
    print("Step 2: Optimizing ONNX model...")
    
    # Quantization for mobile
    qconfig = AutoQuantizationConfig.arm64(is_static=False, per_channel=True)
    quantizer = ORTQuantizer.from_pretrained(onnx_path)
    quantized_path = os.path.join(output_dir, "kinyarwanda_quantized.onnx")
    quantizer.quantize(
        save_dir=quantized_path,
        quantization_config=qconfig
    )
    
    # Additional optimization
    optimizer = ORTOptimizer.from_pretrained(quantized_path)
    optimized_path = os.path.join(output_dir, "kinyarwanda_optimized.onnx")
    optimizer.optimize(
        save_dir=optimized_path,
        optimization_level=2
    )
    
    print("Step 3: Validating model...")
    
    # Validate the optimized model
    session = ort.InferenceSession(optimized_path)
    
    # Test inference
    test_input = tokenizer("Hello", return_tensors="pt", padding=True, max_length=50)
    result = session.run(
        None,
        {
            'input_ids': test_input['input_ids'].numpy(),
            'attention_mask': test_input['attention_mask'].numpy()
        }
    )
    
    print("✅ Model conversion and optimization completed successfully!")
    print(f"Final model saved to: {optimized_path}")
    print(f"Model size: {os.path.getsize(optimized_path) / (1024*1024):.2f} MB")
    
    # Save tokenizer for preprocessing
    tokenizer.save_pretrained(output_dir)
    
    return optimized_path

if __name__ == "__main__":
    final_model_path = complete_model_conversion()
```

## Integration with the Mobile App

Once you have the ONNX model:

1. Place it in your app's assets: `assets/models/kinyarwanda_model.onnx`
2. Update the model path in the ONNXTranslationService
3. Add model download/update functionality to the ModelManager

The mobile app will automatically handle model management and caching.

## Performance Tips

- Use smaller models when possible (OPUS-MT rather than M2M100 for better performance)
- Implement progressive model loading for large models
- Consider using a model that's specifically trained for mobile (like Distil models)
- Test thoroughly on actual mobile devices to validate performance
- Profile memory usage and processing time during inference