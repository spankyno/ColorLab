export type ColorFormat = 'hex' | 'rgb' | 'hsl' | 'hsv' | 'cmyk';

export interface ColorValue {
  hex: string;
  rgb: { r: number; g: number; b: number };
  hsl: { h: number; s: number; l: number };
  hsv: { h: number; s: number; v: number };
  cmyk: { c: number; m: number; y: number; k: number };
}

export type PaletteType =
  | 'complementary'
  | 'analogous'
  | 'monochromatic'
  | 'triadic'
  | 'tetradic'
  | 'split-complementary'
  | 'custom';

export interface Palette {
  id: string;
  name: string;
  colors: string[];
  type: PaletteType;
  createdAt: number;
  updatedAt: number;
  favorite?: boolean;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  palettes: Palette[];
  createdAt: number;
  updatedAt: number;
}

export interface GradientStop {
  color: string;
  position: number;
}

export interface Gradient {
  id: string;
  name: string;
  type: 'linear' | 'radial';
  angle: number;
  stops: GradientStop[];
  createdAt: number;
}

export type ColorBlindnessType =
  | 'none'
  | 'protanopia'
  | 'deuteranopia'
  | 'tritanopia'
  | 'achromatopsia';

export interface ContrastResult {
  ratio: number;
  aa: boolean;
  aaa: boolean;
  aaLarge: boolean;
  aaaLarge: boolean;
}

export type ToolId =
  | 'picker'
  | 'palettes'
  | 'gradients'
  | 'extract'
  | 'contrast'
  | 'blindness'
  | 'explorer'
  | 'favorites'
  | 'export'
  | 'tokens';
