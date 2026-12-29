import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { CompositeNavigationProp, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React from 'react';
import { FlatList, Pressable, StyleSheet, Text } from 'react-native';
import RemoveIcon from '../assets/remove-icon.svg';
import ProductListItem from '../components/ProductListItem';
import { ErrorState, LoadingState } from '../components/ScreenState';
import { useFavorites } from '../favorites/FavoritesContext';
import { useProducts } from '../hooks/useProducts';
import { HomeTabParams, RootStackParams } from '../navigation/types';
import { colors, spacing, touchTarget, type } from '../theme';
import { Product } from '../types/product';

type FavoritesNavigation = CompositeNavigationProp<
  BottomTabNavigationProp<HomeTabParams, 'Favorites'>,
  NativeStackNavigationProp<RootStackParams>
>;

const FavoritesScreen = () => {
  const navigation = useNavigation<FavoritesNavigation>();
  const { favoriteIds, removeFavorite } = useFavorites();
  const { data, isPending, isError, refetch } = useProducts();

  if (isPending) {
    return <LoadingState label="Loading favorites" />;
  }

  if (isError && !data) {
    return <ErrorState message="Could not load favorites." onRetry={() => refetch()} />;
  }

  const products = favoriteIds.flatMap((id) => {
    const product = data?.find((item) => item.id === id);
    return product ? [product] : [];
  });

  return (
    <FlatList
      contentContainerStyle={[styles.list, products.length === 0 && styles.emptyList]}
      data={products}
      keyExtractor={(item) => String(item.id)}
      ListEmptyComponent={<Text style={styles.empty}>No favorite products.</Text>}
      renderItem={({ item }) => (
        <FavoriteRow
          onOpen={() => navigation.navigate('ProductDetail', { productId: item.id })}
          onRemove={() => removeFavorite(item.id)}
          product={item}
        />
      )}
      style={styles.screen}
      testID="favorites-list"
    />
  );
};

function FavoriteRow({
  product,
  onOpen,
  onRemove,
}: {
  product: Product;
  onOpen: () => void;
  onRemove: () => void;
}) {
  return (
    <ProductListItem
      isFavorite
      onPress={onOpen}
      product={product}
      trailing={
        <Pressable
          accessibilityLabel={`Remove ${product.title} from favorites`}
          accessibilityRole="button"
          onPress={onRemove}
          style={({ pressed }) => [styles.remove, pressed && styles.pressed]}
        >
          <RemoveIcon accessible={false} fill={colors.text} height={24} width={24} />
        </Pressable>
      }
    />
  );
}

export default FavoritesScreen;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  list: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  emptyList: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  empty: {
    ...type.body,
    textAlign: 'center',
  },
  remove: {
    minHeight: touchTarget,
    minWidth: touchTarget,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.favoriteBorder,
    backgroundColor: colors.favoriteSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.75,
  },
});
