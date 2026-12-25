import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const FAVORITES_STORAGE_KEY = 'shnm_favorites_v1';

const FavoritesContext = createContext(null);

function readStoredFavorites() {
  try {
    const raw = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set();
    return parsed
      .map((id) => String(id))
      .filter((id) => {
        if (!id || seen.has(id)) return false;
        seen.add(id);
        return true;
      });
  } catch {
    return [];
  }
}

export function FavoritesProvider({ children }) {
  const [favoriteIds, setFavoriteIds] = useState(readStoredFavorites);

  useEffect(() => {
    try {
      window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favoriteIds));
    } catch {
      // Ignore storage quota or privacy mode errors gracefully.
    }
  }, [favoriteIds]);

  const addFavorite = useCallback((productId) => {
    if (productId === undefined || productId === null) return;
    const key = String(productId);
    setFavoriteIds((prev) => (prev.includes(key) ? prev : [...prev, key]));
  }, []);

  const removeFavorite = useCallback((productId) => {
    if (productId === undefined || productId === null) return;
    const key = String(productId);
    setFavoriteIds((prev) => prev.filter((id) => id !== key));
  }, []);

  const toggleFavorite = useCallback((productId) => {
    if (productId === undefined || productId === null) return;
    const key = String(productId);
    setFavoriteIds((prev) =>
      prev.includes(key) ? prev.filter((id) => id !== key) : [...prev, key]
    );
  }, []);

  const isFavorite = useCallback(
    (productId) => {
      if (productId === undefined || productId === null) return false;
      return favoriteIds.includes(String(productId));
    },
    [favoriteIds]
  );

  const value = useMemo(
    () => ({
      favoriteIds,
      favoriteCount: favoriteIds.length,
      addFavorite,
      removeFavorite,
      toggleFavorite,
      isFavorite,
    }),
    [favoriteIds, addFavorite, removeFavorite, toggleFavorite, isFavorite]
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites() {
  const ctx = useContext(FavoritesContext);
  if (!ctx) {
    throw new Error('useFavorites must be used within a FavoritesProvider');
  }
  return ctx;
}
