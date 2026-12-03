import { openDB, type IDBPDatabase } from 'idb';
import type { Palette, Gradient } from '../types';

const DB_NAME = 'colorlab-db';
const DB_VERSION = 1;

interface ColorLabDB {
  palettes: {
    key: string;
    value: Palette;
    indexes: { 'by-updated': number };
  };
  gradients: {
    key: string;
    value: Gradient;
    indexes: { 'by-updated': number };
  };
  favorites: {
    key: string;
    value: { id: string; color: string; addedAt: number };
  };
  settings: {
    key: string;
    value: { key: string; value: unknown };
  };
}

let dbPromise: Promise<IDBPDatabase<ColorLabDB>> | null = null;

function getDB() {
  if (!dbPromise) {
    dbPromise = openDB<ColorLabDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('palettes')) {
          const store = db.createObjectStore('palettes', { keyPath: 'id' });
          store.createIndex('by-updated', 'updatedAt');
        }
        if (!db.objectStoreNames.contains('gradients')) {
          const store = db.createObjectStore('gradients', { keyPath: 'id' });
          store.createIndex('by-updated', 'updatedAt');
        }
        if (!db.objectStoreNames.contains('favorites')) {
          db.createObjectStore('favorites', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings', { keyPath: 'key' });
        }
      },
    });
  }
  return dbPromise;
}

// ——— Palettes ———
export async function getAllPalettes(): Promise<Palette[]> {
  const db = await getDB();
  const items = await db.getAllFromIndex('palettes', 'by-updated');
  return items.reverse();
}

export async function savePalette(palette: Palette): Promise<void> {
  const db = await getDB();
  await db.put('palettes', { ...palette, updatedAt: Date.now() });
}

export async function deletePalette(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('palettes', id);
}

// ——— Gradients ———
export async function getAllGradients(): Promise<Gradient[]> {
  const db = await getDB();
  const items = await db.getAllFromIndex('gradients', 'by-updated');
  return items.reverse();
}

export async function saveGradient(gradient: Gradient): Promise<void> {
  const db = await getDB();
  await db.put('gradients', gradient);
}

export async function deleteGradient(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('gradients', id);
}

// ——— Favorites ———
export async function getFavorites(): Promise<{ id: string; color: string; addedAt: number }[]> {
  const db = await getDB();
  return db.getAll('favorites');
}

export async function addFavorite(color: string): Promise<void> {
  const db = await getDB();
  const id = color.toLowerCase();
  await db.put('favorites', { id, color, addedAt: Date.now() });
}

export async function removeFavorite(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('favorites', id);
}

export async function isFavorite(color: string): Promise<boolean> {
  const db = await getDB();
  const item = await db.get('favorites', color.toLowerCase());
  return !!item;
}

// ——— Settings ———
export async function getSetting<T>(key: string, fallback: T): Promise<T> {
  try {
    const db = await getDB();
    const result = await db.get('settings', key);
    return (result?.value as T) ?? fallback;
  } catch {
    return fallback;
  }
}

export async function setSetting<T>(key: string, value: T): Promise<void> {
  const db = await getDB();
  await db.put('settings', { key, value });
}
