import React from 'react';
import { StyleSheet, View, SafeAreaView, Text, StatusBar } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

// Minimal app for testing build
export default function MinimalApp() {
  return (
    <LinearGradient colors={['#667eea', '#764ba2']} style={styles.container}>
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" />
        <View style={styles.content}>
          <Text style={styles.title}>LinguaOffline</Text>
          <Text style={styles.subtitle}>Build Successful!</Text>
          <Text style={styles.message}>
            The build completed successfully. 
            Now you can implement the full translation features.
          </Text>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 16,
  },
  subtitle: {
    fontSize: 20,
    color: '#ffffff',
    marginBottom: 24,
    textAlign: 'center',
  },
  message: {
    fontSize: 16,
    color: '#e0e0e0',
    textAlign: 'center',
    lineHeight: 24,
  },
});