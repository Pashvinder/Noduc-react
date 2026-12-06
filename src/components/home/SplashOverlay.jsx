/*
 * Splash screen overlay displaying Nodus wordmark logo on first session load.
 * Course concept: sessionStorage flag, CSS keyframe entrance/fade animation.
 */
import { useState, useEffect } from 'react';
import logoTextImg from '../../assets/logo_text.png';
import '../../styles/SplashOverlay.css';

function SplashOverlay() {
  const [visible, setVisible] = useState(() => {
    try {
      return !window.sessionStorage.getItem('nodus_splash_seen');
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (!visible) return undefined;
    try {
      window.sessionStorage.setItem('nodus_splash_seen', '1');
    } catch {
      // Ignore storage errors.
    }
    const timer = window.setTimeout(() => setVisible(false), 1850);
    return () => window.clearTimeout(timer);
  }, [visible]);

  if (!visible) {
    return null;
  }

  return (
    <div className="splash-overlay" aria-hidden="true">
      <div className="splash-logo">
        <img src={logoTextImg} alt="" />
      </div>
    </div>
  );
}

export default SplashOverlay;
