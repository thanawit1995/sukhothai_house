export async function exportSvgToJpeg(
  svgElement,
  {
    filename = 'floorplan-2d.jpg',
    backgroundColor = '#FCFBF7',
    title = '',
    targetLongSide = 3600,
    quality = 0.95
  } = {}
) {
  if (!svgElement) return;

  const clone = svgElement.cloneNode(true);
  clone.removeAttribute('class');
  clone.removeAttribute('style');

  const vbAttr = svgElement.getAttribute('viewBox');
  let vbW = 1600;
  let vbH = 1200;
  if (vbAttr) {
    const parts = vbAttr
      .trim()
      .split(/[\s,]+/)
      .map(Number);
    if (parts.length === 4 && parts[2] > 0 && parts[3] > 0) {
      vbW = parts[2];
      vbH = parts[3];
    }
  } else {
    const rect = svgElement.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      vbW = rect.width;
      vbH = rect.height;
    }
  }

  const aspect = vbW / vbH;
  let exportW = aspect >= 1 ? targetLongSide : Math.round(targetLongSide * aspect);
  let exportH = aspect >= 1 ? Math.round(targetLongSide / aspect) : targetLongSide;

  const maxPixels = 14_000_000;
  if (exportW * exportH > maxPixels) {
    const scaleDown = Math.sqrt(maxPixels / (exportW * exportH));
    exportW = Math.max(1, Math.round(exportW * scaleDown));
    exportH = Math.max(1, Math.round(exportH * scaleDown));
  }

  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');
  clone.setAttribute('width', String(exportW));
  clone.setAttribute('height', String(exportH));
  if (!clone.getAttribute('preserveAspectRatio')) {
    clone.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  }

  const styleEl = document.createElementNS('http://www.w3.org/2000/svg', 'style');
  styleEl.textContent =
    "text, tspan { font-family: 'Noto Sans Thai', 'Leelawadee UI', 'Thonburi', 'Tahoma', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; }";
  clone.insertBefore(styleEl, clone.firstChild);

  const svgString = new XMLSerializer().serializeToString(clone);
  const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const svgUrl = URL.createObjectURL(svgBlob);

  try {
    const img = await new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = (err) => reject(err);
      image.src = svgUrl;
    });

    if (typeof img.decode === 'function') {
      await img.decode().catch(() => {});
    }

    const pad = 36;
    const footerH = title ? 56 : 0;
    const canvas = document.createElement('canvas');
    canvas.width = exportW + pad * 2;
    canvas.height = exportH + pad * 2 + footerH;

    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable');

    ctx.fillStyle = backgroundColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, pad, pad, exportW, exportH);

    if (title) {
      const todayStr = new Date().toLocaleDateString('th-TH', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
      ctx.fillStyle = '#57534E';
      ctx.font =
        "600 22px 'Noto Sans Thai', 'Leelawadee UI', 'Tahoma', -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.textBaseline = 'middle';
      const textY = exportH + pad + footerH / 2 + 4;
      ctx.textAlign = 'left';
      ctx.fillText(title, pad, textY);

      ctx.font =
        "500 18px 'Noto Sans Thai', 'Leelawadee UI', 'Tahoma', -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.textAlign = 'right';
      ctx.fillText(`${canvas.width} × ${canvas.height} px • ${todayStr}`, canvas.width - pad, textY);
    }

    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
    const link = document.createElement('a');
    link.download = filename;

    if (blob) {
      const jpegUrl = URL.createObjectURL(blob);
      link.href = jpegUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(jpegUrl), 4000);
    } else {
      link.href = canvas.toDataURL('image/jpeg', quality);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  } finally {
    URL.revokeObjectURL(svgUrl);
  }
}
