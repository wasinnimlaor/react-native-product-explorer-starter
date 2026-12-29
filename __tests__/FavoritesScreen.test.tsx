import AsyncStorage from '@react-native-async-storage/async-storage';
import { notifyManager, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react-native';
import React from 'react';
import {
  FAVORITES_STORAGE_KEY,
  FavoritesProvider,
  useFavorites,
} from '../src/favorites/FavoritesContext';
import FavoritesScreen from '../src/screens/FavoritesScreen';
import ProductDetailScreen from '../src/screens/ProductDetailScreen';
import { Product } from '../src/types/product';

const mockUseRoute = jest.fn();

jest.mock('@react-navigation/native', () => {
  const actual = jest.requireActual('@react-navigation/native');
  return {
    ...actual,
    useNavigation: () => ({ navigate: jest.fn() }),
    useRoute: () => mockUseRoute(),
  };
});

const productA: Product = {
  id: 1,
  title: 'Product A',
  price: 10,
  description: 'First product',
  category: 'clothing',
  image: 'https://example.com/a.png',
};

const productB: Product = {
  id: 2,
  title: 'Product B',
  price: 20,
  description: 'Second product',
  category: 'jewelery',
  image: 'https://example.com/b.png',
};

function jsonResponse(body: unknown) {
  return Promise.resolve({
    ok: true,
    status: 200,
    json: async () => body,
  });
}

async function renderFavoritesHook() {
  const hook = renderHook(() => useFavorites(), { wrapper: FavoritesProvider });
  await waitFor(() => {
    expect(hook.result.current).not.toBeNull();
  });
  return hook;
}

describe('favorites', () => {
  const fetchMock = jest.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    mockUseRoute.mockReset();
    mockUseRoute.mockReturnValue({ params: { productId: productA.id } });
    globalThis.fetch = fetchMock as typeof fetch;
    fetchMock.mockReturnValue(jsonResponse([productA, productB]));
    notifyManager.setScheduler(act);
  });

  it('adding and removing a favorite updates application state', async () => {
    const { result } = await renderFavoritesHook();

    expect(result.current.favoriteIds).toEqual([]);
    expect(result.current.isFavorite(productA.id)).toBe(false);

    act(() => result.current.addFavorite(productA.id));
    expect(result.current.favoriteIds).toEqual([productA.id]);
    expect(result.current.isFavorite(productA.id)).toBe(true);

    act(() => result.current.removeFavorite(productA.id));
    expect(result.current.favoriteIds).toEqual([]);
    expect(result.current.isFavorite(productA.id)).toBe(false);
  });

  it('stores each product only once', async () => {
    const { result } = await renderFavoritesHook();

    act(() => {
      result.current.addFavorite(productA.id);
      result.current.addFavorite(productA.id);
    });

    expect(result.current.favoriteIds).toEqual([productA.id]);
    expect(result.current.isFavorite(productA.id)).toBe(true);

    act(() => result.current.removeFavorite(productA.id));
    expect(result.current.favoriteIds).toEqual([]);
  });

  it('restores favorites after remounting the provider', async () => {
    const first = await renderFavoritesHook();

    act(() => first.result.current.addFavorite(productA.id));
    expect(first.result.current.favoriteIds).toEqual([productA.id]);

    await waitFor(async () => {
      expect(await AsyncStorage.getItem(FAVORITES_STORAGE_KEY)).toBe(
        JSON.stringify([productA.id]),
      );
    });

    first.unmount();

    const second = await renderFavoritesHook();
    expect(second.result.current.favoriteIds).toEqual([productA.id]);
    expect(second.result.current.isFavorite(productA.id)).toBe(true);
  });

  it('keeps favorite status while moving between detail and favorites', async () => {
    const client = new QueryClient({
      defaultOptions: {
        queries: {
          retry: false,
          gcTime: Infinity,
        },
      },
    });

    function Scenario({ screen }: { screen: 'detail' | 'favorites' }) {
      return (
        <QueryClientProvider client={client}>
          <FavoritesProvider>
            {screen === 'detail' ? <ProductDetailScreen /> : <FavoritesScreen />}
          </FavoritesProvider>
        </QueryClientProvider>
      );
    }

    const view = render(<Scenario screen="detail" />);
    fireEvent.press(await screen.findByRole('button', { name: 'Add to favorites' }));

    view.rerender(<Scenario screen="favorites" />);
    expect(screen.getByText('Product A')).toBeTruthy();
    expect(screen.queryByText('Product B')).toBeNull();

    view.rerender(<Scenario screen="detail" />);
    expect(screen.getByRole('button', { name: 'Remove from favorites' })).toBeTruthy();

    view.rerender(<Scenario screen="favorites" />);
    fireEvent.press(screen.getByRole('button', { name: 'Remove Product A from favorites' }));
    expect(screen.getByText('Product A')).toBeTruthy();
    fireEvent.press(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.getByText('Product A')).toBeTruthy();

    fireEvent.press(screen.getByRole('button', { name: 'Remove Product A from favorites' }));
    fireEvent.press(
      screen.getByRole('button', { name: 'Confirm remove Product A from favorites' }),
    );
    expect(screen.getByText('No favorite products.')).toBeTruthy();
    expect(screen.queryByText('Product A')).toBeNull();

    view.rerender(<Scenario screen="detail" />);
    expect(screen.getByRole('button', { name: 'Add to favorites' })).toBeTruthy();
  });
});
