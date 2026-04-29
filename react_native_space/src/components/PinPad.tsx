import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSequence, withTiming } from 'react-native-reanimated';
import { COLORS, SIZES } from '../constants/theme';

interface Props {
  onSubmit: (pin: string) => Promise<void>;
  onCancel: () => void;
}

export const PinPad: React.FC<Props> = ({ onSubmit, onCancel }) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const shakeX = useSharedValue(0);
  const shakeStyle = useAnimatedStyle(() => ({ transform: [{ translateX: shakeX.value }] }));

  const handlePress = (digit: string) => {
    if (pin.length >= 4) return;
    const newPin = pin + digit;
    setPin(newPin);
    setError('');
    if (newPin.length === 4) {
      setLoading(true);
      onSubmit(newPin)
        .catch((e) => {
          setError(e?.message ?? 'Wrong PIN');
          setPin('');
          shakeX.value = withSequence(
            withTiming(-10, { duration: 50 }),
            withTiming(10, { duration: 50 }),
            withTiming(-10, { duration: 50 }),
            withTiming(0, { duration: 50 }),
          );
        })
        .finally(() => setLoading(false));
    }
  };

  const handleDelete = () => {
    setPin((p) => p.slice(0, -1));
    setError('');
  };

  const digits = ['1','2','3','4','5','6','7','8','9','','0','⌫'];

  return (
    <View style={styles.container}>
      <Text style={styles.title}>👨‍👩‍👧 Parent Area</Text>
      <Text style={styles.subtitle}>Enter your 4-digit PIN</Text>
      <Animated.View style={[styles.dotsRow, shakeStyle]}>
        {[0,1,2,3].map((i) => (
          <View key={i} style={[styles.dot, i < pin.length && styles.dotFilled]} />
        ))}
      </Animated.View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {loading ? <ActivityIndicator color={COLORS.primary} style={{ marginVertical: 12 }} /> : (
        <View style={styles.grid}>
          {digits.map((d, i) => (
            <Pressable
              key={i}
              style={[styles.key, !d && styles.keyEmpty]}
              onPress={() => {
                if (d === '⌫') handleDelete();
                else if (d) handlePress(d);
              }}
              accessibilityLabel={d === '⌫' ? 'Delete' : d}
            >
              <Text style={styles.keyText}>{d}</Text>
            </Pressable>
          ))}
        </View>
      )}
      <Pressable onPress={onCancel} style={styles.cancel}>
        <Text style={styles.cancelText}>Cancel</Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: SIZES.spacing.lg },
  title: { fontSize: SIZES.heading, fontWeight: '700', color: COLORS.text, marginBottom: 4 },
  subtitle: { fontSize: SIZES.body, color: COLORS.subtleText, marginBottom: 24 },
  dotsRow: { flexDirection: 'row', marginBottom: 16 },
  dot: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: COLORS.primary, marginHorizontal: 8 },
  dotFilled: { backgroundColor: COLORS.primary },
  error: { color: COLORS.error, fontSize: SIZES.caption, marginBottom: 8 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', width: 240, justifyContent: 'center' },
  key: { width: 70, height: 70, borderRadius: 35, justifyContent: 'center', alignItems: 'center', margin: 5, backgroundColor: COLORS.white, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2, elevation: 2 },
  keyEmpty: { backgroundColor: 'transparent', elevation: 0, shadowOpacity: 0 },
  keyText: { fontSize: 24, fontWeight: '600', color: COLORS.text },
  cancel: { marginTop: 20, padding: 12 },
  cancelText: { fontSize: SIZES.body, color: COLORS.subtleText },
});
