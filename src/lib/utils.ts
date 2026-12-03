import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand('copy');
      return true;
    } catch {
      return false;
    } finally {
      document.body.removeChild(textarea);
    }
  }
}

export function generateId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

/** Render a palette strip to PNG and trigger download */
export function downloadPalettePng(
  colors: string[],
  filename = 'palette.png',
  options?: { width?: number; height?: number; showLabels?: boolean }
) {
  const width = options?.width ?? 1200;
  const height = options?.height ?? 240;
  const showLabels = options?.showLabels ?? true;
  const n = Math.max(colors.length, 1);
  const swatchW = width / n;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  colors.forEach((color, i) => {
    ctx.fillStyle = color;
    ctx.fillRect(i * swatchW, 0, swatchW + 1, height);

    if (showLabels) {
      // Simple luminance check for label color
      const hex = color.replace('#', '');
      const r = parseInt(hex.slice(0, 2), 16) || 0;
      const g = parseInt(hex.slice(2, 4), 16) || 0;
      const b = parseInt(hex.slice(4, 6), 16) || 0;
      const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      ctx.fillStyle = lum > 0.55 ? 'rgba(0,0,0,0.75)' : 'rgba(255,255,255,0.9)';
      ctx.font = '600 14px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(color.toUpperCase(), i * swatchW + swatchW / 2, height - 16);
    }
  });

  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename.endsWith('.png') ? filename : `${filename}.png`;
    a.click();
    URL.revokeObjectURL(url);
  }, 'image/png');
}
