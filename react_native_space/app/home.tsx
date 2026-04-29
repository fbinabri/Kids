import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../src/context/AuthContext';
import { getSessionUsage } from '../src/services/api';
import { GradientBackground } from '../src/components/GradientBackground';
import { GradientButton } from '../src/components/GradientButton';
import { Mascot } from '../src/components/Mascot';
import { COLORS, SIZES, GRADIENTS } from '../src/constants/theme';
import { Ionicons } from '@expo/vector-icons';

const FUN_FACTS = [
  'Did you know octopuses have 3 hearts? 🐙',
  'Honey never goes bad! 🍯',
  'A group of flamingos is called a flamboyance! 🦩',
  'The moon is moving away from Earth! 🌙',
  'Dolphins sleep with one eye open! 🐬',
  'Bananas are berries but strawberries aren\'t! 🍌',
  'Butterflies taste with their feet! 🦋',
];

export default function HomeScreen() {
  const router = useRouter();
  const { kidProfile, isAuthenticated } = useAuth();
  const [funFactIdx, setFunFactIdx] = useState(0);
  const [usage, setUsage] = useState({ totalMinutesToday: 0, limitMinutes: 30, isLimitReached: false });

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace('/auth/login');
    }
  }, [isAuthenticated, router]);

  // Rotate fun facts
  useEffect(() => {
    const timer = setInterval(() => {
      setFunFactIdx((prev) => (prev + 1) % FUN_FACTS.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  // Load session usage on focus
  useFocusEffect(
    useCallback(() => {
      if (kidProfile?.id) {
        getSessionUsage(kidProfile.id)
          .then((res) => {
            const d = res?.data;
            if (d) setUsage({ totalMinutesToday: d?.totalMinutesToday ?? 0, limitMinutes: d?.limitMinutes ?? 30, isLimitReached: d?.isLimitReached ?? false });
          })
          .catch(() => {});
      }
    }, [kidProfile?.id]),
  );

  const remaining = Math.max(0, (usage?.limitMinutes ?? 30) - (usage?.totalMinutesToday ?? 0));
  const isLimitReached = usage?.isLimitReached ?? false;

  const avatarEmojis: Record<string, string> = { bear: '🐻', cat: '🐱', bunny: '🐰', dog: '🐶', owl: '🦉', fox: '🦊' };
  const kidAvatar = avatarEmojis[kidProfile?.avatar ?? ''] ?? '😊';

  return (
    <GradientBackground>
      <SafeAreaView style={styles.safe}>
        {/* Top bar */}
        <View style={styles.topBar}>
          <View style={styles.kidInfo}>
            <Text style={styles.kidAvatar}>{kidAvatar}</Text>
            <Text style={styles.greeting}>Hi, {kidProfile?.name ?? 'Friend'}!</Text>
          </View>
          <Pressable onPress={() => router.push('/parent/pin')} accessibilityLabel="Parent settings" style={styles.settingsBtn}>
            <Ionicons name="settings-outline" size={28} color={COLORS.subtleText} />
          </Pressable>
        </View>

        <View style={styles.content}>
          {/* Mascot */}
          <Mascot
            size={180}
            state={isLimitReached ? 'sleeping' : 'idle'}
            speechBubble={isLimitReached ? 'Time to take a break! See you tomorrow! 😴' : FUN_FACTS[funFactIdx]}
          />

          {/* Action buttons */}
          <View style={styles.buttons}>
            <GradientButton
              title="Talk to Buddy"
              icon="🎤"
              onPress={() => router.push('/talk')}
              colors={[...GRADIENTS.primary]}
              disabled={isLimitReached}
              style={styles.actionBtn}
            />
            <GradientButton
              title="Story Time"
              icon="📖"
              onPress={() => router.push('/story')}
              colors={[...GRADIENTS.accent]}
              disabled={isLimitReached}
              style={styles.actionBtn}
            />
          </View>

          {/* Time remaining */}
          <Text style={styles.timeText}>
            ⏰ {isLimitReached ? 'No time left today' : `${remaining} minutes of fun left today!`}
          </Text>
        </View>
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: SIZES.spacing.lg, paddingTop: 8 },
  kidInfo: { flexDirection: 'row', alignItems: 'center' },
  kidAvatar: { fontSize: 32, marginRight: 8 },
  greeting: { fontSize: 20, fontWeight: '700', color: COLORS.text },
  settingsBtn: { padding: 8 },
  content: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: SIZES.spacing.lg },
  buttons: { marginTop: 32, width: '100%', gap: 16 },
  actionBtn: { width: '100%' },
  timeText: { marginTop: 24, fontSize: SIZES.body, color: COLORS.subtleText, textAlign: 'center' },
});
