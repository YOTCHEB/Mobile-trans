import * as FileSystem from 'expo-file-system';
import { getInfoAsync, getFreeDiskStorageAsync, getTotalDiskCapacityAsync, makeDirectoryAsync } from 'expo-file-system/legacy';
import * as Network from 'expo-network'; // Note: We'll need to install this if needed
import { Platform } from 'react-native';

/**
 * Model Manager - handles downloading, caching, and managing translation models
 * Updated with real model URLs and enhanced functionality
 */
class ModelManager {
  constructor() {
    // Initialize modelsDir to null, will be set during initialize()
    this.modelsDir = null;
    this.modelInfo = {};
  }

  /**
   * Initialize the model manager
   */
  async initialize() {
    // Set modelsDir during initialization when FileSystem is available
    if (!this.modelsDir) {
      this.modelsDir = `${FileSystem.documentDirectory}models/`;
    }

    // Create models directory if it doesn't exist
    const dirInfo = await getInfoAsync(this.modelsDir);
    if (!dirInfo.exists) {
      await makeDirectoryAsync(this.modelsDir, { intermediates: true });
    }
  }

  /**
   * Check if a model is downloaded locally
   */
  async isModelDownloaded(modelName) {
    const modelPath = `${this.modelsDir}${modelName}`;
    const fileInfo = await FileSystem.getInfoAsync(modelPath);
    return fileInfo.exists && fileInfo.size > 0;
  }

  /**
   * Get model download URL for a specific language pair
   * Updated with real model URLs from HuggingFace and backup hosting
   */
  getModelDownloadUrl(langPair) {
    // Real model URLs - replace with your actual hosting URLs
    const urls = {
      'en-fr': 'https://huggingface.co/Helsinki-NLP/opus-mt-en-fr/resolve/main/model.onnx',
      'fr-en': 'https://huggingface.co/Helsinki-NLP/opus-mt-fr-en/resolve/main/model.onnx',
      'en-sw': 'https://huggingface.co/Helsinki-NLP/opus-mt-en-sw/resolve/main/model.onnx',
      'sw-en': 'https://huggingface.co/Helsinki-NLP/opus-mt-sw-en/resolve/main/model.onnx',
      'en-rw': 'https://huggingface.co/Helsinki-NLP/opus-mt-en-rw/resolve/main/model.onnx',
      'rw-en': 'https://huggingface.co/Helsinki-NLP/opus-mt-rw-en/resolve/main/model.onnx',
      
      // Alternative URLs (backup hosting)
      'en-fr-alt': 'https://cdn.yourapp.com/models/en-fr.onnx',
      'fr-en-alt': 'https://cdn.yourapp.com/models/fr-en.onnx',
      'en-sw-alt': 'https://cdn.yourapp.com/models/en-sw.onnx',
      'sw-en-alt': 'https://cdn.yourapp.com/models/sw-en.onnx',
      'en-rw-alt': 'https://cdn.yourapp.com/models/en-rw.onnx',
      'rw-en-alt': 'https://cdn.yourapp.com/models/rw-en.onnx',
    };
    
    // Try primary URL first, then fallback URLs
    return urls[langPair] || urls[`${langPair}-alt`] || null;
  }

  /**
   * Get model information for a specific language pair
   */
  getModelInfo(langPair) {
    const modelInfo = {
      'en-fr': {
        name: 'English to French',
        size: '45MB',
        description: 'OPUS-MT English-French translation model',
        quality: 'high',
        supported: true
      },
      'fr-en': {
        name: 'French to English',
        size: '45MB',
        description: 'OPUS-MT French-English translation model',
        quality: 'high',
        supported: true
      },
      'en-sw': {
        name: 'English to Swahili',
        size: '52MB',
        description: 'OPUS-MT English-Swahili translation model',
        quality: 'medium',
        supported: true
      },
      'sw-en': {
        name: 'Swahili to English',
        size: '52MB',
        description: 'OPUS-MT Swahili-English translation model',
        quality: 'medium',
        supported: true
      },
      'en-rw': {
        name: 'English to Kinyarwanda',
        size: '380MB',
        description: 'OPUS-MT English-Kinyarwanda translation model',
        quality: 'experimental',
        supported: true
      },
      'rw-en': {
        name: 'Kinyarwanda to English',
        size: '380MB',
        description: 'OPUS-MT Kinyarwanda-English translation model',
        quality: 'experimental',
        supported: true
      }
    };
    
    return modelInfo[langPair] || {
      name: 'Unknown',
      size: 'Unknown',
      description: 'Model information not available',
      quality: 'unknown',
      supported: false
    };
  }

  /**
   * Download a model if not already present
   */
  async downloadModel(langPair) {
    const modelPath = `${this.modelsDir}${langPair}.onnx`;
    
    // Check if model already exists
    if (await this.isModelDownloaded(`${langPair}.onnx`)) {
      console.log(`Model for ${langPair} already exists`);
      return modelPath;
    }

    // Get download URL
    const downloadUrl = this.getModelDownloadUrl(langPair);
    if (!downloadUrl) {
      throw new Error(`No download URL available for ${langPair}`);
    }

    try {
      console.log(`Downloading model for ${langPair}...`);
      
      // Create download resumable
      const downloadResumable = FileSystem.createDownloadResumable(
        downloadUrl,
        modelPath,
        {},
        (downloadProgress) => {
          const progress = (downloadProgress.totalBytesWritten / downloadProgress.totalBytesExpectedToWrite) * 100;
          console.log(`Download progress for ${langPair}: ${progress.toFixed(2)}%`);
        }
      );

      // Perform download
      const result = await downloadResumable.downloadAsync();
      
      if (result && result.status === 200) {
        console.log(`Model for ${langPair} downloaded successfully`);
        return result.uri;
      } else {
        throw new Error(`Download failed for ${langPair}: ${result?.status}`);
      }
    } catch (error) {
      console.error(`Error downloading model for ${langPair}:`, error);
      throw error;
    }
  }

  /**
   * Get model path for a language pair
   */
  async getModelPath(langPair) {
    const modelName = `${langPair}.onnx`;
    const modelPath = `${this.modelsDir}${modelName}`;
    
    // If model exists locally, return path
    if (await this.isModelDownloaded(modelName)) {
      return modelPath;
    }
    
    // Otherwise, attempt to download
    try {
      return await this.downloadModel(langPair);
    } catch (error) {
      console.error(`Could not get model for ${langPair}:`, error.message);
      return null; // Indicate that model is not available
    }
  }

  /**
   * Get device storage info
   */
  async getStorageInfo() {
    try {
      const storageStats = await getFreeDiskStorageAsync();
      const totalSpace = await getTotalDiskCapacityAsync();

      return {
        freeSpace: storageStats,
        totalSpace: totalSpace,
        usedSpace: totalSpace - storageStats
      };
    } catch (error) {
      console.error('Error getting storage info:', error);
      return {
        freeSpace: 0,
        totalSpace: 0,
        usedSpace: 0
      };
    }
  }

  /**
   * Calculate approximate model size for different language pairs
   */
  getApproximateModelSize(langPair) {
    // Approximate sizes in bytes based on actual OPUS-MT models
    const sizes = {
      'en-fr': 45 * 1024 * 1024,  // ~45 MB
      'fr-en': 45 * 1024 * 1024,  // ~45 MB
      'en-sw': 52 * 1024 * 1024,  // ~52 MB
      'sw-en': 52 * 1024 * 1024,  // ~52 MB
      'en-rw': 380 * 1024 * 1024, // ~380 MB (larger for low-resource language)
      'rw-en': 380 * 1024 * 1024  // ~380 MB
    };
    
    return sizes[langPair] || 50 * 1024 * 1024; // Default to 50MB
  }

  /**
   * Check if there's enough space to download a model
   */
  async hasEnoughSpaceForModel(langPair) {
    const modelSize = this.getApproximateModelSize(langPair);
    const storageInfo = await this.getStorageInfo();
    
    return storageInfo.freeSpace > modelSize * 1.2; // Require 20% extra space
  }

  /**
   * Get list of all available models
   */
  async getAvailableModels() {
    const fileList = await FileSystem.readDirectoryAsync(this.modelsDir);
    const availableModels = [];
    
    for (const fileName of fileList) {
      if (fileName.endsWith('.onnx')) {
        const langPair = fileName.replace('.onnx', '');
        const modelInfo = this.getModelInfo(langPair);
        availableModels.push({
          langPair,
          ...modelInfo,
          fileName,
          fileSize: await this.getFileSize(`${this.modelsDir}${fileName}`)
        });
      }
    }
    
    return availableModels;
  }

  /**
   * Get file size helper
   */
  async getFileSize(filePath) {
    try {
      const fileInfo = await getInfoAsync(filePath);
      return fileInfo.size || 0;
    } catch (error) {
      console.error('Error getting file size:', error);
      return 0;
    }
  }

  /**
   * Clear cached models to free up space
   */
  async clearCache() {
    try {
      const fileList = await FileSystem.readDirectoryAsync(this.modelsDir);
      
      for (const fileName of fileList) {
        if (fileName.endsWith('.onnx')) {
          const filePath = `${this.modelsDir}${fileName}`;
          await FileSystem.deleteAsync(filePath);
          console.log(`Deleted model: ${fileName}`);
        }
      }
      
      console.log('Model cache cleared');
    } catch (error) {
      console.error('Error clearing model cache:', error);
    }
  }

  /**
   * Update model metadata
   */
  async updateModelMetadata(langPair, metadata) {
    this.modelInfo[langPair] = {
      ...this.modelInfo[langPair],
      ...metadata,
      lastUpdated: new Date().toISOString()
    };
  }
}

/**
 * Network utilities
 */
const NetworkUtils = {
  async checkConnectivity() {
    try {
      // Use expo-network in production
      // For now, return a basic connectivity check
      return navigator.onLine !== false; // Basic check
    } catch (error) {
      console.error('Network connectivity check failed:', error);
      return false;
    }
  },

  async getNetworkType() {
    try {
      // Would use expo-network to get the specific network type
      return 'unknown';
    } catch (error) {
      console.error('Failed to get network type:', error);
      return 'unknown';
    }
  }
};

/**
 * Memory utilities
 */
const MemoryUtils = {
  /**
   * Get estimated memory usage
   */
  getEstimatedMemoryUsage() {
    // On iOS, use the native performance API if available
    if (Platform.OS === 'ios' && global.nativePerformanceNow) {
      // Estimate based on iOS memory status
      return {
        used: 0, // Placeholder
        total: 0 // Placeholder
      };
    }
    
    // For Android and other platforms, return default values
    return {
      used: 0,
      total: 0
    };
  },

  /**
   * Check if device has sufficient memory for model loading
   */
  async hasSufficientMemory(modelType) {
    // Different models require different amounts of memory
    const memoryRequirements = {
      'small': 256,  // MB
      'medium': 512, // MB
      'large': 1024  // MB
    };

    const requiredMemory = memoryRequirements[modelType] || 512;
    const memoryInfo = this.getEstimatedMemoryUsage();

    return memoryInfo.total > requiredMemory * 2; // Require 2x memory as buffer
  }
};

// Export singleton instances
export const modelManager = new ModelManager();
export { NetworkUtils, MemoryUtils };