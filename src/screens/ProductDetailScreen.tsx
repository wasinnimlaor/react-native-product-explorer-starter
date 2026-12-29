import { RouteProp, useRoute } from '@react-navigation/native';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import ProductImage from '../components/ProductImage';
import { ErrorState, LoadingState } from '../components/ScreenState';
import StarIcon from '../components/StarIcon';
import { useFavorites } from '../favorites/FavoritesContext';
import { useProducts } from '../hooks/useProducts';
import { RootStackParams } from '../navigation/types';
import { colors, spacing, touchTarget, type } from '../theme';

type ProductDetailRoute = RouteProp<RootStackParams, 'ProductDetail'>;

const ProductDetailScreen = () => {
  const { productId } = useRoute<ProductDetailRoute>().params;
  const { data, isPending, isError, refetch } = useProducts();
  const { isFavorite, addFavorite, removeFavorite } = useFavorites();

  if (isPending) {
    return <LoadingState label="Loading product" />;
  }

  if (isError && !data) {
    return <ErrorState message="Could not load product." onRetry={() => refetch()} />;
  }

  const product = data?.find((item) => item.id === productId);

  if (!product) {
    return (
      <View style={styles.centered}>
        <Text style={styles.message}>Product not found.</Text>
      </View>
    );
  }

  const favorite = isFavorite(product.id);
  const favoriteLabel = favorite ? 'Remove from favorites' : 'Add to favorites';

  return (
    <ScrollView contentContainerStyle={styles.content} style={styles.screen}>
      <ProductImage
        accessibilityLabel={product.title}
        placeholderSize={64}
        style={styles.image}
        uri={product.image}
      />
      <View style={styles.titleRow}>
        <Text style={styles.title}>{product.title}</Text>
        <Pressable
          accessibilityLabel={favoriteLabel}
          accessibilityRole="button"
          accessibilityState={{ selected: favorite }}
          hitSlop={spacing.sm}
          onPress={() => (favorite ? removeFavorite(product.id) : addFavorite(product.id))}
          style={({ pressed }) => [styles.favorite, pressed && styles.pressed]}
        >
          <StarIcon color={favorite ? colors.heart : colors.heartMuted} filled={favorite} size={28} />
        </Pressable>
      </View>
      <Text style={styles.price}>${product.price.toFixed(2)}</Text>
      <Text style={styles.category}>{product.category}</Text>
      <Text style={styles.description}>{product.description}</Text>
    </ScrollView>
  );
};

export default ProductDetailScreen;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    backgroundColor: colors.background,
  },
  message: {
    ...type.body,
    textAlign: 'center',
  },
  content: {
    padding: spacing.lg,
    gap: spacing.md,
    paddingBottom: spacing.xxl,
  },
  image: {
    width: '100%',
    height: 280,
    borderRadius: 12,
    backgroundColor: colors.surface,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  title: {
    ...type.title,
    flex: 1,
  },
  price: {
    ...type.detailPrice,
  },
  category: {
    ...type.secondary,
    textTransform: 'capitalize',
  },
  description: {
    ...type.body,
  },
  favorite: {
    width: touchTarget,
    height: touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.75,
  },
});
