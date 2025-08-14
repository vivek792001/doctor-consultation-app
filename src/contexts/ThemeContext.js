import React, { createContext, useState, useEffect, useContext } from 'react';
import { useColorScheme } from 'react-native';
import { DefaultTheme, DarkTheme } from 'react-native-paper';
import * as SecureStore from 'expo-secure-store';
import supabase from '../utils/supabase';
import { AuthContext } from './AuthContext';

// Define custom themes
const lightTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: '#0066CC',
    accent: '#03DAC6',
    background: '#f6f8fa',
    surface: '#FFFFFF',
    error: '#B00020',
    text: '#000000',
    onSurface: '#000000',
    disabled: '#BDBDBD',
    placeholder: '#757575',
    backdrop: 'rgba(0, 0, 0, 0.5)',
    notification: '#f50057',
  },
  roundness: 8,
};

const darkTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: '#4D9DFF',
    accent: '#03DAC6',
    background: '#121212',
    surface: '#1E1E1E',
    error: '#CF6679',
    onSurface: '#FFFFFF',
    disabled: '#757575',
    placeholder: '#BDBDBD',
    backdrop: 'rgba(0, 0, 0, 0.5)',
    notification: '#f50057',
  },
  roundness: 8,
};

// Create context
export const ThemeContext = createContext({
  theme: lightTheme,
  isDarkMode: false,
  toggleTheme: () => {},
});

// Provider component
export const ThemeProvider = ({ children }) => {
  const colorScheme = useColorScheme();
  const [isDarkMode, setIsDarkMode] = useState(colorScheme === 'dark');
  const { state: authState } = useContext(AuthContext);

  // Load theme preference from storage on app load
  useEffect(() => {
    const loadThemePreference = async () => {
      try {
        // First try to get from local storage for immediate UI response
        const localThemePreference = await SecureStore.getItemAsync('themePreference');
        if (localThemePreference !== null) {
          setIsDarkMode(localThemePreference === 'dark');
        } else {
          // Use system preference if no stored preference
          setIsDarkMode(colorScheme === 'dark');
        }
        
        // If user is authenticated, try to get from Supabase
        if (authState?.isAuthenticated && authState?.user?.id) {
          const { data, error } = await supabase
            .from('profiles')
            .select('theme_preference')
            .eq('id', authState.user.id)
            .single();
            
          if (error) throw error;
          
          if (data && data.theme_preference) {
            setIsDarkMode(data.theme_preference === 'dark');
            // Update local storage to match Supabase
            await SecureStore.setItemAsync('themePreference', data.theme_preference);
          }
        }
      } catch (error) {
        console.error('Error loading theme preference:', error);
      }
    };

    loadThemePreference();
  }, [colorScheme, authState?.isAuthenticated, authState?.user?.id]);

  // Save theme preference when it changes
  useEffect(() => {
    const saveThemePreference = async () => {
      try {
        // Always save to local storage for quick access on next app load
        await SecureStore.setItemAsync('themePreference', isDarkMode ? 'dark' : 'light');
        
        // If user is authenticated, also save to Supabase
        if (authState?.isAuthenticated && authState?.user?.id) {
          const { error } = await supabase
            .from('profiles')
            .update({ theme_preference: isDarkMode ? 'dark' : 'light' })
            .eq('id', authState.user.id);
            
          if (error) throw error;
        }
      } catch (error) {
        console.error('Error saving theme preference:', error);
      }
    };

    saveThemePreference();
  }, [isDarkMode, authState?.isAuthenticated, authState?.user?.id]);

  // Toggle theme function
  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };

  // Get current theme
  const theme = isDarkMode ? darkTheme : lightTheme;

  return (
    <ThemeContext.Provider value={{ theme, isDarkMode, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};