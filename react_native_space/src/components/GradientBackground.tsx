import React, { type ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { GRADIENTS } from '../constants/theme';

export const GradientBackground: React.FC<{ children: ReactNode }> = ({ children }) => (
  <LinearGradient colors={[...GRADIENTS.background]} style={styles.bg}>
    {children}
  </LinearGradient>
);

const styles = StyleSheet.create({
  bg: { flex: 1 },
});
