import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ban, Clock, MessageSquare, ShieldCheck, Trash2, User as UserIcon } from 'lucide-react-native';

import { Button, EmptyState, ErrorState, LoadingState, Notice, Section, colors, useSafeBottomPadding, useToast } from '@/components/Design';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import { buildImageUrl } from '@/lib/config';
import { getApiErrorMessage } from '@/lib/errors';
import { formatDate } from '@/lib/labels';
import { User, UserBlock } from '@/types';

export default function ProfilePrivacyScreen() {
  const { user, isAuthenticated, isLoading, updateUser } = useAuth();
  const { showToast } = useToast();
  const bottomPadding = useSafeBottomPadding(28);
  const [blockedUsers, setBlockedUsers] = useState<UserBlock[]>([]);
  const [loadingBlocks, setLoadingBlocks] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [updatingSetting, setUpdatingSetting] = useState<'showLastSeen' | 'showReadReceipts' | null>(null);
  const [unblockingId, setUnblockingId] = useState<string | null>(null);

  useEffect(() => {
    if (isLoading) return;
    if (user?.role === 'ADMIN') {
      router.replace('/admin' as never);
      return;
    }
    if (!isAuthenticated) {
      router.replace({ pathname: '/login', params: { redirectTo: '/profile-privacy' } });
    }
  }, [isAuthenticated, isLoading, user?.role]);

  const loadBlockedUsers = useCallback(async () => {
    if (!isAuthenticated || user?.role === 'ADMIN') return;

    setLoadingBlocks(true);
    setLoadError(null);
    try {
      const { data } = await api.get<UserBlock[]>('/user-blocks');
      setBlockedUsers(data);
    } catch (error) {
      setLoadError(getApiErrorMessage(error, 'Engellenen kullanıcılar yüklenemedi. Lütfen tekrar dene.'));
    } finally {
      setLoadingBlocks(false);
    }
  }, [isAuthenticated, user?.role]);

  useEffect(() => {
    void loadBlockedUsers();
  }, [loadBlockedUsers]);

  const togglePrivacy = async (key: 'showLastSeen' | 'showReadReceipts') => {
    if (!user || updatingSetting) return;

    const nextValue = !(user[key] ?? true);
    setUpdatingSetting(key);
    try {
      const { data } = await api.patch<User>('/users/me', { [key]: nextValue });
      await updateUser({ ...user, ...data });
      showToast({ title: 'Ayar güncellendi', description: 'Gizlilik tercihin kaydedildi.', tone: 'success' });
    } catch (error) {
      showToast({
        title: 'Ayar kaydedilemedi',
        description: getApiErrorMessage(error, 'Lütfen tekrar dene.'),
        tone: 'error',
      });
    } finally {
      setUpdatingSetting(null);
    }
  };

  const confirmUnblock = (targetUserId: string, name?: string) => {
    Alert.alert('Engeli kaldır', `${name || 'Bu kullanıcı'} yeniden seninle iletişim kurabilir.`, [
      { text: 'Vazgeç', style: 'cancel' },
      { text: 'Engeli Kaldır', onPress: () => void unblockUser(targetUserId) },
    ]);
  };

  const unblockUser = async (targetUserId: string) => {
    setUnblockingId(targetUserId);
    try {
      await api.delete(`/user-blocks/${targetUserId}`);
      setBlockedUsers((current) => current.filter((block) => block.blocked?.id !== targetUserId));
      showToast({ title: 'Engel kaldırıldı', tone: 'success' });
    } catch (error) {
      showToast({
        title: 'Engel kaldırılamadı',
        description: getApiErrorMessage(error, 'Lütfen tekrar dene.'),
        tone: 'error',
      });
    } finally {
      setUnblockingId(null);
    }
  };

  if (isLoading || !isAuthenticated || user?.role === 'ADMIN') {
    return <LoadingState label="Gizlilik ayarları hazırlanıyor..." />;
  }

  if (!user) {
    return <LoadingState label="Yönlendiriliyor..." />;
  }

  return (
    <ScrollView contentContainerStyle={[styles.container, { paddingBottom: bottomPadding }]} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View style={styles.headerIcon}>
          <ShieldCheck color={colors.primary} size={24} />
        </View>
        <View style={styles.headerText}>
          <Text style={styles.title}>Gizlilik ve Güvenlik</Text>
          <Text style={styles.subtitle}>Çevrimiçi görünürlüğünü ve engellediğin kullanıcıları yönet.</Text>
        </View>
      </View>

      <Section title="Hesap Gizliliği" description="Bu tercihler sohbet ve profil görünürlüğünde kullanılır.">
        <PrivacyToggle
          icon={<Clock color={colors.primary} size={18} />}
          title="Son görülme"
          description="Diğer kullanıcılar son görülme bilgisini görebilsin."
          value={user.showLastSeen ?? true}
          disabled={updatingSetting === 'showLastSeen'}
          onPress={() => togglePrivacy('showLastSeen')}
        />
        <PrivacyToggle
          icon={<MessageSquare color={colors.blue} size={18} />}
          title="Okundu bilgisi"
          description="Mesajların okundu bilgisi karşı tarafa iletilsin."
          value={user.showReadReceipts ?? true}
          disabled={updatingSetting === 'showReadReceipts'}
          onPress={() => togglePrivacy('showReadReceipts')}
        />
      </Section>

      <Section title="Engellenen Kullanıcılar" description="Engellediğin kişiler sana mesaj gönderemez.">
        {loadingBlocks ? (
          <LoadingState label="Engel listesi yükleniyor..." />
        ) : loadError ? (
          <ErrorState title="Liste açılamadı" description={loadError} onRetry={loadBlockedUsers} />
        ) : blockedUsers.length === 0 ? (
          <EmptyState title="Engellenen kullanıcı yok" description="Sohbet ekranından engellediğin kişiler burada görünür." icon={<Ban color={colors.primary} size={26} />} />
        ) : (
          <View style={styles.blockList}>
            {blockedUsers.map((block) => (
              <BlockedUserCard
                key={block.id}
                block={block}
                unblocking={unblockingId === block.blocked?.id}
                onUnblock={() => block.blocked?.id && confirmUnblock(block.blocked.id, block.blocked.fullName)}
              />
            ))}
          </View>
        )}
      </Section>

      <Notice title="İpucu" description="Engeli kaldırdığında eski sohbetin varsa yeniden mesajlaşmaya devam edebilirsin." />
    </ScrollView>
  );
}

function PrivacyToggle({
  icon,
  title,
  description,
  value,
  disabled,
  onPress,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  value: boolean;
  disabled?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable disabled={disabled} style={[styles.toggleCard, value && styles.toggleCardActive, disabled && styles.disabled]} onPress={onPress}>
      <View style={styles.toggleIcon}>{icon}</View>
      <View style={styles.toggleContent}>
        <Text style={styles.toggleTitle}>{title}</Text>
        <Text style={styles.toggleDescription}>{description}</Text>
      </View>
      <View style={[styles.switchTrack, value && styles.switchTrackActive]}>
        <View style={[styles.switchThumb, value && styles.switchThumbActive]} />
      </View>
    </Pressable>
  );
}

function BlockedUserCard({ block, unblocking, onUnblock }: { block: UserBlock; unblocking: boolean; onUnblock: () => void }) {
  const avatarUrl = buildImageUrl(block.blocked?.profileImageUrl);

  return (
    <View style={styles.blockCard}>
      <View style={styles.blockAvatar}>
        {avatarUrl ? <Image source={{ uri: avatarUrl }} style={styles.avatarImage} /> : <UserIcon color={colors.primary} size={22} />}
      </View>
      <View style={styles.blockInfo}>
        <Text style={styles.blockName}>{block.blocked?.fullName || 'Kullanıcı'}</Text>
        {block.blocked?.email ? <Text style={styles.blockMeta}>{block.blocked.email}</Text> : null}
        <Text style={styles.blockMeta}>Engellendi: {formatDate(block.createdAt)}</Text>
      </View>
      <Button title="Kaldır" variant="danger" loading={unblocking} disabled={unblocking} icon={<Trash2 color="#fff" size={16} />} onPress={onUnblock} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 16, padding: 16 },
  header: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderRadius: 24,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 14,
    padding: 16,
  },
  headerIcon: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: 18,
    height: 54,
    justifyContent: 'center',
    width: 54,
  },
  headerText: { flex: 1, gap: 4 },
  title: { color: colors.ink, fontSize: 24, fontWeight: '900' },
  subtitle: { color: colors.muted, fontSize: 14, lineHeight: 20 },
  toggleCard: {
    alignItems: 'center',
    backgroundColor: '#fbf7f3',
    borderColor: colors.line,
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    minHeight: 72,
    padding: 13,
  },
  toggleCardActive: { backgroundColor: colors.primarySoft, borderColor: colors.lineStrong },
  disabled: { opacity: 0.65 },
  toggleIcon: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 14,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  toggleContent: { flex: 1, gap: 3 },
  toggleTitle: { color: colors.ink, fontSize: 15, fontWeight: '900' },
  toggleDescription: { color: colors.muted, fontSize: 12, lineHeight: 17 },
  switchTrack: {
    backgroundColor: '#e7ded5',
    borderRadius: 999,
    height: 28,
    justifyContent: 'center',
    padding: 3,
    width: 52,
  },
  switchTrackActive: { backgroundColor: colors.primary },
  switchThumb: {
    backgroundColor: colors.surface,
    borderRadius: 999,
    height: 22,
    width: 22,
  },
  switchThumbActive: { transform: [{ translateX: 24 }] },
  blockList: { gap: 10 },
  blockCard: {
    alignItems: 'center',
    backgroundColor: '#fbf7f3',
    borderColor: colors.line,
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    padding: 12,
  },
  blockAvatar: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: 16,
    height: 48,
    justifyContent: 'center',
    overflow: 'hidden',
    width: 48,
  },
  avatarImage: { height: '100%', width: '100%' },
  blockInfo: { flex: 1, gap: 2 },
  blockName: { color: colors.ink, fontSize: 15, fontWeight: '900' },
  blockMeta: { color: colors.muted, fontSize: 12, fontWeight: '700' },
});
