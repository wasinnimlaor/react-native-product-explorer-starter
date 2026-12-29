import React from 'react';
import FavIcon from '../assets/fav-icon.svg';
import { colors } from '../theme';

type StarIconProps = {
  filled: boolean;
  size?: number;
  color?: string;
};

const StarIcon = ({ filled, size = 22, color }: StarIconProps) => {
  return (
    <FavIcon
      accessible={false}
      fill={color ?? (filled ? colors.favoriteBorder : colors.textSecondary)}
      height={size}
      width={size}
    />
  );
};

export default StarIcon;
