import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider as PaperProvider } from 'react-native-paper';
import { StatusBar } from 'expo-status-bar';

// Import navigation
import AppNavigator from './src/navigation/AppNavigator';

// Import contexts
import { AuthProvider } from './src/contexts/AuthContext';
import { ThemeProvider, ThemeContext } from './src/contexts/ThemeContext';
import { NotificationProvider } from './src/contexts/NotificationContext';

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <ThemeContext.Consumer>
          {({ theme, isDarkMode }) => (
            <PaperProvider theme={theme}>
              <AuthProvider>
                <NotificationProvider>
                  <StatusBar style={isDarkMode ? 'light' : 'dark'} />
                  <AppNavigator />
                </NotificationProvider>
              </AuthProvider>
            </PaperProvider>
          )}
        </ThemeContext.Consumer>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
