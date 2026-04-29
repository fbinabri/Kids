import React, { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { I18nManager, Platform } from 'react-native';
import { translations, type Language } from './translations';

interface LanguageState {
  language: Language;
  isRTL: boolean;
  t: (key: string) => string;
  setLanguage: (lang: Language) => Promise<void>;
}

const LanguageContext = createContext<LanguageState | undefined>(undefined);

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguageState] = useState<Language>('en');
  const [isRTL, setIsRTL] = useState(false);

  useEffect(() => {
    const loadLang = async () => {
      try {
        const stored = await AsyncStorage.getItem('app_language');
        if (stored === 'ar' || stored === 'en') {
          setLanguageState(stored);
          const rtl = stored === 'ar';
          setIsRTL(rtl);
          if (Platform.OS !== 'web') {
            I18nManager.forceRTL(rtl);
          }
        }
      } catch (_e) { /* ignore */ }
    };
    loadLang();
  }, []);

  const t = useCallback((key: string): string => {
    return translations?.[language]?.[key] ?? translations?.en?.[key] ?? key;
  }, [language]);

  const setLanguage = useCallback(async (lang: Language) => {
    try {
      await AsyncStorage.setItem('app_language', lang);
    } catch (_e) { /* ignore */ }
    setLanguageState(lang);
    const rtl = lang === 'ar';
    setIsRTL(rtl);
    if (Platform.OS !== 'web') {
      I18nManager.forceRTL(rtl);
    }
  }, []);

  return (
    <LanguageContext.Provider value={{ language, isRTL, t, setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageState => {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
};
