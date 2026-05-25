import * as SecureStore from 'expo-secure-store';
import { AuthSession, User } from '@/types';

const ACCESS_TOKEN_KEY = 'yuva.accessToken';
const REFRESH_TOKEN_KEY = 'yuva.refreshToken';
const USER_KEY = 'yuva.user';

export async function getStoredAccessToken() {
  return SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
}

export async function getStoredRefreshToken() {
  return SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
}

export async function getStoredUser() {
  const rawUser = await SecureStore.getItemAsync(USER_KEY);
  if (!rawUser) return null;

  try {
    return JSON.parse(rawUser) as User;
  } catch {
    await SecureStore.deleteItemAsync(USER_KEY);
    return null;
  }
}

export async function getStoredSession() {
  const [accessToken, refreshToken, user] = await Promise.all([
    getStoredAccessToken(),
    getStoredRefreshToken(),
    getStoredUser(),
  ]);

  if (!accessToken || !refreshToken || !user) return null;
  return { accessToken, refreshToken, user } satisfies AuthSession;
}
const SAVED_SESSIONS_KEY = 'yuva.saved_sessions';

export async function getSavedSessions(): Promise<AuthSession[]> {
  const raw = await SecureStore.getItemAsync(SAVED_SESSIONS_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as AuthSession[];
  } catch {
    await SecureStore.deleteItemAsync(SAVED_SESSIONS_KEY);
    return [];
  }
}

export async function saveSessionToList(session: AuthSession) {
  const sessions = await getSavedSessions();
  const next = sessions.filter((s) => s.user.id !== session.user.id);
  next.push(session);
  await SecureStore.setItemAsync(SAVED_SESSIONS_KEY, JSON.stringify(next));
}

export async function removeSessionFromList(userId: string) {
  const sessions = await getSavedSessions();
  const next = sessions.filter((s) => s.user.id !== userId);
  await SecureStore.setItemAsync(SAVED_SESSIONS_KEY, JSON.stringify(next));
}

export async function clearAllSavedSessions() {
  await SecureStore.deleteItemAsync(SAVED_SESSIONS_KEY);
}

export async function storeAuthSession(session: AuthSession) {
  await Promise.all([
    SecureStore.setItemAsync(ACCESS_TOKEN_KEY, session.accessToken),
    SecureStore.setItemAsync(REFRESH_TOKEN_KEY, session.refreshToken),
    SecureStore.setItemAsync(USER_KEY, JSON.stringify(session.user)),
    saveSessionToList(session),
  ]);
}

export async function clearAuthSession() {
  await Promise.all([
    SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY),
    SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY),
    SecureStore.deleteItemAsync(USER_KEY),
  ]);
}
