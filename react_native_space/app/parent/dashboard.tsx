import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView, TextInput, ActivityIndicator, Alert, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../../src/context/AuthContext';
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
  const [usage, setUsage] = useState({ totalMinutesToday: 0, limitMinutes: 30 });
  const [settings, setSettings] = useState({ dailyLimitMinutes: 30, pin: '1234' });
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
        setSettings({ dailyLimitMinutes: settingsRes.data?.dailyLimitMinutes ?? 30, pin: settingsRes.data?.pin ?? '1234' });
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
      Alert.alert('Logout', 'Are you sure?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', style: 'destructive', onPress: () => logout().then(() => router.replace('/auth/login')) },
      ]);
    }
  };

  const usedPct = Math.min(100, Math.round(((usage?.totalMinutesToday ?? 0) / (usage?.limitMinutes || 30)) * 100));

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
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Parent Dashboard</Text>
          <Pressable onPress={() => router.back()} style={styles.closeBtn} accessibilityLabel="Close">
            <Ionicons name="close" size={28} color={COLORS.text} />
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.scroll}>
          {/* Usage card */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>📊 Today's Usage</Text>
            <View style={styles.usageRow}>
              <View style={styles.progressRing}>
                <Text style={styles.progressText}>{usedPct}%</Text>
              </View>
              <View style={styles.usageInfo}>
                <Text style={styles.usageMinutes}>{usage?.totalMinutesToday ?? 0} / {usage?.limitMinutes ?? 30} min</Text>
                <Text style={styles.usageSub}>used today</Text>
              </View>
            </View>
          </View>

          {/* Time limit */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>⏰ Daily Time Limit</Text>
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
            {savingLimit ? <ActivityIndicator size="small" color={COLORS.primary} style={{ marginTop: 8 }} /> : null}
          </View>

          {/* Recent topics */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>💬 Recent Topics</Text>
            {(topics?.length ?? 0) === 0 ? (
              <Text style={styles.emptyText}>No activity yet</Text>
            ) : (
              (topics ?? []).slice(0, 10).map((t, i) => (
                <View key={i} style={styles.topicRow}>
                  <Text style={styles.topicIcon}>{t?.type === 'story' ? '📖' : '💬'}</Text>
                  <Text style={styles.topicText} numberOfLines={1}>{t?.topic ?? 'Unknown'}</Text>
                  <Text style={styles.topicTime}>
                    {t?.createdAt ? new Date(t.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                  </Text>
                </View>
              ))
            )}
          </View>

          {/* Kid profile */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>👶 Kid Profile</Text>
            {editingProfile ? (
              <View style={styles.editForm}>
                <TextInput style={styles.editInput} value={editName} onChangeText={setEditName} placeholder="Name" placeholderTextColor={COLORS.subtleText} />
                <TextInput style={styles.editInput} value={editAge} onChangeText={setEditAge} placeholder="Age" keyboardType="numeric" placeholderTextColor={COLORS.subtleText} />
                <View style={styles.editBtns}>
                  <Pressable style={[styles.editBtn, { backgroundColor: COLORS.primary }]} onPress={handleSaveProfile}>
                    <Text style={styles.editBtnText}>Save</Text>
                  </Pressable>
                  <Pressable style={[styles.editBtn, { backgroundColor: COLORS.subtleText }]} onPress={() => setEditingProfile(false)}>
                    <Text style={styles.editBtnText}>Cancel</Text>
                  </Pressable>
                </View>
              </View>
            ) : (
              <View>
                <Text style={styles.profileText}>Name: {kidProfile?.name ?? 'N/A'}</Text>
                <Text style={styles.profileText}>Age: {kidProfile?.age ?? 'N/A'}</Text>
                <Text style={styles.profileText}>Avatar: {kidProfile?.avatar ?? 'N/A'}</Text>
                <Pressable onPress={() => setEditingProfile(true)} style={styles.editLink}>
                  <Text style={styles.editLinkText}>Edit Profile</Text>
                </Pressable>
              </View>
            )}
          </View>

          {/* Change PIN */}
          <View style={styles.card}>
            {changingPin ? (
              <View>
                <Text style={styles.cardTitle}>🔐 New PIN</Text>
                <TextInput
                  style={styles.editInput}
                  value={newPin}
                  onChangeText={(t) => setNewPin(t.replace(/[^0-9]/g, '').slice(0, 4))}
                  placeholder="Enter 4-digit PIN"
                  keyboardType="numeric"
                  maxLength={4}
                  secureTextEntry
                  placeholderTextColor={COLORS.subtleText}
                />
                <View style={styles.editBtns}>
                  <Pressable style={[styles.editBtn, { backgroundColor: COLORS.primary }]} onPress={handleChangePin}>
                    <Text style={styles.editBtnText}>Save PIN</Text>
                  </Pressable>
                  <Pressable style={[styles.editBtn, { backgroundColor: COLORS.subtleText }]} onPress={() => setChangingPin(false)}>
                    <Text style={styles.editBtnText}>Cancel</Text>
                  </Pressable>
                </View>
              </View>
            ) : (
              <Pressable onPress={() => setChangingPin(true)}>
                <Text style={styles.editLinkText}>🔐 Change PIN</Text>
              </Pressable>
            )}
          </View>

          {/* Logout */}
          <Pressable style={styles.logoutBtn} onPress={handleLogout}>
            <Text style={styles.logoutText}>Logout</Text>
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
  headerTitle: { fontSize: 22, fontWeight: '800', color: COLORS.text },
  closeBtn: { padding: 8 },
  scroll: { padding: 16, paddingBottom: 48 },
  card: {
    backgroundColor: COLORS.white, borderRadius: SIZES.cardRadius, padding: 20, marginBottom: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 6, elevation: 3,
  },
  cardTitle: { fontSize: 18, fontWeight: '700', color: COLORS.text, marginBottom: 12 },
  usageRow: { flexDirection: 'row', alignItems: 'center' },
  progressRing: {
    width: 72, height: 72, borderRadius: 36, borderWidth: 6, borderColor: COLORS.primary,
    justifyContent: 'center', alignItems: 'center', marginRight: 16,
  },
  progressText: { fontSize: 18, fontWeight: '700', color: COLORS.primary },
  usageInfo: {},
  usageMinutes: { fontSize: 20, fontWeight: '700', color: COLORS.text },
  usageSub: { fontSize: 14, color: COLORS.subtleText },
  pillRow: { flexDirection: 'row', gap: 10 },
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
