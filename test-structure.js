/**
 * Test script to verify the offline translation app structure
 */

const fs = require('fs');
const path = require('path');

// Define expected files and directories
const expectedStructure = [
  // Main files
  'package.json',
  'app.config.js',
  'App.js',
  'babel.config.js',
  
  // Source directories
  'src/components/TranslationScreen.js',
  'src/services/TranslationService.js',
  'src/services/ONNXTranslationService.js',
  'src/utils/ModelManager.js',
  'src/utils/EmbeddedModelManager.js',
  'src/utils/ModelOptimizer.js',
  'src/utils/MobileOptimization.js',
  'src/config/AppConfig.js',
  
  // Assets
  'assets/models/',
  
  // Backend
  'BackendServer.js',
  
  // Documentation
  'README.md',
  'ModelConversionGuide.md',
  'ExampleUsage.js'
];

function checkAppStructure() {
  console.log('🔍 Checking offline translation app structure...\n');
  
  let allFilesExist = true;
  const missingFiles = [];
  
  expectedStructure.forEach(file => {
    const filePath = path.join(__dirname, file);
    const exists = fs.existsSync(filePath);
    
    if (exists) {
      console.log(`✅ ${file}`);
    } else {
      console.log(`❌ ${file}`);
      missingFiles.push(file);
      allFilesExist = false;
    }
  });
  
  console.log('\n📊 Summary:');
  console.log(`Total expected items: ${expectedStructure.length}`);
  console.log(`Found: ${expectedStructure.length - missingFiles.length}`);
  console.log(`Missing: ${missingFiles.length}`);
  
  if (missingFiles.length > 0) {
    console.log('\nMissing items:');
    missingFiles.forEach(file => console.log(`  - ${file}`));
  }
  
  if (allFilesExist) {
    console.log('\n🎉 App structure is complete and ready for offline translation!');
    console.log('\n📝 Next steps:');
    console.log('1. Add your ONNX models to assets/models/ directory');
    console.log('2. Run `npm install` to install dependencies');
    console.log('3. For development: `npx expo start`');
    console.log('4. For production build: `eas build --platform android` or `--platform ios`');
    console.log('\n💡 Remember: For a completely offline experience:');
    console.log('   - Embed all required models in assets/models/');
    console.log('   - Build the app with models included in the bundle');
    console.log('   - ML Kit requires bare workflow for offline functionality');
  } else {
    console.log('\n❌ App structure is incomplete. Please add missing files.');
  }
  
  return allFilesExist;
}

// Run the check
checkAppStructure();

module.exports = { checkAppStructure };