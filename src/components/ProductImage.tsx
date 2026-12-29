import React, { useEffect, useState } from 'react';
import { Image, ImageStyle, StyleProp, StyleSheet, View } from 'react-native';
import PlaceholderIcon from '../assets/placeholder-icon.svg';
import { colors } from '../theme';

type ProductImageProps = {
  uri?: string;
  accessibilityLabel?: string;
  style?: StyleProp<ImageStyle>;
  placeholderSize?: number;
};

const ProductImage = ({
  uri,
  accessibilityLabel,
  style,
  placeholderSize = 36,
}: ProductImageProps) => {
  const [failed, setFailed] = useState(!uri);

  useEffect(() => {
    setFailed(!uri);
  }, [uri]);

  if (failed) {
    return (
      <View
        accessibilityLabel={
          accessibilityLabel ? `${accessibilityLabel} image unavailable` : 'Product image unavailable'
        }
        style={[styles.placeholder, style]}
        testID="product-image-placeholder"
      >
        <PlaceholderIcon
          accessible={false}
          fill={colors.textSecondary}
          height={placeholderSize}
          width={placeholderSize}
        />
      </View>
    );
  }

  return (
    <Image
      accessibilityLabel={accessibilityLabel}
      onError={() => setFailed(true)}
      resizeMode="contain"
      source={{ uri }}
      style={style}
      testID="product-image"
    />
  );
};

export default ProductImage;

const styles = StyleSheet.create({
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
