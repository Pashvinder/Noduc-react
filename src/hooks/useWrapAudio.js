/*
 * Background audio hook managing looping track preload, 1.5s fade-in, 0.8s fade-out, mute memory, and fallback synth.
 * Course concept: Browser Audio object, useRef lifecycle, localStorage persistence, Web Audio fallback.
 */
import { useState, useRef, useEffect, useCallback } from 'react';
import useLocalStorage from './useLocalStorage.js';
import { AUDIO_FILE, AUDIO_BPM, MUSIC_VOLUME } from '../utils/wrapConfig.js';
import { createFallbackMusic } from '../services/fallbackMusic.js';

function useWrapAudio() {
  const [isMuted, setIsMuted] = useLocalStorage('nodus_wrap_muted', false);
  const [isUsingFallback, setIsUsingFallback] = useState(false);

  const audioRef = useRef(null);
  const fallbackRef = useRef(null);
  const fadeTimerRef = useRef(null);
  const startedRef = useRef(false);
  const failedRef = useRef(false);
  const mutedRef = useRef(isMuted);

  useEffect(() => {
    mutedRef.current = isMuted;
  }, [isMuted]);

  const clearFade = useCallback(() => {
    if (fadeTimerRef.current !== null) {
      window.clearInterval(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
  }, []);

  const applyVolume = useCallback((vol) => {
    const clamped = Math.max(0, Math.min(1, vol));
    if (audioRef.current) audioRef.current.volume = clamped;
    if (fallbackRef.current) fallbackRef.current.setVolume(clamped);
  }, []);

  const fadeTo = useCallback(
    (fromVol, toVol, durationMs, onDone) => {
      clearFade();
      const steps = Math.max(1, Math.round(durationMs / 50));
      let count = 0;
      applyVolume(fromVol);
      fadeTimerRef.current = window.setInterval(() => {
        count += 1;
        const ratio = Math.min(1, count / steps);
        applyVolume(fromVol + (toVol - fromVol) * ratio);
        if (ratio >= 1) {
          clearFade();
          if (onDone) onDone();
        }
      }, 50);
    },
    [clearFade, applyVolume]
  );

  const startFallback = useCallback(() => {
    failedRef.current = true;
    setIsUsingFallback(true);
    if (!fallbackRef.current) fallbackRef.current = createFallbackMusic(AUDIO_BPM);
    fallbackRef.current.start();
    const target = mutedRef.current ? 0 : MUSIC_VOLUME;
    fadeTo(0, target, 1500);
  }, [fadeTo]);

  useEffect(() => {
    if (typeof Audio === 'undefined') {
      failedRef.current = true;
      return undefined;
    }
    const audio = new Audio(AUDIO_FILE);
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = 0;
    function handleError() {
      failedRef.current = true;
      setIsUsingFallback(true);
      if (startedRef.current) startFallback();
    }
    audio.addEventListener('error', handleError);
    audioRef.current = audio;

    return () => {
      clearFade();
      audio.removeEventListener('error', handleError);
      audio.pause();
      audio.src = '';
      audioRef.current = null;
      if (fallbackRef.current) {
        fallbackRef.current.stop();
        fallbackRef.current = null;
      }
    };
  }, [clearFade, startFallback]);

  const startMusic = useCallback(() => {
    startedRef.current = true;
    const target = mutedRef.current ? 0 : MUSIC_VOLUME;
    if (failedRef.current || !audioRef.current) {
      startFallback();
      return;
    }
    try {
      const playPromise = audioRef.current.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise.then(() => fadeTo(0, target, 1500)).catch(() => startFallback());
      } else {
        fadeTo(0, target, 1500);
      }
    } catch {
      startFallback();
    }
  }, [fadeTo, startFallback]);

  const stopMusic = useCallback(() => {
    if (!startedRef.current) return;
    startedRef.current = false;
    const currentVol = mutedRef.current ? 0 : MUSIC_VOLUME;
    fadeTo(currentVol, 0, 800, () => {
      if (audioRef.current) audioRef.current.pause();
      if (fallbackRef.current) fallbackRef.current.stop();
    });
  }, [fadeTo]);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      mutedRef.current = next;
      clearFade();
      applyVolume(next ? 0 : MUSIC_VOLUME);
      return next;
    });
  }, [setIsMuted, clearFade, applyVolume]);

  const setTabHidden = useCallback((hidden) => {
    if (!startedRef.current) return;
    if (hidden) {
      if (audioRef.current && !failedRef.current) audioRef.current.pause();
      if (fallbackRef.current) fallbackRef.current.pause();
      return;
    }
    if (!failedRef.current && audioRef.current && audioRef.current.play) {
      const p = audioRef.current.play();
      if (p && p.catch) p.catch(() => {});
    }
    if (fallbackRef.current) fallbackRef.current.resume();
  }, []);

  return { startMusic, stopMusic, toggleMute, setTabHidden, isMuted: Boolean(isMuted), isUsingFallback };
}

export default useWrapAudio;
