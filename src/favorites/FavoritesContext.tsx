import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { LoadingState } from '../components/ScreenState';

export const FAVORITES_STORAGE_KEY = '@product-explorer/favorite-ids';

type FavoritesContextValue = {
  favoriteIds: number[];
  isFavorite: (productId: number) => boolean;
  addFavorite: (productId: number) => void;
  removeFavorite: (productId: number) => void;
};

const FavoritesContext = createContext<FavoritesContextValue | null>(null);

function parseFavoriteIds(raw: string | null): number[] {
  if (raw == null) {
    return [];
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.some((id) => typeof id !== 'number')) {
      return [];
    }
    return parsed;
  } catch {
    return [];
  }
}

export function FavoritesProvider({ children }: { children: React.ReactNode }) {
  const [favoriteIds, setFavoriteIds] = useState<number[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const skipNextPersist = useRef(true);

  useEffect(() => {
    let cancelled = false;

    AsyncStorage.getItem(FAVORITES_STORAGE_KEY)
      .then((raw) => {
        if (!cancelled) {
          setFavoriteIds(parseFavoriteIds(raw));
        }
      })
      .catch(() => {
        if (!cancelled) {
          setFavoriteIds([]);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setHydrated(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    if (skipNextPersist.current) {
      skipNextPersist.current = false;
      return;
    }

    AsyncStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favoriteIds)).catch(() => undefined);
  }, [favoriteIds, hydrated]);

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

  return (
    <FavoritesContext.Provider value={value}>
      {hydrated ? children : <LoadingState label="Loading favorites" />}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const value = useContext(FavoritesContext);
  if (!value) {
    throw new Error('useFavorites must be used within a FavoritesProvider');
  }
  return value;
}
