export const IMAGE_FILE_ACCEPT = 'image/*,.heic,.heif,image/heic,image/heif';

const HEIC_MIME_TYPES = new Set([
  'image/heic',
  'image/heif',
  'image/heic-sequence',
  'image/heif-sequence'
]);

const HEIC_BRANDS = new Set([
  'heic',
  'heix',
  'hevc',
  'hevx',
  'heim',
  'heis',
  'hevm',
  'hevs',
  'mif1',
  'msf1'
]);

function hasHeicExtension(name = '') {
  return /\.(heic|heif)$/i.test(name.trim());
}

async function hasHeicMagicBytes(blob) {
  try {
    const header = new Uint8Array(await blob.slice(0, 64).arrayBuffer());
    if (header.length < 12) return false;
    const boxType = String.fromCharCode(header[4], header[5], header[6], header[7]);
    if (boxType !== 'ftyp') return false;
    const majorBrand = String.fromCharCode(header[8], header[9], header[10], header[11]).toLowerCase();
    if (HEIC_BRANDS.has(majorBrand)) return true;
    const boxSize = Math.min(
      header.length,
      ((header[0] << 24) | (header[1] << 16) | (header[2] << 8) | header[3]) >>> 0
    );
    for (let offset = 16; offset + 4 <= boxSize; offset += 4) {
      const compatBrand = String.fromCharCode(
        header[offset],
        header[offset + 1],
        header[offset + 2],
        header[offset + 3]
      ).toLowerCase();
      if (HEIC_BRANDS.has(compatBrand)) return true;
    }
    return false;
  } catch {
    return false;
  }
}

export async function isHeicFile(file) {
  if (!file) return false;
  const mime = (file.type || '').toLowerCase().trim();
  if (HEIC_MIME_TYPES.has(mime)) return true;
  if (hasHeicExtension(file.name)) return true;
  return hasHeicMagicBytes(file);
}

function loadViaImage(blob) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      const width = img.naturalWidth || img.width;
      const height = img.naturalHeight || img.height;
      if (!width || !height) {
        URL.revokeObjectURL(url);
        reject(new Error('Image has invalid dimensions'));
        return;
      }
      resolve({
        source: img,
        width,
        height,
        close: () => URL.revokeObjectURL(url)
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Browser cannot decode image'));
    };
    img.src = url;
  });
}

async function loadDrawable(blob) {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(blob);
      if (bitmap.width > 0 && bitmap.height > 0) {
        return {
          source: bitmap,
          width: bitmap.width,
          height: bitmap.height,
          close: () => bitmap.close()
        };
      }
      bitmap.close();
    } catch {
      // Fall back to HTMLImageElement below
    }
  }
  return loadViaImage(blob);
}

function estimateDataUrlBytes(dataUrl) {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx === -1) return dataUrl.length;
  const base64Len = dataUrl.length - commaIdx - 1;
  return Math.ceil((base64Len * 3) / 4);
}

function drawToJpegDataUrl(drawable, targetW, targetH, quality) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(targetW));
  canvas.height = Math.max(1, Math.round(targetH));
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('ไม่สามารถเตรียมรูปภาพบนเบราว์เซอร์ได้');
  }
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(drawable.source, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', quality);
}

function encodeDrawableToCompactJpeg(
  drawable,
  {
    maxDim = 1280,
    minDim = 640,
    initialQuality = 0.82,
    maxBytes = 220 * 1024
  } = {}
) {
  const longest = Math.max(drawable.width, drawable.height);
  let scale = longest > maxDim ? maxDim / longest : 1;
  const minScale = longest > minDim ? minDim / longest : 1;
  const qualities = [initialQuality, 0.72, 0.62, 0.52].filter(
    (q, idx, arr) => q > 0 && q <= 1 && arr.indexOf(q) === idx
  );

  let bestUrl = '';
  for (let pass = 0; pass < 4; pass++) {
    const w = drawable.width * scale;
    const h = drawable.height * scale;

    for (const q of qualities) {
      const candidate = drawToJpegDataUrl(drawable, w, h, q);
      bestUrl = candidate;
      if (estimateDataUrlBytes(candidate) <= maxBytes) {
        return candidate;
      }
    }

    if (scale <= minScale + 0.01) {
      break;
    }
    scale = Math.max(minScale, scale * 0.8);
  }

  return bestUrl;
}

/**
 * Decode, optionally convert HEIC/HEIF -> JPEG (via lazy-loaded heic-to/csp),
 * resize, and compress any uploaded image so it displays across all devices
 * and fits safely in localStorage & Supabase JSONB sync.
 */
export async function processUploadedImage(file, options = {}) {
  if (!file) {
    throw new Error('ไม่พบไฟล์รูปภาพที่เลือก');
  }

  const heicDetected = await isHeicFile(file);
  const mime = (file.type || '').toLowerCase().trim();
  if (!heicDetected && mime && !mime.startsWith('image/')) {
    throw new Error('รองรับเฉพาะไฟล์รูปภาพ (JPG, PNG, WebP, HEIC/HEIF)');
  }

  let drawable = null;
  try {
    try {
      drawable = await loadDrawable(file);
    } catch {
      const nameLower = (file.name || '').toLowerCase();
      const obviouslyOtherFormat =
        /\.(jpe?g|png|gif|webp|bmp|svg|avif)$/i.test(nameLower) &&
        !HEIC_MIME_TYPES.has(mime);
      if (!heicDetected && obviouslyOtherFormat) {
        throw new Error('ไม่สามารถเปิดไฟล์รูปภาพนี้ได้ กรุณาลองเลือกไฟล์รูปอื่น');
      }

      // Browser cannot natively decode this file (common for HEIC on Chrome/Windows/Android).
      const { heicTo, isHeic } = await import('heic-to/csp');
      const confirmedHeic = heicDetected || (await isHeic(file).catch(() => false));
      if (!confirmedHeic) {
        throw new Error('ไม่สามารถเปิดไฟล์รูปภาพนี้ได้ กรุณาลองเลือกไฟล์ JPG, PNG หรือ HEIC/HEIF อื่น');
      }

      let converted;
      try {
        converted = await heicTo({
          blob: file,
          type: 'image/jpeg',
          quality: 0.86
        });
      } catch {
        throw new Error('แปลงไฟล์ HEIC ไม่สำเร็จ กรุณาลองเลือกรูปอื่นหรือแปลงเป็น JPG ก่อนอัปโหลด');
      }

      const jpegBlob = Array.isArray(converted) ? converted[0] : converted;
      if (!jpegBlob) {
        throw new Error('แปลงไฟล์ HEIC ไม่สำเร็จ กรุณาลองใหม่อีกครั้ง');
      }
      drawable = await loadDrawable(jpegBlob);
    }

    return encodeDrawableToCompactJpeg(drawable, options);
  } finally {
    if (drawable) drawable.close();
  }
}

/**
 * Re-compress an existing data URL image (e.g., after cropping/drawing in ImageViewerModal)
 * so saving edited note attachments does not exceed localStorage quota.
 */
export async function compressDataUrl(dataUrl, options = {}) {
  if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) {
    return dataUrl;
  }
  try {
    const res = await fetch(dataUrl);
    const blob = await res.blob();
    const drawable = await loadDrawable(blob);
    try {
      return encodeDrawableToCompactJpeg(drawable, options);
    } finally {
      drawable.close();
    }
  } catch {
    return dataUrl;
  }
}
