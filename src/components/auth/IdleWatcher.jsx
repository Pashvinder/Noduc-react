/*
 * Headless watcher that signs out idle users after 30 minutes and shows a toast.
 * Course concept: Custom hook integration, Context composition, Router navigation.
 */
import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import useIdleSignOut from '../../hooks/useIdleSignOut.js';

function IdleWatcher() {
  const { role, signOut } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleIdle = useCallback(async () => {
    await signOut();
    showToast('Signed out (idle)');
    navigate('/', { replace: true });
  }, [signOut, showToast, navigate]);

  useIdleSignOut({
    isAuthenticated: Boolean(role),
    onIdle: handleIdle,
  });

  return null;
}

export default IdleWatcher;
