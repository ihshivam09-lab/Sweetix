import { createClient } from '@supabase/supabase-js';
import { firebaseAuth } from './firebase';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      accessToken: async () => {
        if (!firebaseAuth?.currentUser) return null;
        try {
          return await firebaseAuth.currentUser.getIdToken(false);
        } catch {
          return null;
        }
      },
    })
  : null;

/**
 * Converts a base64 DataURL back into a Blob for private Supabase Storage upload.
 */
export function dataUrlToBlob(dataUrl) {
  if (!dataUrl || typeof dataUrl !== 'string' || !dataUrl.startsWith('data:')) {
    return null;
  }
  const [header, base64] = dataUrl.split(',');
  const mimeMatch = header.match(/data:(.*?);base64/);
  const mime = mimeMatch ? mimeMatch[1] : 'application/octet-stream';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}

export function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.readAsDataURL(file);
  });
}

/**
 * Uploads a File/Blob directly to a private Supabase Storage bucket with real XHR upload progress (0 -> 100%)
 * and returns { path, signedUrl } (7-day signed URL). Throws on failure (never silently skips).
 */
export async function uploadPrivateFileWithProgress({
  bucket,
  fileOrBlob,
  fileName,
  userId,
  onProgress,
}) {
  if (!isSupabaseConfigured || !supabase || !firebaseAuth?.currentUser || !userId) {
    throw new Error('Sign in required to upload files securely to cloud storage.');
  }
  if (!fileOrBlob) {
    throw new Error('No file selected for upload.');
  }

  const token = await firebaseAuth.currentUser.getIdToken(false);
  const safeName = (fileName || 'upload.bin').replace(/[^a-zA-Z0-9._-]/g, '_');
  const objectPath = `${userId}/${Date.now()}-${safeName}`;
  const encodedPath = objectPath
    .split('/')
    .map((seg) => encodeURIComponent(seg))
    .join('/');
  const uploadUrl = `${supabaseUrl.replace(/\/+$/, '')}/storage/v1/object/${encodeURIComponent(bucket)}/${encodedPath}`;

  if (typeof onProgress === 'function') onProgress(5);

  await new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', uploadUrl, true);
    xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    xhr.setRequestHeader('apikey', supabaseAnonKey);
    xhr.setRequestHeader('x-upsert', 'false');
    if (fileOrBlob.type) {
      xhr.setRequestHeader('Content-Type', fileOrBlob.type);
    }

    xhr.upload.onprogress = (evt) => {
      if (evt.lengthComputable && typeof onProgress === 'function') {
        const pct = Math.min(99, Math.max(10, Math.round((evt.loaded / evt.total) * 100)));
        onProgress(pct);
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        if (typeof onProgress === 'function') onProgress(100);
        resolve(xhr.responseText);
      } else {
        let errMsg = `Upload failed (HTTP ${xhr.status})`;
        try {
          const parsed = JSON.parse(xhr.responseText || '{}');
          if (parsed?.message || parsed?.error) errMsg = parsed.message || parsed.error;
        } catch {
          // ignore parse error
        }
        reject(new Error(errMsg));
      }
    };

    xhr.onerror = () => reject(new Error('Network error while uploading file. Please try again.'));
    xhr.send(fileOrBlob);
  });

  const { data: signedData } = await supabase.storage
    .from(bucket)
    .createSignedUrl(objectPath, 604800);

  return {
    path: objectPath,
    signedUrl: signedData?.signedUrl || null,
  };
}

/**
 * Uploads a product video or image directly to a public Supabase Storage bucket ('product-media')
 * with live XHR upload progress (0 -> 100%) and returns { path, publicUrl }.
 */
export async function uploadPublicMediaWithProgress({
  bucket = 'product-media',
  fileOrBlob,
  fileName,
  folder = 'videos',
  onProgress,
}) {
  if (!isSupabaseConfigured || !supabase || !firebaseAuth?.currentUser) {
    throw new Error('Admin sign-in required to upload product media.');
  }
  if (!fileOrBlob) {
    throw new Error('No file selected for upload.');
  }

  const token = await firebaseAuth.currentUser.getIdToken(false);
  const safeName = (fileName || 'media.bin').replace(/[^a-zA-Z0-9._-]/g, '_');
  const cleanFolder = String(folder || 'videos').replace(/[^a-zA-Z0-9_-]/g, '');
  const objectPath = `${cleanFolder}/${Date.now()}-${safeName}`;
  const encodedPath = objectPath
    .split('/')
    .map((seg) => encodeURIComponent(seg))
    .join('/');
  const uploadUrl = `${supabaseUrl.replace(/\/+$/, '')}/storage/v1/object/${encodeURIComponent(bucket)}/${encodedPath}`;

  if (typeof onProgress === 'function') onProgress(5);

  await new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', uploadUrl, true);
    xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    xhr.setRequestHeader('apikey', supabaseAnonKey);
    xhr.setRequestHeader('x-upsert', 'false');
    if (fileOrBlob.type) {
      xhr.setRequestHeader('Content-Type', fileOrBlob.type);
    }

    xhr.upload.onprogress = (evt) => {
      if (evt.lengthComputable && typeof onProgress === 'function') {
        const pct = Math.min(99, Math.max(10, Math.round((evt.loaded / evt.total) * 100)));
        onProgress(pct);
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        if (typeof onProgress === 'function') onProgress(100);
        resolve(xhr.responseText);
      } else {
        let errMsg = `Upload failed (HTTP ${xhr.status})`;
        try {
          const parsed = JSON.parse(xhr.responseText || '{}');
          if (parsed?.message || parsed?.error) errMsg = parsed.message || parsed.error;
        } catch {
          // ignore
        }
        reject(new Error(errMsg));
      }
    };

    xhr.onerror = () => reject(new Error('Network error while uploading product media.'));
    xhr.send(fileOrBlob);
  });

  const { data: pubData } = supabase.storage.from(bucket).getPublicUrl(objectPath);
  return {
    path: objectPath,
    publicUrl: pubData?.publicUrl || null,
  };
}
