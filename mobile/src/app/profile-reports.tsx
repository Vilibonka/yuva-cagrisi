import { LinearGradient } from 'expo-linear-gradient';
import React, { useCallback, useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { AlertCircle, AlertTriangle, Calendar, ChevronRight, EyeOff, ShieldCheck } from 'lucide-react-native';

import { Badge, EmptyState, ErrorState, LoadingState, Section, colors, useSafeBottomPadding } from '@/components/Design';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import { buildImageUrl } from '@/lib/config';
import { getApiErrorMessage } from '@/lib/errors';
import { formatDate, postStatusLabels, reportReasonLabels, reportStatusLabels } from '@/lib/labels';
import { CityItem, ReportReason, ReportStatus, UserReport } from '@/types';

export default function ProfileReportsScreen() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const bottomPadding = useSafeBottomPadding(28);
  const [reports, setReports] = useState<UserReport[]>([]);
  const [loadingReports, setLoadingReports] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (isLoading) return;
    if (user?.role === 'ADMIN') {
      router.replace('/admin' as never);
      return;
    }
    if (!isAuthenticated) {
      router.replace({ pathname: '/login', params: { redirectTo: '/profile-reports' } });
    }
  }, [isAuthenticated, isLoading, user?.role]);

  const loadReports = useCallback(async () => {
    if (!isAuthenticated || user?.role === 'ADMIN') return;

    setLoadingReports(true);
    setLoadError(null);
    try {
      const { data } = await api.get<UserReport[]>('/reports/my');
      setReports(data);
    } catch (error) {
      setLoadError(getApiErrorMessage(error, 'Şikayetlerin yüklenemedi. Lütfen tekrar dene.'));
    } finally {
      setLoadingReports(false);
    }
  }, [isAuthenticated, user?.role]);

  useEffect(() => {
    void loadReports();
  }, [loadReports]);

  if (isLoading || !isAuthenticated || user?.role === 'ADMIN') {
    return <LoadingState label="Şikayetlerin hazırlanıyor..." />;
  }

  return (
    <ScrollView contentContainerStyle={[styles.container, { paddingBottom: bottomPadding }]} showsVerticalScrollIndicator={false}>
      <LinearGradient colors={['#fff1e6', '#fff7ed']} style={styles.hero}>
        <View style={styles.heroIcon}>
          <AlertTriangle color={colors.primary} size={26} />
        </View>
        <View style={styles.heroText}>
          <Text style={styles.title}>Şikayetlerim</Text>
          <Text style={styles.subtitle}>Gönderdiğin şikayetlerin inceleme durumunu buradan takip edebilirsin.</Text>
        </View>
      </LinearGradient>

      <Section title="Rapor Geçmişi" description="Topluluk güvenliği için bildirdiğin ilanlar.">
        {loadingReports ? (
          <LoadingState label="Raporlar yükleniyor..." />
        ) : loadError ? (
          <ErrorState title="Raporlar açılamadı" description={loadError} onRetry={loadReports} />
        ) : reports.length === 0 ? (
          <EmptyState
            title="Henüz şikayet yok"
            description="Uygunsuz veya şüpheli bir ilan gördüğünde ilan detayından şikayet gönderebilirsin."
            icon={<ShieldCheck color={colors.primary} size={26} />}
          />
        ) : (
          <View style={styles.reportList}>
            {reports.map((report) => (
              <ReportCard key={report.id} report={report} />
            ))}
          </View>
        )}
      </Section>
    </ScrollView>
  );
}

function ReportCard({ report }: { report: UserReport }) {
  const primaryImage = report.post?.images?.find((image) => image.isPrimary) || report.post?.images?.[0];
  const imageUrl = buildImageUrl(primaryImage?.imageUrl);
  const postMissing = !report.post;

  return (
    <Pressable
      disabled={postMissing}
      onPress={() => report.post?.id && router.push(`/post/${report.post.id}` as never)}
      style={({ pressed }) => [styles.reportCard, pressed && !postMissing && styles.pressed]}
    >
      <View style={styles.imageWrap}>
        {imageUrl ? (
          <Image source={{ uri: imageUrl }} style={styles.reportImage} />
        ) : (
          <LinearGradient colors={postMissing ? ['#fee2e2', '#fff1f2'] : ['#fff1e6', '#fff7ed']} style={styles.imagePlaceholder}>
            {postMissing ? <EyeOff color={colors.danger} size={24} /> : <AlertCircle color={colors.primary} size={24} />}
            <Text style={[styles.placeholderText, postMissing && styles.placeholderDanger]}>{postMissing ? 'Kaldırıldı' : 'Görsel yok'}</Text>
          </LinearGradient>
        )}
      </View>

      <View style={styles.reportContent}>
        <View style={styles.reportHeader}>
          <View style={styles.reportTitleWrap}>
            <Text style={[styles.reportTitle, postMissing && styles.removedTitle]} numberOfLines={2}>
              {report.post?.title || 'Bu ilan yayından kaldırıldı'}
            </Text>
            <Text style={styles.reportMeta}>
              {getCityName(report.post?.city) ? `${getCityName(report.post?.city)} • ` : ''}
              {formatDate(report.createdAt)}
            </Text>
          </View>
          {!postMissing ? <ChevronRight color={colors.subtle} size={20} /> : null}
        </View>

        <View style={styles.badgeRow}>
          <Badge label={getReportStatusLabel(report.status)} tone={getReportStatusTone(report.status)} />
          {report.post?.status ? <Badge label={postStatusLabels[report.post.status as keyof typeof postStatusLabels] || report.post.status} /> : null}
        </View>

        <View style={styles.factRow}>
          <Calendar color={colors.primary} size={15} />
          <Text style={styles.factText}>Neden: {getReportReasonLabel(report.reason)}</Text>
        </View>
        {report.description ? <Text style={styles.description} numberOfLines={3}>{report.description}</Text> : null}
      </View>
    </Pressable>
  );
}

function getCityName(city?: string | CityItem | null) {
  if (!city) return '';
  if (typeof city === 'string') return city;
  return city.name || '';
}

function getReportReasonLabel(reason: string) {
  const known = reportReasonLabels[reason as ReportReason];
  if (known) return known;

  const fallback: Record<string, string> = {
    ABUSE: 'Kötü Muamele / İstismar',
    MISLEADING: 'Yanıltıcı / Yanlış Bilgi',
  };
  return fallback[reason] || reason;
}

function getReportStatusLabel(status: string) {
  return reportStatusLabels[status as ReportStatus] || status;
}

function getReportStatusTone(status: string) {
  if (status === 'OPEN') return 'amber' as const;
  if (status === 'REVIEWED') return 'blue' as const;
  if (status === 'REMOVED') return 'red' as const;
  return 'neutral' as const;
}

const styles = StyleSheet.create({
  container: { gap: 16, padding: 16 },
  hero: {
    alignItems: 'center',
    borderColor: colors.lineStrong,
    borderRadius: 26,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 14,
    padding: 18,
  },
  heroIcon: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 18,
    height: 56,
    justifyContent: 'center',
    width: 56,
  },
  heroText: { flex: 1, gap: 4 },
  title: { color: colors.ink, fontSize: 25, fontWeight: '900' },
  subtitle: { color: colors.muted, fontSize: 14, lineHeight: 20 },
  reportList: { gap: 12 },
  reportCard: {
    backgroundColor: '#fbf7f3',
    borderColor: colors.line,
    borderRadius: 20,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    minHeight: 132,
    padding: 12,
  },
  pressed: { opacity: 0.88, transform: [{ scale: 0.99 }] },
  imageWrap: {
    borderRadius: 16,
    height: 108,
    overflow: 'hidden',
    width: 96,
  },
  reportImage: { height: '100%', width: '100%' },
  imagePlaceholder: {
    alignItems: 'center',
    flex: 1,
    gap: 6,
    justifyContent: 'center',
    padding: 8,
  },
  placeholderText: { color: colors.primaryDark, fontSize: 11, fontWeight: '900', textAlign: 'center' },
  placeholderDanger: { color: colors.danger },
  reportContent: { flex: 1, gap: 9 },
  reportHeader: { alignItems: 'flex-start', flexDirection: 'row', gap: 8 },
  reportTitleWrap: { flex: 1, gap: 3 },
  reportTitle: { color: colors.ink, fontSize: 16, fontWeight: '900', lineHeight: 21 },
  removedTitle: { color: colors.danger },
  reportMeta: { color: colors.muted, fontSize: 12, fontWeight: '700' },
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  factRow: { alignItems: 'center', flexDirection: 'row', gap: 6 },
  factText: { color: colors.ink, flex: 1, fontSize: 12, fontWeight: '900' },
  description: { color: colors.muted, fontSize: 12, fontWeight: '700', lineHeight: 18 },
});
