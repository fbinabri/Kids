import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView, TextInput, ActivityIndicator, Alert, Platform, Switch } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../../src/context/AuthContext';
import { useLanguage } from '../../src/i18n/LanguageContext';
import {
  getSessionUsage, getParentSettings, updateParentSettings,
  getRecentTopics, updateKidProfile,
} from '../../src/services/api';
import { GradientBackground } from '../../src/components/GradientBackground';
import { COLORS, SIZES } from '../../src/constants/theme';

const LIMIT_OPTIONS = [15, 30, 45, 60];

export default function ParentDashboard() {
  const router = useRouter();
  const { kidProfile, logout, refreshKidProfile } = useAuth();
  const { t, language, isRTL, setLanguage } = useLanguage();
  const [usage, setUsage] = useState({ totalMinutesToday: 0, limitMinutes: 30 });
  const [settings, setSettings] = useState({ dailyLimitMinutes: 30, pin: '1234', timeLimitEnabled: true });
  const [topics, setTopics] = useState<{ topic: string; type: string; createdAt: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingProfile, setEditingProfile] = useState(false);
  const [editName, setEditName] = useState(kidProfile?.name ?? '');
  const [editAge, setEditAge] = useState(kidProfile?.age?.toString?.() ?? '');
  const [changingPin, setChangingPin] = useState(false);
  const [newPin, setNewPin] = useState('');
  const [savingLimit, setSavingLimit] = useState(false);

  const loadData = useCallback(async () => {
    if (!kidProfile?.id) return;
    setLoading(true);
    try {
      const [usageRes, settingsRes, topicsRes] = await Promise.all([
        getSessionUsage(kidProfile.id).catch(() => null),
        getParentSettings().catch(() => null),
        getRecentTopics(kidProfile.id).catch(() => null),
      ]);
      if (usageRes?.data) {
        setUsage({ totalMinutesToday: usageRes.data?.totalMinutesToday ?? 0, limitMinutes: usageRes.data?.limitMinutes ?? 30 });
      }
      if (settingsRes?.data) {
        setSettings({
          dailyLimitMinutes: settingsRes.data?.dailyLimitMinutes ?? 30,
          pin: settingsRes.data?.pin ?? '1234',
          timeLimitEnabled: settingsRes.data?.timeLimitEnabled ?? true,
        });
      }
      if (topicsRes?.data?.topics) {
        setTopics(topicsRes.data.topics ?? []);
      }
    } catch (_e) { /* ignore */ }
    setLoading(false);
  }, [kidProfile?.id]);

  useFocusEffect(useCallback(() => { loadData(); }, [loadData]));

  useEffect(() => {
    setEditName(kidProfile?.name ?? '');
    setEditAge(kidProfile?.age?.toString?.() ?? '');
  }, [kidProfile?.name, kidProfile?.age]);

  const handleLimitChange = async (mins: number) => {
    setSavingLimit(true);
    try {
      await updateParentSettings({ dailyLimitMinutes: mins });
      setSettings((prev) => ({ ...(prev ?? {}), dailyLimitMinutes: mins }));
    } catch (_e) { /* ignore */ }
    setSavingLimit(false);
  };

  const handleToggleTimeLimit = async (enabled: boolean) => {
    try {
      await updateParentSettings({ timeLimitEnabled: enabled });
      setSettings((prev) => ({ ...(prev ?? {}), timeLimitEnabled: enabled }));
    } catch (_e) { /* ignore */ }
  };

  const handleSaveProfile = async () => {
    if (!kidProfile?.id || !editName?.trim()) return;
    try {
      await updateKidProfile(kidProfile.id, { name: editName.trim(), age: parseInt(editAge, 10) || kidProfile?.age });
      await refreshKidProfile();
      setEditingProfile(false);
    } catch (_e) { /* ignore */ }
  };

  const handleChangePin = async () => {
    if (newPin?.length !== 4) return;
    try {
      await updateParentSettings({ pin: newPin });
      setSettings((prev) => ({ ...(prev ?? {}), pin: newPin }));
      setChangingPin(false);
      setNewPin('');
    } catch (_e) { /* ignore */ }
  };

  const handleLogout = () => {
    if (Platform.OS === 'web') {
      logout().then(() => router.replace('/auth/login'));
    } else {
      Alert.alert(t('logout'), t('logoutConfirm'), [
        { text: t('cancel'), style: 'cancel' },
        { text: t('logout'), style: 'destructive', onPress: () => logout().then(() => router.replace('/auth/login')) },
      ]);
    }
  };

  const usedPct = settings?.timeLimitEnabled
    ? Math.min(100, Math.round(((usage?.totalMinutesToday ?? 0) / (usage?.limitMinutes || 30)) * 100))
    : 0;

  if (loading) {
    return (
      <GradientBackground>
        <SafeAreaView style={styles.safe}>
          <View style={styles.loadingCenter}><ActivityIndicator size="large" color={COLORS.primary} /></View>
        </SafeAreaView>
      </GradientBackground>
    );
  }

  return (
    <GradientBackground>
      <SafeAreaView style={styles.safe}>
        <View style={[styles.header, isRTL && styles.rowReverse]}>
          <Text style={styles.headerTitle}>{t('parentDashboard')}</Text>
          <Pressable onPress={() => router.back()} style={styles.closeBtn} accessibilityLabel={t('close')}>
            <Ionicons name="close" size={28} color={COLORS.text} />
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.scroll}>
          {/* Usage card */}
          <View style={styles.card}>
            <Text style={[styles.cardTitle, isRTL && styles.rtlText]}>{t('todaysUsage')}</Text>
            <View style={[styles.usageRow, isRTL && styles.rowReverse]}>
              <View style={styles.progressRing}>
                <Text style={styles.progressText}>{settings?.timeLimitEnabled ? `${usedPct}%` : '\u221e'}</Text>
              </View>
              <View style={styles.usageInfo}>
                <Text style={[styles.usageMinutes, isRTL && styles.rtlText]}>
                  {settings?.timeLimitEnabled
                    ? `${usage?.totalMinutesToday ?? 0} / ${usage?.limitMinutes ?? 30} min`
                    : `${usage?.totalMinutesToday ?? 0} min`
                  }
                </Text>
                <Text style={[styles.usageSub, isRTL && styles.rtlText]}>
                  {settings?.timeLimitEnabled ? t('usedToday') : t('unlimited')}
                </Text>
              </View>
            </View>
          </View>

          {/* Time limit */}
          <View style={styles.card}>
            <Text style={[styles.cardTitle, isRTL && styles.rtlText]}>{t('dailyTimeLimit')}</Text>
            <View style={[styles.toggleRow, isRTL && styles.rowReverse]}>
              <Text style={[styles.toggleLabel, isRTL && styles.rtlText]}>
                {settings?.timeLimitEnabled ? t('disableTimeLimit') : t('enableTimeLimit')}
              </Text>
              <Switch
                value={settings?.timeLimitEnabled ?? true}
                onValueChange={handleToggleTimeLimit}
                trackColor={{ false: '#ddd', true: COLORS.primaryLight }}
                thumbColor={settings?.timeLimitEnabled ? COLORS.primary : '#f4f3f4'}
              />
            </View>
            {settings?.timeLimitEnabled ? (
              <View style={styles.pillRow}>
                {LIMIT_OPTIONS.map((m) => (
                  <Pressable
                    key={m}
                    style={[styles.pill, settings?.dailyLimitMinutes === m && styles.pillActive]}
                    onPress={() => handleLimitChange(m)}
                    accessibilityLabel={`${m} minutes`}
                  >
                    <Text style={[styles.pillText, settings?.dailyLimitMinutes === m && styles.pillTextActive]}>{m} min</Text>
                  </Pressable>
                ))}
              </View>
            ) : (
              <Text style={[styles.emptyText, isRTL && styles.rtlText]}>{t('timeLimitDisabled')}</Text>
            )}
            {savingLimit ? <ActivityIndicator size="small" color={COLORS.primary} style={{ marginTop: 8 }} /> : null}
          </View>

          {/* Language */}
          <View style={styles.card}>
            <Text style={[styles.cardTitle, isRTL && styles.rtlText]}>{t('language')}</Text>
            <View style={styles.pillRow}>
              <Pressable
                style={[styles.pill, language === 'en' && styles.pillActive]}
                onPress={() => setLanguage('en')}
                accessibilityLabel="English"
              >
                <Text style={[styles.pillText, language === 'en' && styles.pillTextActive]}>{t('english')}</Text>
              </Pressable>
              <Pressable
                style={[styles.pill, language === 'ar' && styles.pillActive]}
                onPress={() => setLanguage('ar')}
                accessibilityLabel="Arabic"
              >
                <Text style={[styles.pillText, language === 'ar' && styles.pillTextActive]}>{t('arabic')}</Text>
              </Pressable>
            </View>
          </View>

          {/* Recent topics */}
          <View style={styles.card}>
            <Text style={[styles.cardTitle, isRTL && styles.rtlText]}>{t('recentTopics')}</Text>
            {(topics?.length ?? 0) === 0 ? (
              <Text style={[styles.emptyText, isRTL && styles.rtlText]}>{t('noActivity')}</Text>
            ) : (
              (topics ?? []).slice(0, 10).map((tp, i) => (
                <View key={i} style={[styles.topicRow, isRTL && styles.rowReverse]}>
                  <Text style={styles.topicIcon}>{tp?.type === 'story' ? '\ud83d\udcd6' : '\ud83d\udcac'}</Text>
                  <Text style={[styles.topicText, isRTL && styles.rtlText]} numberOfLines={1}>{tp?.topic ?? 'Unknown'}</Text>
                  <Text style={styles.topicTime}>
                    {tp?.createdAt ? new Date(tp.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                  </Text>
                </View>
              ))
            )}
          </View>

          {/* Kid profile */}
          <View style={styles.card}>
            <Text style={[styles.cardTitle, isRTL && styles.rtlText]}>{t('kidProfile')}</Text>
            {editingProfile ? (
              <View style={styles.editForm}>
                <TextInput style={[styles.editInput, isRTL && styles.rtlText]} value={editName} onChangeText={setEditName} placeholder={t('name')} placeholderTextColor={COLORS.subtleText} textAlign={isRTL ? 'right' : 'left'} />
                <TextInput style={[styles.editInput, isRTL && styles.rtlText]} value={editAge} onChangeText={setEditAge} placeholder={t('age')} keyboardType="numeric" placeholderTextColor={COLORS.subtleText} textAlign={isRTL ? 'right' : 'left'} />
                <View style={styles.editBtns}>
                  <Pressable style={[styles.editBtn, { backgroundColor: COLORS.primary }]} onPress={handleSaveProfile}>
                    <Text style={styles.editBtnText}>{t('save')}</Text>
                  </Pressable>
                  <Pressable style={[styles.editBtn, { backgroundColor: COLORS.subtleText }]} onPress={() => setEditingProfile(false)}>
                    <Text style={styles.editBtnText}>{t('cancel')}</Text>
                  </Pressable>
                </View>
              </View>
            ) : (
              <View>
                <Text style={[styles.profileText, isRTL && styles.rtlText]}>{t('name')}: {kidProfile?.name ?? 'N/A'}</Text>
                <Text style={[styles.profileText, isRTL && styles.rtlText]}>{t('age')}: {kidProfile?.age ?? 'N/A'}</Text>
                <Text style={[styles.profileText, isRTL && styles.rtlText]}>{t('avatar')}: {kidProfile?.avatar ?? 'N/A'}</Text>
                <Pressable onPress={() => setEditingProfile(true)} style={styles.editLink}>
                  <Text style={styles.editLinkText}>{t('editProfile')}</Text>
                </Pressable>
              </View>
            )}
          </View>

          {/* Change PIN */}
          <View style={styles.card}>
            {changingPin ? (
              <View>
                <Text style={[styles.cardTitle, isRTL && styles.rtlText]}>{t('newPin')}</Text>
                <TextInput
                  style={[styles.editInput, isRTL && styles.rtlText]}
                  value={newPin}
                  onChangeText={(txt) => setNewPin(txt.replace(/[^0-9]/g, '').slice(0, 4))}
                  placeholder={t('enterPin')}
                  keyboardType="numeric"
                  maxLength={4}
                  secureTextEntry
                  placeholderTextColor={COLORS.subtleText}
                  textAlign={isRTL ? 'right' : 'left'}
                />
                <View style={styles.editBtns}>
                  <Pressable style={[styles.editBtn, { backgroundColor: COLORS.primary }]} onPress={handleChangePin}>
                    <Text style={styles.editBtnText}>{t('savePin')}</Text>
                  </Pressable>
                  <Pressable style={[styles.editBtn, { backgroundColor: COLORS.subtleText }]} onPress={() => setChangingPin(false)}>
                    <Text style={styles.editBtnText}>{t('cancel')}</Text>
                  </Pressable>
                </View>
              </View>
            ) : (
              <Pressable onPress={() => setChangingPin(true)}>
                <Text style={styles.editLinkText}>{t('changePin')}</Text>
              </Pressable>
            )}
          </View>

          {/* Logout */}
          <Pressable style={styles.logoutBtn} onPress={handleLogout}>
            <Text style={styles.logoutText}>{t('logout')}</Text>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  loadingCenter: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 8 },
  rowReverse: { flexDirection: 'row-reverse' },
  headerTitle: { fontSize: 22, fontWeight: '800', color: COLORS.text },
  closeBtn: { padding: 8 },
  scroll: { padding: 16, paddingBottom: 48 },
  card: {
    backgroundColor: COLORS.white, borderRadius: SIZES.cardRadius, padding: 20, marginBottom: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 6, elevation: 3,
  },
  cardTitle: { fontSize: 18, fontWeight: '700', color: COLORS.text, marginBottom: 12 },
  rtlText: { textAlign: 'right', writingDirection: 'rtl' },
  usageRow: { flexDirection: 'row', alignItems: 'center' },
  progressRing: {
    width: 72, height: 72, borderRadius: 36, borderWidth: 6, borderColor: COLORS.primary,
    justifyContent: 'center', alignItems: 'center', marginRight: 16,
  },
  progressText: { fontSize: 18, fontWeight: '700', color: COLORS.primary },
  usageInfo: {},
  usageMinutes: { fontSize: 20, fontWeight: '700', color: COLORS.text },
  usageSub: { fontSize: 14, color: COLORS.subtleText },
  toggleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  toggleLabel: { fontSize: 15, color: COLORS.text, fontWeight: '500' },
  pillRow: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  pill: { paddingHorizontal: 18, paddingVertical: 10, borderRadius: 20, backgroundColor: '#F0F0F0' },
  pillActive: { backgroundColor: COLORS.primary },
  pillText: { fontSize: 15, fontWeight: '600', color: COLORS.text },
  pillTextActive: { color: COLORS.white },
  emptyText: { fontSize: 14, color: COLORS.subtleText, fontStyle: 'italic' },
  topicRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#F0F0F0' },
  topicIcon: { fontSize: 20, marginRight: 8 },
  topicText: { flex: 1, fontSize: 15, color: COLORS.text },
  topicTime: { fontSize: 13, color: COLORS.subtleText },
  profileText: { fontSize: 16, color: COLORS.text, marginBottom: 6 },
  editLink: { marginTop: 8 },
  editLinkText: { fontSize: 16, color: COLORS.primary, fontWeight: '600' },
  editForm: { gap: 12 },
  editInput: {
    height: 46, borderRadius: 12, backgroundColor: '#F5F5F5', paddingHorizontal: 16,
    fontSize: 16, color: COLORS.text,
  },
  editBtns: { flexDirection: 'row', gap: 12, marginTop: 4 },
  editBtn: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 12 },
  editBtnText: { color: COLORS.white, fontSize: 15, fontWeight: '600' },
  logoutBtn: { alignItems: 'center', padding: 16, marginTop: 8 },
  logoutText: { fontSize: 18, fontWeight: '600', color: COLORS.error },
});
