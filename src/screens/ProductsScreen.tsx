import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { CompositeNavigationProp, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import ProductListItem from '../components/ProductListItem';
import { useProducts } from '../hooks/useProducts';
import { HomeTabParams, RootStackParams } from '../navigation/types';

type ProductsNavigation = CompositeNavigationProp<
  BottomTabNavigationProp<HomeTabParams, 'Products'>,
  NativeStackNavigationProp<RootStackParams>
>;

const ProductsScreen = () => {
  const navigation = useNavigation<ProductsNavigation>();
  const { data, isPending, isError, isRefetching, refetch } = useProducts();

  if (isPending) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator accessibilityLabel="Loading products" size="large" />
      </View>
    );
  }

  if (isError && !data) {
    return (
      <View style={styles.centered}>
        <Text>Could not load products.</Text>
        <Pressable accessibilityRole="button" onPress={() => refetch()} style={styles.retry}>
          <Text style={styles.retryLabel}>Retry</Text>
        </Pressable>
      </View>
    );
  }

  const products = data ?? [];

  const onNavigateToProductDetail = (productId: number) => {
    navigation.navigate('ProductDetail', { productId });
  };

  return (
    <FlatList
      contentContainerStyle={products.length > 0 ? undefined : styles.emptyList}
      data={products}
      keyExtractor={(item) => String(item.id)}
      ListEmptyComponent={<Text>No products available.</Text>}
      refreshControl={
        <RefreshControl
          onRefresh={() => refetch()}
          refreshing={isRefetching}
        />
      }
      renderItem={({ item }) => (
        <ProductListItem
          onPress={() => onNavigateToProductDetail(item.id)}
          product={item}
        />
      )}
      testID="products-list"
    />
  );
}

export default ProductsScreen;

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    gap: 12,
  },
  emptyList: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  retry: {
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  retryLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
});
