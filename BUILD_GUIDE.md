# Complete Build and Deployment Guide

This guide provides step-by-step instructions to build and deploy your offline translation app.

## Prerequisites

- Node.js 16+ installed
- Expo CLI: `npm install -g @expo/cli`
- EAS CLI: `npm install -g eas-cli`
- For native modules (ML Kit): Android Studio/Xcode
- Python 3.7+ for model conversion

## Step 1: Install Dependencies

```bash
cd offline
npm install
```

## Step 2: Add Your Translation Models

Place your ONNX models in the `assets/models/` directory:

```
assets/models/
├── en-fr-model.onnx      # English to French
├── fr-en-model.onnx      # French to English
├── en-sw-model.onnx      # English to Swahili
├── sw-en-model.onnx      # Swahili to English
├── en-rw-model.onnx      # English to Kinyarwanda
└── rw-en-model.onnx      # Kinyarwanda to English
```

## Step 3: Configure for Bare Workflow (ML Kit Support)

If you want to use Google ML Kit for offline translation of English, French, and Swahili:

```bash
npx expo install expo-dev-client
npx expo run:android  # This will set up native projects
# or
npx expo run:ios
```

Update your configuration files:

For Android in `android/app/src/main/res/values/strings.xml`:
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

For iOS, ensure the Firebase ML Kit pod is added in `ios/Podfile`:
```ruby
pod 'Firebase/MLKitTranslate'
```

## Step 4: Build the App

### For Android:
```bash
eas build --platform android --profile preview
```

### For iOS:
```bash
eas build --platform ios --profile preview
```

## Step 5: Run in Development

### For Development (with Metro bundler):
```bash
# Android
npx expo start --android

# iOS
npx expo start --ios

# Web
npx expo start --web
```

## Step 6: Production Deployment

### Create EAS build profile (eas.json):
```json
{
  "cli": {
    "version": ">= 7.0.0"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal",
      "ios": {
        "resourceClass": "m1-medium"
      }
    },
    "preview": {
      "distribution": "internal",
      "ios": {
        "resourceClass": "m1-medium"
      },
      "android": {
        "buildType": "apk"
      }
    },
    "production": {
      "ios": {
        "resourceClass": "m1-medium"
      }
    }
  }
}
```

### Build for Production:
```bash
eas build --platform android --profile production
eas build --platform ios --profile production
```

## Step 7: Model Preparation for Offline Use

To properly prepare your models for offline use:

1. **Convert HuggingFace Models to ONNX**:
   ```bash
   pip install transformers torch onnx optimum
   
   # Use the conversion script from ModelConversionGuide.md
   python convert_models.py
   ```

2. **Quantize Models for Mobile**:
   ```bash
   pip install onnxruntime-tools
   
   python -c "
   from onnxruntime.quantization import quantize_dynamic, QuantType
   quantize_dynamic(
       model_input='model.onnx',
       model_output='model_quantized.onnx',
       per_channel=True,
       reduce_range=True,
       weight_type=QuantType.QUInt8
   )
   "
   ```

3. **Verify Model Size**:
   Keep each model under 100MB for best performance. For larger models, consider using quantization or distillation techniques.

## Important Notes

1. **Model Bundling**: Models in the `assets/models/` directory will be bundled with your app, making them available offline without network download.

2. **Storage Considerations**: Larger models will increase your app size significantly. For a leaner app, consider downloading models after first launch when connected to WiFi.

3. **ML Kit vs ONNX**: 
   - ML Kit (English, French, Swahili): Requires bare workflow, provides good offline performance
   - ONNX (Kinyarwanda): More flexible, works in both managed and bare workflows

4. **Performance**: Test your app on target devices to ensure translation performance meets your requirements.

## Testing Offline Functionality

1. Disable network connection on your device
2. Launch the app
3. Select languages with embedded models
4. Verify translations work without internet connection
5. Test all supported language pairs

## Troubleshooting

### Common Issues:

1. **"Model not found" errors**: Verify model files are in `assets/models/` and properly named.

2. **Large app size**: Consider quantizing your models or using a download-after-install approach for large models.

3. **ML Kit not working**: Ensure you're using the bare workflow with proper Firebase configuration.

4. **Memory issues**: Monitor model sizes and consider using INT8 quantized models for mobile.

### Optimizing Performance:

- Use quantized models (INT8) to reduce size and improve speed
- Implement proper caching for repeated translations
- Monitor memory usage during translation operations
- Test on various device configurations

## Deployment Checklist

- [ ] Models are properly converted to ONNX format
- [ ] Models are quantized for mobile use
- [ ] Models are in `assets/models/` directory
- [ ] App configuration includes models in asset bundle
- [ ] Dependencies are properly installed
- [ ] ML Kit configuration is set up for bare workflow (if used)
- [ ] App builds successfully for target platforms
- [ ] Offline functionality tested without network connection

## Maintenance

- Update models regularly for improved translation quality
- Monitor app size and performance metrics
- Add support for additional languages as needed
- Implement model update mechanisms for deployed apps

Your offline translation app is now ready to be built and deployed with full offline functionality for English, French, Swahili, and Kinyarwanda!