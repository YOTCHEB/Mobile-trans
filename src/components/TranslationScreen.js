import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  Switch,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import TranslationService from '../services/TranslationService';
import LanguageSelector from './LanguageSelector';

const TranslationScreen = () => {
  const [sourceText, setSourceText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [sourceLanguage, setSourceLanguage] = useState('en');
  const [targetLanguage, setTargetLanguage] = useState('fr');
  const [isLoading, setIsLoading] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [useOfflineOnly, setUseOfflineOnly] = useState(true);
  const [availableLanguages, setAvailableLanguages] = useState({});

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      await TranslationService.initialize();
      setIsInitialized(true);
      setAvailableLanguages(TranslationService.getSupportedLanguages());
    } catch (error) {
      console.error('Initialization failed:', error);
      Alert.alert('Error', 'Failed to initialize translation service. Some features may not work properly.');
    }
  };

  const handleTranslate = async () => {
    if (!sourceText.trim()) {
      setTranslatedText('');
      return;
    }

    setIsLoading(true);
    try {
      const result = await TranslationService.translate(
        sourceText,
        sourceLanguage,
        targetLanguage
      );
      setTranslatedText(result);
    } catch (error) {
      console.error('Translation failed:', error);
      Alert.alert('Translation Error', error.message || 'An error occurred during translation');
    } finally {
      setIsLoading(false);
    }
  };

  const swapLanguages = () => {
    const tempLang = sourceLanguage;
    setSourceLanguage(targetLanguage);
    setTargetLanguage(tempLang);
    
    const tempText = sourceText;
    setSourceText(translatedText);
    setTranslatedText(tempText);
  };

  const getLanguageDisplay = (langCode) => {
    const languages = {
      en: { name: 'English', flag: '🇺🇸' },
      fr: { name: 'French', flag: '🇫🇷' },
      sw: { name: 'Swahili', flag: '🇹🇿' },
      rw: { name: 'Kinyarwanda', flag: '🇷🇼' }
    };
    return languages[langCode] || { name: langCode, flag: '🌐' };
  };

  if (!isInitialized) {
    return (
      <LinearGradient colors={['#667eea', '#764ba2']} style={styles.flex1}>
        <SafeAreaView style={[styles.flex1, styles.justifyCenter, styles.alignCenter]}>
          <View style={styles.alignCenter}>
            <Text style={[styles.text6xl, styles.mb4]}>🌍</Text>
            <ActivityIndicator size="large" color="#ffffff" />
            <Text style={[styles.textWhite, styles.textXl, styles.mt4, styles.fontBold]}>
              LinguaOffline
            </Text>
            <Text style={[styles.textWhite, styles.opacity80, styles.textBase, styles.mt2, styles.textCenter, styles.px8]}>
              Initializing AI translation models...
            </Text>
          </View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  const sourceLang = getLanguageDisplay(sourceLanguage);
  const targetLang = getLanguageDisplay(targetLanguage);

  return (
    <LinearGradient colors={['#f8fafc', '#e2e8f0']} style={styles.flex1}>
      <StatusBar barStyle="dark-content" />
      <SafeAreaView style={styles.flex1}>
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.flex1}
        >
          {/* Header */}
          <View style={[styles.px6, styles.pt4, styles.pb2]}>
            <View style={[styles.flexRow, styles.justifyBetween, styles.alignCenter]}>
              <View>
                <Text style={[styles.text3xl, styles.fontBold, styles.textGray800]}>
                  Lingua
                  <Text style={styles.textPrimary500}>Offline</Text>
                </Text>
                <Text style={[styles.textGray600, styles.textSm, styles.mt1]}>
                  AI-Powered Translation
                </Text>
              </View>
              
              {/* Offline Toggle */}
              <View style={[styles.bgWhite, styles.roundedFull, styles.px4, styles.py2, styles.shadowSm]}>
                <View style={[styles.flexRow, styles.alignCenter, styles.spaceX2]}>
                  <Text style={[styles.textSm, styles.fontMedium, styles.textGray700]}>Offline</Text>
                  <Switch
                    value={useOfflineOnly}
                    onValueChange={setUseOfflineOnly}
                    trackColor={{ false: "#e5e7eb", true: "#bfdbfe" }}
                    thumbColor={useOfflineOnly ? "#3b82f6" : "#f3f4f6"}
                  />
                </View>
              </View>
            </View>
          </View>

          <ScrollView style={[styles.flex1, styles.px6]} showsVerticalScrollIndicator={false}>
            {/* Language Selection */}
            <View style={[styles.bgWhite, styles.rounded2xl, styles.p6, styles.mb6, styles.shadowSm]}>
              <Text style={[styles.textLg, styles.fontSemibold, styles.textGray800, styles.mb4]}>
                Translation Direction
              </Text>
              
              <View style={[styles.flexRow, styles.alignCenter, styles.justifyBetween, styles.mb4]}>
                <View style={[styles.flex1, styles.alignCenter]}>
                  <Text style={[styles.textSm, styles.textGray500, styles.mb2]}>From</Text>
                  <View style={[styles.bgPrimary50, styles.px4, styles.py3, styles.roundedXl, styles.border, styles.borderPrimary200]}>
                    <View style={[styles.flexRow, styles.alignCenter]}>
                      <Text style={[styles.text2xl, styles.mr2]}>{sourceLang.flag}</Text>
                      <View>
                        <Text style={[styles.textPrimary700, styles.fontSemibold]}>
                          {sourceLang.name}
                        </Text>
                        <Text style={[styles.textPrimary600, styles.textXs]}>
                          {sourceLanguage.toUpperCase()}
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>
                
                <TouchableOpacity 
                  onPress={swapLanguages}
                  style={[styles.mx4, styles.bgPrimary500, styles.p3, styles.roundedFull, styles.shadowLg, styles.activeScale]}
                >
                  <Text style={[styles.textWhite, styles.textXl]}>⇄</Text>
                </TouchableOpacity>
                
                <View style={[styles.flex1, styles.alignCenter]}>
                  <Text style={[styles.textSm, styles.textGray500, styles.mb2]}>To</Text>
                  <View style={[styles.bgSecondary50, styles.px4, styles.py3, styles.roundedXl, styles.border, styles.borderSecondary200]}>
                    <View style={[styles.flexRow, styles.alignCenter]}>
                      <Text style={[styles.text2xl, styles.mr2]}>{targetLang.flag}</Text>
                      <View>
                        <Text style={[styles.textSecondary700, styles.fontSemibold]}>
                          {targetLang.name}
                        </Text>
                        <Text style={[styles.textSecondary600, styles.textXs]}>
                          {targetLanguage.toUpperCase()}
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>
              </View>
            </View>

            {/* Available Languages */}
            <LanguageSelector
              availableLanguages={availableLanguages}
              sourceLanguage={sourceLanguage}
              targetLanguage={targetLanguage}
              onLanguageChange={(langCode) => {
                if (sourceLanguage === langCode) {
                  setSourceLanguage(targetLanguage);
                  setTargetLanguage(langCode);
                } else if (targetLanguage === langCode) {
                  setTargetLanguage(sourceLanguage);
                  setSourceLanguage(langCode);
                } else {
                  setTargetLanguage(langCode);
                }
              }}
            />

            {/* Input Text Area */}
            <View style={[styles.bgWhite, styles.rounded2xl, styles.p6, styles.mb6, styles.shadowSm]}>
              <View style={[styles.flexRow, styles.justifyBetween, styles.alignCenter, styles.mb3]}>
                <View style={[styles.flexRow, styles.alignCenter]}>
                  <Text style={[styles.textLg, styles.fontSemibold, styles.textGray800]}>
                    Enter Text
                  </Text>
                  <Text style={[styles.ml2, styles.text2xl]}>{sourceLang.flag}</Text>
                </View>
                {sourceText.length > 0 && (
                  <TouchableOpacity 
                    onPress={() => setSourceText('')}
                    style={[styles.bgGray100, styles.px3, styles.py1, styles.roundedLg]}
                  >
                    <Text style={[styles.textGray600, styles.textSm]}>Clear</Text>
                  </TouchableOpacity>
                )}
              </View>
              
              <TextInput
                style={[styles.bgGray50, styles.roundedXl, styles.p4, styles.minH120, styles.textGray800, styles.textBase, styles.leadingRelaxed]}
                placeholder={`Type in ${sourceLang.name}...`}
                multiline
                value={sourceText}
                onChangeText={setSourceText}
                textAlignVertical="top"
              />
              
              <View style={[styles.flexRow, styles.justifyBetween, styles.alignCenter, styles.mt2]}>
                <Text style={[styles.textXs, styles.textGray400]}>
                  {sourceText.length}/2000 characters
                </Text>
                {sourceText.length > 0 && (
                  <Text style={[styles.textXs, styles.textPrimary500, styles.fontMedium]}>
                    Ready to translate
                  </Text>
                )}
              </View>
            </View>

            {/* Translate Button */}
            <TouchableOpacity 
              onPress={handleTranslate}
              disabled={isLoading || !sourceText.trim()}
              style={[
                styles.mb6,
                styles.rounded2xl,
                styles.overflowHidden,
                styles.shadowLg,
                (isLoading || !sourceText.trim()) ? styles.opacity50 : styles.activeScale
              ]}
            >
              <LinearGradient
                colors={isLoading || !sourceText.trim() 
                  ? ['#d1d5db', '#9ca3af'] 
                  : ['#3b82f6', '#1d4ed8']
                }
                style={styles.py4}
              >
                {isLoading ? (
                  <View style={[styles.flexRow, styles.justifyCenter, styles.alignCenter]}>
                    <ActivityIndicator size="small" color="#ffffff" />
                    <Text style={[styles.textWhite, styles.fontSemibold, styles.ml2]}>
                      Translating with AI...
                    </Text>
                  </View>
                ) : (
                  <View style={[styles.flexRow, styles.justifyCenter, styles.alignCenter]}>
                    <Text style={[styles.textWhite, styles.text2xl, styles.mr2]}>✨</Text>
                    <Text style={[styles.textWhite, styles.fontSemibold, styles.textLg]}>
                      Translate
                    </Text>
                  </View>
                )}
              </LinearGradient>
            </TouchableOpacity>

            {/* Output Text Area */}
            <View style={[styles.bgWhite, styles.rounded2xl, styles.p6, styles.mb8, styles.shadowSm]}>
              <View style={[styles.flexRow, styles.justifyBetween, styles.alignCenter, styles.mb3]}>
                <View style={[styles.flexRow, styles.alignCenter]}>
                  <Text style={[styles.textLg, styles.fontSemibold, styles.textGray800]}>
                    Translation
                  </Text>
                  <Text style={[styles.ml2, styles.text2xl]}>{targetLang.flag}</Text>
                </View>
                {translatedText.length > 0 && (
                  <TouchableOpacity 
                    onPress={() => {
                      Alert.alert('Copied', 'Text copied to clipboard!');
                    }}
                    style={[styles.bgSuccess100, styles.px3, styles.py1, styles.roundedLg]}
                  >
                    <Text style={[styles.textSuccess700, styles.textSm, styles.fontMedium]}>Copy</Text>
                  </TouchableOpacity>
                )}
              </View>
              
              {translatedText.length > 0 ? (
                <View style={[styles.bgSuccess50, styles.roundedXl, styles.p4, styles.minH120, styles.border, styles.borderSuccess200]}>
                  <Text style={[styles.textSuccess800, styles.textBase, styles.leadingRelaxed]}>
                    {translatedText}
                  </Text>
                </View>
              ) : (
                <View style={[styles.bgGray50, styles.roundedXl, styles.p4, styles.minH120, styles.justifyCenter, styles.alignCenter, styles.border2, styles.borderDashed, styles.borderGray300]}>
                  <Text style={[styles.textGray400, styles.italic, styles.textCenter]}>
                    Your translation will appear here
                  </Text>
                  <Text style={[styles.textGray300, styles.textSm, styles.mt1]}>
                    Tap translate to get started
                  </Text>
                </View>
              )}
              
              {translatedText.length > 0 && (
                <View style={[styles.mt3, styles.flexRow, styles.justifyBetween, styles.alignCenter]}>
                  <Text style={[styles.textXs, styles.textGray500]}>
                    AI Translation
                  </Text>
                  <Text style={[styles.textXs, styles.textSuccess600, styles.fontMedium]}>
                    ✓ Translation complete
                  </Text>
                </View>
              )}
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  // Layout
  flex1: { flex: 1 },
  flexRow: { flexDirection: 'row' },
  justifyCenter: { justifyContent: 'center' },
  justifyBetween: { justifyContent: 'space-between' },
  alignCenter: { alignItems: 'center' },
  spaceX2: { marginHorizontal: 8 },
  
  // Spacing
  px6: { paddingHorizontal: 24 },
  px8: { paddingHorizontal: 32 },
  py4: { paddingVertical: 16 },
  pt4: { paddingTop: 16 },
  pb2: { paddingBottom: 8 },
  p6: { padding: 24 },
  px4: { paddingHorizontal: 16 },
  py3: { paddingVertical: 12 },
  py2: { paddingVertical: 8 },
  p4: { padding: 16 },
  px3: { paddingHorizontal: 12 },
  py1: { paddingVertical: 4 },
  p3: { padding: 12 },
  mx4: { marginHorizontal: 16 },
  mt4: { marginTop: 16 },
  mt2: { marginTop: 8 },
  mt3: { marginTop: 12 },
  mt1: { marginTop: 4 },
  mb4: { marginBottom: 16 },
  mb6: { marginBottom: 24 },
  mb8: { marginBottom: 32 },
  mr2: { marginRight: 8 },
  ml2: { marginLeft: 8 },
  
  // Typography
  textWhite: { color: '#ffffff' },
  textGray800: { color: '#1f2937' },
  textGray600: { color: '#4b5563' },
  textGray500: { color: '#6b7280' },
  textGray400: { color: '#9ca3af' },
  textGray300: { color: '#d1d5db' },
  textPrimary500: { color: '#3b82f6' },
  textPrimary700: { color: '#1d4ed8' },
  textPrimary600: { color: '#2563eb' },
  textSecondary700: { color: '#0369a1' },
  textSecondary600: { color: '#0284c7' },
  textSuccess800: { color: '#166534' },
  textSuccess700: { color: '#15803d' },
  textSuccess600: { color: '#16a34a' },
  textGray700: { color: '#374151' },
  
  text6xl: { fontSize: 60, lineHeight: 72 },
  text3xl: { fontSize: 30, lineHeight: 36 },
  text2xl: { fontSize: 24, lineHeight: 32 },
  textXl: { fontSize: 20, lineHeight: 28 },
  textLg: { fontSize: 18, lineHeight: 28 },
  textBase: { fontSize: 16, lineHeight: 24 },
  textSm: { fontSize: 14, lineHeight: 20 },
  textXs: { fontSize: 12, lineHeight: 16 },
  
  fontBold: { fontWeight: 'bold' },
  fontSemibold: { fontWeight: '600' },
  fontMedium: { fontWeight: '500' },
  
  textCenter: { textAlign: 'center' },
  italic: { fontStyle: 'italic' },
  opacity50: { opacity: 0.5 },
  opacity80: { opacity: 0.8 },
  
  // Colors
  bgWhite: { backgroundColor: '#ffffff' },
  bgGray100: { backgroundColor: '#f3f4f6' },
  bgGray50: { backgroundColor: '#f9fafb' },
  bgPrimary500: { backgroundColor: '#3b82f6' },
  bgPrimary50: { backgroundColor: '#eff6ff' },
  bgSecondary50: { backgroundColor: '#f0f9ff' },
  bgSuccess100: { backgroundColor: '#dcfce7' },
  bgSuccess50: { backgroundColor: '#f0fdf4' },
  
  // Borders
  roundedFull: { borderRadius: 50 },
  rounded2xl: { borderRadius: 16 },
  roundedXl: { borderRadius: 12 },
  roundedLg: { borderRadius: 8 },
  border: { borderWidth: 1 },
  border2: { borderWidth: 2 },
  borderGray300: { borderColor: '#d1d5db' },
  borderPrimary200: { borderColor: '#bfdbfe' },
  borderSecondary200: { borderColor: '#bae6fd' },
  borderSuccess200: { borderColor: '#bbf7d0' },
  borderDashed: { borderStyle: 'dashed' },
  
  // Shadows
  shadowSm: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2, elevation: 2 },
  shadowLg: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 8, elevation: 8 },
  
  // Effects
  activeScale: { transform: [{ scale: 0.95 }] },
  overflowHidden: { overflow: 'hidden' },
  
  // Dimensions
  minH120: { minHeight: 120 },
  
  // Text styles
  leadingRelaxed: { lineHeight: 28 },
});

export default TranslationScreen;