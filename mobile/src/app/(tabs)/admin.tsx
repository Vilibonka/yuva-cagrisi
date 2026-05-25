import { LinearGradient } from 'expo-linear-gradient';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Modal, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { AlertTriangle, FileText, LogOut, PlusSquare, Search, ShieldCheck, Trash2, UserPlus, Users, X } from 'lucide-react-native';

import { Badge, Button, EmptyState, ErrorState, LoadingState, MetricCard, Notice, SkeletonList, colors, useToast } from '@/components/Design';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import { getApiErrorMessage } from '@/lib/errors';
import { formatDate, reportReasonLabels, speciesLabels } from '@/lib/labels';
import { emailPattern } from '@/lib/validation';
import { AdminPost, AdminReport, AdminUser } from '@/types';

type AdminTab = 'OVERVIEW' | 'USERS' | 'POSTS' | 'REPORTS';

const tabs: { key: AdminTab; label: string }[] = [
  { key: 'OVERVIEW', label: 'Genel' },
  { key: 'USERS', label: 'Kullanıcılar' },
  { key: 'POSTS', label: 'İlanlar' },
  { key: 'REPORTS', label: 'Şikayetler' },
];

export default function AdminScreen() {
  const { user, isLoading } = useAuth();
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<AdminTab>('OVERVIEW');
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [posts, setPosts] = useState<AdminPost[]>([]);
  const [reports, setReports] = useState<AdminReport[]>([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [addUserOpen, setAddUserOpen] = useState(false);

  const isAdmin = user?.role === 'ADMIN';

  useEffect(() => {
    if (isLoading) return;
    if (!user) {
      router.replace({ pathname: '/login', params: { redirectTo: '/admin' } });
      return;
    }
    if (!isAdmin) router.replace('/');
  }, [isAdmin, isLoading, user]);

  const fetchData = useCallback(async (tab: AdminTab, query = '') => {
    setDataLoading(true);
    setLoadError(null);
    try {
      const qParam = query.trim() ? `?q=${encodeURIComponent(query.trim())}` : '';
      const [usersRes, reportsRes, postsRes] = await Promise.all([
        api.get<AdminUser[]>(`/admin/users${tab === 'USERS' ? qParam : ''}`),
        api.get<AdminReport[]>('/admin/reports'),
        api.get<AdminPost[]>(`/admin/posts${tab === 'POSTS' ? qParam : ''}`),
      ]);
      setUsers(usersRes.data);
      setReports(reportsRes.data);
      setPosts(postsRes.data);
    } catch (error) {
      setLoadError(getApiErrorMessage(error, 'Yönetim verileri yüklenemedi.'));
    } finally {
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isAdmin) return;
    const query = activeTab === 'USERS' || activeTab === 'POSTS' ? searchQuery : '';
    const timer = setTimeout(() => {
      void fetchData(activeTab, query);
    }, query.trim() ? 350 : 0);
    return () => clearTimeout(timer);
  }, [activeTab, fetchData, isAdmin, searchQuery]);

  const metrics = useMemo(() => {
    const activeUsers = users.filter((item) => item.isActive).length;
    const frozenUsers = users.filter((item) => !item.isActive).length;
    const openReports = reports.filter((item) => item.status === 'OPEN').length;
    return { activeUsers, frozenUsers, openReports };
  }, [reports, users]);

  const runAction = async (id: string, action: () => Promise<void>) => {
    setActionLoading(id);
    try {
      await action();
    } catch (error) {
      showToast({
        title: 'İşlem başarısız',
        description: getApiErrorMessage(error, 'Lütfen tekrar dene.'),
        tone: 'error',
      });
    } finally {
      setActionLoading(null);
    }
  };

  const toggleFreeze = (targetUser: AdminUser) => {
    void runAction(targetUser.id, async () => {
      await api.patch(`/admin/users/${targetUser.id}/freeze`);
      setUsers((current) => current.map((item) => (item.id === targetUser.id ? { ...item, isActive: !item.isActive } : item)));
      showToast({ title: targetUser.isActive ? 'Kullanıcı donduruldu' : 'Kullanıcı aktifleştirildi', tone: 'success' });
    });
  };

  const changeUserRole = (targetUser: AdminUser, role: string) => {
    void runAction(targetUser.id, async () => {
      await api.patch(`/admin/users/${targetUser.id}/role`, { role });
      setUsers((current) => current.map((item) => (item.id === targetUser.id ? { ...item, role } : item)));
      showToast({ title: 'Rol güncellendi', description: `${targetUser.fullName} artık ${role}.`, tone: 'success' });
    });
  };

  const confirmDeletePost = (post: AdminPost) => {
    Alert.alert('İlanı sil', `"${post.title}" ilanı kalıcı olarak silinsin mi?`, [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'Sil',
        style: 'destructive',
        onPress: () => {
          void runAction(post.id, async () => {
            await api.delete(`/admin/posts/${post.id}`);
            setPosts((current) => current.filter((item) => item.id !== post.id));
            showToast({ title: 'İlan silindi', tone: 'success' });
          });
        },
      },
    ]);
  };

  const dismissReport = (report: AdminReport) => {
    void runAction(report.id, async () => {
      await api.patch(`/admin/reports/${report.id}/dismiss`);
      setReports((current) => current.map((item) => (item.id === report.id ? { ...item, status: 'DISMISSED' } : item)));
      showToast({ title: 'Şikayet yoksayıldı', tone: 'success' });
    });
  };

  const confirmRemovePostByReport = (report: AdminReport) => {
    Alert.alert('İlanı kaldır', 'Şikayet edilen ilan kalıcı olarak silinsin mi?', [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'Sil',
        style: 'destructive',
        onPress: () => {
          void runAction(report.id, async () => {
            await api.patch(`/admin/reports/${report.id}/remove-post`);
            await fetchData(activeTab, searchQuery);
            showToast({ title: 'İlan kaldırıldı', tone: 'success' });
          });
        },
      },
    ]);
  };

  const createUser = async (payload: { fullName: string; email: string; password: string; role: string }) => {
    const { data } = await api.post<AdminUser>('/admin/users', payload);
    setUsers((current) => [{ ...data, isActive: data.isActive ?? true }, ...current]);
    setAddUserOpen(false);
    showToast({ title: 'Kullanıcı oluşturuldu', description: data.email, tone: 'success' });
  };

  const refresh = async () => {
    setRefreshing(true);
    await fetchData(activeTab, searchQuery);
    setRefreshing(false);
  };

  if (isLoading || (!user && !isLoading)) return <LoadingState label="Yönetim paneli hazırlanıyor..." />;
  if (!isAdmin) return <LoadingState label="Yönlendiriliyor..." />;
  if (dataLoading) return <SkeletonList variant="panel" count={3} withHeader />;
  if (loadError) return <ErrorState title="Panel açılamadı" description={loadError} onRetry={() => fetchData(activeTab, searchQuery)} />;

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.primary} />}
    >
      <LinearGradient colors={['#f97316', '#fb923c', '#f59e0b']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
        <View style={styles.heroHeader}>
          <View style={styles.heroIcon}>
            <ShieldCheck color="#fff" size={26} />
          </View>
          <Pressable
            style={({ pressed }) => [styles.logoutButton, pressed && { opacity: 0.8 }]}
            onPress={() => router.push('/profile-accounts' as never)}
          >
            <LogOut color="#fff" size={18} />
            <Text style={styles.logoutButtonText}>Çıkış Yap</Text>
          </Pressable>
        </View>
        <Text style={styles.heroTitle}>Yönetim Paneli</Text>
        <Text style={styles.heroText}>Hoş geldin, {user.fullName}. Kullanıcıları, ilanları ve şikayetleri buradan yönet.</Text>
      </LinearGradient>

      <View style={styles.tabRow}>
        {tabs.map((tab) => {
          const active = activeTab === tab.key;
          return (
            <Pressable key={tab.key} style={[styles.tab, active && styles.tabActive]} onPress={() => setActiveTab(tab.key)}>
              <Text style={[styles.tabText, active && styles.tabTextActive]}>{tab.label}</Text>
              {tab.key === 'REPORTS' && metrics.openReports > 0 ? <Text style={styles.tabCount}>{metrics.openReports}</Text> : null}
            </Pressable>
          );
        })}
      </View>

      {activeTab === 'USERS' || activeTab === 'POSTS' ? (
        <View style={styles.searchWrap}>
          <Search color={colors.subtle} size={18} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder={activeTab === 'POSTS' ? 'İlan ara' : 'Kullanıcı ara'}
            placeholderTextColor={colors.subtle}
            style={styles.searchInput}
            autoCapitalize="none"
          />
        </View>
      ) : null}

      {activeTab === 'OVERVIEW' ? (
        <Overview users={users} posts={posts} reports={reports} activeUsers={metrics.activeUsers} frozenUsers={metrics.frozenUsers} openReports={metrics.openReports} onShowReports={() => setActiveTab('REPORTS')} />
      ) : null}
      {activeTab === 'USERS' ? (
        <UsersPanel
          users={users}
          currentUserId={user.id}
          actionLoading={actionLoading}
          onAddUser={() => setAddUserOpen(true)}
          onToggleFreeze={toggleFreeze}
          onChangeRole={changeUserRole}
        />
      ) : null}
      {activeTab === 'POSTS' ? <PostsPanel posts={posts} actionLoading={actionLoading} onDelete={confirmDeletePost} /> : null}
      {activeTab === 'REPORTS' ? (
        <ReportsPanel reports={reports} actionLoading={actionLoading} onDismiss={dismissReport} onRemovePost={confirmRemovePostByReport} />
      ) : null}

      <AddUserModal visible={addUserOpen} onClose={() => setAddUserOpen(false)} onCreate={createUser} />
    </ScrollView>
  );
}

function Overview({
  users,
  posts,
  reports,
  activeUsers,
  frozenUsers,
  openReports,
  onShowReports,
}: {
  users: AdminUser[];
  posts: AdminPost[];
  reports: AdminReport[];
  activeUsers: number;
  frozenUsers: number;
  openReports: number;
  onShowReports: () => void;
}) {
  return (
    <View style={styles.sectionGap}>
      <View style={styles.metricGrid}>
        <MetricCard label="Toplam kullanıcı" value={users.length} tone="blue" icon={<Users color={colors.blue} size={22} />} />
        <MetricCard label="Toplam ilan" value={posts.length} tone="orange" icon={<FileText color={colors.primaryDark} size={22} />} />
        <MetricCard label="Aktif kullanıcı" value={activeUsers} tone="green" icon={<ShieldCheck color={colors.success} size={22} />} />
        <MetricCard label="Açık şikayet" value={openReports} tone="red" icon={<AlertTriangle color={colors.danger} size={22} />} />
      </View>
      <View style={styles.panel}>
        <View style={styles.panelHeader}>
          <View>
            <Text style={styles.panelTitle}>Son Şikayetler</Text>
            <Text style={styles.panelSubtitle}>{frozenUsers} kullanıcı dondurulmuş durumda.</Text>
          </View>
          <Pressable onPress={onShowReports}>
            <Text style={styles.panelLink}>Tümünü gör</Text>
          </Pressable>
        </View>
        {reports.slice(0, 3).length ? (
          reports.slice(0, 3).map((report) => <ReportPreview key={report.id} report={report} />)
        ) : (
          <EmptyState title="Kayıtlı şikayet yok" description="Yeni şikayetler burada görünecek." />
        )}
      </View>
    </View>
  );
}

function UsersPanel({
  users,
  currentUserId,
  actionLoading,
  onAddUser,
  onToggleFreeze,
  onChangeRole,
}: {
  users: AdminUser[];
  currentUserId: string;
  actionLoading: string | null;
  onAddUser: () => void;
  onToggleFreeze: (user: AdminUser) => void;
  onChangeRole: (user: AdminUser, role: string) => void;
}) {
  return (
    <View style={styles.panel}>
      <View style={styles.panelHeader}>
        <View>
          <Text style={styles.panelTitle}>Kullanıcı Yönetimi</Text>
          <Text style={styles.panelSubtitle}>Rolleri düzenle veya hesapları dondur.</Text>
        </View>
        <Pressable style={styles.addButton} onPress={onAddUser}>
          <UserPlus color={colors.primaryDark} size={17} />
          <Text style={styles.addButtonText}>Yeni</Text>
        </Pressable>
      </View>
      {users.length ? (
        users.map((item) => (
          <View key={item.id} style={styles.userCard}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{item.fullName.charAt(0).toUpperCase()}</Text>
            </View>
            <View style={styles.userInfo}>
              <Text style={styles.cardTitle}>{item.fullName}</Text>
              <Text numberOfLines={1} style={styles.metaText}>{item.email}</Text>
              <Text style={styles.metaText}>{formatDate(item.createdAt)}</Text>
              <View style={styles.rowWrap}>
                <Badge label={item.isActive ? 'Aktif' : 'Donduruldu'} tone={item.isActive ? 'green' : 'red'} />
                <RolePill active={item.role === 'USER'} label="USER" disabled={actionLoading === item.id || item.id === currentUserId} onPress={() => onChangeRole(item, 'USER')} />
                <RolePill active={item.role === 'ADMIN'} label="ADMIN" disabled={actionLoading === item.id || item.id === currentUserId} onPress={() => onChangeRole(item, 'ADMIN')} />
              </View>
              {item.role !== 'ADMIN' ? (
                <Button
                  title={item.isActive ? 'Dondur' : 'Aktifleştir'}
                  variant={item.isActive ? 'danger' : 'secondary'}
                  loading={actionLoading === item.id}
                  onPress={() => onToggleFreeze(item)}
                />
              ) : null}
            </View>
          </View>
        ))
      ) : (
        <EmptyState title="Kullanıcı bulunamadı" description="Arama kriterini değiştirerek tekrar dene." />
      )}
    </View>
  );
}

function PostsPanel({ posts, actionLoading, onDelete }: { posts: AdminPost[]; actionLoading: string | null; onDelete: (post: AdminPost) => void }) {
  return (
    <View style={styles.panel}>
      <Text style={styles.panelTitle}>İlan Yönetimi</Text>
      <Text style={styles.panelSubtitle}>Sistemdeki ilanları görüntüle ve denetle.</Text>
      {posts.length ? (
        posts.map((post) => (
          <View key={post.id} style={styles.managementCard}>
            <Pressable style={styles.managementPressArea} onPress={() => router.push({ pathname: '/post/[id]', params: { id: post.id } })}>
              <View style={styles.managementHeader}>
                <View style={styles.managementMain}>
                  <Text style={styles.cardTitle}>{post.title}</Text>
                  <Text style={styles.metaText}>{post.owner.fullName} · {post.owner.email}</Text>
                  <Text style={styles.metaText}>{post.city?.name || '-'} · {speciesLabels[post.pet.species as keyof typeof speciesLabels] || post.pet.species}</Text>
                </View>
                <Badge label={post.status} tone={post.status === 'ACTIVE' ? 'green' : 'neutral'} />
              </View>
            </Pressable>
            <View style={styles.cardFooter}>
              <Text style={styles.metaText}>{formatDate(post.createdAt)}</Text>
              <Pressable disabled={actionLoading === post.id} style={styles.deleteButton} onPress={() => onDelete(post)}>
                <Trash2 color={colors.danger} size={18} />
                <Text style={styles.deleteText}>{actionLoading === post.id ? 'Siliniyor' : 'Sil'}</Text>
              </Pressable>
            </View>
          </View>
        ))
      ) : (
        <EmptyState title="İlan bulunamadı" description="Arama kriterini değiştirerek tekrar dene." />
      )}
    </View>
  );
}

function ReportsPanel({
  reports,
  actionLoading,
  onDismiss,
  onRemovePost,
}: {
  reports: AdminReport[];
  actionLoading: string | null;
  onDismiss: (report: AdminReport) => void;
  onRemovePost: (report: AdminReport) => void;
}) {
  return (
    <View style={styles.panel}>
      <Text style={styles.panelTitle}>Şikayet Yönetimi</Text>
      <Text style={styles.panelSubtitle}>Kullanıcılar tarafından bildirilen içerikleri incele.</Text>
      {reports.length ? (
        reports.map((report) => (
          <View key={report.id} style={styles.managementCard}>
            <View style={styles.managementHeader}>
              <View style={styles.managementMain}>
                <Text style={styles.cardTitle}>{report.post?.title || 'Silinmiş ilan'}</Text>
                <Text style={styles.metaText}>{report.reportedBy?.fullName || 'Bilinmeyen kullanıcı'} · {formatDate(report.createdAt)}</Text>
              </View>
              <Badge label={report.status} tone={report.status === 'OPEN' ? 'orange' : report.status === 'DISMISSED' ? 'neutral' : 'red'} />
            </View>
            <Text style={styles.reasonText}>{reportReasonLabels[report.reason as keyof typeof reportReasonLabels] || report.reason}</Text>
            {report.description ? <Text style={styles.descriptionText}>{report.description}</Text> : null}
            {report.status === 'OPEN' ? (
              <View style={styles.actionRow}>
                <Button title="Yoksay" variant="secondary" loading={actionLoading === report.id} onPress={() => onDismiss(report)} />
                <Button title="İlanı Sil" variant="danger" loading={actionLoading === report.id} onPress={() => onRemovePost(report)} />
              </View>
            ) : null}
          </View>
        ))
      ) : (
        <EmptyState title="Kayıtlı şikayet yok" description="Yeni bildirimler burada görünecek." />
      )}
    </View>
  );
}

function ReportPreview({ report }: { report: AdminReport }) {
  return (
    <View style={styles.previewRow}>
      <View style={styles.previewIcon}>
        <AlertTriangle color={report.status === 'OPEN' ? colors.primaryDark : colors.muted} size={18} />
      </View>
      <View style={styles.previewContent}>
        <Text style={styles.cardTitle}>{report.post?.title || 'Silinmiş ilan'}</Text>
        <Text style={styles.metaText}>{report.reportedBy?.fullName || 'Bilinmeyen kullanıcı'} · {formatDate(report.createdAt)}</Text>
      </View>
      <Badge label={report.status} tone={report.status === 'OPEN' ? 'orange' : 'neutral'} />
    </View>
  );
}

function RolePill({ active, label, disabled, onPress }: { active: boolean; label: string; disabled?: boolean; onPress: () => void }) {
  return (
    <Pressable disabled={disabled || active} style={[styles.rolePill, active && styles.rolePillActive, disabled && styles.disabled]} onPress={onPress}>
      <Text style={[styles.rolePillText, active && styles.rolePillTextActive]}>{label}</Text>
    </Pressable>
  );
}

function AddUserModal({
  visible,
  onClose,
  onCreate,
}: {
  visible: boolean;
  onClose: () => void;
  onCreate: (payload: { fullName: string; email: string; password: string; role: string }) => Promise<void>;
}) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('USER');
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ fullName?: string; email?: string; password?: string }>({});
  const [submitError, setSubmitError] = useState<string | null>(null);

  const reset = () => {
    setFullName('');
    setEmail('');
    setPassword('');
    setRole('USER');
    setFieldErrors({});
    setSubmitError(null);
  };

  const submit = async () => {
    const nextErrors: typeof fieldErrors = {};
    if (!fullName.trim()) nextErrors.fullName = 'Ad soyad zorunlu.';
    if (!email.trim()) nextErrors.email = 'E-posta zorunlu.';
    else if (!emailPattern.test(email.trim())) nextErrors.email = 'Geçerli bir e-posta gir.';
    if (password.trim() && password.trim().length < 8) nextErrors.password = 'Şifre en az 8 karakter olmalı.';

    setFieldErrors(nextErrors);
    setSubmitError(null);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setLoading(true);
    try {
      await onCreate({ fullName: fullName.trim(), email: email.trim(), password, role });
      reset();
    } catch (error) {
      const message = getApiErrorMessage(error, 'Lütfen tekrar dene.');
      const normalized = message.toLocaleLowerCase('tr-TR');
      if (
        normalized.includes('email') ||
        normalized.includes('e-posta') ||
        normalized.includes('exists') ||
        normalized.includes('already') ||
        normalized.includes('zaten')
      ) {
        setFieldErrors({ email: 'Bu e-posta adresi zaten kullanılıyor.' });
      } else {
        setSubmitError(message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.modalBackdrop}>
        <View style={styles.modalCard}>
          <View style={styles.modalHeader}>
            <View style={styles.modalTitleRow}>
              <PlusSquare color={colors.primaryDark} size={20} />
              <Text style={styles.modalTitle}>Yeni Kullanıcı</Text>
            </View>
            <Pressable style={styles.closeButton} onPress={onClose}>
              <X color={colors.muted} size={20} />
            </Pressable>
          </View>
          {submitError ? <Notice title="Kullanıcı oluşturulamadı" description={submitError} tone="error" /> : null}
          <AdminInput label="Ad Soyad" value={fullName} onChange={setFullName} error={fieldErrors.fullName} />
          <AdminInput label="E-posta" value={email} onChange={setEmail} keyboardType="email-address" error={fieldErrors.email} />
          <AdminInput
            label="Şifre"
            value={password}
            onChange={setPassword}
            secureTextEntry
            placeholder="Boş kalırsa geçici şifre kullanılır"
            error={fieldErrors.password}
          />
          <View style={styles.rowWrap}>
            <RolePill active={role === 'USER'} label="USER" onPress={() => setRole('USER')} />
            <RolePill active={role === 'ADMIN'} label="ADMIN" onPress={() => setRole('ADMIN')} />
          </View>
          <Button title="Kullanıcıyı Kaydet" loading={loading} onPress={submit} />
        </View>
      </View>
    </Modal>
  );
}

function AdminInput({
  label,
  value,
  onChange,
  keyboardType,
  secureTextEntry,
  placeholder,
  error,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  keyboardType?: 'default' | 'email-address';
  secureTextEntry?: boolean;
  placeholder?: string;
  error?: string;
}) {
  return (
    <View style={styles.inputGroup}>
      <Text style={styles.inputLabel}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        keyboardType={keyboardType}
        secureTextEntry={secureTextEntry}
        placeholder={placeholder}
        placeholderTextColor={colors.subtle}
        style={[styles.adminInput, error && styles.adminInputError]}
        autoCapitalize="none"
      />
      {error ? <Text style={styles.inputError}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 16, padding: 16, paddingBottom: 32 },
  hero: { borderRadius: 28, overflow: 'hidden', padding: 20 },
  heroHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 6,
  },
  logoutButtonText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '900',
  },
  heroIcon: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 18,
    height: 56,
    justifyContent: 'center',
    width: 56,
  },
  heroTitle: { color: '#fff', fontSize: 30, fontWeight: '900', lineHeight: 36, marginTop: 14 },
  heroText: { color: 'rgba(255,255,255,0.86)', fontSize: 15, lineHeight: 22, marginTop: 8 },
  tabRow: {
    backgroundColor: 'rgba(255,255,255,0.82)',
    borderColor: colors.line,
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 6,
    padding: 5,
  },
  tab: { alignItems: 'center', borderRadius: 14, flex: 1, flexDirection: 'row', gap: 5, justifyContent: 'center', minHeight: 42, paddingHorizontal: 8 },
  tabActive: { backgroundColor: colors.primary },
  tabText: { color: colors.muted, fontSize: 12, fontWeight: '900' },
  tabTextActive: { color: '#fff' },
  tabCount: {
    backgroundColor: colors.danger,
    borderRadius: 999,
    color: '#fff',
    fontSize: 10,
    fontWeight: '900',
    minWidth: 18,
    overflow: 'hidden',
    textAlign: 'center',
  },
  searchWrap: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 10,
    minHeight: 52,
    paddingHorizontal: 14,
  },
  searchInput: { color: colors.ink, flex: 1, fontSize: 15, fontWeight: '700', minHeight: 52 },
  sectionGap: { gap: 16 },
  metricGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  panel: {
    backgroundColor: 'rgba(255,255,255,0.94)',
    borderColor: 'rgba(255,210,184,0.75)',
    borderRadius: 22,
    borderWidth: 1,
    gap: 13,
    padding: 16,
  },
  panelHeader: { alignItems: 'flex-start', flexDirection: 'row', gap: 12, justifyContent: 'space-between' },
  panelTitle: { color: colors.ink, fontSize: 18, fontWeight: '900' },
  panelSubtitle: { color: colors.muted, fontSize: 13, lineHeight: 19, marginTop: 3 },
  panelLink: { color: colors.primaryDark, fontSize: 13, fontWeight: '900', paddingTop: 4 },
  addButton: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderColor: colors.lineStrong,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  addButtonText: { color: colors.primaryDark, fontSize: 13, fontWeight: '900' },
  userCard: {
    alignItems: 'flex-start',
    backgroundColor: colors.surfaceSoft,
    borderColor: colors.line,
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    padding: 13,
  },
  avatar: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 999,
    height: 46,
    justifyContent: 'center',
    width: 46,
  },
  avatarText: { color: '#fff', fontSize: 18, fontWeight: '900' },
  userInfo: { flex: 1, gap: 8 },
  cardTitle: { color: colors.ink, fontSize: 15, fontWeight: '900' },
  metaText: { color: colors.muted, fontSize: 12, fontWeight: '700', lineHeight: 17 },
  rowWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  rolePill: {
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  rolePillActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  rolePillText: { color: colors.muted, fontSize: 11, fontWeight: '900' },
  rolePillTextActive: { color: '#fff' },
  disabled: { opacity: 0.45 },
  managementCard: {
    backgroundColor: colors.surfaceSoft,
    borderColor: colors.line,
    borderRadius: 18,
    borderWidth: 1,
    gap: 12,
    padding: 14,
  },
  managementPressArea: { gap: 12 },
  managementHeader: { alignItems: 'flex-start', flexDirection: 'row', gap: 12, justifyContent: 'space-between' },
  managementMain: { flex: 1, gap: 4 },
  cardFooter: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  deleteButton: { alignItems: 'center', flexDirection: 'row', gap: 5, padding: 8 },
  deleteText: { color: colors.danger, fontSize: 12, fontWeight: '900' },
  reasonText: { color: colors.ink, fontSize: 14, fontWeight: '900' },
  descriptionText: { color: colors.muted, fontSize: 13, lineHeight: 20 },
  actionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  previewRow: { alignItems: 'center', flexDirection: 'row', gap: 10 },
  previewIcon: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: 999,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  previewContent: { flex: 1, gap: 2 },
  modalBackdrop: {
    backgroundColor: 'rgba(32,26,22,0.38)',
    flex: 1,
    justifyContent: 'center',
    padding: 16,
  },
  modalCard: {
    backgroundColor: colors.surface,
    borderRadius: 22,
    gap: 14,
    padding: 16,
  },
  modalHeader: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  modalTitleRow: { alignItems: 'center', flexDirection: 'row', gap: 8 },
  modalTitle: { color: colors.ink, fontSize: 18, fontWeight: '900' },
  closeButton: {
    alignItems: 'center',
    backgroundColor: '#f1ece6',
    borderRadius: 999,
    height: 38,
    justifyContent: 'center',
    width: 38,
  },
  inputGroup: { gap: 7 },
  inputLabel: { color: colors.ink, fontSize: 13, fontWeight: '900' },
  adminInput: {
    backgroundColor: colors.surfaceSoft,
    borderColor: colors.line,
    borderRadius: 16,
    borderWidth: 1,
    color: colors.ink,
    fontSize: 15,
    minHeight: 50,
    paddingHorizontal: 14,
  },
  adminInputError: { borderColor: colors.danger },
  inputError: { color: colors.danger, fontSize: 12, fontWeight: '800' },
});
