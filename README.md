# React Native Product Explorer Starter

A reusable TypeScript + Expo starter for building a product explorer app with React Navigation.

## Use this template

1. Click **Use this template** on GitHub.
2. Create a new repository from the `main` branch.
3. Clone the generated repository.
4. Update the app name, Expo slug, and Android package in `app.json`.
5. Follow the setup steps below.

## Included

- Expo SDK 57, React Native 0.86.3, and React 19.2.3
- Stack and bottom-tab navigation with placeholder screens
- A `Product` TypeScript type
- Jest + jest-expo configuration and a starter smoke test
- AsyncStorage dependency
- A committed npm lockfile for reproducible installs

**Not included:** API fetching, product UI, favorites logic, persistence logic, error handling, or assignment-specific tests.

## Setup

Use a compatible Node.js LTS version and npm, plus a supported emulator or device.

```bash
npm ci
npx expo install --check
npm run typecheck
npm test
npm start
```

If `expo install --check` reports version mismatches, run `npx expo install --fix`, then repeat the checks and commit the updated lockfile.

## Starter structure

- `App.tsx` contains the navigator and placeholder screens.
- `src/types/product.ts` contains the starter product type.
- `__tests__/starter.test.ts` contains the Jest smoke test.
- `app.json` contains the Expo app configuration.

```bash
npm run android
npm run ios
```

`npm test` mocks `fetch` and AsyncStorage, so tests do not call the live Fake Store API.

## Customization

- The `ProductDetail` route is registered but has no navigation entry point.
- Replace the placeholder screens and wire navigation as needed.
- Mock network calls in tests instead of relying on the live Fake Store API.
- You may reorganize the project as needed.

## Implementation notes

The app is built with Expo SDK 57, React Native 0.86.3, and React 19.2.3. [App.tsx](App.tsx) wraps the navigator in a TanStack Query client and a favorites provider.

Navigation uses a bottom-tab navigator for **Products** and **Favorites**, plus a stack route **ProductDetail** that receives `productId`. Tapping a product on either tab opens that product's detail screen.

Product data is fetched with `GET https://fakestoreapi.com/products` in [src/services/products.ts](src/services/products.ts). [src/hooks/useProducts.ts](src/hooks/useProducts.ts) stores the result under the `['products']` query key. The list, detail, and favorites screens share that cache. The query client retries a failed request once.

The Product List screen uses a `FlatList` and shows each product's image, title, and price. Products load on first visit. The screen shows a loading indicator, an empty message when no products are available, and an error message with Retry if the request fails. Pull-to-refresh fetches the latest list. A failed refresh keeps the last successful list on screen.

The Product Detail screen looks up the selected product from the cached list and shows the image, title, price, category, description, and a favorite toggle. Favorite status stays consistent when moving between screens.

Favorites are managed in [src/favorites/FavoritesContext.tsx](src/favorites/FavoritesContext.tsx). The store keeps unique product IDs, so a product cannot appear more than once. IDs are persisted in AsyncStorage under `@product-explorer/favorite-ids` and restored when the app launches. The Favorites screen lists those products and asks for confirmation before removing one.

If a product image fails to load, the UI shows a placeholder icon. Automated tests in `__tests__/` cover mocked product loading, adding and removing favorites, and the API error state.



## Known limitations

- Catalog data is cached in memory only. A cold start still needs the network to load products.
- Favorites persist product IDs only. If a saved ID is missing from the API response, that item is omitted from the Favorites list.
- The Favorites screen cannot show products if the product request fails, even though the favorite IDs are stored.
- The API response is checked as an array, then treated as `Product[]` without per-field validation.
- Detail data comes from the list query. The app does not call `GET /products/:id`.
- AsyncStorage write failures are ignored, so a persist error is not shown in the UI.
- Invalid stored favorite data is discarded and treated as empty.
- The UI is light-only. There is no search, filter, or pagination.