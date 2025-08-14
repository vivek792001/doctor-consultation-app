import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '@env';
import * as SecureStore from 'expo-secure-store';

// Create a single supabase client for interacting with your database
const supabase = createClient(
  SUPABASE_URL || 'https://your-project-url.supabase.co',
  SUPABASE_ANON_KEY || 'your-anon-key',
  {
    auth: {
      storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  }
);

// Helper function to store session in SecureStore
export const storeSession = async (session) => {
  try {
    if (session) {
      await SecureStore.setItemAsync('supabase-session', JSON.stringify(session));
    }
  } catch (error) {
    console.error('Error storing session:', error);
  }
};

// Helper function to get session from SecureStore
export const getSession = async () => {
  try {
    const sessionStr = await SecureStore.getItemAsync('supabase-session');
    if (sessionStr) {
      return JSON.parse(sessionStr);
    }
    return null;
  } catch (error) {
    console.error('Error getting session:', error);
    return null;
  }
};

// Helper function to clear session from SecureStore
export const clearSession = async () => {
  try {
    await SecureStore.deleteItemAsync('supabase-session');
  } catch (error) {
    console.error('Error clearing session:', error);
  }
};

// Setup session persistence
supabase.auth.onAuthStateChange((event, session) => {
  if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
    storeSession(session);
  } else if (event === 'SIGNED_OUT') {
    clearSession();
  }
});

export default supabase;