import React from 'react';
import { StyleSheet, View, SafeAreaView } from 'react-native';
import TranslationScreen from './src/components/TranslationScreen';

export default function App() {
  return (
    <SafeAreaView style={styles.container}>
      <TranslationScreen />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
});