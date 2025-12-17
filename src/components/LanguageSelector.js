import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

const LanguageSelector = ({ 
  availableLanguages, 
  sourceLanguage, 
  targetLanguage, 
  onLanguageChange 
}) => {
  const languageData = {
    en: { name: 'English', flag: '🇺🇸', code: 'EN' },
    fr: { name: 'French', flag: '🇫🇷', code: 'FR' },
    sw: { name: 'Swahili', flag: '🇹🇿', code: 'SW' },
    rw: { name: 'Kinyarwanda', flag: '🇷🇼', code: 'RW' }
  };

  return (
    <View style={[styles.bgWhite, styles.rounded2xl, styles.p6, styles.mb6, styles.shadowSm]}>
      <Text style={[styles.textLg, styles.fontSemibold, styles.textGray800, styles.mb4]}>
        Select Languages
      </Text>
      
      <View style={[styles.flexRow, styles.flexWrap]}>
        {Object.entries(availableLanguages).map(([code, name]) => {
          const langInfo = languageData[code] || { name, flag: '🌐', code: code.toUpperCase() };
          const isSelected = sourceLanguage === code || targetLanguage === code;
          
          return (
            <TouchableOpacity
              key={code}
              onPress={() => onLanguageChange(code)}
              style={[
                styles.flexRow,
                styles.alignCenter,
                styles.px4,
                styles.py3,
                styles.roundedXl,
                styles.mx1,
                styles.mb2,
                isSelected 
                  ? [styles.bgPrimary500, styles.shadowMd] 
                  : [styles.bgGray50, styles.border, styles.borderGray200]
              ]}
            >
              <Text style={[styles.text2xl, styles.mr3]}>{langInfo.flag}</Text>
              <View>
                <Text style={[
                  styles.fontSemibold,
                  isSelected ? styles.textWhite : styles.textGray800
                ]}>
                  {langInfo.name}
                </Text>
                <Text style={[
                  styles.textXs,
                  isSelected ? styles.opacity80 : styles.textGray500
                ]}>
                  {langInfo.code}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
      
      <View style={[styles.mt4, styles.p3, styles.bgBlue50, styles.roundedLg]}>
        <Text style={[styles.textSm, styles.textBlue700, styles.textCenter]}>
          💡 Tip: Tap any language to set it as the target language
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  // Layout
  flexRow: { flexDirection: 'row' },
  flexWrap: { flexWrap: 'wrap' },
  alignCenter: { alignItems: 'center' },
  
  // Spacing
  px4: { paddingHorizontal: 16 },
  py3: { paddingVertical: 12 },
  p6: { padding: 24 },
  p3: { padding: 12 },
  mx1: { marginHorizontal: 4 },
  mb2: { marginBottom: 8 },
  mb6: { marginBottom: 24 },
  mt4: { marginTop: 16 },
  mr3: { marginRight: 12 },
  
  // Typography
  textWhite: { color: '#ffffff' },
  textGray800: { color: '#1f2937' },
  textGray500: { color: '#6b7280' },
  textBlue700: { color: '#1d4ed8' },
  
  text2xl: { fontSize: 24, lineHeight: 32 },
  textLg: { fontSize: 18, lineHeight: 28 },
  textSm: { fontSize: 14, lineHeight: 20 },
  textXs: { fontSize: 12, lineHeight: 16 },
  
  fontSemibold: { fontWeight: '600' },
  textCenter: { textAlign: 'center' },
  opacity80: { opacity: 0.8 },
  
  // Colors
  bgWhite: { backgroundColor: '#ffffff' },
  bgGray50: { backgroundColor: '#f9fafb' },
  bgPrimary500: { backgroundColor: '#3b82f6' },
  bgBlue50: { backgroundColor: '#eff6ff' },
  
  // Borders
  rounded2xl: { borderRadius: 16 },
  roundedXl: { borderRadius: 12 },
  roundedLg: { borderRadius: 8 },
  border: { borderWidth: 1 },
  borderGray200: { borderColor: '#e5e7eb' },
  
  // Shadows
  shadowSm: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2, elevation: 2 },
  shadowMd: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.15, shadowRadius: 4, elevation: 4 },
});

export default LanguageSelector;