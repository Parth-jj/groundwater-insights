import React, { createContext, useContext, useEffect, useState } from 'react';
import { auth } from '../utils/supabase/client';
import { api } from '../utils/api';

interface User {
  id: string;
  email: string;
  name: string;
  role: string;
}

interface AuthContextType {
  user: User | null;
  session: any;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  updateProfile: (updates: any) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get initial session
    auth.getSession().then((session) => {
      setSession(session);
      if (session?.access_token) {
        loadUserProfile(session.access_token);
      } else {
        setLoading(false);
      }
    });

    // Listen for auth changes
    const { data: { subscription } } = auth.onAuthStateChange(async (event, session) => {
      setSession(session);
      if (session?.access_token) {
        await loadUserProfile(session.access_token);
      } else {
        setUser(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const loadUserProfile = async (accessToken: string) => {
    try {
      const response = await api.getProfile(accessToken);
      setUser(response.profile);
    } catch (error) {
      console.error('Failed to load user profile:', error);
      
      // In fallback mode, provide a basic user profile
      if (api.isInFallbackMode()) {
        setUser({
          id: 'demo-user',
          email: 'demo@example.com',
          name: 'Demo User',
          role: 'general'
        });
      } else {
        // If profile doesn't exist, user might be newly registered
        setUser(null);
      }
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      // In fallback mode, simulate sign in
      if (api.isInFallbackMode()) {
        setUser({
          id: 'demo-user',
          email: email,
          name: 'Demo User',
          role: 'general'
        });
        setSession({ access_token: 'demo-token' });
        return;
      }

      const { session } = await auth.signIn(email, password);
      if (session?.access_token) {
        await loadUserProfile(session.access_token);
      }
    } catch (error) {
      console.error('Sign in error:', error);
      
      // Fallback to demo mode if auth fails
      if (error.message.includes('network') || error.message.includes('fetch')) {
        console.log('Auth failed, using demo mode');
        setUser({
          id: 'demo-user',
          email: email,
          name: 'Demo User',
          role: 'general'
        });
        setSession({ access_token: 'demo-token' });
        return;
      }
      
      throw error;
    }
  };

  const signOut = async () => {
    try {
      await auth.signOut();
      setUser(null);
      setSession(null);
    } catch (error) {
      console.error('Sign out error:', error);
      throw error;
    }
  };

  const updateProfile = async (updates: any) => {
    if (!session?.access_token) {
      throw new Error('No active session');
    }

    try {
      const response = await api.updateProfile(session.access_token, updates);
      setUser(response.profile);
    } catch (error) {
      console.error('Update profile error:', error);
      throw error;
    }
  };

  const value = {
    user,
    session,
    loading,
    signIn,
    signOut,
    updateProfile,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}