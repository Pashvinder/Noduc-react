/*
 * Authentication Context tracking user, profile, loading state, and cross-tab sync.
 * Course concept: Context API, onAuthStateChange subscription, session lifecycle.
 */
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from '../services/supabase.js';
import { SESSION_KEY } from '../services/localAuthSeed.js';
import { fetchSupabaseProfile, clearNodusStorageKeys, updateOwnAvatar } from '../services/profileService.js';
import {
  getInitialSession,
  signUpAccount,
  signInAccount,
  signOutAccount,
  sendPasswordReset,
  updateAccountPassword,
  claimStudentForUser,
} from '../services/authService.js';
import { onboardStudentAccount } from '../services/studentOnboarding.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    getInitialSession()
      .then((session) => {
        if (!mounted) return;
        setUser(session ? session.user : null);
        setProfile(session ? session.profile : null);
      })
      .catch(() => {
        if (mounted) { setUser(null); setProfile(null); }
      })
      .finally(() => {
        if (mounted) setIsLoading(false);
      });

    if (!isSupabaseConfigured || !supabase) {
      function handleStorage(event) {
        if (event.key === SESSION_KEY || event.key === null) {
          getInitialSession().then((session) => {
            if (!mounted) return;
            setUser(session ? session.user : null);
            setProfile(session ? session.profile : null);
          });
        }
      }
      window.addEventListener('storage', handleStorage);
      return () => { mounted = false; window.removeEventListener('storage', handleStorage); };
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!mounted) return;
      if (!session) {
        clearNodusStorageKeys();
        setUser(null);
        setProfile(null);
        return;
      }
      setUser(session.user);
      try {
        const prof = await fetchSupabaseProfile(session.user.id);
        if (mounted) setProfile(prof);
      } catch {
        if (mounted) setProfile(null);
      }
    });
    return () => { mounted = false; subscription.unsubscribe(); };
  }, []);

  const signUp = useCallback(async (
    email,
    password,
    fullName,
    accountType,
    rollNo = '',
    studentDetails = null,
    avatarOptions = {}
  ) => {
    const res = await signUpAccount({
      email,
      password,
      fullName,
      accountType,
      rollNo,
      studentDetails,
      avatarFile: avatarOptions ? avatarOptions.avatarFile : null,
      avatarPreview: avatarOptions ? avatarOptions.avatarPreview : '',
    });
    if (!res.needsConfirmation) {
      setUser(res.user);
      setProfile(res.profile);
    }
    return res;
  }, []);

  const signIn = useCallback(async (email, password) => {
    const res = await signInAccount(email, password);
    setUser(res.user);
    setProfile(res.profile);
    return res;
  }, []);

  const signOut = useCallback(async () => {
    await signOutAccount();
    clearNodusStorageKeys();
    setUser(null);
    setProfile(null);
  }, []);

  const sendResetEmail = useCallback((email) => sendPasswordReset(email), []);
  const updatePassword = useCallback((newPassword) => updateAccountPassword(newPassword), []);

  const refreshProfile = useCallback(async () => {
    const session = await getInitialSession();
    setUser(session ? session.user : null);
    setProfile(session ? session.profile : null);
    return session ? session.profile : null;
  }, []);

  const updateMyAvatar = useCallback(async (avatarUrl) => {
    if (!user) throw new Error('Not signed in');
    const updated = await updateOwnAvatar(user.id, avatarUrl);
    setProfile(updated);
    return updated;
  }, [user]);

  const claimStudent = useCallback(async (rollNo) => {
    if (!user) return null;
    const claimedId = await claimStudentForUser(user.id, rollNo);
    if (claimedId) await refreshProfile();
    return claimedId;
  }, [user, refreshProfile]);

  const completeStudentProfile = useCallback(async (details) => {
    if (!user) return null;
    const createdId = await onboardStudentAccount({
      userId: user.id,
      fullName: (profile && profile.full_name) || user.email,
      email: user.email,
      details: { ...(details || {}), photo: (profile && profile.avatar_url) || '' },
    });
    if (createdId) await refreshProfile();
    return createdId;
  }, [user, profile, refreshProfile]);

  const role = profile ? profile.role : null;
  const userName = profile ? profile.full_name || (user && user.email) || '' : '';
  const value = {
    user, profile, isLoading, role, userName,
    isAdmin: role === 'admin',
    isStudent: role === 'student',
    isViewer: role === 'viewer',
    canManage: role === 'admin' || role === 'viewer',
    signUp, signIn, signOut, sendResetEmail, updatePassword, refreshProfile, updateMyAvatar, claimStudent, completeStudentProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
