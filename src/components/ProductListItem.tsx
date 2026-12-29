import React, { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Product } from '../types/product';
import { colors, spacing, touchTarget, type } from '../theme';
import ProductImage from './ProductImage';
import StarIcon from './StarIcon';

type ProductListItemProps = {
  product: Product;
  onPress: () => void;
  isFavorite?: boolean;
  trailing?: ReactNode;
};

const ProductListItem = ({ product, onPress, isFavorite = false, trailing }: ProductListItemProps) => {
  const content = (
    <>
      <ProductImage
        accessibilityLabel={product.title}
        placeholderSize={32}
        style={styles.image}
        uri={product.image}
      />
      <View style={styles.text}>
        <Text style={styles.title}>{product.title}</Text>
        <Text style={styles.price}>${product.price.toFixed(2)}</Text>
      </View>
      {isFavorite ? <StarIcon filled /> : null}
    </>
  );

  if (trailing) {
    return (
      <View style={styles.card}>
        <Pressable
          accessibilityHint={isFavorite ? 'Favorited' : undefined}
          accessibilityRole="button"
          onPress={onPress}
          style={({ pressed }) => [styles.main, pressed && styles.pressed]}
        >
          {content}
        </Pressable>
        {trailing}
      </View>
    );
  }

  return (
    <Pressable
      accessibilityHint={isFavorite ? 'Favorited' : undefined}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      {content}
    </Pressable>
  );
};

export default ProductListItem;

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: touchTarget,
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  main: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: touchTarget,
  },
  pressed: {
    opacity: 0.75,
  },
  image: {
    width: 72,
    height: 72,
    borderRadius: 8,
    backgroundColor: colors.background,
  },
  text: {
    flex: 1,
    gap: spacing.xs,
  },
  title: {
    ...type.bodyStrong,
  },
  price: {
    ...type.price,
  },
});
