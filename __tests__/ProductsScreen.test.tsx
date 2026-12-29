import { notifyManager, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import React from 'react';
import { RefreshControl } from 'react-native';
import { FavoritesProvider } from '../src/favorites/FavoritesContext';
import ProductsScreen from '../src/screens/ProductsScreen';
import { Product } from '../src/types/product';

const mockNavigate = jest.fn();

jest.mock('@react-navigation/native', () => {
  const actual = jest.requireActual('@react-navigation/native');
  return {
    ...actual,
    useNavigation: () => ({ navigate: mockNavigate }),
  };
});

const product: Product = {
  id: 1,
  title: 'Test Jacket',
  price: 12.5,
  description: 'Warm',
  category: 'clothing',
  image: 'https://example.com/jacket.png',
};

function jsonResponse(body: unknown, ok = true, status = 200) {
  return Promise.resolve({
    ok,
    status,
    json: async () => body,
  });
}

function renderProducts() {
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
        <ProductsScreen />
      </FavoritesProvider>
    </QueryClientProvider>,
  );
}

describe('ProductsScreen', () => {
  const fetchMock = jest.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    mockNavigate.mockReset();
    globalThis.fetch = fetchMock as typeof fetch;
    notifyManager.setScheduler(act);
  });

  it('shows a loading indicator while the first request is in flight', async () => {
    let finish: (response: Awaited<ReturnType<typeof jsonResponse>>) => void = () => undefined;
    fetchMock.mockReturnValue(new Promise((resolve) => {
      finish = resolve;
    }));
    renderProducts();
    expect(await screen.findByLabelText('Loading products')).toBeTruthy();
    await act(async () => {
      finish(await jsonResponse([]));
    });
  });

  it('displays products returned by a mocked API response', async () => {
    const shirt: Product = {
      ...product,
      id: 2,
      title: 'Other Shirt',
      price: 8,
      image: 'https://example.com/shirt.png',
    };
    fetchMock.mockReturnValue(jsonResponse([product, shirt]));
    renderProducts();

    expect(await screen.findByTestId('products-list')).toBeTruthy();
    expect(screen.getByText('Test Jacket')).toBeTruthy();
    expect(screen.getByText('$12.50')).toBeTruthy();
    expect(screen.getByText('Other Shirt')).toBeTruthy();
    expect(screen.getByText('$8.00')).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith('https://fakestoreapi.com/products');
  });

  it('opens the detail screen for the product that was pressed', async () => {
    fetchMock.mockReturnValue(jsonResponse([
      product,
      { ...product, id: 2, title: 'Other Shirt', price: 8 },
    ]));
    renderProducts();
    fireEvent.press(await screen.findByRole('button', { name: /Other Shirt/ }));
    expect(mockNavigate).toHaveBeenCalledWith('ProductDetail', { productId: 2 });
  });

  it('shows a message when no products are available', async () => {
    fetchMock.mockReturnValue(jsonResponse([]));
    renderProducts();
    expect(await screen.findByText('No products available.')).toBeTruthy();
  });

  it('shows a placeholder when a product image fails to load', async () => {
    fetchMock.mockReturnValue(jsonResponse([product]));
    renderProducts();
    fireEvent(await screen.findByTestId('product-image'), 'error');
    expect(screen.getByTestId('product-image-placeholder')).toBeTruthy();
    expect(screen.getByLabelText('Test Jacket image unavailable')).toBeTruthy();
  });

  it('shows an error state when the API request fails', async () => {
    fetchMock.mockReturnValue(jsonResponse({}, false, 500));
    renderProducts();

    expect(await screen.findByText('Could not load products.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Retry' })).toBeTruthy();
    expect(screen.queryByTestId('products-list')).toBeNull();
  });

  it('shows an error and retries a failed load', async () => {
    fetchMock
      .mockReturnValueOnce(jsonResponse({}, false, 500))
      .mockReturnValueOnce(jsonResponse([product]));
    renderProducts();
    expect(await screen.findByText('Could not load products.')).toBeTruthy();
    fireEvent.press(screen.getByRole('button', { name: 'Retry' }));
    expect(await screen.findByText('Test Jacket')).toBeTruthy();
  });

  it('keeps the previous list when a refresh fails', async () => {
    fetchMock
      .mockReturnValueOnce(jsonResponse([product]))
      .mockReturnValueOnce(jsonResponse({}, false, 500));
    const view = renderProducts();
    expect(await screen.findByText('Test Jacket')).toBeTruthy();

    const control = view.UNSAFE_getByType(RefreshControl);
    control.props.onRefresh();

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(2);
    });
    expect(screen.getByText('Test Jacket')).toBeTruthy();
    expect(screen.queryByText('Could not load products.')).toBeNull();
  });
});
