// Configuration for Offline Translation App
const AppConfig = {
  // API settings
  API_BASE_URL: process.env.API_BASE_URL || 'https://your-backend-api.com',
  FALLBACK_API_BASE_URL: process.env.FALLBACK_API_URL || 'http://localhost:3000/api',

  // Model settings with mobile optimization
  MODEL_CONFIG: {
    // Size thresholds for different model types
    SMALL_MODEL_THRESHOLD: 50 * 1024 * 1024,   // 50MB
    MEDIUM_MODEL_THRESHOLD: 200 * 1024 * 1024, // 200MB
    LARGE_MODEL_THRESHOLD: 500 * 1024 * 1024,  // 500MB

    // Maximum model cache size (reduced for mobile)
    MAX_CACHE_SIZE: 500 * 1024 * 1024, // 500MB (reduced from 1GB for mobile)

    // Model download timeout (ms)
    DOWNLOAD_TIMEOUT: 600000, // 10 minutes (increased for slower mobile connections)

    // Quantization settings
    ENABLE_QUANTIZATION: true,
    QUANTIZATION_TYPE: 'int8', // Use INT8 for smaller models

    // Memory management
    MEMORY_THRESHOLD_HIGH: 0.8,  // Start freeing memory at 80% usage
    MEMORY_THRESHOLD_CRITICAL: 0.9, // Aggressive cleanup at 90% usage
  },

  // Translation settings optimized for mobile
  TRANSLATION_CONFIG: {
    // Maximum text length for translation (reduced for mobile performance)
    MAX_TEXT_LENGTH: 2000, // Reduced from 5000 for mobile performance

    // Timeout for translation operations (ms) - increased for mobile
    TRANSLATION_TIMEOUT: 60000, // 60 seconds (increased from 30s for mobile)

    // Number of retry attempts for failed translations
    RETRY_ATTEMPTS: 2, // Reduced to minimize battery drain

    // Batch processing settings (for longer texts)
    BATCH_SIZE: 1000, // Process long texts in chunks
    BATCH_DELAY: 100, // ms delay between batches to prevent blocking
  },

  // Cache settings optimized for mobile storage
  CACHE_CONFIG: {
    // Cache expiration time (ms) - reduced for mobile
    EXPIRATION_TIME: 2 * 60 * 60 * 1000, // 2 hours (reduced from 24h)

    // Translation result cache size limit (reduced for mobile)
    MAX_TRANSLATION_CACHE_SIZE: 25, // Reduced from 100

    // Cache cleanup settings
    ENABLE_CACHE_CLEANUP: true,
    CACHE_CLEANUP_INTERVAL: 30 * 60 * 1000, // Clean cache every 30 minutes
  },

  // Supported languages
  SUPPORTED_LANGUAGES: {
    en: { name: 'English', code: 'en' },
    fr: { name: 'French', code: 'fr' },
    sw: { name: 'Swahili', code: 'sw' },
    rw: { name: 'Kinyarwanda', code: 'rw' },
  },

  // Language pairs supported by ML Kit
  ML_KIT_SUPPORTED_PAIRS: [
    'en-fr', 'fr-en',  // English-French
    'en-sw', 'sw-en',  // English-Swahili
  ],

  // Language pairs requiring custom models
  CUSTOM_MODEL_PAIRS: [
    'en-rw', 'rw-en',  // English-Kinyarwanda
  ],

  // Feature flags
  FEATURES: {
    ENABLE_OFFLINE_MODE: true,
    ENABLE_FALLBACK_API: false, // Disable online fallback for true offline operation
    ENABLE_ERROR_REPORTING: true,
    ENABLE_USAGE_METRICS: true, // Enable for performance monitoring
    ENABLE_BATTERY_OPTIMIZATION: true, // Optimize for battery life
    ENABLE_LOW_MEMORY_MODE: true, // Enable reduced functionality for low memory devices
  },

  // Error messages with user-friendly descriptions
  ERROR_MESSAGES: {
    MODEL_LOAD_FAILED: 'Could not load the translation model. Check your storage space and try again.',
    TRANSLATION_FAILED: 'Translation failed. Please check your connection or try again later.',
    LANGUAGE_NOT_SUPPORTED: 'This language pair is not supported. Please select different languages.',
    NETWORK_ERROR: 'No internet connection. Using offline translation if available.',
    TIMEOUT_ERROR: 'Translation request timed out. Please try again with shorter text.',
    INVALID_INPUT: 'Please enter text to translate.',
    INSUFFICIENT_STORAGE: 'Not enough storage space. Please free up space and try again.',
    MEMORY_ERROR: 'Device memory is low. Translation performance may be reduced.',
  },

  // Mobile-specific settings
  MOBILE_CONFIG: {
    // Low-memory device thresholds (in MB)
    LOW_MEMORY_THRESHOLD: 512,
    MEDIUM_MEMORY_THRESHOLD: 1024,

    // Performance modes
    PERFORMANCE_MODES: {
      HIGH: { quality: 1.0, speed: 1.0, memory: 1.0 },
      MEDIUM: { quality: 0.8, speed: 0.8, memory: 0.7 },
      LOW: { quality: 0.6, speed: 0.6, memory: 0.5 },
      VERY_LOW: { quality: 0.4, speed: 0.4, memory: 0.3 },
    },

    // Battery optimization settings
    BATTERY_OPTIMIZATION: {
      ENABLE_ON_BATTERY: true,
      PERFORMANCE_DEGRADE_FACTOR: 0.5, // Reduce performance by 50% on battery
      TIMEOUT_MULTIPLIER: 1.5, // Increase timeouts by 50% on battery
    },
  },
};

// Helper functions
AppConfig.getLanguageName = (langCode) => {
  return AppConfig.SUPPORTED_LANGUAGES[langCode]?.name || langCode;
};

AppConfig.isValidLanguagePair = (sourceLang, targetLang) => {
  return sourceLang !== targetLang &&
         AppConfig.SUPPORTED_LANGUAGES[sourceLang] &&
         AppConfig.SUPPORTED_LANGUAGES[targetLang];
};

AppConfig.getFallbackEndpoint = () => {
  return `${AppConfig.FALLBACK_API_BASE_URL}/translate`;
};

// Mobile optimization helpers
AppConfig.shouldUseLowMemoryMode = (availableMemoryMB) => {
  return availableMemoryMB < AppConfig.MOBILE_CONFIG.LOW_MEMORY_THRESHOLD;
};

AppConfig.getPerformanceMode = (availableMemoryMB, onBattery = false) => {
  if (availableMemoryMB < AppConfig.MOBILE_CONFIG.LOW_MEMORY_THRESHOLD) {
    return 'VERY_LOW';
  } else if (availableMemoryMB < AppConfig.MOBILE_CONFIG.MEDIUM_MEMORY_THRESHOLD) {
    return 'LOW';
  } else if (onBattery && AppConfig.FEATURES.ENABLE_BATTERY_OPTIMIZATION) {
    return 'MEDIUM'; // Reduce performance when on battery
  }
  return 'HIGH';
};

AppConfig.getOptimizedModelConfig = (performanceMode) => {
  const baseConfig = AppConfig.MODEL_CONFIG;
  const mode = AppConfig.MOBILE_CONFIG.PERFORMANCE_MODES[performanceMode];

  return {
    ...baseConfig,
    MAX_CACHE_SIZE: Math.floor(baseConfig.MAX_CACHE_SIZE * mode.memory),
  };
};

AppConfig.getOptimizedTranslationConfig = (performanceMode) => {
  const baseConfig = AppConfig.TRANSLATION_CONFIG;
  const mode = AppConfig.MOBILE_CONFIG.PERFORMANCE_MODES[performanceMode];

  let timeout = baseConfig.TRANSLATION_TIMEOUT;

  // Increase timeout when on battery if enabled
  if (AppConfig.MOBILE_CONFIG.BATTERY_OPTIMIZATION.ENABLE_ON_BATTERY) {
    timeout = Math.floor(timeout * AppConfig.MOBILE_CONFIG.BATTERY_OPTIMIZATION.TIMEOUT_MULTIPLIER);
  }

  return {
    MAX_TEXT_LENGTH: Math.floor(baseConfig.MAX_TEXT_LENGTH * mode.quality),
    TRANSLATION_TIMEOUT: timeout,
    RETRY_ATTEMPTS: baseConfig.RETRY_ATTEMPTS,
    BATCH_SIZE: Math.floor(baseConfig.BATCH_SIZE * mode.speed),
    BATCH_DELAY: Math.floor(baseConfig.BATCH_DELAY / mode.speed),
  };
};

export default AppConfig;