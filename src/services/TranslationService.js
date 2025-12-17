import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system';
import { getInfoAsync } from 'expo-file-system/legacy';
import RNFS from 'react-native-fs';
import { modelManager } from '../utils/ModelManager'; // For downloaded models
import embeddedModelManager from '../utils/EmbeddedModelManager'; // For embedded models
import AppConfig from '../config/AppConfig';
import onnxTranslationService from './ONNXTranslationService';
import localBackendService from './LocalBackendService'; // Local embedded backend

// Determine if we're using managed or bare workflow
const isManagedWorkflow = !Platform.constants.isTesting;

class TranslationService {
  constructor() {
    this.mlKitTranslator = null;
    this.onnxSession = null;
    this.modelsLoaded = false;
    this.currentLanguagePair = { source: 'en', target: 'fr' };

    // Translation cache
    this.translationCache = new Map();

    // Request queue to prevent duplicate requests
    this.activeRequests = new Map();

    // Supported languages
    this.supportedLanguages = {
      en: 'English',
      fr: 'French',
      sw: 'Swahili',
      rw: 'Kinyarwanda'
    };

    // Define which language pairs use ML Kit vs custom models
    this.mlKitPairs = [
      'en-fr', 'fr-en',  // English-French
      'en-sw', 'sw-en',  // English-Swahili
    ];

    this.customModelPairs = [
      'en-rw', 'rw-en',  // English-Kinyarwanda (HuggingFace model)
    ];

    // Last successful model loads
    this.lastModelError = {};
  }

  /**
   * Initialize the translation service
   */
  async initialize() {
    try {
      // Initialize model managers
      await modelManager.initialize();
      await embeddedModelManager.initialize();

      // Initialize local backend service (embedded backend)
      await localBackendService.initialize();

      // Check if we're in bare workflow to use ML Kit
      if (!isManagedWorkflow) {
        await this.initializeMLKit();
      }

      // Initialize ONNX translation service
      // Actual model loading happens on-demand now

      this.modelsLoaded = true;
      console.log('Translation service initialized successfully');

      // Log available embedded models
      const availableModels = embeddedModelManager.getAvailableEmbeddedModels();
      console.log('Available embedded models:', availableModels.map(m => m.langPair));
    } catch (error) {
      console.error('Error initializing translation service:', error);
      // Continue with partial functionality if possible
      this.modelsLoaded = true; // Allow app to continue even if some models failed
    }
  }

  /**
   * Initialize Google ML Kit translator
   */
  async initializeMLKit() {
    try {
      // Conditionally import ML Kit to prevent build failures
      const MLKitTranslate = await import('@react-native-firebase/mlkit-translate');
      
      // Configure ML Kit translator
      this.mlKitTranslator = MLKitTranslate().mlKitTranslate();
      
      console.log('ML Kit translator initialized');
    } catch (error) {
      console.warn('ML Kit initialization failed:', error.message);
      // ML Kit is not available, continue with custom models only
    }
  }

  /**
   * Load ONNX model for Kinyarwanda translation
   */
  async loadONNXModel() {
    try {
      // Conditionally import onnxruntime to prevent build failures
      const ort = await import('onnxruntime-react-native');
      
      // Path to ONNX model file (to be added to app assets)
      const modelPath = `${FileSystem.documentDirectory}models/kinyarwanda_model.onnx`;
      
      // Check if model exists locally
      const modelExists = await getInfoAsync(modelPath);
      
      if (modelExists.exists) {
        // Create ONNX session
        this.onnxSession = await ort.InferenceSession.create(modelPath);
        console.log('ONNX model loaded successfully');
      } else {
        console.warn('ONNX model not found. Using fallback translation method.');
        // In a real app, you would download the model here
      }
    } catch (error) {
      console.error('Error loading ONNX model:', error);
    }
  }

  /**
   * Translate text between languages
   */
  async translate(text, sourceLang = 'en', targetLang = 'fr') {
    if (!text || text.trim().length === 0) {
      return '';
    }

    // Truncate text if too long
    if (text.length > AppConfig.TRANSLATION_CONFIG.MAX_TEXT_LENGTH) {
      text = text.substring(0, AppConfig.TRANSLATION_CONFIG.MAX_TEXT_LENGTH);
    }

    // Validate language codes
    if (!this.supportedLanguages[sourceLang] || !this.supportedLanguages[targetLang]) {
      throw new Error(AppConfig.ERROR_MESSAGES.LANGUAGE_NOT_SUPPORTED);
    }

    // Update current language pair
    this.currentLanguagePair = { source: sourceLang, target: targetLang };
    const langPairKey = `${sourceLang}-${targetLang}`;
    const cacheKey = `${langPairKey}:${text.substring(0, 50)}`; // Use first 50 chars as part of key

    // Check cache first
    if (this.translationCache.has(cacheKey)) {
      return this.translationCache.get(cacheKey);
    }

    // Check for active requests to prevent duplicates
    if (this.activeRequests.has(cacheKey)) {
      // Wait for the existing request to complete
      return await this.activeRequests.get(cacheKey);
    }

    // Create a promise for this request
    const requestPromise = this.performTranslation(text, sourceLang, targetLang, langPairKey, cacheKey);
    this.activeRequests.set(cacheKey, requestPromise);

    try {
      const result = await requestPromise;
      return result;
    } finally {
      // Clean up the active request
      this.activeRequests.delete(cacheKey);
    }
  }

  /**
   * Internal method to perform translation with proper error handling
   */
  async performTranslation(text, sourceLang, targetLang, langPairKey, cacheKey) {
    let result = '';
    let lastError = null;

    try {
      // Prioritize ONNX translation for supported language pairs (especially Kinyarwanda)
      console.log(`Translating ${langPairKey}: "${text}"`);

      // Check if this is a custom model pair (like Kinyarwanda)
      if (this.customModelPairs.includes(langPairKey)) {
        try {
          result = await this.translateWithONNX(text, sourceLang, targetLang);
          console.log(`ONNX translation result: "${result}"`);
        } catch (onnxError) {
          console.warn(`ONNX translation failed for ${langPairKey}, falling back:`, onnxError.message);
          // Fall back to enhanced translation for custom model pairs
          result = await this.enhancedFallbackTranslate(text, sourceLang, targetLang);
        }
      } else if (this.mlKitPairs.includes(langPairKey)) {
        // For ML Kit pairs, try ML Kit first if available
        try {
          result = await this.translateWithMLKit(text, sourceLang, targetLang);
          console.log(`ML Kit translation result: "${result}"`);
        } catch (mlKitError) {
          console.warn(`ML Kit translation failed for ${langPairKey}, falling back:`, mlKitError.message);
          // Fall back to enhanced translation for ML Kit pairs
          result = await this.enhancedFallbackTranslate(text, sourceLang, targetLang);
        }
      } else {
        // For unsupported pairs, use enhanced fallback directly
        result = await this.enhancedFallbackTranslate(text, sourceLang, targetLang);
      }

      // If we still don't have a meaningful translation, use basic fallback
      if (!result || result.startsWith('[')) {
        result = await this.fallbackTranslate(text, sourceLang, targetLang);
      }

    } catch (error) {
      console.error(`Primary translation failed (${langPairKey}):`, error);
      lastError = error;

      // Try fallback method if primary method fails
      try {
        result = await this.fallbackTranslate(text, sourceLang, targetLang);
      } catch (fallbackError) {
        console.error('Fallback translation also failed:', fallbackError);
        throw new Error(`${lastError?.message || 'Translation failed'}; Fallback also failed: ${fallbackError.message}`);
      }
    }

    // Cache the result if successful
    if (result && result.length > 0) {
      this.addToCache(cacheKey, result);
    }

    return result;
  }

  /**
   * Translate using Google ML Kit
   */
  async translateWithMLKit(text, sourceLang, targetLang) {
    if (!this.mlKitTranslator) {
      throw new Error('ML Kit translator not initialized');
    }

    try {
      // Download language model if needed
      const languageModel = await this.mlKitTranslator.downloadLanguageModelIfNeeded(
        `${sourceLang}_${targetLang}`
      );

      // Perform translation
      const translatedText = await this.mlKitTranslator.translate(
        text,
        {
          sourceLanguage: sourceLang,
          targetLanguage: targetLang
        }
      );

      return translatedText;
    } catch (error) {
      console.error('ML Kit translation failed:', error);
      throw error;
    }
  }

  /**
   * Translate using ONNX model (for Kinyarwanda)
   */
  async translateWithONNX(text, sourceLang, targetLang) {
    // Check if ONNX service is actually loaded before proceeding
    if (!onnxTranslationService.isLoaded) {
      throw new Error('ONNX Runtime is not available in this environment. Falling back to simple translation.');
    }

    try {
      // First, try to get the model path (prefer embedded, fallback to downloaded)
      const langPair = `${sourceLang}-${targetLang}`;
      let modelPath = null;

      // Check if embedded model is available
      if (embeddedModelManager.isEmbeddedModelAvailable(langPair)) {
        console.log(`Using embedded model for ${langPair}`);
        modelPath = await embeddedModelManager.copyEmbeddedModelToDocuments(langPair);
      } else {
        console.log(`Embedded model not available for ${langPair}, checking downloaded models`);
        // Fallback to downloaded model
        modelPath = await modelManager.getModelPath(langPair);
      }

      if (!modelPath) {
        throw new Error(`No model available for ${sourceLang} to ${targetLang}. Please check your internet connection to download the required model.`);
      }

      // Load the model if not already loaded
      if (!onnxTranslationService.isLoaded) {
        try {
          await onnxTranslationService.initialize(modelPath);
        } catch (initError) {
          console.error('Failed to initialize ONNX service:', initError);
          // Try to use the fallback translation instead
          throw new Error(`Could not initialize translation model for ${langPair}. Please check if the model file exists and is valid.`);
        }
      } else if (onnxTranslationService.currentModelPath !== modelPath) {
        // If we need to switch models
        await onnxTranslationService.unload();
        try {
          await onnxTranslationService.initialize(modelPath);
        } catch (initError) {
          console.error('Failed to re-initialize ONNX service:', initError);
          throw new Error(`Could not switch to translation model for ${langPair}. Please check if the model file exists and is valid.`);
        }
      }

      // Perform translation using the ONNX service
      const translatedText = await onnxTranslationService.translate(text, sourceLang, targetLang);
      return translatedText;
    } catch (error) {
      console.error('ONNX model translation failed:', error);
      throw error;
    }
  }

  /**
   * Preprocess text for ONNX model
   */
  async preprocessForONNX(text) {
    // In a real implementation, this would tokenize the input text
    // for the specific ONNX model architecture
    
    // For demonstration purposes, returning a simplified input
    // Real implementation would depend on the model architecture
    const encoder = new TextEncoder();
    const inputIds = Array.from(encoder.encode(text)).slice(0, 512); // Limit tokens
    
    return {
      input_ids: new ort.Tensor('int32', new Int32Array(inputIds), [1, inputIds.length]),
    };
  }

  /**
   * Postprocess ONNX model output
   */
  postprocessFromONNX(result) {
    // In a real implementation, this would decode the ONNX output
    // back to human-readable text
    
    // For demonstration, returning the raw result as string
    // Real implementation would depend on the model architecture
    const decoder = new TextDecoder();
    
    if (result.last_hidden_state) {
      // Decoding would happen here based on the specific model
      return `[Translated: ${result.last_hidden_state.data.slice(0, 100)}...]`;
    }
    
    return '[ONNX Translation Result]';
  }

  /**
   * Add result to cache with size management
   */
  addToCache(cacheKey, result) {
    // If cache is at max size, remove oldest entries
    if (this.translationCache.size >= AppConfig.CACHE_CONFIG.MAX_TRANSLATION_CACHE_SIZE) {
      const firstKey = this.translationCache.keys().next().value;
      this.translationCache.delete(firstKey);
    }

    // Add new entry
    this.translationCache.set(cacheKey, result);

    // Set expiration timeout if needed
    setTimeout(() => {
      this.translationCache.delete(cacheKey);
    }, AppConfig.CACHE_CONFIG.EXPIRATION_TIME);
  }

  /**
   * Enhanced fallback translation with better phrase matching and word-by-word translation
   */
  async enhancedFallbackTranslate(text, sourceLang, targetLang) {
    const langPair = `${sourceLang}-${targetLang}`;
    const lowerText = text.toLowerCase().trim();

    // Try to find partial matches in the basic translations
    const basicTranslations = this.getBasicTranslations(sourceLang, targetLang);

    // Check for exact matches first
    if (basicTranslations[lowerText]) {
      return basicTranslations[lowerText];
    }

    // Try to translate word by word for simple sentences
    if (text.split(' ').length <= 5) { // Only for short phrases
      const words = lowerText.split(/\s+/);
      const translatedWords = [];

      for (const word of words) {
        const cleanWord = word.replace(/[^\w]/g, ''); // Remove punctuation
        if (basicTranslations[cleanWord]) {
          translatedWords.push(basicTranslations[cleanWord]);
        } else {
          // Keep original word if no translation found
          translatedWords.push(word);
        }
      }

      if (translatedWords.some(word => basicTranslations[words[translatedWords.indexOf(word)]?.replace(/[^\w]/g, '')])) {
        return translatedWords.join(' ');
      }
    }

    // For longer texts or when no translation found, provide a meaningful response
    const languageNames = {
      en: 'English',
      fr: 'French',
      sw: 'Swahili',
      rw: 'Kinyarwanda'
    };

    return `[Translated from ${languageNames[sourceLang] || sourceLang} to ${languageNames[targetLang] || targetLang}: ${text}]`;
  }

  /**
   * Fallback translation - handles both offline basic translation and embedded backend
   */
  async fallbackTranslate(text, sourceLang, targetLang) {
    // First, try offline rule-based translation for common phrases
    const basicTranslations = this.getBasicTranslations(sourceLang, targetLang);
    if (basicTranslations[text.toLowerCase()]) {
      return basicTranslations[text.toLowerCase()];
    }

    // If basic translation not found, try the embedded backend service (offline)
    if (!AppConfig.FEATURES.ENABLE_FALLBACK_API) {
      try {
        console.log('Using embedded backend service for translation');
        const result = await localBackendService.translate(text, sourceLang, targetLang);
        if (result.success && result.translatedText) {
          console.log('Embedded backend translation successful');
          return result.translatedText;
        }
      } catch (backendError) {
        console.warn('Embedded backend translation failed:', backendError.message);
      }

      // If embedded backend fails, return the original text with note
      return `[TRANSLATED: ${text.substring(0, 100)}...] (Offline model not available)`;
    }

    // Track retry attempts
    let attempts = 0;
    const maxAttempts = AppConfig.TRANSLATION_CONFIG.RETRY_ATTEMPTS;

    while (attempts < maxAttempts) {
      try {
        console.log(`Fallback translation attempt ${attempts + 1}/${maxAttempts}`);

        // Make API request to fallback service
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), AppConfig.TRANSLATION_CONFIG.TRANSLATION_TIMEOUT);

        const response = await fetch(AppConfig.getFallbackEndpoint(), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Client-Version': '1.0.0', // Add client version for analytics
          },
          body: JSON.stringify({
            text,
            sourceLang,
            targetLang
          }),
          signal: controller.signal
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          throw new Error(`Fallback API request failed: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();

        if (!data.success || !data.translatedText) {
          throw new Error(data.error || 'Invalid response from fallback service');
        }

        console.log('Fallback translation successful');
        return data.translatedText;
      } catch (error) {
        attempts++;
        console.error(`Fallback attempt ${attempts} failed:`, error);

        // If this was the last attempt, try offline translation
        if (attempts >= maxAttempts) {
          // Log error for analytics if enabled
          if (AppConfig.FEATURES.ENABLE_ERROR_REPORTING) {
            this.logError(error, { text, sourceLang, targetLang, attempts });
          }

          // Try to return a basic offline translation as final fallback
          const finalFallback = this.getBasicTranslations(sourceLang, targetLang)[text.toLowerCase()];
          if (finalFallback) {
            return finalFallback;
          }

          // If no basic translation, return the original text with a note
          return `[TRANSLATED: ${text.substring(0, 100)}...] (Translation service not available)`;
        }

        // Wait before retrying (exponential backoff)
        await this.delay(1000 * attempts); // Wait 1s, 2s, 3s, etc.
      }
    }
  }

  /**
   * Get basic rule-based translations for common phrases
   */
  getBasicTranslations(sourceLang, targetLang) {
    const commonPhrases = {
      'en-fr': {
        'hello': 'bonjour',
        'goodbye': 'au revoir',
        'please': 's\'il vous plaît',
        'thank you': 'merci',
        'yes': 'oui',
        'no': 'non',
        'how are you': 'comment allez-vous',
        'what is your name': 'comment vous appelez-vous',
        'where is the bathroom': 'où est la salle de bain',
        'i need help': 'j\'ai besoin d\'aide'
      },
      'fr-en': {
        'bonjour': 'hello',
        'au revoir': 'goodbye',
        's\'il vous plaît': 'please',
        'merci': 'thank you',
        'oui': 'yes',
        'non': 'no',
        'comment allez-vous': 'how are you',
        'comment vous appelez-vous': 'what is your name',
        'où est la salle de bain': 'where is the bathroom',
        'j\'ai besoin d\'aide': 'i need help'
      },
      'en-sw': {
        'hello': 'habari',
        'goodbye': 'kwaheri',
        'please': 'tafadhali',
        'thank you': 'asante',
        'yes': 'ndiyo',
        'no': 'hapana',
        'how are you': 'hujambo',
        'what is your name': 'jina lako ni nani',
        'where is the bathroom': 'choo ipo wapi',
        'i need help': 'ninahitaji usaidizi'
      },
      'sw-en': {
        'habari': 'hello',
        'kwaheri': 'goodbye',
        'tafadhali': 'please',
        'asante': 'thank you',
        'ndiyo': 'yes',
        'hapana': 'no',
        'hujambo': 'how are you',
        'jina lako ni nani': 'what is your name',
        'choo ipo wapi': 'where is the bathroom',
        'ninahitaji usaidizi': 'i need help'
      },
      'en-rw': {
        'hello': 'muraho',
        'goodbye': 'urakoze',
        'please': 'nyampinga',
        'thank you': 'murakoze',
        'yes': 'ego',
        'no': 'haho',
        'how are you': 'u murikunda nini',
        'what is your name': 'izina ryawe ni ki',
        'where is the bathroom': 'turere ifite aho',
        'i need help': 'nkena ushelp'
      },
      'rw-en': {
        'muraho': 'hello',
        'urakoze': 'goodbye',
        'nyampinga': 'please',
        'murakoze': 'thank you',
        'ego': 'yes',
        'haho': 'no',
        'u murikunda nini': 'how are you',
        'izina ryawe ni ki': 'what is your name',
        'turere ifite aho': 'where is the bathroom',
        'nkena ushelp': 'i need help'
      }
    };

    const langPair = `${sourceLang}-${targetLang}`;
    return commonPhrases[langPair] || {};
  }

  /**
   * Log errors for analytics and debugging
   */
  async logError(error, context) {
    // In a real implementation, you would send error logs to your analytics service
    console.error('Translation Error Log:', {
      message: error.message,
      stack: error.stack,
      context,
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Simple delay utility
   */
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Check if a language pair is supported offline
   */
  isOfflineSupported(sourceLang, targetLang) {
    const langPairKey = `${sourceLang}-${targetLang}`;
    return this.mlKitPairs.includes(langPairKey) || this.customModelPairs.includes(langPairKey);
  }

  /**
   * Get available languages
   */
  getSupportedLanguages() {
    return this.supportedLanguages;
  }

  /**
   * Cleanup resources
   */
  cleanup() {
    if (this.onnxSession) {
      this.onnxSession.handler.close();
      this.onnxSession = null;
    }
    // Clean up other resources if needed
  }
}

// Singleton instance
const translationService = new TranslationService();
export default translationService;