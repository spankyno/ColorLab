import { useState, useEffect, useRef, useCallback } from 'react';
import chroma from 'chroma-js';
import { Copy, Check, RefreshCw } from 'lucide-react';
import {
  parseColor,
  toColorValue,
  formatColor,
  randomColor,
  isLightColor,
} from '../../lib/color';
import { copyToClipboard, cn } from '../../lib/utils';
import type { ColorValue, ColorFormat } from '../../types';

const FORMATS: { id: ColorFormat; label: string }[] = [
  { id: 'hex', label: 'HEX' },
  { id: 'rgb', label: 'RGB' },
  { id: 'hsl', label: 'HSL' },
  { id: 'hsv', label: 'HSV' },
  { id: 'cmyk', label: 'CMYK' },
];

interface ColorPickerProps {
  onCopy?: (message: string) => void;
}

export function ColorPicker({ onCopy }: ColorPickerProps) {
  const [hex, setHex] = useState('#6366F1');
  const [value, setValue] = useState<ColorValue>(() => toColorValue(chroma('#6366F1')));
  const [input, setInput] = useState('#6366F1');
  const [copiedFormat, setCopiedFormat] = useState<string | null>(null);

  const [hue, setHue] = useState(239);
  const [sat, setSat] = useState(0.72);
  const [val, setVal] = useState(0.95);

  const svRef = useRef<HTMLCanvasElement>(null);
  const hueRef = useRef<HTMLCanvasElement>(null);
  const isDraggingSV = useRef(false);
  const isDraggingHue = useRef(false);

  const updateFromHex = useCallback((newHex: string) => {
    const c = parseColor(newHex);
    if (!c) return;
    const hexVal = c.hex();
    setHex(hexVal);
    setValue(toColorValue(c));
    setInput(hexVal.toUpperCase());
    const [h, s, v] = c.hsv();
    setHue(isNaN(h) ? 0 : h);
    setSat(isNaN(s) ? 0 : s);
    setVal(isNaN(v) ? 0 : v);
  }, []);

  // Draw Saturation / Value square
  useEffect(() => {
    const canvas = svRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: false });
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;

    // Base pure hue
    ctx.fillStyle = `hsl(${hue}, 100%, 50%)`;
    ctx.fillRect(0, 0, w, h);

    // White → transparent (saturation)
    const whiteGrad = ctx.createLinearGradient(0, 0, w, 0);
    whiteGrad.addColorStop(0, 'rgba(255,255,255,1)');
    whiteGrad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = whiteGrad;
    ctx.fillRect(0, 0, w, h);

    // Transparent → black (value)
    const blackGrad = ctx.createLinearGradient(0, 0, 0, h);
    blackGrad.addColorStop(0, 'rgba(0,0,0,0)');
    blackGrad.addColorStop(1, 'rgba(0,0,0,1)');
    ctx.fillStyle = blackGrad;
    ctx.fillRect(0, 0, w, h);
  }, [hue]);

  // Draw Hue bar
  useEffect(() => {
    const canvas = hueRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;

    for (let i = 0; i < w; i++) {
      ctx.fillStyle = `hsl(${(i / w) * 360}, 100%, 50%)`;
      ctx.fillRect(i, 0, 1, h);
    }
  }, []);

  const handleSV = useCallback(
    (clientX: number, clientY: number) => {
      const canvas = svRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const x = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const y = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
      setSat(x);
      setVal(1 - y);
      const c = chroma.hsv(hue, x, 1 - y);
      updateFromHex(c.hex());
    },
    [hue, updateFromHex]
  );

  const handleHue = useCallback(
    (clientX: number) => {
      const canvas = hueRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const x = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const newHue = x * 360;
      setHue(newHue);
      const c = chroma.hsv(newHue, sat, val);
      updateFromHex(c.hex());
    },
    [sat, val, updateFromHex]
  );

  // Pointer events for smooth dragging
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (isDraggingSV.current) handleSV(e.clientX, e.clientY);
      if (isDraggingHue.current) handleHue(e.clientX);
    };
    const onUp = () => {
      isDraggingSV.current = false;
      isDraggingHue.current = false;
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [handleSV, handleHue]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value;
    setInput(v);
    const c = parseColor(v);
    if (c) updateFromHex(c.hex());
  };

  const handleCopy = async (format: ColorFormat) => {
    const text = formatColor(value, format);
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedFormat(format);
      onCopy?.(`${format.toUpperCase()} copiado`);
      setTimeout(() => setCopiedFormat(null), 1500);
    }
  };

  const handleSlider = (
    channel: 'r' | 'g' | 'b' | 'h' | 's' | 'l',
    num: number
  ) => {
    let c: chroma.Color;
    if (channel === 'r' || channel === 'g' || channel === 'b') {
      const rgb = { ...value.rgb, [channel]: num };
      c = chroma(rgb.r, rgb.g, rgb.b);
    } else {
      const hsl = { ...value.hsl };
      if (channel === 'h') hsl.h = num;
      if (channel === 's') hsl.s = num;
      if (channel === 'l') hsl.l = num;
      c = chroma.hsl(hsl.h, hsl.s / 100, hsl.l / 100);
    }
    updateFromHex(c.hex());
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Selector de color</h2>
        <p className="mt-1.5 text-sm text-muted">
          Elige, ajusta y copia colores en cualquier formato.
        </p>
      </div>

      <div className="grid gap-8 xl:grid-cols-[1fr_340px]">
        {/* ——— Visual picker (large) ——— */}
        <div className="space-y-5">
          {/* SV Square - large and prominent */}
          <div className="relative overflow-hidden rounded-2xl border border-app shadow-card">
            <canvas
              ref={svRef}
              width={640}
              height={420}
              className="block h-[min(420px,55vh)] w-full cursor-crosshair touch-none"
              onPointerDown={(e) => {
                isDraggingSV.current = true;
                (e.target as HTMLElement).setPointerCapture(e.pointerId);
                handleSV(e.clientX, e.clientY);
              }}
            />
            {/* Cursor indicator */}
            <div
              className="pointer-events-none absolute h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white shadow-lg ring-1 ring-black/20"
              style={{
                left: `${sat * 100}%`,
                top: `${(1 - val) * 100}%`,
                backgroundColor: hex,
              }}
            />
          </div>

          {/* Hue bar - thicker for better usability */}
          <div className="relative h-6 overflow-hidden rounded-full border border-app shadow-sm">
            <canvas
              ref={hueRef}
              width={640}
              height={24}
              className="block h-full w-full cursor-pointer touch-none"
              onPointerDown={(e) => {
                isDraggingHue.current = true;
                (e.target as HTMLElement).setPointerCapture(e.pointerId);
                handleHue(e.clientX);
              }}
            />
            <div
              className="pointer-events-none absolute top-1/2 h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white shadow-md ring-1 ring-black/15"
              style={{
                left: `${(hue / 360) * 100}%`,
                backgroundColor: `hsl(${hue}, 100%, 50%)`,
              }}
            />
          </div>

          {/* Large preview bar */}
          <div
            className="flex h-20 items-center justify-between rounded-2xl px-6 shadow-card transition-colors duration-200"
            style={{ backgroundColor: hex }}
          >
            <span
              className={cn(
                'font-mono text-xl font-semibold tracking-wider',
                isLightColor(hex) ? 'text-black/80' : 'text-white'
              )}
            >
              {hex.toUpperCase()}
            </span>
            <button
              onClick={() => updateFromHex(randomColor())}
              className={cn(
                'flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium backdrop-blur-sm transition-colors',
                isLightColor(hex)
                  ? 'bg-black/10 text-black/75 hover:bg-black/20'
                  : 'bg-white/20 text-white hover:bg-white/30'
              )}
            >
              <RefreshCw className="h-4 w-4" />
              Aleatorio
            </button>
          </div>
        </div>

        {/* ——— Controls panel ——— */}
        <div className="space-y-6">
          {/* Text input + native picker */}
          <div>
            <label className="mb-2 block text-xs font-medium text-muted">Color</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={handleInputChange}
                spellCheck={false}
                className="h-11 flex-1 rounded-xl border border-app bg-app px-3.5 font-mono text-sm outline-none transition-colors focus:border-accent focus:ring-2 focus:ring-accent/20"
              />
              <label className="relative h-11 w-14 shrink-0 cursor-pointer overflow-hidden rounded-xl border border-app">
                <input
                  type="color"
                  value={hex}
                  onChange={(e) => updateFromHex(e.target.value)}
                  className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                />
                <div className="h-full w-full" style={{ backgroundColor: hex }} />
              </label>
            </div>
          </div>

          {/* RGB sliders */}
          <div className="space-y-3">
            <p className="text-xs font-medium text-muted">RGB</p>
            {(['r', 'g', 'b'] as const).map((ch) => (
              <div key={ch} className="flex items-center gap-3">
                <span className="w-4 text-xs font-semibold uppercase text-muted">{ch}</span>
                <input
                  type="range"
                  min={0}
                  max={255}
                  value={value.rgb[ch]}
                  onChange={(e) => handleSlider(ch, +e.target.value)}
                  className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-app accent-[rgb(var(--accent))]"
                />
                <span className="w-9 text-right font-mono text-xs tabular-nums">
                  {value.rgb[ch]}
                </span>
              </div>
            ))}
          </div>

          {/* HSL sliders */}
          <div className="space-y-3">
            <p className="text-xs font-medium text-muted">HSL</p>
            {(
              [
                ['h', 360, '°'],
                ['s', 100, '%'],
                ['l', 100, '%'],
              ] as const
            ).map(([ch, max, unit]) => (
              <div key={ch} className="flex items-center gap-3">
                <span className="w-4 text-xs font-semibold uppercase text-muted">{ch}</span>
                <input
                  type="range"
                  min={0}
                  max={max}
                  value={value.hsl[ch]}
                  onChange={(e) => handleSlider(ch, +e.target.value)}
                  className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-app accent-[rgb(var(--accent))]"
                />
                <span className="w-10 text-right font-mono text-xs tabular-nums">
                  {value.hsl[ch]}
                  {unit}
                </span>
              </div>
            ))}
          </div>

          {/* Format cards */}
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted">Formatos</p>
            <div className="space-y-1.5">
              {FORMATS.map((f) => (
                <button
                  key={f.id}
                  onClick={() => handleCopy(f.id)}
                  className="flex w-full items-center gap-3 rounded-xl border border-app bg-app px-3.5 py-2.5 text-left transition-all hover:border-accent/40 hover:bg-elevated"
                >
                  <span className="w-10 shrink-0 text-[11px] font-semibold text-muted">
                    {f.label}
                  </span>
                  <span className="min-w-0 flex-1 truncate font-mono text-sm">
                    {formatColor(value, f.id)}
                  </span>
                  {copiedFormat === f.id ? (
                    <Check className="h-4 w-4 shrink-0 text-green-500" />
                  ) : (
                    <Copy className="h-4 w-4 shrink-0 text-muted" />
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
