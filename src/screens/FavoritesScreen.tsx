import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { CompositeNavigationProp, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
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
  const [pendingRemove, setPendingRemove] = useState<Product | null>(null);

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

  const closeConfirm = () => setPendingRemove(null);

  const confirmRemove = () => {
    if (pendingRemove) {
      removeFavorite(pendingRemove.id);
    }
    setPendingRemove(null);
  };

  return (
    <View style={styles.screen}>
      <FlatList
        contentContainerStyle={[styles.list, products.length === 0 && styles.emptyList]}
        data={products}
        keyExtractor={(item) => String(item.id)}
        ListEmptyComponent={<Text style={styles.empty}>No favorite products.</Text>}
        renderItem={({ item }) => (
          <FavoriteRow
            onOpen={() => navigation.navigate('ProductDetail', { productId: item.id })}
            onRemove={() => setPendingRemove(item)}
            product={item}
          />
        )}
        style={styles.listContainer}
        testID="favorites-list"
      />
      <RemoveFavoriteDialog
        onCancel={closeConfirm}
        onConfirm={confirmRemove}
        product={pendingRemove}
      />
    </View>
  );
};

function RemoveFavoriteDialog({
  product,
  onCancel,
  onConfirm,
}: {
  product: Product | null;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <Modal
      animationType="fade"
      onRequestClose={onCancel}
      transparent
      visible={product !== null}
    >
      <View style={styles.overlay}>
        <Pressable
          accessibilityLabel="Dismiss remove confirmation"
          onPress={onCancel}
          style={StyleSheet.absoluteFill}
        />
        {product ? (
          <View
            accessibilityRole="alert"
            accessibilityViewIsModal
            style={styles.dialog}
          >
            <Text style={styles.dialogTitle}>Remove favorite?</Text>
            <Text style={styles.dialogMessage}>
              {product.title} will be removed from your favorites.
            </Text>
            <View style={styles.dialogActions}>
              <Pressable
                accessibilityLabel="Cancel"
                accessibilityRole="button"
                onPress={onCancel}
                style={({ pressed }) => [styles.dialogButton, styles.cancelButton, pressed && styles.pressed]}
              >
                <Text style={styles.cancelLabel}>Cancel</Text>
              </Pressable>
              <Pressable
                accessibilityLabel={`Confirm remove ${product.title} from favorites`}
                accessibilityRole="button"
                onPress={onConfirm}
                style={({ pressed }) => [styles.dialogButton, styles.confirmButton, pressed && styles.pressed]}
              >
                <Text style={styles.confirmLabel}>Remove</Text>
              </Pressable>
            </View>
          </View>
        ) : null}
      </View>
    </Modal>
  );
}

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
  listContainer: {
    flex: 1,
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
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    backgroundColor: 'rgba(28, 28, 30, 0.45)',
  },
  dialog: {
    width: '100%',
    maxWidth: 360,
    padding: spacing.xl,
    gap: spacing.md,
    borderRadius: 12,
    backgroundColor: colors.surface,
  },
  dialogTitle: {
    ...type.title,
  },
  dialogMessage: {
    ...type.body,
  },
  dialogActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  dialogButton: {
    minHeight: touchTarget,
    minWidth: touchTarget,
    paddingHorizontal: spacing.lg,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  confirmButton: {
    backgroundColor: colors.heart,
  },
  cancelLabel: {
    ...type.bodyStrong,
  },
  confirmLabel: {
    ...type.bodyStrong,
    color: colors.onAccent,
  },
});
