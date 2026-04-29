import { Platform } from 'react-native';

export const COLORS = {
  primary: '#6C63FF',
  primaryLight: '#A78BFA',
  accent: '#FF6B6B',
  accentLight: '#FF8A5C',
  teal: '#4ECDC4',
  yellow: '#FFE66D',
  orange: '#FF8A5C',
  pink: '#FF85A1',
  text: '#2D3436',
  subtleText: '#636E72',
  white: '#FFFFFF',
  background: '#FFF8E7',
  backgroundEnd: '#FFF0F5',
  cardBg: '#FFFFFF',
  error: '#E74C3C',
  success: '#2ECC71',
  kidBubble: '#6C63FF',
  botBubble: '#F0F0F0',
  disabled: '#B0B0B0',
};

export const GRADIENTS = {
  primary: ['#6C63FF', '#A78BFA'] as const,
  accent: ['#FF6B6B', '#FF8A5C'] as const,
  background: ['#FFF8E7', '#FFF0F5'] as const,
  animals: ['#4ECDC4', '#2ECC71'] as const,
  space: ['#6C63FF', '#A78BFA'] as const,
  adventure: ['#FF8A5C', '#FFE66D'] as const,
  fairyTales: ['#FF6B6B', '#FF85A1'] as const,
};

export const FONTS = {
  regular: Platform.select({ ios: 'System', android: 'Roboto', web: 'Arial, sans-serif' }) ?? 'System',
  bold: Platform.select({ ios: 'System', android: 'Roboto', web: 'Arial, sans-serif' }) ?? 'System',
};

export const SIZES = {
  display: 32,
  heading: 24,
  body: 18,
  caption: 14,
  buttonHeight: 60,
  borderRadius: 24,
  cardRadius: 20,
  inputRadius: 16,
  inputHeight: 56,
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
};
