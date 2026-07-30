import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';
import { SQLiteStorage } from 'expo-sqlite/kv-store';

import en from './locales/en/common.json';
import pt from './locales/pt/common.json';
import es from './locales/es/common.json';

const STORAGE_KEY = 'app_locale';
const storage = new SQLiteStorage('freelance-estimator-kv.db');

i18next.use(initReactI18next).init({
  resources: { en: { translation: en }, pt: { translation: pt }, es: { translation: es } },
  lng: 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
  returnObjects: true,
});

export async function initLocale() {
  const stored = await storage.getItemAsync(STORAGE_KEY);
  const locales = Localization.getLocales();
  const deviceLocale = locales[0]?.languageTag ?? 'en';
  const lng = stored ?? (deviceLocale.startsWith('pt') ? 'pt' : deviceLocale.startsWith('es') ? 'es' : 'en');

  if (lng !== 'en') {
    await i18next.changeLanguage(lng);
  }
}

export async function setLanguage(lng: 'en' | 'pt' | 'es') {
  await i18next.changeLanguage(lng);
  await storage.setItemAsync(STORAGE_KEY, lng);
}

export { i18next };
