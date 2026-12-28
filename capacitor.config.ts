import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.chek.app',
  appName: 'CheK',
  webDir: 'dist',
  backgroundColor: '#0B6B4F',
  android: {
    allowMixedContent: false,
    backgroundColor: '#0B6B4F',
  },
  plugins: {
    SpeechRecognition: {
      language: 'ar-EG',
      partialResults: true,
      popup: false,
    },
  },
};

export default config;
