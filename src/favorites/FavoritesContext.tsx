import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

type FavoritesContextValue = {
  favoriteIds: number[];
  isFavorite: (productId: number) => boolean;
  addFavorite: (productId: number) => void;
  removeFavorite: (productId: number) => void;
};

const FavoritesContext = createContext<FavoritesContextValue | null>(null);

export function FavoritesProvider({ children }: { children: React.ReactNode }) {
  const [favoriteIds, setFavoriteIds] = useState<number[]>([]);

  const isFavorite = useCallback(
    (productId: number) => favoriteIds.includes(productId),
    [favoriteIds],
  );

  const addFavorite = useCallback((productId: number) => {
    setFavoriteIds((current) => (
      current.includes(productId) ? current : [...current, productId]
    ));
  }, []);

  const removeFavorite = useCallback((productId: number) => {
    setFavoriteIds((current) => current.filter((id) => id !== productId));
  }, []);

  const value = useMemo(
    () => ({ favoriteIds, isFavorite, addFavorite, removeFavorite }),
    [favoriteIds, isFavorite, addFavorite, removeFavorite],
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites() {
  const value = useContext(FavoritesContext);
  if (!value) {
    throw new Error('useFavorites must be used within a FavoritesProvider');
  }
  return value;
}
