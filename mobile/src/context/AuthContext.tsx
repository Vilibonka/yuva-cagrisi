import React, { createContext, PropsWithChildren, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '@/lib/api';
import {
  clearAuthSession,
  getStoredSession,
  storeAuthSession,
  getSavedSessions,
  removeSessionFromList,
  clearAllSavedSessions,
} from '@/lib/auth-storage';
import { AuthSession, User } from '@/types';

interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
  contactPhone?: string;
  city?: string;
  district?: string;
}

interface AuthContextValue {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  savedSessions: AuthSession[];
  signIn: (email: string, password: string) => Promise<AuthSession>;
  signUp: (payload: RegisterPayload) => Promise<AuthSession>;
  logout: () => Promise<void>;
  logoutAll: () => Promise<void>;
  switchAccount: (userId: string) => Promise<void>;
  removeAccount: (userId: string) => Promise<void>;
  setSession: (session: AuthSession) => Promise<void>;
  updateUser: (nextUser: User) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [savedSessions, setSavedSessions] = useState<AuthSession[]>([]);

  const refreshSavedSessions = useCallback(async () => {
    const list = await getSavedSessions();
    setSavedSessions(list);
  }, []);

  useEffect(() => {
    getStoredSession()
      .then((session) => {
        if (session) {
          setUser(session.user);
          setAccessToken(session.accessToken);
        }
      })
      .then(() => refreshSavedSessions())
      .finally(() => setIsLoading(false));
  }, [refreshSavedSessions]);

  const setSession = useCallback(async (session: AuthSession) => {
    await storeAuthSession(session);
    setUser(session.user);
    setAccessToken(session.accessToken);
    await refreshSavedSessions();
  }, [refreshSavedSessions]);

  const signIn = useCallback(async (email: string, password: string) => {
    const { data } = await api.post('/auth/login', { email, password });
    const session: AuthSession = {
      user: data.user,
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
    };
    await setSession(session);
    return session;
  }, [setSession]);

  const signUp = useCallback(async (payload: RegisterPayload) => {
    const { data } = await api.post('/auth/register', payload);
    const session: AuthSession = {
      user: data.user,
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
    };
    await setSession(session);
    return session;
  }, [setSession]);

  const logout = useCallback(async () => {
    if (user) {
      await removeSessionFromList(user.id);
    }
    const list = await getSavedSessions();
    const other = list.find((s) => s.user.id !== user?.id);
    if (other) {
      await storeAuthSession(other);
      setUser(other.user);
      setAccessToken(other.accessToken);
    } else {
      await clearAuthSession();
      setUser(null);
      setAccessToken(null);
    }
    await refreshSavedSessions();
  }, [user, refreshSavedSessions]);

  const logoutAll = useCallback(async () => {
    await clearAuthSession();
    await clearAllSavedSessions();
    setUser(null);
    setAccessToken(null);
    setSavedSessions([]);
  }, []);

  const switchAccount = useCallback(async (userId: string) => {
    const list = await getSavedSessions();
    const found = list.find((s) => s.user.id === userId);
    if (found) {
      setIsLoading(true);
      await storeAuthSession(found);
      setUser(found.user);
      setAccessToken(found.accessToken);
      await refreshSavedSessions();
      setIsLoading(false);
    }
  }, [refreshSavedSessions]);

  const removeAccount = useCallback(async (userId: string) => {
    await removeSessionFromList(userId);
    if (user?.id === userId) {
      const list = await getSavedSessions();
      const other = list.find((s) => s.user.id !== userId);
      if (other) {
        await storeAuthSession(other);
        setUser(other.user);
        setAccessToken(other.accessToken);
      } else {
        await clearAuthSession();
        setUser(null);
        setAccessToken(null);
      }
    }
    await refreshSavedSessions();
  }, [user, refreshSavedSessions]);

  const updateUser = useCallback(async (nextUser: User) => {
    setUser(nextUser);
    const session = await getStoredSession();
    if (session) {
      await storeAuthSession({ ...session, user: nextUser });
      await refreshSavedSessions();
    }
  }, [refreshSavedSessions]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      accessToken,
      isAuthenticated: !!user,
      isLoading,
      savedSessions,
      signIn,
      signUp,
      logout,
      logoutAll,
      switchAccount,
      removeAccount,
      setSession,
      updateUser,
    }),
    [accessToken, isLoading, logout, logoutAll, savedSessions, setSession, signIn, signUp, switchAccount, removeAccount, updateUser, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
