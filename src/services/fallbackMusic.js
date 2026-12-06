/*
 * Generative Web Audio API chord and beat loop used when wrap-theme.mp3 is absent or blocked.
 * Course concept: Web Audio API oscillators, gain envelopes, filtered noise percussion, cleanup.
 */
import { AUDIO_BPM } from '../utils/wrapConfig.js';

const CHORDS = [
  [261.63, 329.63],
  [220.0, 261.63],
  [174.61, 220.0],
  [196.0, 246.94],
];

function createNoiseBuffer(ctx) {
  const length = Math.max(1, Math.floor(ctx.sampleRate * 0.04));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (length * 0.35));
  }
  return buffer;
}

export function createFallbackMusic(bpm = AUDIO_BPM) {
  let ctx = null;
  let masterGain = null;
  let timerId = null;
  let noiseBuf = null;
  let step = 0;
  let targetVol = 0.5;
  let running = false;

  function playStep() {
    if (!ctx || !masterGain || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const beatSec = 60 / Math.max(40, Number(bpm) || 100);

    if (step % 4 === 0) {
      const pair = CHORDS[(step / 4) % CHORDS.length];
      const types = ['sine', 'triangle'];
      for (let i = 0; i < pair.length; i += 1) {
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        osc.type = types[i];
        osc.frequency.setValueAtTime(pair[i], now);
        env.gain.setValueAtTime(0.001, now);
        env.gain.linearRampToValueAtTime(0.14, now + 0.2);
        env.gain.exponentialRampToValueAtTime(0.001, now + beatSec * 3.8);
        osc.connect(env);
        env.connect(masterGain);
        osc.start(now);
        osc.stop(now + beatSec * 3.9);
      }
    }

    if (noiseBuf) {
      const src = ctx.createBufferSource();
      const filter = ctx.createBiquadFilter();
      const tickGain = ctx.createGain();
      src.buffer = noiseBuf;
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1400, now);
      tickGain.gain.setValueAtTime(0.04, now);
      tickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
      src.connect(filter);
      filter.connect(tickGain);
      tickGain.connect(masterGain);
      src.start(now);
    }
    step += 1;
  }

  function start() {
    const AudioCtx = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
    if (!AudioCtx || running) return;
    ctx = new AudioCtx();
    masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(targetVol, ctx.currentTime);
    masterGain.connect(ctx.destination);
    noiseBuf = createNoiseBuffer(ctx);
    running = true;
    step = 0;
    if (ctx.state === 'suspended' && ctx.resume) ctx.resume().catch(() => {});
    playStep();
    const beatMs = Math.round((60 / Math.max(40, Number(bpm) || 100)) * 1000);
    timerId = window.setInterval(playStep, beatMs);
  }

  function setVolume(vol) {
    targetVol = Math.max(0, Math.min(1, Number(vol) || 0));
    if (ctx && masterGain) {
      masterGain.gain.setValueAtTime(targetVol, ctx.currentTime);
    }
  }

  function pause() {
    if (ctx && ctx.state === 'running' && ctx.suspend) ctx.suspend().catch(() => {});
  }

  function resume() {
    if (ctx && ctx.state === 'suspended' && ctx.resume) ctx.resume().catch(() => {});
  }

  function stop() {
    running = false;
    if (timerId !== null) {
      window.clearInterval(timerId);
      timerId = null;
    }
    if (ctx && ctx.close) {
      ctx.close().catch(() => {});
    }
    ctx = null;
    masterGain = null;
  }

  return { start, stop, setVolume, pause, resume };
}
