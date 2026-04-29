import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../src/context/AuthContext';
import { useLanguage } from '../../src/i18n/LanguageContext';
import { GradientBackground } from '../../src/components/GradientBackground';
import { GradientButton } from '../../src/components/GradientButton';
import { Mascot } from '../../src/components/Mascot';
import { COLORS, SIZES } from '../../src/constants/theme';

export default function SignupScreen() {
  const router = useRouter();
  const { signup, isAuthenticated } = useAuth();
  const { t, isRTL } = useLanguage();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  React.useEffect(() => {
    if (isAuthenticated) {
      router.replace('/onboarding');
    }
  }, [isAuthenticated, router]);

  const handleSignup = async () => {
    if (!name?.trim() || !email?.trim() || !password?.trim()) {
      setError(t('allFieldsRequired'));
      return;
    }
    if (password.length < 6) {
      setError(t('passwordMinLength'));
      return;
    }
    setError('');
    setLoading(true);
    try {
      await signup(email.trim(), password, name.trim());
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : t('signupFailed');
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
            <Mascot size={80} speechBubble={t('letsGo')} />
            <Text style={styles.title}>{t('createAccount')}</Text>
            <Text style={[styles.subtitle, isRTL && styles.rtlText]}>{t('signUpMeet')}</Text>

            <View style={styles.form}>
              <TextInput
                style={[styles.input, isRTL && styles.rtlText]}
                placeholder={t('yourName')}
                placeholderTextColor={COLORS.subtleText}
                value={name}
                onChangeText={setName}
                accessibilityLabel={t('yourName')}
                textAlign={isRTL ? 'right' : 'left'}
              />
              <TextInput
                style={[styles.input, isRTL && styles.rtlText]}
                placeholder={t('email')}
                placeholderTextColor={COLORS.subtleText}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                accessibilityLabel={t('email')}
                textAlign={isRTL ? 'right' : 'left'}
              />
              <TextInput
                style={[styles.input, isRTL && styles.rtlText]}
                placeholder={t('passwordHint')}
                placeholderTextColor={COLORS.subtleText}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                accessibilityLabel={t('password')}
                textAlign={isRTL ? 'right' : 'left'}
              />
              {error ? <Text style={styles.error}>{error}</Text> : null}
              <GradientButton title={t('signUp')} onPress={handleSignup} loading={loading} />
            </View>

            <Pressable onPress={() => router.back()} style={styles.link}>
              <Text style={[styles.linkText, isRTL && styles.rtlText]}>{t('haveAccount')} <Text style={styles.linkBold}>{t('signIn')}</Text></Text>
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
  title: { fontSize: SIZES.heading, fontWeight: '800', color: COLORS.primary, textAlign: 'center', marginTop: 12 },
  subtitle: { fontSize: SIZES.body, color: COLORS.subtleText, textAlign: 'center', marginBottom: 24 },
  rtlText: { textAlign: 'right', writingDirection: 'rtl' },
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
