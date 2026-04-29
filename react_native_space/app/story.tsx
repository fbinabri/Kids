import React, { useState, useCallback } from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import * as Speech from 'expo-speech';
import { Ionicons } from '@expo/vector-icons';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { useAuth } from '../src/context/AuthContext';
import { generateStory } from '../src/services/api';
import { useHeartbeat } from '../src/hooks/useHeartbeat';
import { GradientBackground } from '../src/components/GradientBackground';
import { Mascot } from '../src/components/Mascot';
import { COLORS, SIZES, GRADIENTS } from '../src/constants/theme';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface Topic {
  id: string;
  label: string;
  emoji: string;
  colors: readonly [string, string];
}

const TOPICS: Topic[] = [
  { id: 'animals', label: 'Animals', emoji: '🦁', colors: GRADIENTS.animals },
  { id: 'space', label: 'Space', emoji: '🚀', colors: GRADIENTS.space },
  { id: 'adventure', label: 'Adventure', emoji: '⚔️', colors: GRADIENTS.adventure },
  { id: 'fairy-tales', label: 'Fairy Tales', emoji: '🧚', colors: GRADIENTS.fairyTales },
];

export default function StoryScreen() {
  const router = useRouter();
  const { kidProfile } = useAuth();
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
      const res = await generateStory(kidProfile.id, topicId);
      const data = res?.data;
      setStory({ title: data?.title ?? 'A Story', content: data?.content ?? '' });
      setPhase('reading');
      // Auto-play TTS
      const fullText = `${data?.title ?? ''}. ${data?.content ?? ''}`;
      setIsPlaying(true);
      Speech.speak(fullText, {
        language: 'en-US',
        rate: 0.85,
        onDone: () => setIsPlaying(false),
        onError: () => setIsPlaying(false),
        onStopped: () => setIsPlaying(false),
      });
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Failed to generate story';
      setError(msg);
      setPhase('select');
    }
  }, [kidProfile?.id]);

  const togglePlayPause = () => {
    if (isPlaying) {
      Speech.stop();
      setIsPlaying(false);
    } else if (story) {
      setIsPlaying(true);
      Speech.speak(`${story?.title ?? ''}. ${story?.content ?? ''}`, {
        language: 'en-US',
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
        accessibilityLabel={topic.label}
      >
        <LinearGradient colors={[...topic.colors]} style={styles.topicGradient}>
          <Text style={styles.topicEmoji}>{topic.emoji}</Text>
          <Text style={styles.topicLabel}>{topic.label}</Text>
        </LinearGradient>
      </AnimatedPressable>
    );
  };

  return (
    <GradientBackground>
      <SafeAreaView style={styles.safe}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={() => { Speech.stop(); router.back(); }} style={styles.backBtn} accessibilityLabel="Go back">
            <Ionicons name="arrow-back" size={28} color={COLORS.text} />
          </Pressable>
          <Text style={styles.headerTitle}>Story Time</Text>
          <View style={{ width: 44 }} />
        </View>

        {phase === 'select' && (
          <ScrollView contentContainerStyle={styles.selectContainer}>
            <Mascot size={100} speechBubble="Pick a story topic!" />
            <View style={styles.topicGrid}>
              {TOPICS.map((t) => <TopicCard key={t.id} topic={t} />)}
            </View>
            {error ? <Text style={styles.error}>{error}</Text> : null}
          </ScrollView>
        )}

        {phase === 'loading' && (
          <View style={styles.loadingContainer}>
            <Mascot size={120} state="thinking" speechBubble="Writing a story for you..." />
            <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 24 }} />
          </View>
        )}

        {phase === 'reading' && story && (
          <ScrollView contentContainerStyle={styles.storyContainer}>
            <Mascot size={80} state={isPlaying ? 'speaking' : 'idle'} />
            <Text style={styles.storyTitle}>{story?.title ?? 'A Story'}</Text>
            <View style={styles.storyCard}>
              <Text style={styles.storyContent}>{story?.content ?? ''}</Text>
            </View>

            <View style={styles.controls}>
              <Pressable style={styles.controlBtn} onPress={togglePlayPause} accessibilityLabel={isPlaying ? 'Pause' : 'Play'}>
                <Ionicons name={isPlaying ? 'pause' : 'play'} size={32} color={COLORS.white} />
              </Pressable>
            </View>

            <Text style={styles.endText}>✨ The End! ✨</Text>

            <View style={styles.endButtons}>
              <Pressable style={[styles.endBtn, { backgroundColor: COLORS.primary }]} onPress={handleNewStory}>
                <Text style={styles.endBtnText}>📖 Another Story</Text>
              </Pressable>
              <Pressable style={[styles.endBtn, { backgroundColor: COLORS.accent }]} onPress={() => { Speech.stop(); router.back(); }}>
                <Text style={styles.endBtnText}>🏠 Go Home</Text>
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
  controls: { flexDirection: 'row', marginTop: 24 },
  controlBtn: { width: 64, height: 64, borderRadius: 32, backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center', shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 5 },
  endText: { fontSize: SIZES.heading, fontWeight: '700', color: COLORS.yellow, marginTop: 24, textAlign: 'center' },
  endButtons: { flexDirection: 'row', gap: 16, marginTop: 16 },
  endBtn: { paddingHorizontal: 24, paddingVertical: 14, borderRadius: SIZES.borderRadius },
  endBtnText: { color: COLORS.white, fontSize: 16, fontWeight: '700' },
});
