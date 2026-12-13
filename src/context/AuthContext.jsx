import { createContext, useContext, useState } from 'react';
import { createAuthToken, validateAuthToken } from '../utils/authToken';

const AUTH_STORAGE_KEY = 'taskflow_auth_token_v1';

const AuthContext = createContext(null);

function readStoredUser() {
  try {
    const rememberedToken = localStorage.getItem(AUTH_STORAGE_KEY);
    const sessionToken = sessionStorage.getItem(AUTH_STORAGE_KEY);
    const rememberedUser = validateAuthToken(rememberedToken);
    const sessionUser = validateAuthToken(sessionToken);

    if (rememberedToken && !rememberedUser?.remember) {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    }
    if (sessionToken && (!sessionUser || sessionUser.remember)) {
      sessionStorage.removeItem(AUTH_STORAGE_KEY);
    }

    if (rememberedUser?.remember) return rememberedUser;
    if (sessionUser && !sessionUser.remember) return sessionUser;

    return null;
  } catch (error) {
    console.error('Unable to restore the saved authentication session.', error);
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);

  function login({ username, remember }) {
    const token = createAuthToken(username, remember);
    const nextUser = validateAuthToken(token);
    if (!nextUser) {
      throw new Error('The simulated authentication token could not be validated.');
    }

    try {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      sessionStorage.removeItem(AUTH_STORAGE_KEY);
      const storage = remember ? localStorage : sessionStorage;
      storage.setItem(AUTH_STORAGE_KEY, token);
    } catch (error) {
      console.error('Unable to save the authentication session.', error);
      throw new Error('Unable to save your session in this browser. Check storage permissions and try again.');
    }

    setUser(nextUser);
    return nextUser;
  }

  function logout() {
    setUser(null);
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      sessionStorage.removeItem(AUTH_STORAGE_KEY);
    } catch (error) {
      console.error('Unable to clear the saved authentication session.', error);
    }
  }

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: Boolean(user), login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
