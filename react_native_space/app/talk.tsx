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
import { useLanguage } from '../src/i18n/LanguageContext';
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
  const { t, language, isRTL } = useLanguage();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [mascotState, setMascotState] = useState<'idle' | 'listening' | 'thinking' | 'speaking'>('idle');
  const [isSending, setIsSending] = useState(false);
  const [conversationId, setConversationId] = useState<string | undefined>(undefined);
  const [webSearchEnabled, setWebSearchEnabled] = useState(false);
  const flatListRef = useRef<FlatList<ChatMessage>>(null);
  const micPulse = useSharedValue(1);
  const [micPressed, setMicPressed] = useState(false);

  useHeartbeat(kidProfile?.id, true);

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
      const res = await sendChat(kidProfile.id, trimmed, { webSearch: webSearchEnabled, language });
      const reply = res?.data?.reply ?? t('didntCatch');
      const convId = res?.data?.conversationId;
      if (convId) setConversationId(convId);

      const botMsg: ChatMessage = { id: (Date.now() + 1).toString(), role: 'assistant', content: reply };
      setMessages((prev) => [...(prev ?? []), botMsg]);
      setMascotState('speaking');

      Speech.speak(reply, {
        language: language === 'ar' ? 'ar-SA' : 'en-US',
        rate: 0.9,
        onDone: () => setMascotState('idle'),
        onError: () => setMascotState('idle'),
        onStopped: () => setMascotState('idle'),
      });
    } catch (e: unknown) {
      const errMsg = e instanceof Error ? e.message : t('somethingWrong');
      setMessages((prev) => [...(prev ?? []), { id: (Date.now() + 2).toString(), role: 'assistant', content: `${t('oops')} ${errMsg}` }]);
      setMascotState('idle');
    } finally {
      setIsSending(false);
    }
  }, [kidProfile?.id, isSending, webSearchEnabled, language, t]);

  const handleMicPress = () => {
    setMicPressed(true);
    setMascotState('listening');
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      try {
        const win = window as unknown as Record<string, unknown>;
        const SpeechRecognitionClass = win?.SpeechRecognition ?? win?.webkitSpeechRecognition;
        if (SpeechRecognitionClass) {
          const recognition = new (SpeechRecognitionClass as new () => { lang: string; interimResults: boolean; onresult: ((e: unknown) => void) | null; onerror: (() => void) | null; onend: (() => void) | null; start: () => void; })();
          recognition.lang = language === 'ar' ? 'ar-SA' : 'en-US';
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
      {item?.role === 'assistant' ? <Text style={styles.botAvatar}>\ud83d\udc30</Text> : null}
      <View style={[styles.msgBubble, item?.role === 'user' ? styles.userBubble : styles.botBubble]}>
        <Text style={[styles.msgText, item?.role === 'user' ? styles.userText : styles.botText, isRTL && styles.rtlText]}>
          {item?.content ?? ''}
        </Text>
      </View>
    </View>
  );

  return (
    <GradientBackground>
      <SafeAreaView style={styles.safe}>
        <View style={[styles.header, isRTL && styles.rowReverse]}>
          <Pressable onPress={() => { Speech.stop(); router.back(); }} style={styles.backBtn} accessibilityLabel={t('back')}>
            <Ionicons name={isRTL ? 'arrow-forward' : 'arrow-back'} size={28} color={COLORS.text} />
          </Pressable>
          <Text style={styles.headerTitle}>{t('talkingToMelody')}</Text>
          <Pressable
            style={[styles.searchToggle, webSearchEnabled && styles.searchToggleActive]}
            onPress={() => setWebSearchEnabled(!webSearchEnabled)}
            accessibilityLabel="Toggle web search"
          >
            <Ionicons name="globe-outline" size={22} color={webSearchEnabled ? COLORS.white : COLORS.subtleText} />
          </Pressable>
        </View>

        <View style={styles.mascotArea}>
          <Mascot size={80} state={mascotState} />
        </View>

        <FlatList
          ref={flatListRef}
          data={messages ?? []}
          renderItem={renderMessage}
          keyExtractor={(item) => item?.id ?? Math.random().toString()}
          contentContainerStyle={styles.chatList}
          onContentSizeChange={() => flatListRef?.current?.scrollToEnd?.({ animated: true })}
          style={styles.chatFlex}
        />

        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={100}>
          <View style={[styles.inputRow, isRTL && styles.rowReverse]}>
            <TextInput
              style={[styles.textInput, isRTL && styles.rtlText]}
              placeholder={t('typeMessage')}
              placeholderTextColor={COLORS.subtleText}
              value={inputText}
              onChangeText={setInputText}
              onSubmitEditing={() => handleSend(inputText)}
              returnKeyType="send"
              accessibilityLabel={t('typeMessage')}
              textAlign={isRTL ? 'right' : 'left'}
            />
            {inputText?.trim() ? (
              <Pressable style={styles.sendBtn} onPress={() => handleSend(inputText)} accessibilityLabel={t('sendMessage')}>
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
                  accessibilityLabel={t('holdToTalk')}
                >
                  <Ionicons name="mic" size={32} color={COLORS.white} />
                </Pressable>
              </Animated.View>
            )}
          </View>
          <Text style={styles.hint}>{micPressed ? t('listening') : t('holdToTalk')}</Text>
          {webSearchEnabled ? <Text style={styles.searchHint}>\ud83c\udf10 Web Search ON</Text> : null}
        </KeyboardAvoidingView>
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
  searchToggle: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: '#F0F0F0',
    justifyContent: 'center', alignItems: 'center',
  },
  searchToggleActive: { backgroundColor: COLORS.teal },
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
  rtlText: { textAlign: 'right', writingDirection: 'rtl' },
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
  hint: { textAlign: 'center', fontSize: 12, color: COLORS.subtleText, paddingBottom: 4 },
  searchHint: { textAlign: 'center', fontSize: 12, color: COLORS.teal, paddingBottom: 8, fontWeight: '600' },
});
