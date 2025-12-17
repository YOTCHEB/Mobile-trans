import * as FileSystem from 'expo-file-system';
import { getInfoAsync, getFreeDiskStorageAsync, getTotalDiskCapacityAsync, makeDirectoryAsync } from 'expo-file-system/legacy';
import * as Asset from 'expo-asset';
import AppConfig from '../config/AppConfig';

class EmbeddedModelManager {
  constructor() {
    this.embeddedModels = new Map();
    this.modelBasePath = `${FileSystem.bundleDirectory}/assets/models/`;
    this.documentsPath = `${FileSystem.documentDirectory}models/`;
    this.isInitialized = false;
  }

  /**
   * Initialize the embedded model manager
   */
  async initialize() {
    if (this.isInitialized) return;

    try {
      // Set documentsPath during initialization when FileSystem is available
      if (!this.documentsPath) {
        this.documentsPath = `${FileSystem.documentDirectory}models/`;
      }

      // Create models directory in documents if it doesn't exist
      const dirInfo = await getInfoAsync(this.documentsPath);
      if (!dirInfo.exists) {
        await makeDirectoryAsync(this.documentsPath, { intermediates: true });
      }

      // Pre-load information about embedded models
      await this.loadEmbeddedModelInfo();

      this.isInitialized = true;
      console.log('Embedded model manager initialized successfully');
    } catch (error) {
      console.error('Error initializing embedded model manager:', error);
      throw error;
    }
  }

  /**
   * Load information about embedded models
   */
  async loadEmbeddedModelInfo() {
    // Define embedded model paths relative to bundle
    const embeddedModels = {
      'en-fr': 'en-fr-model.onnx',
      'fr-en': 'fr-en-model.onnx',
      'en-sw': 'en-sw-model.onnx',
      'sw-en': 'sw-en-model.onnx',
      'en-rw': 'en-rw-model.onnx',  // Kinyarwanda model
      'rw-en': 'rw-en-model.onnx',
    };

    // Check which models are available in the bundle
    for (const [langPair, fileName] of Object.entries(embeddedModels)) {
      // Try multiple possible paths for Expo bundling
      const possiblePaths = [
        `${this.modelBasePath}${fileName}`,  // Standard bundle path
        `${FileSystem.bundleDirectory}/${fileName}`, // Alternative bundle path
        `${FileSystem.assetsLibraryDirectory}/${fileName}`, // Assets library directory
      ];

      let modelPath = null;
      let modelExists = false;
      let modelSize = 0;

      for (const path of possiblePaths) {
        try {
          const fileInfo = await getInfoAsync(path);
          if (fileInfo.exists) {
            modelPath = path;
            modelExists = true;
            modelSize = fileInfo.size;
            console.log(`Found embedded model for ${langPair} at: ${path}`);
            break;
          }
        } catch (error) {
          console.log(`Path not accessible: ${path}`, error.message);
        }
      }

      // If not found in bundle, check in documents directory (may have been copied)
      if (!modelExists) {
        const documentsPath = `${this.documentsPath}${fileName}`;
        try {
          const fileInfo = await getInfoAsync(documentsPath);
          if (fileInfo.exists) {
            modelPath = documentsPath;
            modelExists = true;
            modelSize = fileInfo.size;
            console.log(`Found model for ${langPair} in documents: ${documentsPath}`);
          }
        } catch (error) {
          console.log(`Documents path not accessible: ${documentsPath}`, error.message);
        }
      }

      if (modelExists) {
        this.embeddedModels.set(langPair, {
          path: modelPath,
          exists: true,
          size: modelSize,
          bundled: true
        });
        console.log(`Embedded model found for ${langPair}: ${fileName}`);
      } else {
        // Model not bundled, may need to be downloaded
        this.embeddedModels.set(langPair, {
          path: null,
          exists: false,
          size: 0,
          bundled: false
        });
        console.log(`Embedded model NOT found for ${langPair}, may require download`);
      }
    }
  }

  /**
   * Get the path to a model (embedded first, then downloaded)
   */
  async getModelPath(langPair) {
    if (!this.isInitialized) {
      await this.initialize();
    }

    // First, try the embedded model
    const embeddedModel = this.embeddedModels.get(langPair);
    if (embeddedModel && embeddedModel.exists) {
      return embeddedModel.path;
    }

    // If no embedded model, check if we have a downloaded one
    const downloadedPath = `${this.documentsPath}${langPair}.onnx`;
    const downloadedInfo = await getInfoAsync(downloadedPath);

    if (downloadedInfo.exists) {
      return downloadedPath;
    }

    // If no embedded model and no downloaded model, return null
    // This triggers the download flow in the translation service
    return null;
  }

  /**
   * Copy an embedded model to documents directory for faster access
   */
  async copyEmbeddedModelToDocuments(langPair) {
    const embeddedModel = this.embeddedModels.get(langPair);
    if (!embeddedModel || !embeddedModel.exists) {
      return null;
    }

    const sourcePath = embeddedModel.path;
    const targetPath = `${this.documentsPath}${langPair}.onnx`;

    try {
      // Ensure the target directory exists
      const dirInfo = await getInfoAsync(this.documentsPath);
      if (!dirInfo.exists) {
        await makeDirectoryAsync(this.documentsPath, { intermediates: true });
      }

      // Check if target file already exists
      const targetInfo = await FileSystem.getInfoAsync(targetPath);
      if (targetInfo.exists) {
        console.log(`Model for ${langPair} already exists in documents directory`);
        return targetPath;
      }

      // Copy the embedded model to documents directory for faster access
      await FileSystem.copyAsync({
        from: sourcePath,
        to: targetPath
      });

      console.log(`Copied embedded model for ${langPair} to documents directory`);
      return targetPath;
    } catch (error) {
      console.error(`Error copying embedded model for ${langPair}:`, error);
      console.log(`Source path: ${sourcePath}`);
      console.log(`Target path: ${targetPath}`);
      // Return the bundle path as fallback
      return sourcePath;
    }
  }

  /**
   * Check if an embedded model is available for a language pair
   */
  isEmbeddedModelAvailable(langPair) {
    const model = this.embeddedModels.get(langPair);
    return model && model.exists;
  }

  /**
   * Get model info for a specific language pair
   */
  getModelInfo(langPair) {
    return this.embeddedModels.get(langPair) || null;
  }

  /**
   * List all available embedded models
   */
  getAvailableEmbeddedModels() {
    const available = [];
    for (const [langPair, info] of this.embeddedModels) {
      if (info.exists) {
        available.push({ langPair, info });
      }
    }
    return available;
  }

  /**
   * Get storage information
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
}

// Singleton instance
const embeddedModelManager = new EmbeddedModelManager();
export default embeddedModelManager;