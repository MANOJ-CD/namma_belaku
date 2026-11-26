import React, { createContext, useContext, useState, useEffect } from 'react';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { Colors } from './colors';

export type ThemeMode = 'dark' | 'light';

export interface ThemeColors {
  background: string;
  surface: string;
  surfaceElevated: string;
  surfaceGlass: string;
  card: string;
  cardBorder: string;
  cardBorderHighlight: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  primary: string;
  primaryGlow: string;
  accent: string;
  accentGlow: string;
  border: string;
  inputBg: string;
  inputBorder: string;
  divider: string;
  tabBarBg: string;
  tabBarBorder: string;
  isDark: boolean;
}

const darkColors: ThemeColors = {
  background: '#0A0F1D',
  surface: '#10172A',
  surfaceElevated: '#17223B',
  surfaceGlass: 'rgba(16, 23, 42, 0.85)',
  card: '#111827',
  cardBorder: 'rgba(255, 255, 255, 0.08)',
  cardBorderHighlight: 'rgba(245, 158, 11, 0.3)',
  text: '#FFFFFF',
  textSecondary: '#94A3B8',
  textMuted: '#64748B',
  primary: Colors.neonAmber,
  primaryGlow: 'rgba(255, 184, 0, 0.25)',
  accent: Colors.neonCyan,
  accentGlow: 'rgba(0, 229, 255, 0.25)',
  border: 'rgba(255, 255, 255, 0.09)',
  inputBg: 'rgba(15, 23, 42, 0.75)',
  inputBorder: 'rgba(255, 255, 255, 0.12)',
  divider: 'rgba(255, 255, 255, 0.06)',
  tabBarBg: 'rgba(15, 23, 42, 0.88)',
  tabBarBorder: 'rgba(255, 255, 255, 0.14)',
  isDark: true,
};

const lightColors: ThemeColors = {
  background: '#F8FAFC',
  surface: '#FFFFFF',
  surfaceElevated: '#F1F5F9',
  surfaceGlass: 'rgba(255, 255, 255, 0.92)',
  card: '#FFFFFF',
  cardBorder: '#E2E8F0',
  cardBorderHighlight: 'rgba(217, 119, 6, 0.4)',
  text: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#94A3B8',
  primary: Colors.amber600,
  primaryGlow: 'rgba(217, 119, 6, 0.2)',
  accent: Colors.blue600,
  accentGlow: 'rgba(37, 99, 235, 0.2)',
  border: '#E2E8F0',
  inputBg: '#F8FAFC',
  inputBorder: '#CBD5E1',
  divider: '#E2E8F0',
  tabBarBg: 'rgba(255, 255, 255, 0.95)',
  tabBarBorder: 'rgba(226, 232, 240, 0.9)',
  isDark: false,
};

interface ThemeContextType {
  theme: ThemeMode;
  isDark: boolean;
  toggleTheme: () => void;
  colors: ThemeColors;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: 'dark',
  isDark: true,
  toggleTheme: () => {},
  colors: darkColors,
});

const THEME_STORAGE_KEY = 'belaku_theme_preference_v1';

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<ThemeMode>('dark');

  useEffect(() => {
    async function loadTheme() {
      try {
        let saved: string | null = null;
        if (Platform.OS === 'web') {
          if (typeof localStorage !== 'undefined') {
            saved = localStorage.getItem(THEME_STORAGE_KEY);
          }
        } else {
          saved = await SecureStore.getItemAsync(THEME_STORAGE_KEY);
        }
        if (saved === 'light' || saved === 'dark') {
          setTheme(saved);
        }
      } catch (e) {
        console.warn('Error loading theme preference:', e);
      }
    }
    loadTheme();
  }, []);

  const toggleTheme = async () => {
    const nextTheme: ThemeMode = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    try {
      if (Platform.OS === 'web') {
        if (typeof localStorage !== 'undefined') {
          localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
        }
      } else {
        await SecureStore.setItemAsync(THEME_STORAGE_KEY, nextTheme);
      }
    } catch (e) {
      console.warn('Error saving theme preference:', e);
    }
  };

  const isDark = theme === 'dark';
  const colors = isDark ? darkColors : lightColors;

  return (
    <ThemeContext.Provider value={{ theme, isDark, toggleTheme, colors }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);

