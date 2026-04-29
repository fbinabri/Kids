import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../src/context/AuthContext';
import { GradientBackground } from '../../src/components/GradientBackground';
import { GradientButton } from '../../src/components/GradientButton';
import { Mascot } from '../../src/components/Mascot';
import { COLORS, SIZES } from '../../src/constants/theme';

export default function LoginScreen() {
  const router = useRouter();
  const { login, isAuthenticated, hasKidProfile } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Reactive navigation after login
  React.useEffect(() => {
    if (isAuthenticated) {
      if (hasKidProfile) {
        router.replace('/home');
      } else {
        router.replace('/onboarding');
      }
    }
  }, [isAuthenticated, hasKidProfile, router]);

  const handleLogin = async () => {
    if (!email?.trim() || !password?.trim()) {
      setError('Please enter email and password');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await login(email.trim(), password);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Login failed';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <GradientBackground>
      <SafeAreaView style={styles.safe}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.flex}>
          <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
            <Mascot size={100} speechBubble="Welcome back!" />
            <Text style={styles.title}>BuddyBot</Text>
            <Text style={styles.subtitle}>Sign in to continue</Text>

            <View style={styles.form}>
              <TextInput
                style={styles.input}
                placeholder="Email"
                placeholderTextColor={COLORS.subtleText}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                accessibilityLabel="Email input"
              />
              <TextInput
                style={styles.input}
                placeholder="Password"
                placeholderTextColor={COLORS.subtleText}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                accessibilityLabel="Password input"
              />
              {error ? <Text style={styles.error}>{error}</Text> : null}
              <GradientButton title="Sign In" onPress={handleLogin} loading={loading} />
            </View>

            <Pressable onPress={() => router.push('/auth/signup')} style={styles.link}>
              <Text style={styles.linkText}>Don't have an account? <Text style={styles.linkBold}>Sign Up</Text></Text>
            </Pressable>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: SIZES.spacing.lg },
  title: { fontSize: SIZES.display, fontWeight: '800', color: COLORS.primary, textAlign: 'center', marginTop: 16 },
  subtitle: { fontSize: SIZES.body, color: COLORS.subtleText, textAlign: 'center', marginBottom: 32 },
  form: { gap: 16 },
  input: {
    height: SIZES.inputHeight,
    borderRadius: SIZES.inputRadius,
    backgroundColor: COLORS.white,
    paddingHorizontal: 20,
    fontSize: SIZES.body,
    color: COLORS.text,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  error: { color: COLORS.error, fontSize: SIZES.caption, textAlign: 'center' },
  link: { marginTop: 24, alignItems: 'center' },
  linkText: { fontSize: SIZES.body, color: COLORS.subtleText },
  linkBold: { color: COLORS.primary, fontWeight: '700' },
});
