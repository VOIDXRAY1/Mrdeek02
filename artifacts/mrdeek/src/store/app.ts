import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AppState {
  lang: 'ar' | 'en';
  setLang: (lang: 'ar' | 'en') => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      lang: 'ar',
      setLang: (lang) => set({ lang }),
    }),
    {
      name: 'mrdeek-app-settings',
    }
  )
);
