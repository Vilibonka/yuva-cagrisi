import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import {
  AlertTriangle,
  Bell,
  Heart,
  ListChecks,
  LogOut,
  MessageSquare,
  Plus,
  Send,
  Settings,
  ShieldCheck,
  User,
} from 'lucide-react-native';

import { Button, LoadingState, Section, colors, useSafeBottomPadding } from '@/components/Design';
import { useAuth } from '@/context/AuthContext';
import { buildImageUrl } from '@/lib/config';

export default function ProfileScreen() {
  const { user, isLoading, isAuthenticated, logout } = useAuth();
  const bottomPadding = useSafeBottomPadding(28);

  React.useEffect(() => {
    if (isLoading) return;
    if (user?.role === 'ADMIN') {
      router.replace('/admin' as never);
      return;
    }
    if (!isAuthenticated) {
      router.replace({ pathname: '/login', params: { redirectTo: '/profile' } });
    }
  }, [isLoading, isAuthenticated, user?.role]);

  if (isLoading) return <LoadingState label="Profil açılıyor..." />;
  if (!isAuthenticated || user?.role === 'ADMIN') return <LoadingState label="Yönlendiriliyor..." />;

  const signOut = async () => {
    await logout();
    router.replace('/');
  };
  const avatarUrl = buildImageUrl(user?.profileImageUrl);

  return (
    <ScrollView contentContainerStyle={[styles.container, { paddingBottom: bottomPadding }]} showsVerticalScrollIndicator={false}>
      <LinearGradient colors={['#f97316', '#fb923c', '#f59e0b']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.profileHero}>
        <View style={styles.avatar}>
          {avatarUrl ? <Image source={{ uri: avatarUrl }} style={styles.avatarImage} /> : <User color="#fff" size={34} />}
        </View>
        <Text style={styles.name}>{user?.fullName}</Text>
        <Text style={styles.email}>{user?.email}</Text>
        {user?.city ? <Text style={styles.meta}>{[user.city, user.district].filter(Boolean).join(' / ')}</Text> : null}
      </LinearGradient>

      <Section title="Hızlı Erişim" description="İlan, mesaj, başvuru ve bildirimlerini tek yerden yönet.">
        <View style={styles.actionGrid}>
          <Button title="İlan Ver" icon={<Plus color="#fff" size={18} />} onPress={() => router.push('/create')} />
          <Button title="İlanlarım" variant="secondary" icon={<ListChecks color={colors.primaryDark} size={18} />} onPress={() => router.push('/my-listings')} />
          <Button title="Mesajlarım" variant="secondary" icon={<MessageSquare color={colors.primaryDark} size={18} />} onPress={() => router.push('/messages')} />
          <Button title="Favorilerim" variant="secondary" icon={<Heart color={colors.primaryDark} size={18} />} onPress={() => router.push('/favorites')} />
          <Button title="Başvurularım" variant="secondary" icon={<Send color={colors.primaryDark} size={18} />} onPress={() => router.push('/requests')} />
          <Button title="Bildirimler" variant="secondary" icon={<Bell color={colors.primaryDark} size={18} />} onPress={() => router.push('/notifications')} />
        </View>
      </Section>

      <Section title="Hesap" description="Profil bilgilerini, gizlilik tercihlerini ve şikayet geçmişini düzenle.">
        <View style={styles.actionGrid}>
          <Button title="Profil Ayarları" variant="secondary" icon={<Settings color={colors.primaryDark} size={18} />} onPress={() => router.push('/profile-settings')} />
          <Button title="Gizlilik ve Güvenlik" variant="secondary" icon={<ShieldCheck color={colors.primaryDark} size={18} />} onPress={() => router.push('/profile-privacy' as never)} />
          <Button title="Şikayetlerim" variant="secondary" icon={<AlertTriangle color={colors.primaryDark} size={18} />} onPress={() => router.push('/profile-reports' as never)} />
        </View>
      </Section>

      <Button title="Çıkış Yap" variant="danger" icon={<LogOut color="#fff" size={18} />} onPress={signOut} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { gap: 16, padding: 16 },
  profileHero: {
    alignItems: 'center',
    borderRadius: 28,
    overflow: 'hidden',
    padding: 22,
  },
  avatar: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderColor: 'rgba(255,255,255,0.35)',
    borderRadius: 999,
    borderWidth: 1,
    height: 88,
    justifyContent: 'center',
    overflow: 'hidden',
    width: 88,
  },
  avatarImage: { height: '100%', width: '100%' },
  name: { color: '#fff', fontSize: 26, fontWeight: '900', marginTop: 14, textAlign: 'center' },
  email: { color: 'rgba(255,255,255,0.84)', fontSize: 14, fontWeight: '800', marginTop: 5, textAlign: 'center' },
  meta: { color: 'rgba(255,255,255,0.84)', marginTop: 5, textAlign: 'center' },
  actionGrid: { gap: 10 },
});
