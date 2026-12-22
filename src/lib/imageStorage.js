import { supabase } from './supabase';
import { compressDataUrl } from '../utils/imageUpload';

export const IMAGE_BUCKET = 'home-images';

const NOTE_IMAGE_COMPACT_THRESHOLD = 360_000;
const SLIP_IMAGE_COMPACT_THRESHOLD = 450_000;
const STORAGE_COOLDOWN_MS = 5 * 60 * 1000;

let storageUnavailableUntil = 0;
let bucketPublicVerified = false;
let lastStorageState = { status: 'unknown', message: null };

export function resetStorageAvailabilityCache() {
  storageUnavailableUntil = 0;
  bucketPublicVerified = false;
  lastStorageState = { status: 'unknown', message: null };
}

export function getStorageAvailabilityState() {
  return { ...lastStorageState };
}

/**
 * Compute deterministic hex hash for content-addressed storage paths.
 * Uses SHA-256 via Web Crypto when available (HTTPS / localhost) and falls back
 * to dual 32-bit FNV-1a / Murmur-style mixing on non-secure LAN HTTP origins.
 */
export async function computeHashHex(arrayBuffer) {
  const bytes = arrayBuffer instanceof Uint8Array
    ? arrayBuffer
    : new Uint8Array(arrayBuffer);

  if (globalThis.crypto && globalThis.crypto.subtle && typeof globalThis.crypto.subtle.digest === 'function') {
    try {
      const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);
      const out = new Uint8Array(digest);
      let hex = '';
      for (let i = 0; i < out.length; i += 1) {
        hex += out[i].toString(16).padStart(2, '0');
      }
      return hex;
    } catch {
      // Fall through to deterministic JS fallback
    }
  }

  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < bytes.length; i += 1) {
    const b = bytes[i];
    h1 ^= b;
    h1 = Math.imul(h1, 0x01000193) >>> 0;
    h2 ^= b + ((i * 2654435761) >>> 0);
    h2 = Math.imul(h2 ^ (h2 >>> 15), 0x85ebca6b) >>> 0;
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 0x7feb352d) >>> 0;
  h1 = Math.imul(h1 ^ (h1 >>> 15), 0x846ca68b) >>> 0;
  h1 = (h1 ^ (h1 >>> 16)) >>> 0;

  h2 = Math.imul(h2 ^ (h2 >>> 13), 0xc2b2ae35) >>> 0;
  h2 = (h2 ^ (h2 >>> 16)) >>> 0;

  const lenHex = (bytes.length >>> 0).toString(16).padStart(8, '0');
  return `${h1.toString(16).padStart(8, '0')}${h2.toString(16).padStart(8, '0')}${lenHex}`;
}

function extensionFromMime(mime) {
  const m = String(mime || '').toLowerCase();
  if (m.includes('png')) return 'png';
  if (m.includes('webp')) return 'webp';
  if (m.includes('gif')) return 'gif';
  if (m.includes('svg')) return 'svg';
  return 'jpg';
}

/**
 * Parse a Base64 data URL directly into a Blob without fetch(dataUrl) quirks.
 */
export function dataUrlToBlob(dataUrl) {
  if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) {
    throw new Error('Invalid image data URL');
  }
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx === -1) {
    throw new Error('Malformed data URL');
  }
  const header = dataUrl.slice(5, commaIdx);
  const b64 = dataUrl.slice(commaIdx + 1);
  const isBase64 = /;base64$/i.test(header);
  const mime = (header.split(';')[0] || 'image/jpeg').trim().toLowerCase();
  const ext = extensionFromMime(mime);

  let bytes;
  if (isBase64) {
    const binary = globalThis.atob(b64);
    bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
  } else {
    const decoded = decodeURIComponent(b64);
    bytes = new Uint8Array(decoded.length);
    for (let i = 0; i < decoded.length; i += 1) {
      bytes[i] = decoded.charCodeAt(i);
    }
  }

  return {
    blob: new Blob([bytes], { type: mime }),
    mime,
    ext
  };
}

function classifyStorageError(err) {
  const status = Number(err?.statusCode || err?.status || 0);
  const msg = String(err?.message || err?.error || err || '');

  if (status === 409 || /already exists|duplicate/i.test(msg)) {
    return { alreadyExists: true };
  }
  if (status === 402 || /quota|payment/i.test(msg)) {
    return {
      abortBatch: true,
      status: 'quota_exceeded',
      message: 'โควต้า Supabase เกินกำหนดชั่วคราว (402) ระบบจะเก็บรูปในเครื่องไว้ก่อนโดยไม่ให้ข้อมูลหาย'
    };
  }
  if (status === 404 || /bucket.*not found|not found.*bucket/i.test(msg)) {
    return {
      abortBatch: true,
      status: 'bucket_missing',
      message: `ยังไม่พบ Storage Bucket "${IMAGE_BUCKET}" ใน Supabase (กรุณารันคำสั่ง SQL ในเมนูตั้งค่าซิงค์)`
    };
  }
  if (
    status === 401 ||
    status === 403 ||
    /row-level security|policy|permission|unauthorized|forbidden/i.test(msg)
  ) {
    return {
      abortBatch: true,
      status: 'rls_error',
      message: `ติดสิทธิ์การเข้าถึง Storage Bucket "${IMAGE_BUCKET}" (กรุณารันคำสั่ง SQL สร้าง Policy)`
    };
  }
  return {
    abortBatch: false,
    status: 'error',
    message: msg || 'อัปโหลดรูปขึ้น Storage ไม่สำเร็จ'
  };
}

/**
 * Upload a Base64 data URL image to content-addressed Supabase Storage.
 * Verifies public read accessibility once per session before returning ok=true.
 */
export async function uploadDataUrlToStorage(
  dataUrl,
  {
    compress = true,
    maxDim = 1280,
    maxBytes = 220 * 1024,
    kind = 'note'
  } = {}
) {
  if (!supabase || typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) {
    return { ok: false, skipped: true };
  }
  if (Date.now() < storageUnavailableUntil) {
    return { ok: false, skipped: true, abortBatch: true, reason: lastStorageState.status };
  }

  let workingUrl = dataUrl;
  const compactThreshold = kind === 'slip' ? SLIP_IMAGE_COMPACT_THRESHOLD : NOTE_IMAGE_COMPACT_THRESHOLD;
  if (compress && workingUrl.length > compactThreshold) {
    try {
      const compressed = await compressDataUrl(workingUrl, { maxDim, maxBytes });
      if (typeof compressed === 'string' && compressed.startsWith('data:image/') && compressed.length < workingUrl.length) {
        workingUrl = compressed;
      }
    } catch {
      // Proceed with original dataUrl if compression fails
    }
  }

  let blobInfo;
  try {
    blobInfo = dataUrlToBlob(workingUrl);
  } catch (err) {
    return { ok: false, abortBatch: false, reason: 'invalid_data_url', error: err?.message };
  }

  let buffer;
  try {
    buffer = await blobInfo.blob.arrayBuffer();
  } catch (err) {
    return { ok: false, abortBatch: false, reason: 'read_error', error: err?.message };
  }

  const hash = await computeHashHex(buffer);
  const path = `img/${hash}.${blobInfo.ext}`;

  try {
    const { error: uploadError } = await supabase
      .storage
      .from(IMAGE_BUCKET)
      .upload(path, blobInfo.blob, {
        contentType: blobInfo.mime,
        cacheControl: '31536000',
        upsert: false
      });

    if (uploadError) {
      const classified = classifyStorageError(uploadError);
      if (!classified.alreadyExists) {
        if (classified.abortBatch) {
          lastStorageState = { status: classified.status, message: classified.message };
          storageUnavailableUntil = Date.now() + STORAGE_COOLDOWN_MS;
          return { ok: false, abortBatch: true, reason: classified.status, message: classified.message };
        }
        return { ok: false, abortBatch: false, reason: classified.status, message: classified.message };
      }
    }

    const { data: pubData } = supabase.storage.from(IMAGE_BUCKET).getPublicUrl(path);
    const publicUrl = pubData?.publicUrl || '';
    if (!publicUrl || !/^https:\/\//i.test(publicUrl)) {
      lastStorageState = {
        status: 'error',
        message: 'ไม่สามารถสร้าง Public URL สำหรับรูปภาพได้'
      };
      storageUnavailableUntil = Date.now() + STORAGE_COOLDOWN_MS;
      return { ok: false, abortBatch: true, reason: 'invalid_public_url' };
    }

    if (!bucketPublicVerified) {
      try {
        const checkRes = await fetch(publicUrl, { method: 'HEAD', mode: 'cors' });
        if (!checkRes.ok) {
          const message = `Bucket "${IMAGE_BUCKET}" ยังไม่เปิด Public Read (HTTP ${checkRes.status})`;
          lastStorageState = { status: 'rls_error', message };
          storageUnavailableUntil = Date.now() + STORAGE_COOLDOWN_MS;
          return { ok: false, abortBatch: true, reason: 'not_public', message };
        }
        bucketPublicVerified = true;
      } catch (err) {
        const message = `ไม่สามารถตรวจสอบสิทธิ์การอ่าน Public URL ของ "${IMAGE_BUCKET}" ได้`;
        lastStorageState = { status: 'rls_error', message };
        storageUnavailableUntil = Date.now() + STORAGE_COOLDOWN_MS;
        return { ok: false, abortBatch: true, reason: 'not_public', message: err?.message || message };
      }
    }

    lastStorageState = { status: 'ready', message: null };
    return { ok: true, url: publicUrl, path };
  } catch (err) {
    const classified = classifyStorageError(err);
    if (classified.abortBatch) {
      lastStorageState = { status: classified.status, message: classified.message };
      storageUnavailableUntil = Date.now() + STORAGE_COOLDOWN_MS;
      return { ok: false, abortBatch: true, reason: classified.status, message: classified.message };
    }
    return { ok: false, abortBatch: false, reason: classified.status, message: classified.message };
  }
}

/**
 * Count unique inline Base64 images currently stored inside app data.
 */
export function countInlineBase64Images({ notes = [], stages = [], expenses = [], houseImage = null } = {}) {
  const unique = new Set();

  if (Array.isArray(notes)) {
    for (const n of notes) {
      if (!Array.isArray(n?.attachments)) continue;
      for (const att of n.attachments) {
        if (att?.type === 'image' && typeof att.url === 'string' && att.url.startsWith('data:image/')) {
          unique.add(att.url);
        }
      }
    }
  }

  if (Array.isArray(stages)) {
    for (const s of stages) {
      if (typeof s?.photo === 'string' && s.photo.startsWith('data:image/')) {
        unique.add(s.photo);
      }
    }
  }

  if (Array.isArray(expenses)) {
    for (const e of expenses) {
      if (typeof e?.slipImage === 'string' && e.slipImage.startsWith('data:image/')) {
        unique.add(e.slipImage);
      }
    }
  }

  if (typeof houseImage === 'string' && houseImage.startsWith('data:image/')) {
    unique.add(houseImage);
  }

  return unique.size;
}
