import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../src/context/AuthContext';
import { useLanguage } from '../src/i18n/LanguageContext';
import { getSessionUsage } from '../src/services/api';
import { GradientBackground } from '../src/components/GradientBackground';
import { GradientButton } from '../src/components/GradientButton';
import { Mascot } from '../src/components/Mascot';
import { COLORS, SIZES, GRADIENTS } from '../src/constants/theme';
import { Ionicons } from '@expo/vector-icons';

const FUN_FACTS_EN = [
  'Did you know octopuses have 3 hearts? \ud83d\udc19',
  'Honey never goes bad! \ud83c\udf6f',
  'A group of flamingos is called a flamboyance! \ud83e\udda9',
  'The moon is moving away from Earth! \ud83c\udf19',
  'Dolphins sleep with one eye open! \ud83d\udc2c',
  'Bananas are berries but strawberries aren\'t! \ud83c\udf4c',
  'Butterflies taste with their feet! \ud83e\udd8b',
];

const FUN_FACTS_AR = [
  '\u0647\u0644 \u062a\u0639\u0644\u0645 \u0623\u0646 \u0627\u0644\u0623\u062e\u0637\u0628\u0648\u0637 \u0644\u062f\u064a\u0647 3 \u0642\u0644\u0648\u0628\u061f \ud83d\udc19',
  '\u0627\u0644\u0639\u0633\u0644 \u0644\u0627 \u064a\u0641\u0633\u062f \u0623\u0628\u062f\u0627\u064b! \ud83c\udf6f',
  '\u0645\u062c\u0645\u0648\u0639\u0629 \u0627\u0644\u0641\u0644\u0627\u0645\u0646\u062c\u0648 \u062a\u0633\u0645\u0649 "\u0628\u0647\u0631\u062c\u0629"! \ud83e\udda9',
  '\u0627\u0644\u0642\u0645\u0631 \u064a\u0628\u062a\u0639\u062f \u0639\u0646 \u0627\u0644\u0623\u0631\u0636! \ud83c\udf19',
  '\u0627\u0644\u062f\u0644\u0627\u0641\u064a\u0646 \u062a\u0646\u0627\u0645 \u0628\u0639\u064a\u0646 \u0648\u0627\u062d\u062f\u0629 \u0645\u0641\u062a\u0648\u062d\u0629! \ud83d\udc2c',
  '\u0627\u0644\u0645\u0648\u0632 \u0645\u0646 \u0627\u0644\u062a\u0648\u062a \u0644\u0643\u0646 \u0627\u0644\u0641\u0631\u0627\u0648\u0644\u0629 \u0644\u064a\u0633\u062a \u0643\u0630\u0644\u0643! \ud83c\udf4c',
  '\u0627\u0644\u0641\u0631\u0627\u0634\u0627\u062a \u062a\u062a\u0630\u0648\u0642 \u0628\u0623\u0642\u062f\u0627\u0645\u0647\u0627! \ud83e\udd8b',
];

export default function HomeScreen() {
  const router = useRouter();
  const { kidProfile, isAuthenticated } = useAuth();
  const { t, language, isRTL } = useLanguage();
  const [funFactIdx, setFunFactIdx] = useState(0);
  const [usage, setUsage] = useState({ totalMinutesToday: 0, limitMinutes: 30, isLimitReached: false, timeLimitEnabled: true });

  const funFacts = language === 'ar' ? FUN_FACTS_AR : FUN_FACTS_EN;

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace('/auth/login');
    }
  }, [isAuthenticated, router]);

  useEffect(() => {
    const timer = setInterval(() => {
      setFunFactIdx((prev) => (prev + 1) % funFacts.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [funFacts.length]);

  useFocusEffect(
    useCallback(() => {
      if (kidProfile?.id) {
        getSessionUsage(kidProfile.id)
          .then((res) => {
            const d = res?.data;
            if (d) setUsage({
              totalMinutesToday: d?.totalMinutesToday ?? 0,
              limitMinutes: d?.limitMinutes ?? 30,
              isLimitReached: d?.isLimitReached ?? false,
              timeLimitEnabled: d?.timeLimitEnabled ?? true,
            });
          })
          .catch(() => {});
      }
    }, [kidProfile?.id]),
  );

  const remaining = Math.max(0, (usage?.limitMinutes ?? 30) - (usage?.totalMinutesToday ?? 0));
  const isLimitReached = usage?.isLimitReached ?? false;
  const timeLimitEnabled = usage?.timeLimitEnabled ?? true;

  const avatarEmojis: Record<string, string> = { bear: '\ud83d\udc3b', cat: '\ud83d\udc31', bunny: '\ud83d\udc30', dog: '\ud83d\udc36', owl: '\ud83e\udd89', fox: '\ud83e\udd8a' };
  const kidAvatar = avatarEmojis[kidProfile?.avatar ?? ''] ?? '\ud83d\ude0a';

  const getTimeText = () => {
    if (!timeLimitEnabled) return `\u2728 ${t('timeLimitOff')}`;
    if (isLimitReached) return `\u23f0 ${t('noTimeLeft')}`;
    return `\u23f0 ${remaining} ${t('minutesFun')}`;
  };

  return (
    <GradientBackground>
      <SafeAreaView style={styles.safe}>
        <View style={[styles.topBar, isRTL && styles.rowReverse]}>
          <View style={[styles.kidInfo, isRTL && styles.rowReverse]}>
            <Text style={styles.kidAvatar}>{kidAvatar}</Text>
            <Text style={styles.greeting}>{t('hi')}, {kidProfile?.name ?? t('friend')}!</Text>
          </View>
          <Pressable onPress={() => router.push('/parent/pin')} accessibilityLabel="Parent settings" style={styles.settingsBtn}>
            <Ionicons name="settings-outline" size={28} color={COLORS.subtleText} />
          </Pressable>
        </View>

        <View style={styles.content}>
          <Mascot
            size={180}
            state={isLimitReached ? 'sleeping' : 'idle'}
            speechBubble={isLimitReached ? t('takeBreak') : funFacts[funFactIdx]}
          />

          <View style={styles.buttons}>
            <GradientButton
              title={t('talkToMelody')}
              icon="\ud83c\udfa4"
              onPress={() => router.push('/talk')}
              colors={[...GRADIENTS.primary]}
              disabled={isLimitReached}
              style={styles.actionBtn}
            />
            <GradientButton
              title={t('storyTime')}
              icon="\ud83d\udcd6"
              onPress={() => router.push('/story')}
              colors={[...GRADIENTS.accent]}
              disabled={isLimitReached}
              style={styles.actionBtn}
            />
          </View>

          <Text style={styles.timeText}>{getTimeText()}</Text>
        </View>
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: SIZES.spacing.lg, paddingTop: 8 },
  rowReverse: { flexDirection: 'row-reverse' },
  kidInfo: { flexDirection: 'row', alignItems: 'center' },
  kidAvatar: { fontSize: 32, marginRight: 8 },
  greeting: { fontSize: 20, fontWeight: '700', color: COLORS.text },
  settingsBtn: { padding: 8 },
  content: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: SIZES.spacing.lg },
  buttons: { marginTop: 32, width: '100%', gap: 16 },
  actionBtn: { width: '100%' },
  timeText: { marginTop: 24, fontSize: SIZES.body, color: COLORS.subtleText, textAlign: 'center' },
});
