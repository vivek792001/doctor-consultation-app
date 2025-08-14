import React, { createContext, useReducer, useEffect } from 'react';
import * as SecureStore from 'expo-secure-store';
import supabase from '../utils/supabase';
import { storeSession, clearSession } from '../utils/supabase';

// Initial state
const initialState = {
  isAuthenticated: false,
  user: null,
  userRole: null,
  loading: true,
  error: null,
};

// Create context
export const AuthContext = createContext(initialState);

// Reducer function
const authReducer = (state, action) => {
  switch (action.type) {
    case 'LOGIN_SUCCESS':
      return {
        ...state,
        isAuthenticated: true,
        user: action.payload.user,
        userRole: action.payload.userRole,
        loading: false,
        error: null,
      };
    case 'REGISTER_SUCCESS':
      return {
        ...state,
        isAuthenticated: true,
        user: action.payload.user,
        userRole: action.payload.userRole,
        loading: false,
        error: null,
      };
    case 'LOGOUT':
      return {
        ...state,
        isAuthenticated: false,
        user: null,
        userRole: null,
        loading: false,
        error: null,
      };
    case 'AUTH_ERROR':
    case 'LOGIN_FAIL':
    case 'REGISTER_FAIL':
      return {
        ...state,
        isAuthenticated: false,
        user: null,
        userRole: null,
        loading: false,
        error: action.payload,
      };
    case 'CLEAR_ERROR':
      return {
        ...state,
        error: null,
      };
    case 'UPDATE_USER':
      return {
        ...state,
        user: { ...state.user, ...action.payload },
      };
    case 'LOADING':
      return {
        ...state,
        loading: true,
      };
    default:
      return state;
  }
};

// Provider component
export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Check if user is logged in on app load
  useEffect(() => {
    const loadUser = async () => {
      try {
        // Get the current session
        const { data: { session } } = await supabase.auth.getSession();
        
        if (session) {
          // Get user profile data from the profiles table
          const { data: profileData, error: profileError } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .single();
          
          if (profileError) throw profileError;
          
          // Get user role
          const userRole = profileData?.role || 'patient';
          
          // Store session for persistence
          await storeSession(session);
          
          dispatch({
            type: 'LOGIN_SUCCESS',
            payload: {
              user: {
                id: session.user.id,
                email: session.user.email,
                ...profileData
              },
              userRole,
            },
          });
        } else {
          dispatch({ type: 'AUTH_ERROR' });
        }
      } catch (error) {
        console.error('Error loading user data:', error);
        dispatch({ type: 'AUTH_ERROR' });
      }
    };

    loadUser();
    
    // Set up auth state change listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_IN' && session) {
          // Get user profile data
          const { data: profileData, error: profileError } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .single();
          
          if (profileError && profileError.code !== 'PGRST116') {
            console.error('Error fetching profile:', profileError);
          }
          
          // Get user role
          const userRole = profileData?.role || 'patient';
          
          dispatch({
            type: 'LOGIN_SUCCESS',
            payload: {
              user: {
                id: session.user.id,
                email: session.user.email,
                ...profileData
              },
              userRole,
            },
          });
        } else if (event === 'SIGNED_OUT') {
          dispatch({ type: 'LOGOUT' });
        }
      }
    );
    
    return () => {
      subscription?.unsubscribe();
    };
  }, []);

  // Login action
  const login = async (email, password) => {
    try {
      dispatch({ type: 'LOADING' });
      
      // Authenticate with Supabase
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      
      if (error) throw error;
      
      // Get user profile data
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .single();
      
      if (profileError && profileError.code !== 'PGRST116') {
        console.error('Error fetching profile:', profileError);
      }
      
      // Get user role
      const userRole = profileData?.role || 'patient';
      
      // Store session for persistence
      await storeSession(data.session);
      
      dispatch({
        type: 'LOGIN_SUCCESS',
        payload: {
          user: {
            id: data.user.id,
            email: data.user.email,
            ...profileData
          },
          userRole,
        },
      });
      
      return { success: true };
    } catch (error) {
      console.error('Login error:', error);
      dispatch({
        type: 'LOGIN_FAIL',
        payload: error.message || 'Authentication failed',
      });
      return { success: false, error: error.message || 'Authentication failed' };
    }
  };

  // Register action
  const register = async (userData, role) => {
    try {
      dispatch({ type: 'LOADING' });
      
      // Register with Supabase
      const { data, error } = await supabase.auth.signUp({
        email: userData.email,
        password: userData.password,
        options: {
          data: {
            role: role,
          },
        },
      });
      
      if (error) throw error;
      
      // Create profile in the profiles table
      const { error: profileError } = await supabase
        .from('profiles')
        .insert([
          {
            id: data.user.id,
            email: userData.email,
            name: userData.name,
            role: role,
            ...(role === 'doctor' ? {
              specialization: userData.specialization,
              qualification: userData.qualification,
              experience: userData.experience,
            } : {}),
            ...(role === 'patient' ? {
              age: userData.age,
              gender: userData.gender,
            } : {}),
            created_at: new Date(),
          },
        ]);
      
      if (profileError) throw profileError;
      
      // Store session for persistence
      if (data.session) {
        await storeSession(data.session);
      }
      
      dispatch({
        type: 'REGISTER_SUCCESS',
        payload: {
          user: {
            id: data.user.id,
            email: data.user.email,
            ...userData,
          },
          userRole: role,
        },
      });
      
      return { success: true };
    } catch (error) {
      console.error('Registration error:', error);
      dispatch({
        type: 'REGISTER_FAIL',
        payload: error.message || 'Registration failed',
      });
      return { success: false, error: error.message || 'Registration failed' };
    }
  };

  // Logout action
  const logout = async () => {
    try {
      // Sign out from Supabase
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      
      // Clear session from SecureStore
      await clearSession();
      
      dispatch({ type: 'LOGOUT' });
      return { success: true };
    } catch (error) {
      console.error('Logout error:', error);
      return { success: false, error: error.message || 'Logout failed' };
    }
  };

  // Update user profile
  const updateUserProfile = async (updatedData) => {
    try {
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');
      
      // Update profile in the profiles table
      const { error } = await supabase
        .from('profiles')
        .update(updatedData)
        .eq('id', user.id);
      
      if (error) throw error;
      
      dispatch({
        type: 'UPDATE_USER',
        payload: updatedData,
      });
      
      return { success: true };
    } catch (error) {
      console.error('Update profile error:', error);
      return { success: false, error: error.message || 'Update failed' };
    }
  };

  // Clear errors
  const clearError = () => dispatch({ type: 'CLEAR_ERROR' });

  return (
    <AuthContext.Provider
      value={{
        state,
        login,
        register,
        logout,
        updateUserProfile,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};