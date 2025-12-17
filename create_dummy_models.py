import numpy as np
import onnxruntime as ort
from pathlib import Path
import struct

def create_dummy_onnx_model(output_path, model_name="Dummy Translation Model"):
    """
    Create a minimal ONNX model for testing purposes
    This creates a simple transformer-like structure for testing the mobile app
    """
    
    # Create a minimal ONNX model structure
    # This is a simplified model for testing - real models would be much more complex
    
    # Define model architecture (simplified)
    input_name = "input_ids"
    attention_mask_name = "attention_mask"
    output_name = "output"
    
    # Create a minimal model structure
    # Note: This is just for testing - real translation models would use proper transformers
    
    # For demonstration, we'll create a very simple lookup-table based "translation"
    vocab_size = 1000
    hidden_size = 256
    
    # Create dummy weights
    embedding_weights = np.random.rand(vocab_size, hidden_size).astype(np.float32)
    
    # Create a simple transformation matrix
    output_projection = np.random.rand(hidden_size, vocab_size).astype(np.float32)
    
    # Save as simple binary format for testing
    with open(output_path, 'wb') as f:
        # Write a simple header
        f.write(b'DUMMY_ONNX_MODEL_v1.0\n')
        f.write(f'Model: {model_name}\n'.encode())
        
        # Write model info
        f.write(struct.pack('I', vocab_size))
        f.write(struct.pack('I', hidden_size))
        
        # Write embedding weights
        f.write(embedding_weights.tobytes())
        
        # Write output projection
        f.write(output_projection.tobytes())
    
    print(f"Created dummy ONNX model: {output_path}")
    return output_path

def create_all_language_pair_models():
    """Create dummy models for all language pairs"""
    
    models_dir = Path("assets/models")
    models_dir.mkdir(exist_ok=True)
    
    language_pairs = [
        ('en-fr-model.onnx', 'English to French Translation Model'),
        ('fr-en-model.onnx', 'French to English Translation Model'),
        ('en-sw-model.onnx', 'English to Swahili Translation Model'),
        ('sw-en-model.onnx', 'Swahili to English Translation Model'),
        ('en-rw-model.onnx', 'English to Kinyarwanda Translation Model'),
        ('rw-en-model.onnx', 'Kinyarwanda to English Translation Model')
    ]
    
    for model_filename, model_description in language_pairs:
        model_path = models_dir / model_filename
        create_dummy_onnx_model(str(model_path), model_description)
    
    print(f"Created {len(language_pairs)} dummy models in {models_dir}")

if __name__ == "__main__":
    create_all_language_pair_models()