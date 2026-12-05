/*
 * Context provider for authentication state (role and userName) persisted in localStorage.
 * Course concept: Context API, custom hooks, global state.
 */
import { createContext, useContext } from 'react';
import useLocalStorage from '../hooks/useLocalStorage.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [authData, setAuthData] = useLocalStorage('nodus_auth', {
    role: null,
    userName: '',
  });

  function login(role, userName = '') {
    setAuthData({ role, userName });
  }

  function logout() {
    setAuthData({ role: null, userName: '' });
  }

  const value = {
    role: authData.role,
    userName: authData.userName,
    isAdmin: authData.role === 'admin',
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
}
