import { useSyncExternalStore } from 'react';

type Language = 'ar' | 'en';

let currentLanguage: Language = 'ar';
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return currentLanguage;
}

export function useLanguage() {
  const language = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  const toggleLanguage = () => {
    currentLanguage = currentLanguage === 'ar' ? 'en' : 'ar';
    listeners.forEach((l) => l());
  };

  const setLanguage = (lang: Language) => {
    currentLanguage = lang;
    listeners.forEach((l) => l());
  };

  const t = (ar: string, en: string) => {
    return currentLanguage === 'ar' ? ar : en;
  };

  return { language, toggleLanguage, setLanguage, t };
}
