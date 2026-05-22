'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { getStoredUser, getStoredAccessToken, getStoredRefreshToken, storeAuthSession, clearAuthSession, AuthSession, AuthUser } from '@/lib/auth';
import { useRouter } from 'next/navigation';

interface AuthContextType {
  user: AuthUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (session: AuthSession, redirectTo?: string) => void;
  logout: () => void;
  updateUser: (user: AuthUser) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const storedUser = getStoredUser();
    const storedToken = getStoredAccessToken();

    if (storedUser && storedToken) {
      setUser(storedUser);
      setAccessToken(storedToken);
      // Sync cookie so middleware can read it if they were logged in before this change
      document.cookie = `accessToken=${storedToken}; path=/; max-age=604800; SameSite=Lax`;
    }
    setIsLoading(false);
  }, []);

  const login = (session: AuthSession, redirectTo?: string) => {
    setUser(session.user);
    setAccessToken(session.accessToken);
    storeAuthSession(session);
    
    if (session.user.role === 'ADMIN') {
      router.push('/admin');
    } else {
      router.push(redirectTo || '/');
    }
  };

  const logout = () => {
    setUser(null);
    setAccessToken(null);
    clearAuthSession();
    router.push('/login');
  };

  const updateUser = (updatedUser: AuthUser) => {
    setUser(updatedUser);
    const refreshToken = getStoredRefreshToken() || '';
    storeAuthSession({ 
      user: updatedUser, 
      accessToken: accessToken || '', 
      refreshToken 
    });
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      accessToken, 
      isAuthenticated: !!user, 
      isLoading, 
      login, 
      logout,
      updateUser
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
