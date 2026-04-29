import React, { useState, useCallback } from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import * as Speech from 'expo-speech';
import { Ionicons } from '@expo/vector-icons';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { useAuth } from '../src/context/AuthContext';
import { useLanguage } from '../src/i18n/LanguageContext';
import { generateStory } from '../src/services/api';
import { useHeartbeat } from '../src/hooks/useHeartbeat';
import { GradientBackground } from '../src/components/GradientBackground';
import { Mascot } from '../src/components/Mascot';
import { COLORS, SIZES, GRADIENTS } from '../src/constants/theme';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface Topic {
  id: string;
  labelKey: string;
  emoji: string;
  colors: readonly [string, string];
}

const TOPICS: Topic[] = [
  { id: 'animals', labelKey: 'animals', emoji: '\ud83e\udd81', colors: GRADIENTS.animals },
  { id: 'space', labelKey: 'space', emoji: '\ud83d\ude80', colors: GRADIENTS.space },
  { id: 'adventure', labelKey: 'adventure', emoji: '\u2694\ufe0f', colors: GRADIENTS.adventure },
  { id: 'fairy-tales', labelKey: 'fairyTales', emoji: '\ud83e\uddda', colors: GRADIENTS.fairyTales },
];

export default function StoryScreen() {
  const router = useRouter();
  const { kidProfile } = useAuth();
  const { t, language, isRTL } = useLanguage();
  const [phase, setPhase] = useState<'select' | 'loading' | 'reading'>('select');
  const [story, setStory] = useState<{ title: string; content: string } | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [error, setError] = useState('');

  useHeartbeat(kidProfile?.id, phase !== 'select');

  const handleTopicSelect = useCallback(async (topicId: string) => {
    if (!kidProfile?.id) return;
    setPhase('loading');
    setError('');
    try {
      const res = await generateStory(kidProfile.id, topicId, language);
      const data = res?.data;
      setStory({ title: data?.title ?? 'A Story', content: data?.content ?? '' });
      setPhase('reading');
      const fullText = `${data?.title ?? ''}. ${data?.content ?? ''}`;
      setIsPlaying(true);
      Speech.speak(fullText, {
        language: language === 'ar' ? 'ar-SA' : 'en-US',
        rate: 0.85,
        onDone: () => setIsPlaying(false),
        onError: () => setIsPlaying(false),
        onStopped: () => setIsPlaying(false),
      });
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : t('failedStory');
      setError(msg);
      setPhase('select');
    }
  }, [kidProfile?.id, language, t]);

  const togglePlayPause = () => {
    if (isPlaying) {
      Speech.stop();
      setIsPlaying(false);
    } else if (story) {
      setIsPlaying(true);
      Speech.speak(`${story?.title ?? ''}. ${story?.content ?? ''}`, {
        language: language === 'ar' ? 'ar-SA' : 'en-US',
        rate: 0.85,
        onDone: () => setIsPlaying(false),
        onError: () => setIsPlaying(false),
        onStopped: () => setIsPlaying(false),
      });
    }
  };

  const handleNewStory = () => {
    Speech.stop();
    setIsPlaying(false);
    setStory(null);
    setPhase('select');
  };

  const TopicCard: React.FC<{ topic: Topic }> = ({ topic }) => {
    const scale = useSharedValue(1);
    const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
    return (
      <AnimatedPressable
        style={[animStyle, styles.topicCard]}
        onPress={() => handleTopicSelect(topic.id)}
        onPressIn={() => { scale.value = withSpring(0.95); }}
        onPressOut={() => { scale.value = withSpring(1); }}
        accessibilityLabel={t(topic.labelKey)}
      >
        <LinearGradient colors={[...topic.colors]} style={styles.topicGradient}>
          <Text style={styles.topicEmoji}>{topic.emoji}</Text>
          <Text style={styles.topicLabel}>{t(topic.labelKey)}</Text>
        </LinearGradient>
      </AnimatedPressable>
    );
  };

  return (
    <GradientBackground>
      <SafeAreaView style={styles.safe}>
        <View style={[styles.header, isRTL && styles.rowReverse]}>
          <Pressable onPress={() => { Speech.stop(); router.back(); }} style={styles.backBtn} accessibilityLabel={t('back')}>
            <Ionicons name={isRTL ? 'arrow-forward' : 'arrow-back'} size={28} color={COLORS.text} />
          </Pressable>
          <Text style={styles.headerTitle}>{t('storyTimeTitle')}</Text>
          <View style={{ width: 44 }} />
        </View>

        {phase === 'select' && (
          <ScrollView contentContainerStyle={styles.selectContainer}>
            <Mascot size={100} speechBubble={t('pickStoryTopic')} />
            <View style={styles.topicGrid}>
              {TOPICS.map((tpc) => <TopicCard key={tpc.id} topic={tpc} />)}
            </View>
            {error ? <Text style={styles.error}>{error}</Text> : null}
          </ScrollView>
        )}

        {phase === 'loading' && (
          <View style={styles.loadingContainer}>
            <Mascot size={120} state="thinking" speechBubble={t('writingStory')} />
            <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 24 }} />
          </View>
        )}

        {phase === 'reading' && story && (
          <ScrollView contentContainerStyle={styles.storyContainer}>
            <Mascot size={80} state={isPlaying ? 'speaking' : 'idle'} />
            <Text style={[styles.storyTitle, isRTL && styles.rtlText]}>{story?.title ?? 'A Story'}</Text>
            <View style={styles.storyCard}>
              <Text style={[styles.storyContent, isRTL && styles.rtlText]}>{story?.content ?? ''}</Text>
            </View>

            <View style={styles.controls}>
              <Pressable style={styles.controlBtn} onPress={togglePlayPause} accessibilityLabel={isPlaying ? 'Pause' : 'Play'}>
                <Ionicons name={isPlaying ? 'pause' : 'play'} size={32} color={COLORS.white} />
              </Pressable>
            </View>

            <Text style={styles.endText}>{t('theEnd')}</Text>

            <View style={styles.endButtons}>
              <Pressable style={[styles.endBtn, { backgroundColor: COLORS.primary }]} onPress={handleNewStory}>
                <Text style={styles.endBtnText}>{t('anotherStory')}</Text>
              </Pressable>
              <Pressable style={[styles.endBtn, { backgroundColor: COLORS.accent }]} onPress={() => { Speech.stop(); router.back(); }}>
                <Text style={styles.endBtnText}>{t('goHome')}</Text>
              </Pressable>
            </View>
          </ScrollView>
        )}
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 8 },
  rowReverse: { flexDirection: 'row-reverse' },
  backBtn: { padding: 8 },
  headerTitle: { fontSize: 20, fontWeight: '700', color: COLORS.text },
  selectContainer: { flexGrow: 1, alignItems: 'center', paddingHorizontal: 16, paddingTop: 16 },
  topicGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 16, marginTop: 24 },
  topicCard: { width: '44%', aspectRatio: 1, borderRadius: SIZES.cardRadius, overflow: 'hidden' },
  topicGradient: { flex: 1, justifyContent: 'center', alignItems: 'center', borderRadius: SIZES.cardRadius },
  topicEmoji: { fontSize: 48 },
  topicLabel: { fontSize: SIZES.body, fontWeight: '700', color: COLORS.white, marginTop: 8 },
  error: { color: COLORS.error, fontSize: SIZES.caption, marginTop: 16, textAlign: 'center' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  storyContainer: { flexGrow: 1, alignItems: 'center', paddingHorizontal: 16, paddingTop: 8, paddingBottom: 32 },
  storyTitle: { fontSize: SIZES.heading, fontWeight: '800', color: COLORS.primary, textAlign: 'center', marginTop: 12, marginBottom: 16 },
  storyCard: { backgroundColor: COLORS.white, borderRadius: SIZES.cardRadius, padding: 20, width: '100%', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 6, elevation: 3 },
  storyContent: { fontSize: SIZES.body, color: COLORS.text, lineHeight: 28 },
  rtlText: { textAlign: 'right', writingDirection: 'rtl' },
  controls: { flexDirection: 'row', marginTop: 24 },
  controlBtn: { width: 64, height: 64, borderRadius: 32, backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center', shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 5 },
  endText: { fontSize: SIZES.heading, fontWeight: '700', color: COLORS.yellow, marginTop: 24, textAlign: 'center' },
  endButtons: { flexDirection: 'row', gap: 16, marginTop: 16 },
  endBtn: { paddingHorizontal: 24, paddingVertical: 14, borderRadius: SIZES.borderRadius },
  endBtnText: { color: COLORS.white, fontSize: 16, fontWeight: '700' },
});
