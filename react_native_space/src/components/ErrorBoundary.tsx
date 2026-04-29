import React, { Component, type ReactNode } from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView } from 'react-native';
import { COLORS, SIZES } from '../constants/theme';

interface Props { children: ReactNode; }
interface State { hasError: boolean; error: Error | null; }

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <ScrollView contentContainerStyle={styles.container}>
          <Text style={styles.emoji}>😢</Text>
          <Text style={styles.title}>Oops! Something went wrong</Text>
          <Text style={styles.message}>{this.state.error?.message ?? 'Unknown error'}</Text>
          <Pressable style={styles.button} onPress={() => this.setState({ hasError: false, error: null })}>
            <Text style={styles.buttonText}>Try Again</Text>
          </Pressable>
        </ScrollView>
      );
    }
    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: SIZES.spacing.lg, backgroundColor: COLORS.background },
  emoji: { fontSize: 64, marginBottom: SIZES.spacing.md },
  title: { fontSize: SIZES.heading, fontWeight: '700', color: COLORS.text, marginBottom: SIZES.spacing.sm, textAlign: 'center' },
  message: { fontSize: SIZES.body, color: COLORS.subtleText, textAlign: 'center', marginBottom: SIZES.spacing.lg },
  button: { backgroundColor: COLORS.primary, paddingHorizontal: SIZES.spacing.xl, paddingVertical: SIZES.spacing.md, borderRadius: SIZES.borderRadius },
  buttonText: { color: COLORS.white, fontSize: SIZES.body, fontWeight: '700' },
});
