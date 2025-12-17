// Local Backend Service - Embedded translation service that mimics the Node.js backend
// but runs entirely offline within the React Native app

class LocalBackendService {
  constructor() {
    this.isRunning = false;
    this.translations = this.initializeTranslations();
  }

  /**
   * Initialize the local backend service
   */
  async initialize() {
    try {
      console.log('Initializing local backend service...');
      this.isRunning = true;
      console.log('Local backend service initialized successfully');
      return true;
    } catch (error) {
      console.error('Failed to initialize local backend service:', error);
      return false;
    }
  }

  /**
   * Initialize translation dictionaries (same as BackendServer.js)
   */
  initializeTranslations() {
    return {
      'en-fr': {
        'hello': 'bonjour',
        'goodbye': 'au revoir',
        'thank you': 'merci',
        'please': 's\'il vous plaît',
        'yes': 'oui',
        'no': 'non',
        'how are you': 'comment allez-vous',
        'what is your name': 'comment vous appelez-vous',
        'where is the bathroom': 'où est la salle de bain',
        'i need help': 'j\'ai besoin d\'aide',
        'good morning': 'bonjour',
        'good evening': 'bonsoir',
        'excuse me': 'excusez-moi',
        'sorry': 'désolé'
      },
      'fr-en': {
        'bonjour': 'hello',
        'au revoir': 'goodbye',
        'merci': 'thank you',
        's\'il vous plaît': 'please',
        'oui': 'yes',
        'non': 'no',
        'comment allez-vous': 'how are you',
        'comment vous appelez-vous': 'what is your name',
        'où est la salle de bain': 'where is the bathroom',
        'j\'ai besoin d\'aide': 'i need help',
        'bonsoir': 'good evening',
        'excusez-moi': 'excuse me',
        'désolé': 'sorry'
      },
      'en-sw': {
        'hello': 'habari',
        'goodbye': 'kwaheri',
        'thank you': 'asante',
        'please': 'tafadhali',
        'yes': 'ndiyo',
        'no': 'hapana',
        'how are you': 'hujambo',
        'what is your name': 'jina lako ni nani',
        'where is the bathroom': 'choo ipo wapi',
        'i need help': 'ninahitaji usaidizi',
        'good morning': 'habari za asubuhi',
        'good evening': 'habari za jioni',
        'excuse me': 'samahani',
        'sorry': 'pole'
      },
      'sw-en': {
        'habari': 'hello',
        'kwaheri': 'goodbye',
        'asante': 'thank you',
        'tafadhali': 'please',
        'ndiyo': 'yes',
        'hapana': 'no',
        'hujambo': 'how are you',
        'jina lako ni nani': 'what is your name',
        'choo ipo wapi': 'where is the bathroom',
        'ninahitaji usaidizi': 'i need help',
        'habari za asubuhi': 'good morning',
        'habari za jioni': 'good evening',
        'samahani': 'excuse me',
        'pole': 'sorry'
      },
      'en-rw': {
        'hello': 'muraho',
        'goodbye': 'murakaza neza',
        'thank you': 'uruhashimye',
        'please': 'nimba',
        'yes': 'ego',
        'no': 'haho',
        'how are you': 'u murikunda nini',
        'what is your name': 'izina ryawe ni ki',
        'where is the bathroom': 'turere ifite aho',
        'i need help': 'nkena ushelp',
        'good morning': 'muraho',
        'good evening': 'murakaza neza',
        'excuse me': 'mubabarire',
        'sorry': 'mubabarire'
      },
      'rw-en': {
        'muraho': 'hello',
        'murakaza neza': 'goodbye',
        'uruhashimye': 'thank you',
        'nimba': 'please',
        'ego': 'yes',
        'haho': 'no',
        'u murikunda nini': 'how are you',
        'izina ryawe ni ki': 'what is your name',
        'turere ifite aho': 'where is the bathroom',
        'nkena ushelp': 'i need help',
        'mubabarire': 'excuse me'
      }
    };
  }

  /**
   * Perform translation using local backend (mimics BackendServer.js API)
   */
  async translate(text, sourceLang, targetLang) {
    if (!this.isRunning) {
      throw new Error('Local backend service is not initialized');
    }

    // Simulate API delay (like the real backend)
    await this.delay(200);

    // Validate inputs
    if (!text || typeof text !== 'string' || text.trim() === '') {
      throw new Error('Text is required and must be a non-empty string');
    }

    if (!sourceLang || !targetLang) {
      throw new Error('Both source and target languages are required');
    }

    // Validate language codes
    const supportedLanguages = ['en', 'fr', 'sw', 'rw'];
    if (!supportedLanguages.includes(sourceLang) || !supportedLanguages.includes(targetLang)) {
      throw new Error('Unsupported language code');
    }

    // Perform translation
    const translatedText = this.performLocalTranslation(text, sourceLang, targetLang);

    return {
      success: true,
      originalText: text,
      translatedText: translatedText,
      sourceLang,
      targetLang,
      timestamp: new Date().toISOString(),
      service: 'local-backend'
    };
  }

  /**
   * Internal translation method (same logic as BackendServer.js)
   */
  performLocalTranslation(text, sourceLang, targetLang) {
    const langPair = `${sourceLang}-${targetLang}`;
    const translations = this.translations[langPair];

    if (translations) {
      // Find translation for the text (case-insensitive)
      const lowerText = text.toLowerCase().trim();
      const translation = translations[lowerText];

      if (translation) {
        return translation;
      }
    }

    // If no exact match, try word-by-word translation for simple phrases
    if (text.split(' ').length <= 3) {
      const words = text.toLowerCase().split(/\s+/);
      const translatedWords = words.map(word => {
        const cleanWord = word.replace(/[^\w]/g, '');
        return translations?.[cleanWord] || word;
      });

      // Only return if at least one word was translated
      if (translatedWords.some((word, index) => translations?.[words[index]?.replace(/[^\w]/g, '')])) {
        return translatedWords.join(' ');
      }
    }

    // Return original text if no translation found (simulating API behavior)
    return text;
  }

  /**
   * Health check method (mimics BackendServer.js)
   */
  async healthCheck() {
    return {
      status: 'OK',
      timestamp: new Date().toISOString(),
      service: 'local-backend',
      version: '1.0.0'
    };
  }

  /**
   * Simple delay utility
   */
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Cleanup method
   */
  cleanup() {
    this.isRunning = false;
    console.log('Local backend service cleaned up');
  }
}

// Singleton instance
const localBackendService = new LocalBackendService();
export default localBackendService;
