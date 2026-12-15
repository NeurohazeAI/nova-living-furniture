import { artDataUri, isArt } from './art';

/** Turn any stored image reference (art:, data: or https:) into something an <img> can load. */
export const resolveSrc = (ref: string): string => (isArt(ref) ? artDataUri(ref) : ref);

export class ImageError extends Error {}

/**
 * Read an image file, downscale it and re-encode as JPEG so it fits comfortably in localStorage.
 * (When you move to Supabase Storage you can upload the original file instead and keep only the URL.)
 */
export async function compressImage(file: File, maxDim = 1400, quality = 0.82): Promise<string> {
  if (!file.type.startsWith('image/')) throw new ImageError(`"${file.name}" is not an image file.`);
  if (file.size > 15 * 1024 * 1024) throw new ImageError(`"${file.name}" is larger than 15 MB. Choose a smaller image.`);
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = () => reject(new ImageError(`"${file.name}" could not be read as an image.`));
      i.src = url;
    });
    const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.max(1, Math.round(img.naturalWidth * scale));
    const h = Math.max(1, Math.round(img.naturalHeight * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new ImageError('Your browser could not process the image.');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    return canvas.toDataURL('image/jpeg', quality);
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Check whether a remote image URL loads (used for the preview in the product editor). */
export function probeImage(url: string, timeoutMs = 6000): Promise<boolean> {
  return new Promise((resolve) => {
    const i = new Image();
    const timer = setTimeout(() => resolve(false), timeoutMs);
    i.onload = () => { clearTimeout(timer); resolve(true); };
    i.onerror = () => { clearTimeout(timer); resolve(false); };
    i.src = url;
  });
}

export const approxBytes = (s: string) => new Blob([s]).size;
