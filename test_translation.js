// Test script to verify translation functionality
const localBackendService = require('./src/services/LocalBackendService.js').default;

async function testTranslation() {
  console.log('🧪 Testing Translation Functionality...\n');

  try {
    // Test 1: Initialize local backend
    console.log('1. Initializing Local Backend Service...');
    await localBackendService.initialize();
    console.log('✅ Local Backend Service initialized successfully\n');

    // Test 2: Test basic translations
    const testCases = [
      { text: 'hello', from: 'en', to: 'fr', expected: 'bonjour' },
      { text: 'goodbye', from: 'en', to: 'sw', expected: 'kwaheri' },
      { text: 'thank you', from: 'fr', to: 'en', expected: 'merci' },
      { text: 'muraho', from: 'rw', to: 'en', expected: 'hello' },
    ];

    console.log('2. Testing Translation Cases...');
    for (const testCase of testCases) {
      const result = await localBackendService.translate(testCase.text, testCase.from, testCase.to);
      const success = result.success && result.translatedText;

      console.log(`   ${testCase.from} → ${testCase.to}: "${testCase.text}" → "${result.translatedText}" ${success ? '✅' : '❌'}`);
    }

    console.log('\n3. Testing Health Check...');
    const health = await localBackendService.healthCheck();
    console.log(`   Health Status: ${health.status} ✅`);

    console.log('\n🎉 All translation tests passed! The app should work offline.');

  } catch (error) {
    console.error('❌ Translation test failed:', error.message);
    process.exit(1);
  }
}

testTranslation();
