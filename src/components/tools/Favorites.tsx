import { useState, useEffect, useCallback } from 'react';
import { Heart, Trash2 } from 'lucide-react';
import { getFavorites, removeFavorite } from '../../lib/storage';
import { ColorSwatch } from '../ColorSwatch';

interface FavoritesProps {
  onCopy?: (message: string) => void;
  onToast?: (message: string, type?: 'success' | 'error' | 'info') => void;
}

export function Favorites({ onCopy, onToast }: FavoritesProps) {
  const [favorites, setFavorites] = useState<
    { id: string; color: string; addedAt: number }[]
  >([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const list = await getFavorites();
    setFavorites(list.sort((a, b) => b.addedAt - a.addedAt));
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleRemove = async (id: string) => {
    await removeFavorite(id);
    setFavorites((prev) => prev.filter((f) => f.id !== id));
    onToast?.('Eliminado de favoritos', 'info');
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Favoritos</h2>
        <p className="mt-1.5 text-sm text-muted">
          Tus colores guardados para acceso rápido.
        </p>
      </div>

      {loading ? (
        <div className="flex h-40 items-center justify-center text-sm text-muted">
          Cargando…
        </div>
      ) : favorites.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-app py-20 text-muted">
          <Heart className="h-10 w-10 opacity-40" />
          <p className="text-sm font-medium">Aún no tienes colores favoritos</p>
          <p className="max-w-xs text-center text-xs">
            Usa el icono de corazón en cualquier color (selector, paletas o
            extracción) para guardarlo aquí.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {favorites.map((f) => (
            <div key={f.id} className="group relative">
              <ColorSwatch
                color={f.color}
                size="lg"
                isFavorite
                onCopy={() => onCopy?.('Color copiado')}
              />
              <button
                onClick={() => handleRemove(f.id)}
                className="absolute right-2 top-2 rounded-md bg-black/30 p-1.5 text-white opacity-0 backdrop-blur-sm transition-opacity hover:bg-red-500/80 group-hover:opacity-100"
                title="Eliminar"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
