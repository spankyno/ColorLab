import chroma from 'chroma-js';
import type { ColorValue, ContrastResult, ColorBlindnessType } from '../types';

export function parseColor(input: string): chroma.Color | null {
  try {
    const c = chroma(input);
    if (!c) return null;
    return c;
  } catch {
    return null;
  }
}

export function isValidColor(input: string): boolean {
  return parseColor(input) !== null;
}

export function toColorValue(color: chroma.Color): ColorValue {
  const [r, g, b] = color.rgb();
  const [h, s, l] = color.hsl();
  const [hh, ss, v] = color.hsv();
  const [c, m, y, k] = color.cmyk();

  return {
    hex: color.hex('rgb'),
    rgb: {
      r: Math.round(r),
      g: Math.round(g),
      b: Math.round(b),
    },
    hsl: {
      h: isNaN(h) ? 0 : Math.round(h),
      s: isNaN(s) ? 0 : Math.round(s * 100),
      l: isNaN(l) ? 0 : Math.round(l * 100),
    },
    hsv: {
      h: isNaN(hh) ? 0 : Math.round(hh),
      s: isNaN(ss) ? 0 : Math.round(ss * 100),
      v: isNaN(v) ? 0 : Math.round(v * 100),
    },
    cmyk: {
      c: Math.round((c || 0) * 100),
      m: Math.round((m || 0) * 100),
      y: Math.round((y || 0) * 100),
      k: Math.round((k || 0) * 100),
    },
  };
}

export function formatColor(value: ColorValue, format: string): string {
  switch (format) {
    case 'hex':
      return value.hex.toUpperCase();
    case 'rgb':
      return `rgb(${value.rgb.r}, ${value.rgb.g}, ${value.rgb.b})`;
    case 'hsl':
      return `hsl(${value.hsl.h}, ${value.hsl.s}%, ${value.hsl.l}%)`;
    case 'hsv':
      return `hsv(${value.hsv.h}, ${value.hsv.s}%, ${value.hsv.v}%)`;
    case 'cmyk':
      return `cmyk(${value.cmyk.c}%, ${value.cmyk.m}%, ${value.cmyk.y}%, ${value.cmyk.k}%)`;
    default:
      return value.hex.toUpperCase();
  }
}

export function getContrast(fg: string, bg: string): ContrastResult {
  const ratio = chroma.contrast(fg, bg);
  return {
    ratio: Math.round(ratio * 100) / 100,
    aa: ratio >= 4.5,
    aaa: ratio >= 7,
    aaLarge: ratio >= 3,
    aaaLarge: ratio >= 4.5,
  };
}

export function isLightColor(hex: string): boolean {
  try {
    return chroma(hex).luminance() > 0.45;
  } catch {
    return true;
  }
}

export function randomColor(): string {
  return chroma.random().hex();
}

// Simplified color blindness simulation
const CB_MATRICES: Record<Exclude<ColorBlindnessType, 'none'>, number[][]> = {
  protanopia: [
    [0.567, 0.433, 0],
    [0.558, 0.442, 0],
    [0, 0.242, 0.758],
  ],
  deuteranopia: [
    [0.625, 0.375, 0],
    [0.7, 0.3, 0],
    [0, 0.3, 0.7],
  ],
  tritanopia: [
    [0.95, 0.05, 0],
    [0, 0.433, 0.567],
    [0, 0.475, 0.525],
  ],
  achromatopsia: [
    [0.299, 0.587, 0.114],
    [0.299, 0.587, 0.114],
    [0.299, 0.587, 0.114],
  ],
};

export function simulateColorBlindness(hex: string, type: ColorBlindnessType): string {
  if (type === 'none') return hex;
  try {
    const [r, g, b] = chroma(hex).rgb();
    const m = CB_MATRICES[type];
    const nr = Math.min(255, Math.max(0, r * m[0][0] + g * m[0][1] + b * m[0][2]));
    const ng = Math.min(255, Math.max(0, r * m[1][0] + g * m[1][1] + b * m[1][2]));
    const nb = Math.min(255, Math.max(0, r * m[2][0] + g * m[2][1] + b * m[2][2]));
    return chroma(nr, ng, nb).hex();
  } catch {
    return hex;
  }
}

export function generatePalette(
  baseHex: string,
  type: import('../types').PaletteType,
  count = 5
): string[] {
  try {
    const base = chroma(baseHex);
    const h = base.get('hsl.h') || 0;

    switch (type) {
      case 'complementary': {
        const comp = base.set('hsl.h', (h + 180) % 360);
        return [base.hex(), comp.hex()];
      }
      case 'analogous': {
        const colors = [];
        const step = 30;
        const start = -Math.floor((count - 1) / 2);
        for (let i = 0; i < count; i++) {
          colors.push(base.set('hsl.h', (h + (start + i) * step + 360) % 360).hex());
        }
        return colors;
      }
      case 'monochromatic': {
        return chroma
          .scale([base.brighten(2.2), base, base.darken(2.2)])
          .mode('lch')
          .colors(count);
      }
      case 'triadic': {
        return [
          base.hex(),
          base.set('hsl.h', (h + 120) % 360).hex(),
          base.set('hsl.h', (h + 240) % 360).hex(),
        ];
      }
      case 'tetradic': {
        return [
          base.hex(),
          base.set('hsl.h', (h + 90) % 360).hex(),
          base.set('hsl.h', (h + 180) % 360).hex(),
          base.set('hsl.h', (h + 270) % 360).hex(),
        ];
      }
      case 'split-complementary': {
        return [
          base.hex(),
          base.set('hsl.h', (h + 150) % 360).hex(),
          base.set('hsl.h', (h + 210) % 360).hex(),
        ];
      }
      default:
        return [base.hex()];
    }
  } catch {
    return [baseHex];
  }
}

/**
 * Extract dominant colors from ImageData using simple quantization + frequency.
 * Fast enough for client-side use on moderately sized images.
 */
export function extractColorsFromImageData(
  imageData: ImageData,
  maxColors = 8
): string[] {
  const data = imageData.data;
  const colorMap = new Map<string, number>();

  // Sample every few pixels for performance
  const step = Math.max(1, Math.floor(Math.sqrt(data.length / 4) / 80));
  for (let i = 0; i < data.length; i += 4 * step) {
    const a = data[i + 3];
    if (a < 128) continue; // skip transparent

    // Quantize to reduce unique colors
    const r = Math.round(data[i] / 24) * 24;
    const g = Math.round(data[i + 1] / 24) * 24;
    const b = Math.round(data[i + 2] / 24) * 24;
    const key = `${r},${g},${b}`;
    colorMap.set(key, (colorMap.get(key) || 0) + 1);
  }

  const sorted = Array.from(colorMap.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, maxColors * 3);

  const colors: string[] = [];
  for (const [key] of sorted) {
    const [r, g, b] = key.split(',').map(Number);
    try {
      const hex = chroma(r, g, b).hex();
      // Keep colors that are perceptually distinct
      const isDistinct = colors.every((c) => {
        try {
          return chroma.deltaE(c, hex) > 12;
        } catch {
          return true;
        }
      });
      if (isDistinct) {
        colors.push(hex);
        if (colors.length >= maxColors) break;
      }
    } catch {
      // skip invalid
    }
  }
  return colors;
}
