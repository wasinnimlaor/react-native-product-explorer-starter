import { TextStyle } from 'react-native';

export const colors = {
  background: '#F4F5F7',
  surface: '#FFFFFF',
  text: '#1C1C1E',
  textSecondary: '#4B5563',
  border: '#E5E7EB',
  accent: '#1D4ED8',
  onAccent: '#FFFFFF',
  star: '#A16207',
  starMuted: '#6B7280',
  favoriteSurface: '#FBCFE8',
  favoriteBorder: '#BE123C',
  heart: '#DC2626',
  heartMuted: '#9CA3AF',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const touchTarget = 48;

export const type = {
  title: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '700',
    color: colors.text,
  } satisfies TextStyle,
  body: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '400',
    color: colors.text,
  } satisfies TextStyle,
  bodyStrong: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
    color: colors.text,
  } satisfies TextStyle,
  secondary: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
    color: colors.textSecondary,
  } satisfies TextStyle,
  price: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '700',
    color: colors.text,
  } satisfies TextStyle,
  detailPrice: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '700',
    color: colors.text,
  } satisfies TextStyle,
};
