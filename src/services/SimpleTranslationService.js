/**
 * Simple JavaScript-based translation service for offline use
 * This service provides basic translation capabilities without requiring native modules
 */
export class SimpleTranslationService {
  constructor() {
    // Predefined translation mappings for common phrases
    this.translationMap = {
      // English to French
      'en-fr': {
        'hello': 'bonjour',
        'hi': 'salut',
        'goodbye': 'au revoir',
        'bye': 'au revoir',
        'please': 's\'il vous plaît',
        'thank you': 'merci',
        'thanks': 'merci',
        'yes': 'oui',
        'no': 'non',
        'how are you': 'comment allez-vous',
        'how do you do': 'comment allez-vous',
        'what is your name': 'comment vous appelez-vous',
        'where is the bathroom': 'où est la salle de bain',
        'i need help': 'j\'ai besoin d\'aide',
        'excuse me': 'excusez-moi',
        'sorry': 'désolé',
        'i am fine': 'je vais bien',
        'i am good': 'je vais bien',
        'nice to meet you': 'enchanté',
        'good morning': 'bonjour',
        'good afternoon': 'bonjour',
        'good evening': 'bonsoir',
        'good night': 'bonne nuit',
        'my name is': 'je m\'appelle',
        'i am': 'je suis',
        'you are': 'vous êtes',
        'he is': 'il est',
        'she is': 'elle est',
        'it is': 'c\'est',
        'we are': 'nous sommes',
        'they are': 'ils sont',
        'how much': 'combien',
        'how many': 'combien',
        'water': 'eau',
        'food': 'nourriture',
        'help': 'aide',
        'toilet': 'toilettes',
        'bathroom': 'salle de bain',
        'doctor': 'médecin',
        'teacher': 'professeur',
        'student': 'étudiant',
        'friend': 'ami',
        'family': 'famille',
        'home': 'maison',
        'school': 'école',
        'work': 'travail',
        'money': 'argent',
        'time': 'temps',
        'day': 'jour',
        'night': 'nuit',
        'today': 'aujourd\'hui',
        'tomorrow': 'demain',
        'yesterday': 'hier'
      },
      // French to English
      'fr-en': {
        'bonjour': 'hello',
        'salut': 'hi',
        'au revoir': 'goodbye',
        's\'il vous plaît': 'please',
        'merci': 'thank you',
        'oui': 'yes',
        'non': 'no',
        'comment allez-vous': 'how are you',
        'comment vous appelez-vous': 'what is your name',
        'où est la salle de bain': 'where is the bathroom',
        'j\'ai besoin d\'aide': 'i need help',
        'excusez-moi': 'excuse me',
        'désolé': 'sorry',
        'je vais bien': 'i am fine',
        'enchanté': 'nice to meet you',
        'bonjour': 'good morning',
        'bonsoir': 'good evening',
        'bonne nuit': 'good night',
        'je m\'appelle': 'my name is',
        'je suis': 'i am',
        'vous êtes': 'you are',
        'il est': 'he is',
        'elle est': 'she is',
        'c\'est': 'it is',
        'nous sommes': 'we are',
        'ils sont': 'they are',
        'combien': 'how much',
        'eau': 'water',
        'nourriture': 'food',
        'aide': 'help',
        'toilettes': 'toilet',
        'salle de bain': 'bathroom',
        'médecin': 'doctor',
        'professeur': 'teacher',
        'étudiant': 'student',
        'ami': 'friend',
        'famille': 'family',
        'maison': 'home',
        'école': 'school',
        'travail': 'work',
        'argent': 'money',
        'temps': 'time',
        'jour': 'day',
        'nuit': 'night',
        'aujourd\'hui': 'today',
        'demain': 'tomorrow',
        'hier': 'yesterday'
      },
      // English to Swahili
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
        'i need help': 'ninahitaji usaidizi',
        'excuse me': 'pardon',
        'i am fine': 'niko sawa',
        'nice to meet you': 'najisikia furaha kukuona',
        'good morning': 'habari za asubuhi',
        'good evening': 'habari za jioni',
        'good night': 'usiku mwema',
        'my name is': 'jina langu ni',
        'how much': 'ni pesa ngapi',
        'water': 'majimaji',
        'food': 'chakula',
        'help': 'usaidizi',
        'toilet': 'choo'
      },
      // Swahili to English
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
        'ninahitaji usaidizi': 'i need help',
        'pardon': 'excuse me',
        'niko sawa': 'i am fine',
        'najisikia furaha kukuona': 'nice to meet you',
        'habari za asubuhi': 'good morning',
        'habari za jioni': 'good evening',
        'usiku mwema': 'good night',
        'jina langu ni': 'my name is',
        'ni pesa ngapi': 'how much',
        'majimaji': 'water',
        'chakula': 'food',
        'usaidizi': 'help',
        'choo': 'toilet'
      },
      // English to Kinyarwanda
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
        'i need help': 'nkena ushelp',
        'excuse me': 'nkwirukira',
        'i am fine': 'neza nne',
        'nice to meet you': 'meza kumenya',
        'good morning': 'muraho habwa',
        'good evening': 'mwebwe mubasha',
        'good night': 'muneza bwanjye',
        'my name is': 'izina ryangu ni',
        'how much': 'nihehe',
        'water': 'amazi',
        'food': 'ibitero',
        'help': 'gufasha',
        'toilet': 'turere'
      },
      // Kinyarwanda to English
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
        'nkena ushelp': 'i need help',
        'nkwirukira': 'excuse me',
        'neza nne': 'i am fine',
        'meza kumenya': 'nice to meet you',
        'muraho habwa': 'good morning',
        'mwebwe mubasha': 'good evening',
        'muneza bwanjye': 'good night',
        'izina ryangu ni': 'my name is',
        'nihehe': 'how much',
        'amazi': 'water',
        'ibitero': 'food',
        'gufasha': 'help',
        'turere': 'toilet'
      }
    };
    
    // Add reverse mappings automatically
    this.addReverseMappings();
  }

  /**
   * Add reverse mappings for bidirectional translation
   */
  addReverseMappings() {
    for (const [langPair, mappings] of Object.entries(this.translationMap)) {
      const [source, target] = langPair.split('-');
      const reverseLangPair = `${target}-${source}`;
      
      if (!this.translationMap[reverseLangPair]) {
        this.translationMap[reverseLangPair] = {};
      }
      
      for (const [key, value] of Object.entries(mappings)) {
        if (!this.translationMap[reverseLangPair][value]) {
          this.translationMap[reverseLangPair][value] = key;
        }
      }
    }
  }

  /**
   * Translate text using the predefined mappings
   */
  async translate(text, sourceLang, targetLang) {
    const langPair = `${sourceLang}-${targetLang}`;
    const lowerText = text.toLowerCase().trim();
    
    // Check if exact phrase exists in translation map
    if (this.translationMap[langPair] && this.translationMap[langPair][lowerText]) {
      return this.translationMap[langPair][lowerText];
    }
    
    // For more complex sentences, try to translate word by word
    if (text.includes(' ')) {
      return this.translateSentence(text, langPair);
    }
    
    // If no direct translation, return a placeholder with note
    return `[${text}] (Translation not available offline)`;
  }

  /**
   * Basic sentence translation by breaking into words
   */
  translateSentence(sentence, langPair) {
    const words = sentence.toLowerCase().split(/\s+/);
    const translatedWords = [];
    let hasTranslation = false;
    let untranslatedCount = 0;

    for (const word of words) {
      const cleanWord = word.replace(/[^\w]/gi, ''); // Remove punctuation

      if (this.translationMap[langPair] && this.translationMap[langPair][cleanWord]) {
        translatedWords.push(this.translationMap[langPair][cleanWord]);
        hasTranslation = true;
      } else if (this.translationMap[langPair]) {
        // Try fuzzy matching for words without exact matches
        const fuzzyMatches = this.findFuzzyMatches(cleanWord, langPair);
        if (fuzzyMatches.length > 0) {
          translatedWords.push(fuzzyMatches[0]); // Use fuzzy match without asterisk
          hasTranslation = true;
        } else {
          translatedWords.push(word); // Keep original word as-is
          untranslatedCount++;
        }
      } else {
        translatedWords.push(word); // Keep original word if no translation map
        untranslatedCount++;
      }
    }

    const result = translatedWords.join(' ');

    // If no meaningful translations were found, return a helpful message
    if (!hasTranslation) {
      return `[${sentence}] (No offline translation available)`;
    }

    // If more than half the words are untranslated, provide a note
    if (untranslatedCount > words.length / 2) {
      return `${result} [Some words may not be translated]`;
    }

    return result;
  }

  /**
   * Get supported language pairs
   */
  getSupportedLanguagePairs() {
    return Object.keys(this.translationMap);
  }

  /**
   * Find fuzzy matches for words that are similar
   */
  findFuzzyMatches(word, langPair) {
    if (!this.translationMap[langPair]) return [];

    const matches = [];
    const maxDistance = 2; // Maximum edit distance

    for (const [key, value] of Object.entries(this.translationMap[langPair])) {
      const distance = this.levenshteinDistance(word, key);
      if (distance <= maxDistance) {
        matches.push({ word: key, translation: value, distance });
      }
    }

    // Sort by distance (closest matches first)
    matches.sort((a, b) => a.distance - b.distance);

    return matches.slice(0, 3).map(match => match.translation); // Return top 3 matches
  }

  /**
   * Calculate Levenshtein distance between two strings
   */
  levenshteinDistance(str1, str2) {
    const matrix = [];

    for (let i = 0; i <= str2.length; i++) {
      matrix[i] = [i];
    }

    for (let j = 0; j <= str1.length; j++) {
      matrix[0][j] = j;
    }

    for (let i = 1; i <= str2.length; i++) {
      for (let j = 1; j <= str1.length; j++) {
        if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1, // substitution
            matrix[i][j - 1] + 1,     // insertion
            matrix[i - 1][j] + 1      // deletion
          );
        }
      }
    }

    return matrix[str2.length][str1.length];
  }

  /**
   * Check if a language pair is supported
   */
  isLanguagePairSupported(sourceLang, targetLang) {
    return this.translationMap[`${sourceLang}-${targetLang}`] !== undefined;
  }
}

// Export singleton instance
export default new SimpleTranslationService();