#!/usr/bin/env python3
"""
Kinyarwanda ONNX Model Conversion Script

This script converts HuggingFace translation models to ONNX format
for offline translation in the mobile app.
"""

import os
import torch
from transformers import AutoTokenizer, AutoModelForSeq2SeqLM
from optimum.onnxruntime import ORTQuantizer, ORTOptimizer
from optimum.onnxruntime.configuration import AutoQuantizationConfig
import onnxruntime as ort
import numpy as np
import argparse

def convert_model_to_onnx(model_name, output_path, max_length=256):
    """
    Convert a HuggingFace translation model to ONNX format
    
    Args:
        model_name: HuggingFace model identifier
        output_path: Path to save the ONNX model
        max_length: Maximum sequence length for the model
    """
    print(f"Loading model: {model_name}")
    
    # Load the model and tokenizer
    tokenizer = AutoTokenizer.from_pretrained(model_name)
    model = AutoModelForSeq2SeqLM.from_pretrained(model_name)
    model.eval()
    
    # Prepare sample input for tracing
    sample_text = "Hello world"
    inputs = tokenizer(
        sample_text,
        return_tensors="pt", 
        padding=True, 
        truncation=True, 
        max_length=max_length
    )
    
    # Create dynamic axes for variable length sequences
    dynamic_axes = {
        'input_ids': {0: 'batch_size', 1: 'sequence_length'},
        'attention_mask': {0: 'batch_size', 1: 'sequence_length'},
        'output': {0: 'batch_size', 1: 'sequence_length'}
    }
    
    print("Converting to ONNX format...")
    
    # Perform the ONNX export
    torch.onnx.export(
        model,
        (inputs['input_ids'], inputs['attention_mask']),
        output_path,
        export_params=True,
        opset_version=13,
        input_names=['input_ids', 'attention_mask'],
        output_names=['output'],
        dynamic_axes=dynamic_axes,
        do_constant_folding=True,
        use_external_data_format=True if os.path.getsize(output_path) > 2 * 1024 * 1024 * 1024 else False
    )
    
    print(f"✅ Model successfully converted to ONNX format: {output_path}")
    
    # Save tokenizer
    tokenizer_dir = os.path.join(os.path.dirname(output_path), "tokenizer")
    os.makedirs(tokenizer_dir, exist_ok=True)
    tokenizer.save_pretrained(tokenizer_dir)
    
    return output_path

def optimize_onnx_model(onnx_model_path, output_dir):
    """
    Optimize the ONNX model for mobile deployment
    
    Args:
        onnx_model_path: Path to the original ONNX model
        output_dir: Directory to save the optimized model
    """
    print("Optimizing ONNX model...")
    
    # Quantization: Reduce model size and improve speed
    qconfig = AutoQuantizationConfig.arm64(is_static=False, per_channel=True)
    quantizer = ORTQuantizer.from_pretrained(onnx_model_path)
    
    quantized_path = os.path.join(output_dir, "quantized_model.onnx")
    quantizer.quantize(
        save_dir=quantized_path,
        quantization_config=qconfig
    )
    
    print(f"✅ Quantized model saved to: {quantized_path}")
    
    # Further optimization
    optimizer = ORTOptimizer.from_pretrained(quantized_path)
    optimized_path = os.path.join(output_dir, "optimized_model.onnx")
    optimizer.optimize(
        save_dir=optimized_path,
        optimization_level=2
    )
    
    print(f"✅ Optimized model saved to: {optimized_path}")
    
    # Check model size
    original_size = os.path.getsize(onnx_model_path) / (1024 * 1024)
    optimized_size = os.path.getsize(optimized_path) / (1024 * 1024)
    
    print(f"Original model size: {original_size:.2f} MB")
    print(f"Optimized model size: {optimized_size:.2f} MB")
    print(f"Size reduction: {((original_size - optimized_size) / original_size * 100):.1f}%")
    
    return optimized_path

def validate_onnx_model(original_model_path, onnx_model_path, test_text="Hello, how are you?"):
    """
    Validate that the ONNX model produces similar results to the original
    
    Args:
        original_model_path: Path to original HuggingFace model
        onnx_model_path: Path to ONNX model
        test_text: Text to use for validation
    """
    print("Validating ONNX model...")
    
    # Load original model for comparison
    tokenizer = AutoTokenizer.from_pretrained(original_model_path)
    original_model = AutoModelForSeq2SeqLM.from_pretrained(original_model_path)
    original_model.eval()
    
    # Prepare test input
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
    
    # Compare results
    onnx_result = np.array(onnx_output[0])
    
    try:
        similarity = np.allclose(original_result.numpy(), onnx_result, rtol=1e-3, atol=1e-3)
        
        if similarity:
            print("✅ ONNX model validation passed!")
            return True
        else:
            print("⚠️ ONNX model validation failed - results differ significantly")
            max_diff = np.max(np.abs(original_result.numpy() - onnx_result))
            print(f"Max difference: {max_diff}")
            return False
    except Exception as e:
        print(f"❌ Validation error: {e}")
        return False

def complete_conversion_pipeline(model_name, output_dir):
    """
    Complete pipeline for converting, optimizing, and validating
    a HuggingFace model for mobile offline translation
    """
    print(f"🚀 Starting conversion pipeline for {model_name}")
    print("=" * 60)
    
    # Create output directory
    os.makedirs(output_dir, exist_ok=True)
    
    # Step 1: Convert to ONNX
    onnx_path = os.path.join(output_dir, "base_model.onnx")
    convert_model_to_onnx(model_name, onnx_path)
    
    # Step 2: Optimize for mobile
    optimized_path = optimize_onnx_model(onnx_path, output_dir)
    
    # Step 3: Validate
    is_valid = validate_onnx_model(model_name, optimized_path)
    
    print("=" * 60)
    if is_valid:
        print("✅ Conversion pipeline completed successfully!")
    else:
        print("⚠️ Conversion completed with validation warnings")
    
    print(f"Final model: {optimized_path}")
    
    # Return the final model name based on direction
    if "en-rw" in model_name:
        return "en-rw-model.onnx"
    elif "rw-en" in model_name:
        return "rw-en-model.onnx"
    else:
        return os.path.basename(optimized_path)

def main():
    parser = argparse.ArgumentParser(description='Convert HuggingFace models to ONNX for mobile translation')
    parser.add_argument('--model', type=str, required=True, 
                       help='HuggingFace model name (e.g., Helsinki-NLP/opus-mt-en-rw)')
    parser.add_argument('--output', type=str, default='./mobile_models/',
                       help='Output directory for converted models')
    parser.add_argument('--max-length', type=int, default=256,
                       help='Maximum sequence length')
    
    args = parser.parse_args()
    
    final_model = complete_conversion_pipeline(args.model, args.output)
    
    print(f"\n🎉 Conversion complete! Final model: {final_model}")
    print(f"Place this file in your app's assets/models/ directory")

if __name__ == "__main__":
    main()