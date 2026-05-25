import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, View, Pressable, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { Check, LogOut, Plus, Trash2, User } from 'lucide-react-native';

import { Button, Section, colors, useSafeBottomPadding, useToast, Notice } from '@/components/Design';
import { useAuth } from '@/context/AuthContext';
import { buildImageUrl } from '@/lib/config';

export default function ProfileAccountsScreen() {
  const { user, savedSessions, switchAccount, removeAccount, logout, logoutAll } = useAuth();
  const bottomPadding = useSafeBottomPadding(28);
  const { showToast } = useToast();
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const handleSwitch = async (userId: string, fullName: string) => {
    if (userId === user?.id) return;
    setActionLoading(userId);
    try {
      await switchAccount(userId);
      showToast({
        title: 'Hesap Değiştirildi',
        description: `${fullName} olarak giriş yapıldı.`,
        tone: 'success',
      });
      router.replace('/(tabs)/profile' as never);
    } catch {
      showToast({
        title: 'Hata',
        description: 'Hesap değiştirilirken bir hata oluştu.',
        tone: 'error',
      });
    } finally {
      setActionLoading(null);
    }
  };

  const handleRemove = async (userId: string, fullName: string) => {
    setActionLoading(userId);
    try {
      await removeAccount(userId);
      showToast({
        title: 'Hesap Kaldırıldı',
        description: `${fullName} oturumu cihazdan silindi.`,
        tone: 'success',
      });
      // If no users left, user will automatically navigate via AuthContext/profile check
    } catch {
      showToast({
        title: 'Hata',
        description: 'Hesap kaldırılırken bir hata oluştu.',
        tone: 'error',
      });
    } finally {
      setActionLoading(null);
    }
  };

  const handleLogoutCurrent = async () => {
    if (!user) return;
    setActionLoading('logout-current');
    try {
      const currentName = user.fullName;
      await logout();
      showToast({
        title: 'Oturum Kapatıldı',
        description: `${currentName} hesabından çıkış yapıldı.`,
        tone: 'success',
      });
    } catch {
      showToast({
        title: 'Hata',
        description: 'Çıkış yapılırken bir hata oluştu.',
        tone: 'error',
      });
    } finally {
      setActionLoading(null);
    }
  };

  const handleLogoutAll = async () => {
    setActionLoading('logout-all');
    try {
      await logoutAll();
      showToast({
        title: 'Tüm Oturumlar Kapatıldı',
        description: 'Cihazdaki tüm hesaplardan çıkış yapıldı.',
        tone: 'success',
      });
      router.replace('/' as never);
    } catch {
      showToast({
        title: 'Hata',
        description: 'Hesaplardan çıkış yapılırken bir hata oluştu.',
        tone: 'error',
      });
    } finally {
      setActionLoading(null);
    }
  };

  const handleAddNewAccount = () => {
    // Navigate to login screen so they can add a new account
    router.push({
      pathname: '/login' as never,
      params: { redirectTo: '/profile-accounts' },
    });
  };

  return (
    <ScrollView contentContainerStyle={[styles.container, { paddingBottom: bottomPadding }]} showsVerticalScrollIndicator={false}>
      <LinearGradient colors={['#f97316', '#fb923c', '#f59e0b']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.headerHero}>
        <View style={styles.heroPattern} />
        <Text style={styles.heroTitle}>Hesap Yönetimi</Text>
        <Text style={styles.heroSubtitle}>Bu cihazda açık olan oturumlarınızı yönetin veya yeni bir hesap ekleyin.</Text>
      </LinearGradient>

      <Section title="Kayıtlı Hesaplar" description="Geçiş yapmak istediğiniz hesabın üzerine dokunun.">
        <View style={styles.accountsList}>
          {savedSessions.map((session) => {
            const isActive = session.user.id === user?.id;
            const avatarUrl = buildImageUrl(session.user.profileImageUrl);
            const isLoading = actionLoading === session.user.id;

            return (
              <Pressable
                key={session.user.id}
                onPress={() => !isLoading && handleSwitch(session.user.id, session.user.fullName)}
                style={({ pressed }) => [
                  styles.accountItem,
                  isActive && styles.accountItemActive,
                  pressed && styles.pressed,
                ]}
              >
                <View style={styles.avatarWrap}>
                  {avatarUrl ? (
                    <Image source={{ uri: avatarUrl }} style={styles.avatarImage} />
                  ) : (
                    <User color={isActive ? '#fff' : colors.primary} size={20} />
                  )}
                </View>

                <View style={styles.accountInfo}>
                  <Text style={[styles.accountName, isActive && styles.accountNameActive]}>
                    {session.user.fullName}
                  </Text>
                  <Text style={[styles.accountEmail, isActive && styles.accountEmailActive]}>
                    {session.user.email}
                  </Text>
                </View>

                <View style={styles.actionWrap}>
                  {isLoading ? (
                    <ActivityIndicator size="small" color={isActive ? '#fff' : colors.primary} />
                  ) : isActive ? (
                    <View style={styles.activeBadge}>
                      <Check color="#fff" size={14} />
                      <Text style={styles.activeBadgeText}>Aktif</Text>
                    </View>
                  ) : (
                    <Pressable
                      onPress={() => handleRemove(session.user.id, session.user.fullName)}
                      style={styles.removeButton}
                      hitSlop={8}
                    >
                      <Trash2 color={colors.rose} size={18} />
                    </Pressable>
                  )}
                </View>
              </Pressable>
            );
          })}
        </View>

        <Button
          title="Farklı Bir Hesap Ekle"
          variant="secondary"
          icon={<Plus color={colors.primaryDark} size={18} />}
          onPress={handleAddNewAccount}
        />
      </Section>

      <Section title="Oturumu Kapat" description="Hesabınızın bu cihazdaki oturumunu kapatın.">
        <View style={styles.logoutActions}>
          <Button
            title="Aktif Hesaptan Çıkış Yap"
            variant="ghost"
            loading={actionLoading === 'logout-current'}
            icon={<LogOut color={colors.danger} size={18} />}
            onPress={handleLogoutCurrent}
          />
          {savedSessions.length > 1 ? (
            <>
              <View style={styles.divider} />
              <Button
                title="Tüm Hesaplardan Çıkış Yap"
                variant="danger"
                loading={actionLoading === 'logout-all'}
                icon={<LogOut color="#fff" size={18} />}
                onPress={handleLogoutAll}
              />
            </>
          ) : null}
        </View>
      </Section>

      <Notice
        title="Güvenlik Uyarısı"
        description="Ortak kullanılan cihazlarda oturumlarınızı kapatmayı veya diğer hesapları kaldırmayı unutmayın."
        tone="info"
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { gap: 16, padding: 16 },
  headerHero: {
    borderRadius: 24,
    overflow: 'hidden',
    padding: 20,
    position: 'relative',
  },
  heroPattern: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 90,
    height: 140,
    position: 'absolute',
    right: -30,
    top: -30,
    width: 140,
  },
  heroTitle: { color: '#fff', fontSize: 24, fontWeight: '900' },
  heroSubtitle: { color: 'rgba(255,255,255,0.85)', fontSize: 13, lineHeight: 18, marginTop: 6, maxWidth: '90%' },
  accountsList: { gap: 10, marginVertical: 4 },
  accountItem: {
    alignItems: 'center',
    backgroundColor: colors.backgroundSoft,
    borderColor: colors.line,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    padding: 14,
  },
  accountItemActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primaryDark,
  },
  avatarWrap: {
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderRadius: 999,
    height: 40,
    justifyContent: 'center',
    overflow: 'hidden',
    width: 40,
  },
  avatarImage: { height: '100%', width: '100%' },
  accountInfo: { flex: 1, gap: 2 },
  accountName: { color: colors.ink, fontSize: 15, fontWeight: '800' },
  accountNameActive: { color: '#fff' },
  accountEmail: { color: colors.muted, fontSize: 12, fontWeight: '700' },
  accountEmailActive: { color: 'rgba(255,255,255,0.85)' },
  actionWrap: { alignItems: 'flex-end', justifyContent: 'center', minWidth: 60 },
  activeBadge: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderRadius: 999,
    flexDirection: 'row',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  activeBadgeText: { color: '#fff', fontSize: 11, fontWeight: '900' },
  removeButton: {
    alignItems: 'center',
    backgroundColor: 'rgba(220,38,38,0.08)',
    borderRadius: 999,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  pressed: { opacity: 0.85 },
  logoutActions: { gap: 10 },
  divider: { backgroundColor: colors.line, height: 1, marginVertical: 4 },
});
