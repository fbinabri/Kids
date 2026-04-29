import React, { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { setAuthToken, getMe, login as apiLogin, signup as apiSignup, getKidProfiles } from '../services/api';

interface User {
  id: string;
  email: string;
  name: string;
}

interface KidProfile {
  id: string;
  name: string;
  age: number;
  avatar: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  kidProfile: KidProfile | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  hasKidProfile: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
  setKidProfile: (profile: KidProfile) => void;
  refreshKidProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthState | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [kidProfile, setKidProfileState] = useState<KidProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadStoredAuth = useCallback(async () => {
    try {
      const storedToken = await AsyncStorage.getItem('auth_token');
      if (storedToken) {
        setAuthToken(storedToken);
        const res = await getMe();
        const u = res?.data?.user;
        if (u) {
          setUser(u);
          setToken(storedToken);
          // Load kid profiles
          try {
            const profilesRes = await getKidProfiles();
            const profiles = profilesRes?.data?.profiles ?? [];
            if (profiles?.length > 0) {
              setKidProfileState(profiles[0]);
            }
          } catch (_e) { /* no profiles yet */ }
        } else {
          await AsyncStorage.removeItem('auth_token');
          setAuthToken(null);
        }
      }
    } catch (_e) {
      await AsyncStorage.removeItem('auth_token').catch(() => {});
      setAuthToken(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStoredAuth();
  }, [loadStoredAuth]);

  const login = async (email: string, password: string) => {
    const res = await apiLogin(email, password);
    const t = res?.data?.token;
    const u = res?.data?.user;
    if (t && u) {
      await AsyncStorage.setItem('auth_token', t);
      setAuthToken(t);
      setToken(t);
      setUser(u);
      // Check kid profiles
      try {
        const profilesRes = await getKidProfiles();
        const profiles = profilesRes?.data?.profiles ?? [];
        if (profiles?.length > 0) {
          setKidProfileState(profiles[0]);
        }
      } catch (_e) { /* no profile */ }
    }
  };

  const signupFn = async (email: string, password: string, name: string) => {
    const res = await apiSignup(email, password, name);
    const t = res?.data?.token;
    const u = res?.data?.user;
    if (t && u) {
      await AsyncStorage.setItem('auth_token', t);
      setAuthToken(t);
      setToken(t);
      setUser(u);
    }
  };

  const logout = async () => {
    await AsyncStorage.removeItem('auth_token').catch(() => {});
    setAuthToken(null);
    setToken(null);
    setUser(null);
    setKidProfileState(null);
  };

  const setKidProfile = (profile: KidProfile) => {
    setKidProfileState(profile);
  };

  const refreshKidProfile = async () => {
    try {
      const profilesRes = await getKidProfiles();
      const profiles = profilesRes?.data?.profiles ?? [];
      if (profiles?.length > 0) {
        setKidProfileState(profiles[0]);
      }
    } catch (_e) { /* ignore */ }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        kidProfile,
        isLoading,
        isAuthenticated: !!token && !!user,
        hasKidProfile: !!kidProfile,
        login,
        signup: signupFn,
        logout,
        setKidProfile,
        refreshKidProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthState => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
