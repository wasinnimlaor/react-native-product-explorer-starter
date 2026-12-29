import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { CompositeNavigationProp, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React from 'react';
import { FlatList, RefreshControl, StyleSheet, Text } from 'react-native';
import ProductListItem from '../components/ProductListItem';
import { ErrorState, LoadingState } from '../components/ScreenState';
import { useFavorites } from '../favorites/FavoritesContext';
import { useProducts } from '../hooks/useProducts';
import { HomeTabParams, RootStackParams } from '../navigation/types';
import { colors, spacing, type } from '../theme';

type ProductsNavigation = CompositeNavigationProp<
  BottomTabNavigationProp<HomeTabParams, 'Products'>,
  NativeStackNavigationProp<RootStackParams>
>;

const ProductsScreen = () => {
  const navigation = useNavigation<ProductsNavigation>();
  const { isFavorite } = useFavorites();
  const { data, isPending, isError, isRefetching, refetch } = useProducts();

  if (isPending) {
    return <LoadingState label="Loading products" />;
  }

  if (isError && !data) {
    return <ErrorState message="Could not load products." onRetry={() => refetch()} />;
  }

  const products = data ?? [];

  const onNavigateToProductDetail = (productId: number) => {
    navigation.navigate('ProductDetail', { productId });
  };

  return (
    <FlatList
      contentContainerStyle={[styles.list, products.length === 0 && styles.emptyList]}
      data={products}
      keyExtractor={(item) => String(item.id)}
      ListEmptyComponent={<Text style={styles.empty}>No products available.</Text>}
      refreshControl={
        <RefreshControl
          colors={[colors.accent]}
          onRefresh={() => refetch()}
          refreshing={isRefetching}
          tintColor={colors.accent}
        />
      }
      renderItem={({ item }) => (
        <ProductListItem
          isFavorite={isFavorite(item.id)}
          onPress={() => onNavigateToProductDetail(item.id)}
          product={item}
        />
      )}
      style={styles.screen}
      testID="products-list"
    />
  );
};

export default ProductsScreen;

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
});
