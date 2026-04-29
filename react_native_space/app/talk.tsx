import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View, Text, TextInput, Pressable, FlatList, StyleSheet,
  KeyboardAvoidingView, Platform, ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Speech from 'expo-speech';
import { Ionicons } from '@expo/vector-icons';
import Animated, { useSharedValue, useAnimatedStyle, withRepeat, withSequence, withTiming, withSpring } from 'react-native-reanimated';
import { useAuth } from '../src/context/AuthContext';
import { sendChat } from '../src/services/api';
import { useHeartbeat } from '../src/hooks/useHeartbeat';
import { GradientBackground } from '../src/components/GradientBackground';
import { Mascot } from '../src/components/Mascot';
import { COLORS, SIZES } from '../src/constants/theme';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

export default function TalkScreen() {
  const router = useRouter();
  const { kidProfile } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [mascotState, setMascotState] = useState<'idle' | 'listening' | 'thinking' | 'speaking'>('idle');
  const [isSending, setIsSending] = useState(false);
  const [conversationId, setConversationId] = useState<string | undefined>(undefined);
  const flatListRef = useRef<FlatList<ChatMessage>>(null);
  const micPulse = useSharedValue(1);
  const [micPressed, setMicPressed] = useState(false);

  useHeartbeat(kidProfile?.id, true);

  // Mic pulse animation
  useEffect(() => {
    if (micPressed) {
      micPulse.value = withRepeat(
        withSequence(withTiming(1.3, { duration: 500 }), withTiming(1, { duration: 500 })),
        -1, true,
      );
    } else {
      micPulse.value = withSpring(1);
    }
  }, [micPressed, micPulse]);

  const micAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: micPulse.value }],
  }));

  const handleSend = useCallback(async (text: string) => {
    const trimmed = text?.trim();
    if (!trimmed || !kidProfile?.id || isSending) return;

    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', content: trimmed };
    setMessages((prev) => [...(prev ?? []), userMsg]);
    setInputText('');
    setMascotState('thinking');
    setIsSending(true);

    try {
      const res = await sendChat(kidProfile.id, trimmed);
      const reply = res?.data?.reply ?? 'Hmm, I didn\'t catch that!';
      const convId = res?.data?.conversationId;
      if (convId) setConversationId(convId);

      const botMsg: ChatMessage = { id: (Date.now() + 1).toString(), role: 'assistant', content: reply };
      setMessages((prev) => [...(prev ?? []), botMsg]);
      setMascotState('speaking');

      // TTS
      Speech.speak(reply, {
        language: 'en-US',
        rate: 0.9,
        onDone: () => setMascotState('idle'),
        onError: () => setMascotState('idle'),
        onStopped: () => setMascotState('idle'),
      });
    } catch (e: unknown) {
      const errMsg = e instanceof Error ? e.message : 'Something went wrong';
      setMessages((prev) => [...(prev ?? []), { id: (Date.now() + 2).toString(), role: 'assistant', content: `Oops! ${errMsg}` }]);
      setMascotState('idle');
    } finally {
      setIsSending(false);
    }
  }, [kidProfile?.id, isSending]);

  // Web speech recognition or fallback text input
  const handleMicPress = () => {
    setMicPressed(true);
    setMascotState('listening');
    // On web, speech recognition may not be available - we rely on text input fallback
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      try {
        const win = window as unknown as Record<string, unknown>;
        const SpeechRecognitionClass = win?.SpeechRecognition ?? win?.webkitSpeechRecognition;
        if (SpeechRecognitionClass) {
          const recognition = new (SpeechRecognitionClass as new () => { lang: string; interimResults: boolean; onresult: ((e: unknown) => void) | null; onerror: (() => void) | null; onend: (() => void) | null; start: () => void; })();
          recognition.lang = 'en-US';
          recognition.interimResults = false;
          recognition.onresult = (event: unknown) => {
            const e = event as { results?: { 0?: { 0?: { transcript?: string } } } };
            const transcript = e?.results?.[0]?.[0]?.transcript ?? '';
            if (transcript) {
              handleSend(transcript);
            }
          };
          recognition.onerror = () => {
            setMascotState('idle');
            setMicPressed(false);
          };
          recognition.onend = () => {
            setMicPressed(false);
          };
          recognition.start();
          return;
        }
      } catch (_e) { /* fallback */ }
    }
  };

  const handleMicRelease = () => {
    setMicPressed(false);
    if (mascotState === 'listening') {
      setMascotState('idle');
    }
  };

  const renderMessage = ({ item }: { item: ChatMessage }) => (
    <View style={[styles.msgRow, item?.role === 'user' ? styles.msgRowUser : styles.msgRowBot]}>
      {item?.role === 'assistant' ? <Text style={styles.botAvatar}>🤖</Text> : null}
      <View style={[styles.msgBubble, item?.role === 'user' ? styles.userBubble : styles.botBubble]}>
        <Text style={[styles.msgText, item?.role === 'user' ? styles.userText : styles.botText]}>
          {item?.content ?? ''}
        </Text>
      </View>
    </View>
  );

  return (
    <GradientBackground>
      <SafeAreaView style={styles.safe}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={() => { Speech.stop(); router.back(); }} style={styles.backBtn} accessibilityLabel="Go back">
            <Ionicons name="arrow-back" size={28} color={COLORS.text} />
          </Pressable>
          <Text style={styles.headerTitle}>Talking to Buddy</Text>
          <View style={{ width: 44 }} />
        </View>

        {/* Mascot */}
        <View style={styles.mascotArea}>
          <Mascot size={80} state={mascotState} />
        </View>

        {/* Chat messages */}
        <FlatList
          ref={flatListRef}
          data={messages ?? []}
          renderItem={renderMessage}
          keyExtractor={(item) => item?.id ?? Math.random().toString()}
          contentContainerStyle={styles.chatList}
          onContentSizeChange={() => flatListRef?.current?.scrollToEnd?.({ animated: true })}
          style={styles.chatFlex}
        />

        {/* Input area */}
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={100}>
          <View style={styles.inputRow}>
            <TextInput
              style={styles.textInput}
              placeholder="Type a message..."
              placeholderTextColor={COLORS.subtleText}
              value={inputText}
              onChangeText={setInputText}
              onSubmitEditing={() => handleSend(inputText)}
              returnKeyType="send"
              accessibilityLabel="Message input"
            />
            {inputText?.trim() ? (
              <Pressable style={styles.sendBtn} onPress={() => handleSend(inputText)} accessibilityLabel="Send message">
                {isSending ? <ActivityIndicator color={COLORS.white} size="small" /> : (
                  <Ionicons name="send" size={24} color={COLORS.white} />
                )}
              </Pressable>
            ) : (
              <Animated.View style={micAnimStyle}>
                <Pressable
                  style={[styles.micBtn, micPressed && styles.micBtnActive]}
                  onPressIn={handleMicPress}
                  onPressOut={handleMicRelease}
                  accessibilityLabel="Hold to talk"
                >
                  <Ionicons name="mic" size={32} color={COLORS.white} />
                </Pressable>
              </Animated.View>
            )}
          </View>
          <Text style={styles.hint}>{micPressed ? 'Listening...' : 'Hold mic to talk or type a message'}</Text>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 8 },
  backBtn: { padding: 8 },
  headerTitle: { fontSize: 20, fontWeight: '700', color: COLORS.text },
  mascotArea: { alignItems: 'center', paddingVertical: 8 },
  chatFlex: { flex: 1 },
  chatList: { paddingHorizontal: 16, paddingBottom: 8 },
  msgRow: { flexDirection: 'row', marginBottom: 12, alignItems: 'flex-end' },
  msgRowUser: { justifyContent: 'flex-end' },
  msgRowBot: { justifyContent: 'flex-start' },
  botAvatar: { fontSize: 24, marginRight: 8 },
  msgBubble: { maxWidth: '75%', borderRadius: 18, paddingHorizontal: 16, paddingVertical: 10 },
  userBubble: { backgroundColor: COLORS.kidBubble, borderBottomRightRadius: 4 },
  botBubble: { backgroundColor: COLORS.botBubble, borderBottomLeftRadius: 4 },
  msgText: { fontSize: 16, lineHeight: 22 },
  userText: { color: COLORS.white },
  botText: { color: COLORS.text },
  inputRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 4 },
  textInput: {
    flex: 1, height: 48, borderRadius: 24, backgroundColor: COLORS.white,
    paddingHorizontal: 20, fontSize: 16, color: COLORS.text, marginRight: 12,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 3, elevation: 2,
  },
  sendBtn: {
    width: 48, height: 48, borderRadius: 24, backgroundColor: COLORS.primary,
    justifyContent: 'center', alignItems: 'center',
  },
  micBtn: {
    width: 64, height: 64, borderRadius: 32, backgroundColor: COLORS.primary,
    justifyContent: 'center', alignItems: 'center',
    shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 5,
  },
  micBtnActive: { backgroundColor: COLORS.accent },
  hint: { textAlign: 'center', fontSize: 12, color: COLORS.subtleText, paddingBottom: 8 },
});
