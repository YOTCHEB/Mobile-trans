/**
 * Model Validation Utilities
 * 
 * This module provides utilities for validating ONNX models in the offline translation app.
 * It includes model integrity checks, performance testing, and compatibility validation.
 */

import * as FileSystem from 'expo-file-system';
import onnxruntime from 'onnxruntime-react-native';

class ModelValidator {
  constructor() {
    this.validationResults = new Map();
    this.performanceMetrics = new Map();
  }

  /**
   * Validate an ONNX model file
   * @param {string} modelPath - Path to the ONNX model file
   * @param {string} langPair - Language pair (e.g., 'en-fr')
   * @returns {Object} Validation result
   */
  async validateModel(modelPath, langPair) {
    console.log(`Validating model for ${langPair}...`);
    
    const validationResult = {
      langPair,
      isValid: false,
      errors: [],
      warnings: [],
      performance: null,
      compatibility: null,
      timestamp: new Date().toISOString()
    };

    try {
      // Check if file exists
      const fileInfo = await getInfoAsync(modelPath);
      if (!fileInfo.exists) {
        validationResult.errors.push('Model file does not exist');
        return validationResult;
      }

      // Check file size
      const fileSizeMB = fileInfo.size / (1024 * 1024);
      if (fileSizeMB < 1) {
        validationResult.errors.push('Model file is too small (less than 1MB)');
      }
      if (fileSizeMB > 500) {
        validationResult.warnings.push('Model file is very large (>500MB)');
      }

      // Test ONNX model loading
      try {
        const session = await onnxruntime.InferenceSession.create(modelPath);
        validationResult.compatibility = {
          canLoad: true,
          inputNames: session.inputNames,
          outputNames: session.outputNames,
          inputShapes: session.inputShapes,
          outputShapes: session.outputShapes
        };

        // Check expected input/output names
        const expectedInputs = ['input_ids', 'attention_mask'];
        const hasExpectedInputs = expectedInputs.every(name => 
          validationResult.compatibility.inputNames.includes(name)
        );
        
        if (!hasExpectedInputs) {
          validationResult.warnings.push('Model may not have expected input names (input_ids, attention_mask)');
        }

        // Test inference with dummy data
        await this.testInference(session, validationResult);
        
        validationResult.isValid = validationResult.errors.length === 0;
        
        // Close the session
        if (session.handler) {
          session.handler.close();
        }
        
      } catch (loadError) {
        validationResult.errors.push(`Failed to load ONNX model: ${loadError.message}`);
      }

    } catch (error) {
      validationResult.errors.push(`Validation failed: ${error.message}`);
    }

    // Store validation result
    this.validationResults.set(langPair, validationResult);
    
    console.log(`Validation ${validationResult.isValid ? 'PASSED' : 'FAILED'} for ${langPair}`);
    return validationResult;
  }

  /**
   * Test model inference with dummy data
   * @param {Object} session - ONNX inference session
   * @param {Object} validationResult - Result object to update
   */
  async testInference(session, validationResult) {
    try {
      // Create dummy input data
      const inputIds = new Int32Array([101, 2054, 2003, 1024, 102]); // [CLS] This is a test [SEP]
      const attentionMask = new Int32Array([1, 1, 1, 1, 1]);
      
      const inputs = {
        input_ids: new onnxruntime.Tensor('int32', inputIds, [1, inputIds.length]),
        attention_mask: new onnxruntime.Tensor('int32', attentionMask, [1, attentionMask.length])
      };

      // Measure inference time
      const startTime = Date.now();
      const output = await session.run(inputs);
      const endTime = Date.now();
      
      const inferenceTime = endTime - startTime;
      
      validationResult.performance = {
        inferenceTime: `${inferenceTime}ms`,
        canInfer: true,
        outputShape: output[Object.keys(output)[0]].dims
      };

      // Check if inference time is reasonable
      if (inferenceTime > 5000) { // 5 seconds
        validationResult.warnings.push('Model inference is very slow (>5s)');
      }

    } catch (inferenceError) {
      validationResult.errors.push(`Inference test failed: ${inferenceError.message}`);
      validationResult.performance = {
        canInfer: false,
        error: inferenceError.message
      };
    }
  }

  /**
   * Batch validate all models in a directory
   * @param {string} modelsDir - Directory containing model files
   * @returns {Object} Batch validation results
   */
  async batchValidateModels(modelsDir) {
    console.log('Starting batch model validation...');
    
    const results = {
      totalModels: 0,
      validModels: 0,
      invalidModels: 0,
      models: []
    };

    try {
      const fileList = await FileSystem.readDirectoryAsync(modelsDir);
      const modelFiles = fileList.filter(file => file.endsWith('.onnx'));
      
      results.totalModels = modelFiles.length;
      
      for (const fileName of modelFiles) {
        const langPair = fileName.replace('.onnx', '');
        const modelPath = `${modelsDir}${fileName}`;
        
        const validationResult = await this.validateModel(modelPath, langPair);
        results.models.push(validationResult);
        
        if (validationResult.isValid) {
          results.validModels++;
        } else {
          results.invalidModels++;
        }
      }

    } catch (error) {
      console.error('Batch validation failed:', error);
      results.error = error.message;
    }

    console.log(`Batch validation complete: ${results.validModels}/${results.totalModels} models valid`);
    return results;
  }

  /**
   * Get validation report for a specific language pair
   * @param {string} langPair - Language pair
   * @returns {Object} Validation report
   */
  getValidationReport(langPair) {
    return this.validationResults.get(langPair) || null;
  }

  /**
   * Get all validation results
   * @returns {Map} All validation results
   */
  getAllValidationResults() {
    return new Map(this.validationResults);
  }

  /**
   * Clear validation results
   */
  clearResults() {
    this.validationResults.clear();
    this.performanceMetrics.clear();
  }

  /**
   * Test model performance under different conditions
   * @param {string} modelPath - Path to model
   * @param {Array} testTexts - Array of test texts
   * @returns {Object} Performance metrics
   */
  async benchmarkModel(modelPath, testTexts = []) {
    console.log(`Benchmarking model at ${modelPath}...`);
    
    const metrics = {
      modelPath,
      testTexts: testTexts.length,
      results: []
    };

    try {
      const session = await onnxruntime.InferenceSession.create(modelPath);
      
      const defaultTexts = [
        "Hello world",
        "This is a longer sentence to test the model's performance.",
        "The quick brown fox jumps over the lazy dog near the river bank.",
        "Machine learning models require significant computational resources.",
        "Natural language processing enables computers to understand human language."
      ];

      const textsToTest = testTexts.length > 0 ? testTexts : defaultTexts;

      for (const text of textsToTest) {
        const result = await this.timeInference(session, text);
        metrics.results.push(result);
      }

      // Calculate aggregate metrics
      const inferenceTimes = metrics.results.map(r => r.inferenceTime);
      metrics.averageTime = inferenceTimes.reduce((a, b) => a + b, 0) / inferenceTimes.length;
      metrics.minTime = Math.min(...inferenceTimes);
      metrics.maxTime = Math.max(...inferenceTimes);

      if (session.handler) {
        session.handler.close();
      }

    } catch (error) {
      metrics.error = error.message;
    }

    return metrics;
  }

  /**
   * Time inference for a single text
   * @param {Object} session - ONNX session
   * @param {string} text - Text to translate
   * @returns {Object} Timing result
   */
  async timeInference(session, text) {
    // Simple tokenization (in real implementation, use proper tokenizer)
    const tokens = Array.from(new TextEncoder().encode(text)).slice(0, 512);
    const inputIds = new Int32Array([101, ...tokens, 102]); // Add CLS and SEP tokens
    const attentionMask = new Int32Array(inputIds.length).fill(1);
    
    const inputs = {
      input_ids: new onnxruntime.Tensor('int32', inputIds, [1, inputIds.length]),
      attention_mask: new onnxruntime.Tensor('int32', attentionMask, [1, attentionMask.length])
    };

    const startTime = Date.now();
    try {
      const output = await session.run(inputs);
      const endTime = Date.now();
      
      return {
        text,
        textLength: text.length,
        tokenCount: inputIds.length,
        inferenceTime: endTime - startTime,
        success: true
      };
    } catch (error) {
      const endTime = Date.now();
      return {
        text,
        textLength: text.length,
        tokenCount: inputIds.length,
        inferenceTime: endTime - startTime,
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Check model compatibility with app requirements
   * @param {Object} validationResult - Validation result from validateModel
   * @returns {Object} Compatibility check result
   */
  checkCompatibility(validationResult) {
    const compatibility = {
      isCompatible: true,
      issues: [],
      recommendations: []
    };

    if (!validationResult.compatibility?.canLoad) {
      compatibility.isCompatible = false;
      compatibility.issues.push('Model cannot be loaded by ONNX Runtime');
    }

    if (validationResult.performance?.inferenceTime > 1000) {
      compatibility.issues.push('Model inference time is too slow (>1s)');
      compatibility.recommendations.push('Consider using a smaller or quantized model');
    }

    if (validationResult.warnings.length > 0) {
      compatibility.recommendations.push(...validationResult.warnings);
    }

    return compatibility;
  }
}

// Singleton instance
const modelValidator = new ModelValidator();

export default modelValidator;
export { ModelValidator };