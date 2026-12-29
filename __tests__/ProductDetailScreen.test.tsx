import { notifyManager, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';
import { FavoritesProvider } from '../src/favorites/FavoritesContext';
import ProductDetailScreen from '../src/screens/ProductDetailScreen';
import { Product } from '../src/types/product';

const mockUseRoute = jest.fn();

jest.mock('@react-navigation/native', () => {
  const actual = jest.requireActual('@react-navigation/native');
  return {
    ...actual,
    useRoute: () => mockUseRoute(),
  };
});

const jacket: Product = {
  id: 1,
  title: 'Test Jacket',
  price: 12.5,
  description: 'Warm jacket',
  category: 'clothing',
  image: 'https://example.com/jacket.png',
};

const shirt: Product = {
  id: 2,
  title: 'Other Shirt',
  price: 8,
  description: 'Light shirt',
  category: 'mens clothing',
  image: 'https://example.com/shirt.png',
};

function jsonResponse(body: unknown, ok = true, status = 200) {
  return Promise.resolve({
    ok,
    status,
    json: async () => body,
  });
}

function renderDetail() {
  const client = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: Infinity,
      },
    },
  });
  return render(
    <QueryClientProvider client={client}>
      <FavoritesProvider>
        <ProductDetailScreen />
      </FavoritesProvider>
    </QueryClientProvider>,
  );
}

describe('ProductDetailScreen', () => {
  const fetchMock = jest.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    mockUseRoute.mockReset();
    globalThis.fetch = fetchMock as typeof fetch;
    notifyManager.setScheduler(act);
  });

  it('shows the product selected from the list', async () => {
    mockUseRoute.mockReturnValue({ params: { productId: shirt.id } });
    fetchMock.mockReturnValue(jsonResponse([jacket, shirt]));
    renderDetail();

    expect(await screen.findByText('Other Shirt')).toBeTruthy();
    expect(screen.getByText('$8.00')).toBeTruthy();
    expect(screen.getByText('Light shirt')).toBeTruthy();
    expect(screen.getByText('mens clothing')).toBeTruthy();
    expect(screen.getByLabelText('Other Shirt')).toBeTruthy();
    expect(screen.queryByText('Test Jacket')).toBeNull();
    expect(screen.queryByText('Warm jacket')).toBeNull();
  });

  it('shows a placeholder when the product image fails to load', async () => {
    mockUseRoute.mockReturnValue({ params: { productId: jacket.id } });
    fetchMock.mockReturnValue(jsonResponse([jacket]));
    renderDetail();

    fireEvent(await screen.findByTestId('product-image'), 'error');
    expect(screen.getByTestId('product-image-placeholder')).toBeTruthy();
    expect(screen.getByLabelText('Test Jacket image unavailable')).toBeTruthy();
    expect(screen.getByText('Warm jacket')).toBeTruthy();
  });

  it('toggles the favorite button', async () => {
    mockUseRoute.mockReturnValue({ params: { productId: jacket.id } });
    fetchMock.mockReturnValue(jsonResponse([jacket]));
    renderDetail();

    fireEvent.press(await screen.findByRole('button', { name: 'Add to favorites' }));
    expect(screen.getByRole('button', { name: 'Remove from favorites' })).toBeTruthy();

    fireEvent.press(screen.getByRole('button', { name: 'Remove from favorites' }));
    expect(screen.getByRole('button', { name: 'Add to favorites' })).toBeTruthy();
  });
});
