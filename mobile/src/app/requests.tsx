import React, { useCallback, useEffect, useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text } from 'react-native';
import { router } from 'expo-router';

import { Badge, EmptyState, ErrorState, SkeletonList, colors, useSafeBottomPadding } from '@/components/Design';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import { getApiErrorMessage } from '@/lib/errors';
import { formatDate, requestStatusLabels } from '@/lib/labels';
import { AdoptionRequest } from '@/types';

export default function RequestsScreen() {
  const { isAuthenticated, isLoading, user } = useAuth();
  const bottomPadding = useSafeBottomPadding(28);
  const [requests, setRequests] = useState<AdoptionRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && user?.role === 'ADMIN') {
      router.replace('/admin' as never);
      return;
    }
    if (!isLoading && !isAuthenticated) router.replace({ pathname: '/login', params: { redirectTo: '/requests' } });
  }, [isAuthenticated, isLoading, user?.role]);

  const load = useCallback(async () => {
    if (!isAuthenticated || user?.role === 'ADMIN') return;
    const { data } = await api.get<AdoptionRequest[]>('/adoption-requests/my');
    setRequests(data);
  }, [isAuthenticated, user?.role]);

  const loadScreen = useCallback(
    async ({ withLoading = false }: { withLoading?: boolean } = {}) => {
      if (withLoading) setLoading(true);
      setLoadError(null);
      try {
        await load();
      } catch (error) {
        setLoadError(getApiErrorMessage(error, 'Başvurular yüklenemedi. Lütfen tekrar dene.'));
      } finally {
        if (withLoading) setLoading(false);
      }
    },
    [load],
  );

  useEffect(() => {
    void loadScreen({ withLoading: true });
  }, [loadScreen]);

  const refresh = async () => {
    setRefreshing(true);
    await loadScreen();
    setRefreshing(false);
  };

  if (isLoading || loading || user?.role === 'ADMIN') return <SkeletonList variant="row" count={5} />;

  if (loadError) {
    return <ErrorState title="Başvurular açılamadı" description={loadError} onRetry={() => loadScreen({ withLoading: true })} />;
  }

  return (
    <FlatList
      data={requests}
      keyExtractor={(item) => item.id}
      contentContainerStyle={[styles.list, { paddingBottom: bottomPadding }]}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.primary} />}
      ListEmptyComponent={<EmptyState title="Henüz başvuru yok" description="İlan detayından sahiplenme başvurusu gönderebilirsin." />}
      renderItem={({ item }) => {
        const tone = item.status === 'APPROVED' ? 'green' : item.status === 'REJECTED' ? 'red' : 'orange';
        return (
          <Pressable style={styles.card} onPress={() => router.push({ pathname: '/post/[id]', params: { id: item.postId } })}>
            <Badge label={requestStatusLabels[item.status]} tone={tone} />
            <Text style={styles.title}>{item.post?.title || 'İlan'}</Text>
            <Text style={styles.meta}>{formatDate(item.createdAt)}</Text>
            <Text numberOfLines={3} style={styles.message}>
              {item.message}
            </Text>
          </Pressable>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  list: { gap: 12, padding: 16 },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderRadius: 18,
    borderWidth: 1,
    gap: 9,
    padding: 16,
  },
  title: { color: colors.ink, fontSize: 17, fontWeight: '900' },
  meta: { color: colors.muted, fontSize: 12, fontWeight: '700' },
  message: { color: colors.muted, fontSize: 14, lineHeight: 21 },
});
