import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '@/integrations/supabase/client';

export type ThemeType = 'default' | 'gamified';

interface ThemeContextType {
  theme: ThemeType;
  setTheme: (theme: ThemeType) => void;
  isLoading: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const [theme, setThemeState] = useState<ThemeType>('default');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Load theme from localStorage first (user preference)
    const savedTheme = localStorage.getItem('ui-theme') as ThemeType;
    
    if (savedTheme && (savedTheme === 'default' || savedTheme === 'gamified')) {
      setThemeState(savedTheme);
      applyTheme(savedTheme);
      setIsLoading(false);
    } else {
      // Fetch default theme from database
      fetchDefaultTheme();
    }
  }, []);

  const fetchDefaultTheme = async () => {
    try {
      const { data } = await supabase
        .from('app_settings')
        .select('value')
        .eq('key', 'default_theme')
        .maybeSingle();

      const defaultTheme = (data?.value as ThemeType) || 'default';
      setThemeState(defaultTheme);
      applyTheme(defaultTheme);
    } catch (error) {
      console.error('Error fetching default theme:', error);
      applyTheme('default');
    } finally {
      setIsLoading(false);
    }
  };

  const applyTheme = (newTheme: ThemeType) => {
    const root = document.documentElement;
    
    // Remove all theme classes
    root.classList.remove('theme-default', 'theme-gamified');
    
    // Add new theme class
    root.classList.add(`theme-${newTheme}`);
  };

  const setTheme = (newTheme: ThemeType) => {
    setThemeState(newTheme);
    localStorage.setItem('ui-theme', newTheme);
    applyTheme(newTheme);
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme, isLoading }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
