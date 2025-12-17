/**
 * Example Implementation: Using the Offline Translation Service
 * 
 * This file demonstrates how to properly integrate and use the offline translation
 * service in your Expo application.
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  FlatList
} from 'react-native';
import TranslationService from './src/services/TranslationService';
import { modelManager } from './src/utils/ModelManager';
import AppConfig from './src/config/AppConfig';

const TranslationExample = () => {
  const [inputText, setInputText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [sourceLang, setSourceLang] = useState('en');
  const [targetLang, setTargetLang] = useState('fr');
  const [isLoading, setIsLoading] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [supportedLanguages, setSupportedLanguages] = useState({});
  const [translationHistory, setTranslationHistory] = useState([]);

  // Initialize the translation service
  useEffect(() => {
    initializeTranslationService();
  }, []);

  const initializeTranslationService = async () => {
    try {
      // Initialize model manager first
      await modelManager.initialize();
      
      // Initialize translation service
      await TranslationService.initialize();
      
      // Get supported languages
      setSupportedLanguages(TranslationService.getSupportedLanguages());
      setIsInitialized(true);
      
      console.log('Translation service initialized successfully');
    } catch (error) {
      console.error('Error initializing translation service:', error);
      Alert.alert(
        'Initialization Error', 
        'Failed to initialize translation service. Some features may not work.'
      );
    }
  };

  const handleTranslate = useCallback(async () => {
    if (!inputText.trim()) {
      Alert.alert('Input Required', 'Please enter text to translate');
      return;
    }

    setIsLoading(true);
    try {
      const result = await TranslationService.translate(
        inputText,
        sourceLang,
        targetLang
      );

      setTranslatedText(result);

      // Add to translation history
      const newTranslation = {
        id: Date.now().toString(),
        sourceText: inputText,
        translatedText: result,
        sourceLang,
        targetLang,
        timestamp: new Date().toISOString()
      };

      setTranslationHistory(prev => [newTranslation, ...prev.slice(0, 9)]); // Keep last 10
    } catch (error) {
      console.error('Translation error:', error);
      Alert.alert('Translation Failed', error.message);
    } finally {
      setIsLoading(false);
    }
  }, [inputText, sourceLang, targetLang]);

  const swapLanguages = () => {
    setSourceLang(targetLang);
    setTargetLang(sourceLang);
    
    // Swap text if needed
    setInputText(translatedText);
    setTranslatedText(inputText);
  };

  const clearText = () => {
    setInputText('');
    setTranslatedText('');
  };

  const selectLanguage = (langCode) => {
    // Prevent selecting the same language for both
    if (langCode === sourceLang && langCode === targetLang) {
      return;
    }

    // Toggle between source and target if same language is selected
    if (sourceLang === langCode) {
      setSourceLang(targetLang);
      setTargetLang(langCode);
    } else if (targetLang === langCode) {
      setTargetLang(sourceLang);
      setSourceLang(langCode);
    } else {
      // Simple set as target
      setTargetLang(langCode);
    }
  };

  const renderLanguageButton = ({ item }) => {
    const [code, name] = item;
    const isSelected = code === sourceLang || code === targetLang;
    
    return (
      <TouchableOpacity
        style={[
          styles.langButton,
          isSelected && styles.selectedLangButton
        ]}
        onPress={() => selectLanguage(code)}
      >
        <Text style={[
          styles.langButtonText,
          isSelected && styles.selectedLangButtonText
        ]}>
          {name}
        </Text>
      </TouchableOpacity>
    );
  };

  if (!isInitialized) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Initializing translation services...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Offline Translation Example</Text>
      
      {/* Language Selection */}
      <View style={styles.languageSelector}>
        <View style={styles.langColumn}>
          <Text style={styles.langLabel}>From:</Text>
          <Text style={styles.selectedLang}>
            {supportedLanguages[sourceLang] || sourceLang}
          </Text>
        </View>
        
        <TouchableOpacity style={styles.swapButton} onPress={swapLanguages}>
          <Text style={styles.swapText}>⇄</Text>
        </TouchableOpacity>
        
        <View style={styles.langColumn}>
          <Text style={styles.langLabel}>To:</Text>
          <Text style={styles.selectedLang}>
            {supportedLanguages[targetLang] || targetLang}
          </Text>
        </View>
      </View>

      {/* Language Buttons */}
      <FlatList
        data={Object.entries(supportedLanguages)}
        renderItem={renderLanguageButton}
        horizontal
        keyExtractor={([code]) => code}
        contentContainerStyle={styles.langList}
      />

      {/* Input Section */}
      <View style={styles.inputSection}>
        <Text style={styles.sectionLabel}>Input Text:</Text>
        <TextInput
          style={styles.input}
          value={inputText}
          onChangeText={setInputText}
          placeholder={`Enter text in ${supportedLanguages[sourceLang] || sourceLang}...`}
          multiline
          textAlignVertical="top"
        />
        <TouchableOpacity style={styles.clearButton} onPress={clearText}>
          <Text style={styles.clearButtonText}>Clear</Text>
        </TouchableOpacity>
      </View>

      {/* Output Section */}
      <View style={styles.outputSection}>
        <Text style={styles.sectionLabel}>Translation:</Text>
        <View style={styles.output}>
          {translatedText ? (
            <Text style={styles.outputText}>{translatedText}</Text>
          ) : (
            <Text style={styles.placeholderText}>Translation will appear here</Text>
          )}
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.translateButton, isLoading && styles.disabledButton]}
          onPress={handleTranslate}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Translate</Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Model Info */}
      <View style={styles.infoSection}>
        <Text style={styles.infoText}>
          Offline: {TranslationService.isOfflineSupported(sourceLang, targetLang) ? 'Yes' : 'No'}
        </Text>
        <Text style={styles.infoText}>
          Storage: {(modelManager.getApproximateModelSize(`${sourceLang}-${targetLang}`) / (1024*1024)).toFixed(1)} MB
        </Text>
      </View>

      {/* Translation History */}
      {translationHistory.length > 0 && (
        <View style={styles.historySection}>
          <Text style={styles.historyTitle}>Recent Translations:</Text>
          {translationHistory.slice(0, 3).map((item, index) => (
            <View key={item.id} style={styles.historyItem}>
              <Text style={styles.historySource}>{item.sourceText}</Text>
              <Text style={styles.historyArrow}>→</Text>
              <Text style={styles.historyTarget}>{item.translatedText}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#333',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  languageSelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingHorizontal: 10,
  },
  langColumn: {
    alignItems: 'center',
    flex: 1,
  },
  langLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  selectedLang: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  swapButton: {
    backgroundColor: '#007AFF',
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 10,
  },
  swapText: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
  langList: {
    paddingVertical: 10,
  },
  langButton: {
    backgroundColor: '#e0e0e0',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 10,
  },
  selectedLangButton: {
    backgroundColor: '#007AFF',
  },
  langButtonText: {
    color: '#333',
    fontSize: 14,
  },
  selectedLangButtonText: {
    color: 'white',
  },
  inputSection: {
    marginBottom: 20,
  },
  sectionLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    minHeight: 100,
    backgroundColor: 'white',
  },
  clearButton: {
    alignSelf: 'flex-end',
    marginTop: 8,
    padding: 8,
  },
  clearButtonText: {
    color: '#FF3B30',
    fontSize: 14,
  },
  outputSection: {
    marginBottom: 20,
  },
  output: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    minHeight: 100,
    backgroundColor: 'white',
  },
  outputText: {
    fontSize: 16,
    lineHeight: 22,
  },
  placeholderText: {
    fontSize: 16,
    color: '#999',
    fontStyle: 'italic',
  },
  buttonContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  translateButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
    minWidth: 120,
  },
  disabledButton: {
    backgroundColor: '#ccc',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  infoSection: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
    padding: 10,
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
  },
  historySection: {
    marginTop: 20,
  },
  historyTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
    color: '#333',
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  historySource: {
    flex: 1,
    fontSize: 14,
    color: '#333',
  },
  historyArrow: {
    marginHorizontal: 8,
    color: '#007AFF',
    fontWeight: 'bold',
  },
  historyTarget: {
    flex: 1,
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '600',
  },
});

export default TranslationExample;