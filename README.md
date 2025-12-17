# Offline Translation App

A React Native Expo application that provides offline translation support for English ↔ French ↔ Swahili ↔ Kinyarwanda using Google ML Kit and HuggingFace ONNX models.

## Features

- Offline translation for multiple African languages
- Google ML Kit for English ↔ French and English ↔ Swahili translation
- HuggingFace ONNX models for English ↔ Kinyarwanda translation
- Fallback to Node.js backend when offline models fail
- Efficient model caching and management
- Optimized for mobile performance with memory and battery optimization

## Prerequisites

- Node.js 16+
- Expo CLI or EAS CLI
- Android Studio (for Android) or Xcode (for iOS)
- Python 3.7+ (for model conversion)
- For ML Kit: Bare workflow with native modules

## Architecture Overview

```
Mobile App
├── TranslationService.js (Main translation logic)
├── ONNXTranslationService.js (ONNX model handling)
├── TranslationScreen.js (UI component)
├── ModelManager.js (Handles model downloads/caching)
├── ModelOptimizer.js (Optimization utilities)
├── MobileOptimization.js (Mobile-specific optimizations)
├── AppConfig.js (Configuration)
├── components/ (UI components)
├── services/ (Business logic services)
├── utils/ (Utility functions)
└── BackendServer.js (Fallback API server)

Models:
- ML Kit: En↔Fr, En↔Sw (Offline packs)
- ONNX: En↔Rw (Custom HuggingFace model)
```

## Complete Setup Instructions

### 1. Project Setup

```bash
# Create the project
npx create-expo-app offline-translation-app --template
cd offline-translation-app

# Install core dependencies
npm install

# Install required packages for translation functionality
npm install @react-native-firebase/app @react-native-firebase/mlkit-translate
npm install onnxruntime-react-native
npm install react-native-fs
npm install expo-file-system expo-constants expo-network

# For development workflow
npm install --save-dev babel-plugin-module-resolver
```

### 2. Expo Bare Workflow Configuration

Since ML Kit requires native modules, you'll need to use Expo's bare workflow:

```bash
# Eject to bare workflow (if starting with managed workflow)
npx expo prebuild --platform all
# or
npx expo run:android  # This will automatically set up native projects
npx expo run:ios      # This will automatically set up native projects
```

#### Android Configuration

Update `android/app/build.gradle`:

```gradle
dependencies {
  implementation platform('com.google.firebase:firebase-bom:32.7.0')
  implementation 'com.google.firebase:firebase-mlkit-translate'

  // Other dependencies...
}
```

Add language model configuration in `android/app/src/main/res/values/strings.xml`:
```xml
<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string-array name="firebase_mlkitsdk_language_models">
        <item>en</item>
        <item>fr</item>
        <item>sw</item>
    </string-array>
</resources>
```

#### iOS Configuration

Add to `ios/Podfile`:
```ruby
pod 'Firebase/MLKitTranslate'
```

Then run:
```bash
cd ios && pod install && cd ..
```

### 3. Converting HuggingFace Models to ONNX for Kinyarwanda

For Kinyarwanda translation, convert a HuggingFace model to ONNX format:

```bash
pip install transformers torch onnx onnxruntime optimum
```

Create a conversion script `convert_model.py`:

```python
from transformers import AutoTokenizer, AutoModelForSeq2SeqLM
import torch
import os

def convert_to_onnx():
    # Load the model and tokenizer
    model_name = "Helsinki-NLP/opus-mt-en-rw"  # English to Kinyarwanda
    tokenizer = AutoTokenizer.from_pretrained(model_name)
    model = AutoModelForSeq2SeqLM.from_pretrained(model_name)

    # Set model to evaluation mode
    model.eval()

    # Prepare example input
    text = "Hello world"
    inputs = tokenizer(text, return_tensors="pt", padding=True, truncation=True, max_length=512)

    # Define input names and output names
    input_names = ['input_ids', 'attention_mask']
    output_names = ['output']

    # Export to ONNX
    torch.onnx.export(
        model,
        (inputs['input_ids'], inputs['attention_mask']),
        "kinyarwanda_translation.onnx",
        export_params=True,
        opset_version=13,  # Higher opset for better compatibility
        input_names=input_names,
        output_names=output_names,
        dynamic_axes={
            'input_ids': {0: 'batch_size', 1: 'sequence'},
            'attention_mask': {0: 'batch_size', 1: 'sequence'},
            'output': {0: 'batch_size', 1: 'sequence'}
        }
    )

    print("ONNX model saved as kinyarwanda_translation.onnx")

def quantize_model():
    """Optional: Quantize the model for better mobile performance"""
    from optimum.onnxruntime import ORTQuantizer
    from transformers import AutoConfig, AutoTokenizer

    model_name = "Helsinki-NLP/opus-mt-en-rw"
    tokenizer = AutoTokenizer.from_pretrained(model_name)

    # Save tokenizer
    tokenizer.save_pretrained("./onnx_model/")

    # Quantize model
    quantizer = ORTQuantizer.from_pretrained(model_name)
    quantized_model_path = quantizer.quantize(
        save_dir="./onnx_model_quantized/",
        quantization_config=QuantizationConfig(
            is_static=False,
            format=QuantizationFormat.QDQ,
            mode=QuantizationMode.IntegerOps,
        )
    )
    print("Quantized model saved to ./onnx_model_quantized/")

if __name__ == "__main__":
    convert_to_onnx()
    # Uncomment the next line to also quantize the model
    # quantize_model()
```

Run the conversion:
```bash
python convert_model.py
```

### 4. Model Optimization for Mobile

Use the HuggingFace Optimum library for model optimization:

```bash
pip install optimum[onnxruntime]
```

Example optimization script:

```python
from optimum.onnxruntime import ORTOptimizer
from transformers import AutoTokenizer, AutoConfig

def optimize_model():
    model_name = "Helsinki-NLP/opus-mt-en-rw"

    # Initialize the optimizer
    optimizer = ORTOptimizer.from_pretrained(model_name)

    # Define optimization configuration
    optimization_config = OptimizationConfig(
        optimization_level=2,  # Enable all optimizations
        optimize_with_onnxruntime_only=True,
        optimize_for_gpu=False,  # Optimize for CPU on mobile
    )

    # Apply optimizations
    optimizer.optimize(
        optimization_config=optimization_config,
        save_dir="./optimized_model/",
    )

    print("Optimized model saved to ./optimized_model/")

if __name__ == "__main__":
    optimize_model()
```

### 5. Integrate ONNX Runtime in React Native

Add ONNX Runtime setup for React Native:

1. The `assets/models/` directory currently exists but is empty. You need to add your ONNX models before building the app:

   ```
   assets/
   └── models/
       ├── en-fr-model.onnx      # English to French (embedded)
       ├── fr-en-model.onnx      # French to English (embedded)
       ├── en-sw-model.onnx      # English to Swahili (embedded)
       ├── sw-en-model.onnx      # Swahili to English (embedded)
       ├── en-rw-model.onnx      # English to Kinyarwanda (embedded)
       └── rw-en-model.onnx      # Kinyarwanda to English (embedded)
   ```

   **IMPORTANT**: The models must be added before building the app for offline functionality. See section 7 for instructions on creating these models.

2. The app will automatically detect and use embedded models first, then fall back to downloaded models if embedded ones aren't available.

3. For Android, update `android/app/src/main/AndroidManifest.xml`:
   ```xml
   <uses-permission android:name="android.permission.INTERNET" />
   <uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" />
   ```

### 7. Offline Model Integration

For a completely offline experience, models must be embedded in the app bundle. Follow these steps:

1. Convert your HuggingFace models to ONNX format using the guide in `ModelConversionGuide.md`

2. Quantize the models for mobile use to reduce size:
   ```bash
   python -m onnxruntime.quantization.preprocess --input kinyarwanda_model.onnx --output kinyarwanda_quantized.onnx
   ```

3. Rename the models to match the expected naming convention:
   - `en-fr-model.onnx` for English-French
   - `fr-en-model.onnx` for French-English
   - `en-sw-model.onnx` for English-Swahili
   - `sw-en-model.onnx` for Swahili-English
   - `en-rw-model.onnx` for English-Kinyarwanda
   - `rw-en-model.onnx` for Kinyarwanda-English

4. Place these models in the `assets/models/` directory

5. Update `app.config.js` to ensure models are included in the bundle:
   ```javascript
   assetBundlePatterns: [
     "**/*",
     "assets/models/**/*"  // Include model files in the bundle
   ],
   ```

6. The `EmbeddedModelManager.js` will automatically detect and use these embedded models for offline translation without requiring downloads.

### 8. Running the Application

```bash
# Install dependencies
npm install

# For development on Android
npx expo run:android

# For development on iOS
npx expo run:ios

# For web (limited functionality without native modules)
npx expo start --web
```

### 7. Node.js Backend Setup

Create the fallback translation server:

```bash
# Create backend directory
mkdir backend && cd backend

# Initialize Node.js project
npm init -y
npm install express cors axios express-rate-limit
```

Create `server.js`:

```javascript
// backend/server.js
const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const axios = require('axios');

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

    // In production, connect to a real translation API (Google, Azure, etc.)
    // For this example, we'll return a mock response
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

    let translatedText = text; // Default to original text

    if (translations) {
      // Simple word matching (in real implementation, use proper NLP)
      translatedText = text.toLowerCase().split(' ')
        .map(word => translations[word] || word)
        .join(' ');
    }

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
```

Start the backend server:
```bash
cd backend
node server.js
```

### 8. Key Components and Usage

#### TranslationService Usage Example
```javascript
import TranslationService from './src/services/TranslationService';

// Initialize the service (do this once when app starts)
await TranslationService.initialize();

// Translate text
const result = await TranslationService.translate(
  "Hello, how are you?",
  "en", // source language
  "fr"  // target language
);

console.log("Translation:", result);
```

#### Model Management Example
```javascript
import { modelManager } from './src/utils/ModelManager';

// Initialize model manager
await modelManager.initialize();

// Download a model
const modelPath = await modelManager.downloadModel('en-rw');

// Check storage
const storageInfo = await modelManager.getStorageInfo();
console.log(`Free space: ${storageInfo.freeSpace} bytes`);
```

## Code Structure

The app follows this structure:

```
src/
├── components/           # UI Components
│   └── TranslationScreen.js
├── services/             # Core Services
│   ├── TranslationService.js     # Main translation logic
│   └── ONNXTranslationService.js # ONNX model handling
├── utils/                # Utility Functions
│   ├── ModelManager.js           # Model download/cache management
│   ├── ModelOptimizer.js         # Model optimization utilities
│   └── MobileOptimization.js     # Mobile-specific optimizations
└── config/               # Configuration
    └── AppConfig.js
```

## Key Classes

### TranslationService
Main service handling translation logic, supporting both ML Kit and ONNX models with fallback.

### ONNXTranslationService
Dedicated service for handling ONNX model-based translations (Kinyarwanda).

### ModelManager
Handles downloading, caching, and managing translation models with storage optimization.

### MobileOptimization
Contains utilities for mobile-specific optimizations including memory management and battery optimization.

## Error Handling

The app implements comprehensive error handling:

- Model loading failures
- Translation timeouts
- Network connectivity issues
- Insufficient device storage
- Unsupported language pairs
- Invalid model formats

## Performance Optimization

- Model quantization to reduce size and improve speed
- Smart caching to minimize downloads
- Memory-efficient processing with configurable performance modes
- Battery-aware processing
- Background model updates
- Low-memory mode for constrained devices

## Deployment

### For Production:

1. **Model Optimization**:
   ```bash
   # Quantize all models
   python optimize_models.py --quantize --output-dir prod-models/
   ```

2. **Build the App**:
   ```bash
   # For Android
   eas build --platform android --profile production

   # For iOS
   eas build --platform ios --profile production
   ```

3. **Analytics & Monitoring**:
   - Implement error reporting using Sentry or similar
   - Add usage analytics with Amplitude or Google Analytics
   - Set up crash reporting

4. **Model Distribution**:
   - Host models on a CDN for faster downloads
   - Implement model delta updates for efficient updates
   - Use compression to reduce download sizes

### Production Configuration (`app.config.js`):
```javascript
export default ({ config }) => ({
  ...config,
  plugins: [
    [
      "expo-build-properties",
      {
        android: {
          compileSdkVersion: 34,
          targetSdkVersion: 34,
          buildToolsVersion: "34.0.0"
        },
        ios: {
          deploymentTarget: "13.0"
        }
      }
    ]
  ]
});
```

## Troubleshooting

### Common Issues:

1. **"Could not find @react-native-firebase/mlkit-translate"**:
   - Ensure you're using bare workflow
   - Run `pod install` in the iOS directory

2. **ONNX model fails to load**:
   - Check if the model is in the correct format
   - Verify the model path in your app
   - Check device memory constraints

3. **Model download fails**:
   - Verify internet connectivity
   - Ensure sufficient storage space
   - Check model URL validity

4. **Translation quality is poor**:
   - Fine-tune your models for your specific use case
   - Consider using domain-specific models
   - Implement post-processing for better output

### Performance Debugging:
- Use React Native Performance Monitor
- Monitor memory usage with Flipper
- Profile model loading and inference times

## Future Enhancements

- Support for additional African languages
- Speech-to-text and text-to-speech capabilities
- Offline speech recognition
- Collaborative model improvement through federated learning
- Image translation (OCR + translation)
- Phrasebook functionality with offline storage
- Translation history with cloud sync
- Custom terminology support for organizations

## License

This project is available for educational and research purposes. For commercial use, please ensure compliance with all model licenses and dependencies.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

---

**Author**: AI Assistant
**Version**: 1.0
**Last Updated**: December 2025