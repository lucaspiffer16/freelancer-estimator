import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';

import type { ThemeMode } from '@/types';
import { lightColors, darkColors, type Theme } from './colors';
import { kvStorage } from '@/storage/kv-storage';

interface ThemeContextValue {
  mode: ThemeMode;
  theme: Theme;
  isDark: boolean;
  setMode: (mode: ThemeMode) => Promise<void>;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

const STORAGE_KEY = 'theme_mode';

export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>('system');

  useEffect(() => {
    kvStorage.getItemAsync(STORAGE_KEY).then((stored) => {
      if (stored === 'light' || stored === 'dark' || stored === 'system') {
        setModeState(stored as ThemeMode);
      }
    });
  }, []);

  const setMode = useCallback(async (next: ThemeMode) => {
    setModeState(next);
    await kvStorage.setItemAsync(STORAGE_KEY, next);
  }, []);

  const resolved = mode === 'system' ? (systemScheme ?? 'light') : mode;
  const theme = resolved === 'dark' ? darkColors : lightColors;

  return (
    <ThemeContext.Provider value={{ mode, theme, isDark: resolved === 'dark', setMode }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be inside <ThemeProvider>');
  return ctx;
}
