/*
 * Share card exporter reading CSS theme tokens and supporting PNG download or Web Share API.
 * Course concept: getComputedStyle CSS token reading, canvas.toBlob, navigator.canShare.
 */
import { drawShareCardCanvas } from './shareCardDraw.js';

function readToken(styles, name, fallbackName) {
  const val = styles.getPropertyValue(name).trim();
  if (val) return val;
  return fallbackName ? styles.getPropertyValue(fallbackName).trim() : '';
}

function loadSafeImage(src) {
  return new Promise((resolve) => {
    if (!src || typeof Image === 'undefined') { resolve(null); return; }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function canvasToBlob(canvas) {
  return new Promise((resolve, reject) => {
    try {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Failed to create image blob.'));
      }, 'image/png');
    } catch (err) {
      reject(err);
    }
  });
}

export function canShareFiles() {
  try {
    if (typeof navigator === 'undefined' || !navigator.share || !navigator.canShare) return false;
    const probe = new File([''], 'nodus.png', { type: 'image/png' });
    return navigator.canShare({ files: [probe] });
  } catch {
    return false;
  }
}

export async function buildShareCardBlob(data) {
  const styles = window.getComputedStyle(document.documentElement);
  const idx = data.palette || 1;
  const colors = {
    bg: readToken(styles, `--wrap-${idx}-bg`, '--primary'),
    fg: readToken(styles, `--wrap-${idx}-fg`, '--text-on-primary'),
  };
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');
  const img = await loadSafeImage(data.photo);
  drawShareCardCanvas(ctx, data, img, colors);

  try {
    return await canvasToBlob(canvas);
  } catch {
    drawShareCardCanvas(ctx, data, null, colors);
    return canvasToBlob(canvas);
  }
}

export async function downloadShareCard(data) {
  const blob = await buildShareCardBlob(data);
  const suffix = data.mode === 'journey' ? 'all' : `sem${data.sem || 1}`;
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `nodus-wrapped-${suffix}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export async function shareWrappedCard(data) {
  const blob = await buildShareCardBlob(data);
  const suffix = data.mode === 'journey' ? 'all' : `sem${data.sem || 1}`;
  const file = new File([blob], `nodus-wrapped-${suffix}.png`, { type: 'image/png' });
  await navigator.share({ title: 'Nodus Wrapped', files: [file] });
}
