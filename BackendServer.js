// Node.js Backend for Translation Fallback
// This would be deployed separately from the mobile app

const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});

app.use('/api/', limiter);

// Mock translation function (in reality, you'd connect to a real translation API)
async function performTranslation(text, sourceLang, targetLang) {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 500));
  
  // This is a mock translation - in reality you would connect to Google Translate API,
  // Azure Translator API, or similar
  const mockTranslations = {
    'en-fr': {
      'hello': 'bonjour',
      'goodbye': 'au revoir',
      'thank you': 'merci',
      'please': 's\'il vous plaît'
    },
    'fr-en': {
      'bonjour': 'hello',
      'au revoir': 'goodbye',
      'merci': 'thank you',
      's\'il vous plaît': 'please'
    },
    'en-sw': {
      'hello': 'habari',
      'goodbye': 'kwaheri',
      'thank you': 'asante',
      'please': 'tafadhali'
    },
    'sw-en': {
      'habari': 'hello',
      'kwaheri': 'goodbye',
      'asante': 'thank you',
      'tafadhali': 'please'
    },
    'en-rw': {
      'hello': 'muraho',
      'goodbye': 'murakaza neza',
      'thank you': 'uruhashimye',
      'please': 'nimba'
    },
    'rw-en': {
      'muraho': 'hello',
      'murakaza neza': 'goodbye',
      'uruhashimye': 'thank you',
      'nimba': 'please'
    }
  };

  const langPair = `${sourceLang}-${targetLang}`;
  const translations = mockTranslations[langPair];
  
  if (translations) {
    // Find translation for the text (case-insensitive)
    const lowerText = text.toLowerCase().trim();
    const translation = translations[lowerText];
    
    if (translation) {
      return translation;
    }
  }
  
  // Return original text if no translation found (simulating API failure)
  return text;
}

// Translation endpoint
app.post('/api/translate', async (req, res) => {
  try {
    const { text, sourceLang, targetLang } = req.body;
    
    // Validate inputs
    if (!text || typeof text !== 'string' || text.trim() === '') {
      return res.status(400).json({ error: 'Text is required and must be a non-empty string' });
    }
    
    if (!sourceLang || !targetLang) {
      return res.status(400).json({ error: 'Both source and target languages are required' });
    }

    // Validate language codes (simple validation)
    const supportedLanguages = ['en', 'fr', 'sw', 'rw'];
    if (!supportedLanguages.includes(sourceLang) || !supportedLanguages.includes(targetLang)) {
      return res.status(400).json({ error: 'Unsupported language code' });
    }

    // Perform translation
    const translatedText = await performTranslation(text, sourceLang, targetLang);
    
    res.json({
      success: true,
      originalText: text,
      translatedText: translatedText,
      sourceLang,
      targetLang,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('Translation error:', error);
    res.status(500).json({ 
      error: 'Translation failed',
      message: error.message 
    });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    service: 'Translation API'
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    error: 'Something went wrong!',
    message: err.message 
  });
});

// Handle 404
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.listen(PORT, () => {
  console.log(`Translation fallback server running on port ${PORT}`);
  console.log(`Health check available at http://localhost:${PORT}/health`);
});

module.exports = app;