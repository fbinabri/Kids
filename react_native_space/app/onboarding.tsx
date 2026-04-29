import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../src/context/AuthContext';
import { useLanguage } from '../src/i18n/LanguageContext';
import { createKidProfile } from '../src/services/api';
import { GradientBackground } from '../src/components/GradientBackground';
import { GradientButton } from '../src/components/GradientButton';
import { Mascot } from '../src/components/Mascot';
import { COLORS, SIZES } from '../src/constants/theme';

const AGES = [3,4,5,6,7,8,9,10,11,12];
const AVATARS = [
  { id: 'bear', emoji: '\ud83d\udc3b', label: 'Bear' },
  { id: 'cat', emoji: '\ud83d\udc31', label: 'Cat' },
  { id: 'bunny', emoji: '\ud83d\udc30', label: 'Bunny' },
  { id: 'dog', emoji: '\ud83d\udc36', label: 'Dog' },
  { id: 'owl', emoji: '\ud83e\udd89', label: 'Owl' },
  { id: 'fox', emoji: '\ud83e\udd8a', label: 'Fox' },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const { setKidProfile } = useAuth();
  const { t, isRTL } = useLanguage();
  const [step, setStep] = useState(0);
  const [kidName, setKidName] = useState('');
  const [age, setAge] = useState<number | null>(null);
  const [avatar, setAvatar] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleNext = async () => {
    setError('');
    if (step === 0) {
      setStep(1);
    } else if (step === 1) {
      if (!kidName?.trim()) { setError(t('enterName')); return; }
      if (!age) { setError(t('selectAge')); return; }
      setStep(2);
    } else if (step === 2) {
      if (!avatar) { setError(t('pickAvatar')); return; }
      setLoading(true);
      try {
        const res = await createKidProfile(kidName.trim(), age!, avatar);
        const profile = res?.data;
        if (profile) {
          setKidProfile(profile);
        }
        router.replace('/home');
      } catch (e: unknown) {
        const msg = e instanceof Error ? e.message : t('failedCreateProfile');
        setError(msg);
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <GradientBackground>
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.dots}>
            {[0,1,2].map((i) => (
              <View key={i} style={[styles.dot, i === step && styles.dotActive]} />
            ))}
          </View>

          {step === 0 && (
            <View style={styles.center}>
              <Mascot size={160} speechBubble={t('hiThere')} />
              <Text style={styles.welcomeTitle}>{t('welcome')}</Text>
              <Text style={[styles.welcomeSub, isRTL && styles.rtlText]}>{t('learningBuddy')}</Text>
              <GradientButton title={t('letsGo')} onPress={handleNext} style={styles.btn} />
            </View>
          )}

          {step === 1 && (
            <View style={styles.center}>
              <Mascot size={100} speechBubble={t('tellMeAboutYou')} />
              <Text style={[styles.question, isRTL && styles.rtlText]}>{t('whatsYourName')}</Text>
              <TextInput
                style={[styles.input, isRTL && styles.rtlText]}
                placeholder={t('typeYourName')}
                placeholderTextColor={COLORS.subtleText}
                value={kidName}
                onChangeText={setKidName}
                accessibilityLabel="Kid name input"
                autoFocus
                textAlign={isRTL ? 'right' : 'center'}
              />
              <Text style={[styles.question, { marginTop: 24 }, isRTL && styles.rtlText]}>{t('howOld')}</Text>
              <View style={styles.ageGrid}>
                {AGES.map((a) => (
                  <Pressable
                    key={a}
                    style={[styles.ageBubble, a === age && styles.ageBubbleActive]}
                    onPress={() => setAge(a)}
                    accessibilityLabel={`Age ${a}`}
                  >
                    <Text style={[styles.ageText, a === age && styles.ageTextActive]}>{a}</Text>
                  </Pressable>
                ))}
              </View>
              {error ? <Text style={styles.error}>{error}</Text> : null}
              <GradientButton title={`${t('next')} \u27a1\ufe0f`} onPress={handleNext} style={styles.btn} />
            </View>
          )}

          {step === 2 && (
            <View style={styles.center}>
              <Mascot size={100} speechBubble={t('pickYourLook')} />
              <Text style={[styles.question, isRTL && styles.rtlText]}>{t('chooseAvatar')}</Text>
              <View style={styles.avatarGrid}>
                {AVATARS.map((a) => (
                  <Pressable
                    key={a.id}
                    style={[styles.avatarCircle, avatar === a.id && styles.avatarActive]}
                    onPress={() => setAvatar(a.id)}
                    accessibilityLabel={a.label}
                  >
                    <Text style={styles.avatarEmoji}>{a.emoji}</Text>
                    <Text style={styles.avatarLabel}>{a.label}</Text>
                  </Pressable>
                ))}
              </View>
              {error ? <Text style={styles.error}>{error}</Text> : null}
              <GradientButton title={t('letsGoRocket')} onPress={handleNext} loading={loading} style={styles.btn} />
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { flexGrow: 1, padding: SIZES.spacing.lg },
  dots: { flexDirection: 'row', justifyContent: 'center', marginBottom: 24 },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#ddd', marginHorizontal: 4 },
  dotActive: { backgroundColor: COLORS.primary, width: 24 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  welcomeTitle: { fontSize: 36, fontWeight: '800', color: COLORS.primary, marginTop: 16 },
  welcomeSub: { fontSize: SIZES.body, color: COLORS.subtleText, textAlign: 'center', marginTop: 8, marginBottom: 32 },
  rtlText: { textAlign: 'right', writingDirection: 'rtl' },
  question: { fontSize: SIZES.heading, fontWeight: '700', color: COLORS.text, marginBottom: 16 },
  input: {
    width: '100%',
    height: SIZES.inputHeight,
    borderRadius: SIZES.inputRadius,
    backgroundColor: COLORS.white,
    paddingHorizontal: 20,
    fontSize: 20,
    color: COLORS.text,
    textAlign: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  ageGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12 },
  ageBubble: {
    width: 56, height: 56, borderRadius: 28, backgroundColor: COLORS.white,
    justifyContent: 'center', alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2, elevation: 2,
  },
  ageBubbleActive: { backgroundColor: COLORS.primary },
  ageText: { fontSize: 20, fontWeight: '700', color: COLORS.text },
  ageTextActive: { color: COLORS.white },
  avatarGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 16 },
  avatarCircle: {
    width: 80, height: 100, borderRadius: 20, backgroundColor: COLORS.white,
    justifyContent: 'center', alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 3, elevation: 2,
    borderWidth: 3, borderColor: 'transparent',
  },
  avatarActive: { borderColor: COLORS.primary },
  avatarEmoji: { fontSize: 36 },
  avatarLabel: { fontSize: 12, fontWeight: '600', color: COLORS.text, marginTop: 4 },
  error: { color: COLORS.error, fontSize: SIZES.caption, marginTop: 8, textAlign: 'center' },
  btn: { marginTop: 24, width: '100%' },
});
