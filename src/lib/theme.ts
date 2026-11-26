import { TextStyle } from 'react-native';
import type { Category } from './types';

export const colors = {
  bg: '#0D0E11',
  surface: '#15171C',
  surface2: '#1C1F26',
  surface3: '#242832',
  border: '#272B34',
  borderStrong: '#363B47',
  text: '#F3F4F6',
  textDim: '#B4B9C4',
  muted: '#7D8391',
  faint: '#4A505C',
  accent: '#D4F25A',
  accentDim: 'rgba(212, 242, 90, 0.14)',
  onAccent: '#11140A',
  danger: '#FF6B5E',
  dangerDim: 'rgba(255, 107, 94, 0.14)',
  warn: '#F5B841',
};

export const categories: Record<Category, { label: string; color: string; dim: string }> = {
  octet: { label: 'Octet', color: '#D4F25A', dim: 'rgba(212, 242, 90, 0.14)' },
  work: { label: 'Cubiccode', color: '#6EA8FE', dim: 'rgba(110, 168, 254, 0.14)' },
  learning: { label: 'Learning', color: '#B69CFF', dim: 'rgba(182, 156, 255, 0.14)' },
  health: { label: 'Health', color: '#FF8A70', dim: 'rgba(255, 138, 112, 0.14)' },
  personal: { label: 'Personal', color: '#5FD4C0', dim: 'rgba(95, 212, 192, 0.14)' },
  rest: { label: 'Rest', color: '#9AA1AE', dim: 'rgba(154, 161, 174, 0.14)' },
};

export const CATEGORY_ORDER: Category[] = ['octet', 'work', 'learning', 'health', 'personal', 'rest'];

export const radius = { sm: 3, md: 4, lg: 5 };

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 28 };

export const fonts = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extrabold: 'PlusJakartaSans_800ExtraBold',
};

export const type: Record<string, TextStyle> = {
  display: { fontFamily: fonts.extrabold, fontSize: 30, letterSpacing: -0.8, color: colors.text },
  title: { fontFamily: fonts.bold, fontSize: 20, letterSpacing: -0.4, color: colors.text },
  heading: { fontFamily: fonts.bold, fontSize: 16, letterSpacing: -0.2, color: colors.text },
  body: { fontFamily: fonts.medium, fontSize: 15, color: colors.text },
  bodyDim: { fontFamily: fonts.medium, fontSize: 14, color: colors.textDim },
  small: { fontFamily: fonts.medium, fontSize: 13, color: colors.muted },
  label: {
    fontFamily: fonts.bold,
    fontSize: 11,
    letterSpacing: 1.1,
    textTransform: 'uppercase',
    color: colors.muted,
  },
  number: { fontFamily: fonts.extrabold, fontSize: 28, letterSpacing: -1, color: colors.text },
};
