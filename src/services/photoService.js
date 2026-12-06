/*
 * Uploads student profile photos to Supabase Storage or resizes locally via canvas.
 * Course concept: FileReader API, HTML5 Canvas resizing, async/await, Supabase Storage.
 */
import { supabase, isSupabaseConfigured } from './supabase.js';

const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
const MAX_FILE_BYTES = 1024 * 1024;
const MAX_DIMENSION = 256;
const TARGET_DATA_URL_LENGTH = 130000;

export function validatePhotoFile(file) {
  if (!file) {
    return '';
  }
  if (!ALLOWED_TYPES.includes(file.type)) {
    return 'Use PNG, JPEG, or WebP.';
  }
  if (file.size > MAX_FILE_BYTES) {
    return 'Max file size is 1 MB.';
  }
  return '';
}

function resizeWithCanvas(dataUrl) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, MAX_DIMENSION / Math.max(img.width, img.height));
      const width = Math.max(1, Math.round(img.width * scale));
      const height = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);

      let result = canvas.toDataURL('image/jpeg', 0.8);
      if (result.length > TARGET_DATA_URL_LENGTH) {
        result = canvas.toDataURL('image/jpeg', 0.6);
      }
      resolve(result);
    };
    img.onerror = () => reject(new Error('Could not read image.'));
    img.src = dataUrl;
  });
}

function readAsDataUrlFallback(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const resized = await resizeWithCanvas(String(event.target.result || ''));
        resolve(resized);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = () => reject(new Error('Could not read file.'));
    reader.readAsDataURL(file);
  });
}

export async function uploadPhoto(file) {
  const errorText = validatePhotoFile(file);
  if (errorText) {
    throw new Error(errorText);
  }

  if (!isSupabaseConfigured || !supabase) {
    return readAsDataUrlFallback(file);
  }

  const ext = file.name && file.name.includes('.') ? file.name.split('.').pop() : 'jpg';
  const filePath = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage
    .from('student-photos')
    .upload(filePath, file, { upsert: true });

  if (error) {
    throw new Error(error.message || 'Photo upload failed.');
  }

  const { data } = supabase.storage.from('student-photos').getPublicUrl(filePath);
  return data.publicUrl;
}
