import { useState, useRef, useEffect } from 'react';
import { Upload, Image as ImageIcon, Loader2 } from 'lucide-react';
import { extractColorsFromImageData } from '../../lib/color';
import { ColorSwatch } from '../ColorSwatch';
import {
  addFavorite,
  removeFavorite,
  getFavorites,
} from '../../lib/storage';
import { cn } from '../../lib/utils';

interface ImageExtractProps {
  onCopy?: (message: string) => void;
  onToast?: (message: string, type?: 'success' | 'error' | 'info') => void;
}

export function ImageExtract({ onCopy, onToast }: ImageExtractProps) {
  const [colors, setColors] = useState<string[]>([]);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [maxColors, setMaxColors] = useState(6);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    getFavorites().then((favs) =>
      setFavorites(new Set(favs.map((f) => f.color.toLowerCase())))
    );
  }, []);

  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      onToast?.('El archivo debe ser una imagen', 'error');
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      onToast?.('La imagen es demasiado grande (máx. 12 MB)', 'error');
      return;
    }

    setLoading(true);
    setColors([]);

    // Revoke previous preview URL
    if (preview) URL.revokeObjectURL(preview);

    const url = URL.createObjectURL(file);
    setPreview(url);

    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        // Limit size for performance
        const maxDim = 400;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          setLoading(false);
          onToast?.('No se pudo procesar la imagen', 'error');
          return;
        }

        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const extracted = extractColorsFromImageData(data, maxColors);
        setColors(extracted);
        if (extracted.length === 0) {
          onToast?.('No se encontraron colores suficientes', 'info');
        }
      } catch {
        onToast?.('Error al extraer colores', 'error');
      } finally {
        setLoading(false);
      }
    };
    img.onerror = () => {
      setLoading(false);
      onToast?.('No se pudo cargar la imagen', 'error');
    };
    img.src = url;
  };

  // Re-extract when maxColors changes and we have a preview
  useEffect(() => {
    if (!preview || loading) return;
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const maxDim = 400;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
      setColors(extractColorsFromImageData(data, maxColors));
    };
    img.src = preview;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [maxColors]);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  };

  const toggleFavorite = async (color: string) => {
    const key = color.toLowerCase();
    if (favorites.has(key)) {
      await removeFavorite(key);
      setFavorites((prev) => {
        const next = new Set(prev);
        next.delete(key);
        return next;
      });
    } else {
      await addFavorite(color);
      setFavorites((prev) => new Set(prev).add(key));
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">
          Extraer paleta de imagen
        </h2>
        <p className="mt-1.5 text-sm text-muted">
          Sube una imagen para obtener automáticamente sus colores dominantes.
        </p>
      </div>

      {/* Drop zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={cn(
          'flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed px-6 py-16 transition-all',
          dragOver
            ? 'border-accent bg-accent/5'
            : 'border-app bg-elevated hover:border-accent/40 hover:bg-accent/5'
        )}
      >
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/10 text-accent">
          {loading ? (
            <Loader2 className="h-6 w-6 animate-spin" />
          ) : (
            <Upload className="h-6 w-6" />
          )}
        </div>
        <div className="text-center">
          <p className="font-medium">
            {loading ? 'Extrayendo colores…' : 'Arrastra una imagen o haz clic'}
          </p>
          <p className="mt-1 text-sm text-muted">PNG, JPG, WEBP · máx. 12 MB</p>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) processFile(file);
            e.target.value = '';
          }}
        />
      </div>

      {/* Controls */}
      {preview && (
        <div className="flex flex-wrap items-center gap-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted">
              Número de colores
            </label>
            <div className="flex gap-1 rounded-lg border border-app bg-app p-1">
              {[4, 5, 6, 8].map((n) => (
                <button
                  key={n}
                  onClick={() => setMaxColors(n)}
                  className={cn(
                    'h-8 w-8 rounded-md text-sm font-medium transition-all',
                    maxColors === n
                      ? 'bg-accent text-white shadow-sm'
                      : 'text-muted hover:text-app'
                  )}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Results */}
      {preview && (
        <div className="grid gap-6 md:grid-cols-[260px_1fr]">
          <div className="overflow-hidden rounded-2xl border border-app shadow-card">
            <img
              src={preview}
              alt="Vista previa"
              className="h-48 w-full object-cover md:h-full md:min-h-[220px]"
            />
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold">
              Colores extraídos
              {colors.length > 0 && (
                <span className="ml-1.5 font-normal text-muted">
                  ({colors.length})
                </span>
              )}
            </h3>

            {loading ? (
              <div className="flex h-32 items-center justify-center rounded-xl border border-app bg-app text-sm text-muted">
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Analizando imagen…
              </div>
            ) : colors.length > 0 ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {colors.map((c, i) => (
                  <ColorSwatch
                    key={`${c}-${i}`}
                    color={c}
                    size="lg"
                    onFavorite={() => toggleFavorite(c)}
                    isFavorite={favorites.has(c.toLowerCase())}
                    onCopy={() => onCopy?.('Color copiado')}
                  />
                ))}
              </div>
            ) : (
              <div className="flex h-32 items-center justify-center rounded-xl border border-dashed border-app bg-app text-sm text-muted">
                <ImageIcon className="mr-2 h-4 w-4" />
                No se encontraron colores
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
