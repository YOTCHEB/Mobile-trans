// Export all UI components
export { default as TranslationScreen } from './TranslationScreen';
export { default as LanguageSelector } from './LanguageSelector';

// Component types
export const UI_COMPONENTS = {
  TRANSLATION_SCREEN: 'TranslationScreen',
  LANGUAGE_SELECTOR: 'LanguageSelector',
};

// Theme colors for consistency
export const THEME_COLORS = {
  primary: {
    50: '#eff6ff',
    500: '#3b82f6',
    600: '#2563eb',
    700: '#1d4ed8',
  },
  secondary: {
    50: '#f0f9ff',
    500: '#0ea5e9',
    600: '#0284c7',
  },
  success: {
    50: '#f0fdf4',
    500: '#22c55e',
    600: '#16a34a',
  },
  warning: {
    50: '#fffbeb',
    500: '#f59e0b',
    600: '#d97706',
  },
  error: {
    50: '#fef2f2',
    500: '#ef4444',
    600: '#dc2626',
  },
};

// Language flags for consistency
export const LANGUAGE_FLAGS = {
  en: '🇺🇸',
  fr: '🇫🇷',
  sw: '🇹🇿',
  rw: '🇷🇼',
};

// Default styling classes
export const DEFAULT_STYLES = {
  container: 'flex-1 bg-gray-50',
  card: 'bg-white rounded-2xl p-6 shadow-sm',
  button: 'rounded-xl overflow-hidden shadow-lg',
  buttonGradient: 'py-4 px-6',
  input: 'bg-gray-50 rounded-xl p-4 text-gray-800',
  text: 'text-gray-800',
  textSecondary: 'text-gray-600',
  textMuted: 'text-gray-400',
};