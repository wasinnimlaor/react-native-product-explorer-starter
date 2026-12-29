import { RouteProp, useRoute } from '@react-navigation/native';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useProducts } from '../hooks/useProducts';
import { RootStackParams } from '../navigation/types';

type ProductDetailRoute = RouteProp<RootStackParams, 'ProductDetail'>;

const ProductDetailScreen = () => {
  const { productId } = useRoute<ProductDetailRoute>().params;
  const { data, isPending, isError, refetch } = useProducts();
  const [isFavorite, setIsFavorite] = useState(false);

  if (isPending) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator accessibilityLabel="Loading product" size="large" />
      </View>
    );
  }

  if (isError && !data) {
    return (
      <View style={styles.centered}>
        <Text>Could not load product.</Text>
        <Pressable accessibilityRole="button" onPress={() => refetch()} style={styles.favorite}>
          <Text style={styles.favoriteLabel}>Retry</Text>
        </Pressable>
      </View>
    );
  }

  const product = data?.find((item) => item.id === productId);

  if (!product) {
    return (
      <View style={styles.centered}>
        <Text>Product not found.</Text>
      </View>
    );
  }

  const favoriteLabel = isFavorite ? 'Remove from favorites' : 'Add to favorites';

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Image
        accessibilityLabel={product.title}
        source={{ uri: product.image }}
        style={styles.image}
      />
      <Text style={styles.title}>{product.title}</Text>
      <Text style={styles.price}>${product.price.toFixed(2)}</Text>
      <Text style={styles.category}>{product.category}</Text>
      <Text style={styles.description}>{product.description}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected: isFavorite }}
        onPress={() => setIsFavorite((current) => !current)}
        style={styles.favorite}
      >
        <Text style={styles.favoriteLabel}>{favoriteLabel}</Text>
      </Pressable>
    </ScrollView>
  );
};

export default ProductDetailScreen;

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    gap: 12,
  },
  content: {
    padding: 20,
    gap: 12,
  },
  image: {
    width: '100%',
    height: 240,
    resizeMode: 'contain',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  price: {
    fontSize: 18,
    fontWeight: '600',
  },
  category: {
    fontSize: 14,
    textTransform: 'capitalize',
  },
  description: {
    fontSize: 16,
    lineHeight: 22,
  },
  favorite: {
    alignSelf: 'flex-start',
    paddingVertical: 10,
  },
  favoriteLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
});
