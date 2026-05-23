import { zodResolver } from '@hookform/resolvers/zod';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useCallback, useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  Alert,
  Dimensions,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Heart,
  MapPin,
  MessageCircle,
  Pencil,
  Send,
  Shield,
  Stethoscope,
  Syringe,
  User,
  X,
  XCircle,
} from 'lucide-react-native';
import { z } from 'zod';

import { Badge, Button, ErrorState, Field, LoadingState, Section, colors, useSafeBottomPadding, useToast } from '@/components/Design';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import { buildImageUrl } from '@/lib/config';
import { getApiErrorMessage } from '@/lib/errors';
import {
  formatDate,
  genderLabels,
  postStatusLabels,
  postTypeLabels,
  reportReasonLabels,
  requestStatusLabels,
  sizeLabels,
  speciesLabels,
} from '@/lib/labels';
import { emptyToUndefined, optionalPhoneField, optionalTrimmedText, requiredTrimmed } from '@/lib/validation';
import { AdoptionRequest, PetPost, PostStatus, ReportReason, RequestStatus, SavedPost } from '@/types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const IMAGE_HEIGHT = 340;

const reportReasons = ['SPAM', 'INAPPROPRIATE', 'SCAM', 'OTHER'] as const satisfies readonly ReportReason[];
const housingTypeOptions = ['', 'APARTMENT', 'DETACHED', 'OTHER'] as const;
const housingTypeLabels: Record<(typeof housingTypeOptions)[number], string> = {
  '': 'Belirtmek istemiyorum',
  APARTMENT: 'Apartman',
  DETACHED: 'Müstakil ev',
  OTHER: 'Diğer',
};

const adoptionRequestSchema = z.object({
  message: requiredTrimmed('Başvuru mesajı', 1000).refine((value) => value.trim().length >= 10, 'Başvuru mesajı en az 10 karakter olmalı.'),
  housingType: z.enum(housingTypeOptions),
  contactPhone: optionalPhoneField(),
  hasOtherPets: z.boolean(),
  hasChildren: z.boolean(),
  experienceWithPets: optionalTrimmedText('Hayvan deneyimi', 1000),
  whyAdopt: optionalTrimmedText('Sahiplenme nedeni', 1000),
});

const reportSchema = z.object({
  reason: z.enum(reportReasons),
  description: optionalTrimmedText('Açıklama', 500),
});

type AdoptionRequestFormValues = z.infer<typeof adoptionRequestSchema>;
type ReportFormValues = z.infer<typeof reportSchema>;

const adoptionRequestDefaults: AdoptionRequestFormValues = {
  message: '',
  housingType: '',
  contactPhone: '',
  hasOtherPets: false,
  hasChildren: false,
  experienceWithPets: '',
  whyAdopt: '',
};

const reportDefaults: ReportFormValues = {
  reason: 'SPAM',
  description: '',
};

export default function PostDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { isAuthenticated, user } = useAuth();
  const { showToast } = useToast();
  const bottomPadding = useSafeBottomPadding(32);
  const [post, setPost] = useState<PetPost | null>(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [myRequest, setMyRequest] = useState<AdoptionRequest | null>(null);
  const [ownerRequests, setOwnerRequests] = useState<AdoptionRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reviewingRequestId, setReviewingRequestId] = useState<string | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState<PostStatus | null>(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AdoptionRequestFormValues>({
    defaultValues: adoptionRequestDefaults,
    mode: 'onTouched',
    resolver: zodResolver(adoptionRequestSchema),
  });
  const redirectTo = id ? `/post/${id}` : '/';

  const load = useCallback(async () => {
    if (!id) return;

    const { data: postData } = await api.get<PetPost>(`/pet-posts/${id}`, {
      params: user?.id && user.role !== 'ADMIN' ? { viewerId: user.id } : undefined,
    });
    const ownerId = postData.owner?.id || postData.ownerUserId;

    setPost(postData);
    setIsFavorite(false);
    setMyRequest(null);
    setOwnerRequests([]);

    if (!isAuthenticated) return;

    const favoritePromise = api.get<SavedPost[]>('/users/me/saved-posts');

    if (user?.id && user.id === ownerId) {
      const [favoriteRes, requestsRes] = await Promise.all([
        favoritePromise,
        api.get<AdoptionRequest[]>(`/pet-posts/${id}/adoption-requests`),
      ]);
      setIsFavorite(favoriteRes.data.some((item) => item.postId === id));
      setOwnerRequests(requestsRes.data);
      return;
    }

    const [favoriteRes, requestRes] = await Promise.all([
      favoritePromise,
      api.get<AdoptionRequest[]>('/adoption-requests/my', { params: { postId: id } }),
    ]);
    setIsFavorite(favoriteRes.data.some((item) => item.postId === id));
    setMyRequest(requestRes.data[0] || null);
  }, [id, isAuthenticated, user?.id, user?.role]);

  const fetchPost = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      await load();
    } catch (error) {
      setPost(null);
      setLoadError(getApiErrorMessage(error, 'İlan detayı yüklenemedi. Lütfen tekrar dene.'));
    } finally {
      setLoading(false);
    }
  }, [load]);

  useEffect(() => {
    void fetchPost();
  }, [fetchPost]);

  const toggleFavorite = async () => {
    if (!post) return;
    if (!isAuthenticated) {
      router.push({ pathname: '/login', params: { redirectTo } });
      return;
    }

    try {
      const { data } = await api.post(`/users/me/saved-posts/${post.id}`);
      setIsFavorite(data.saved);
    } catch (error) {
      showToast({
        title: 'Favori güncellenemedi',
        description: getApiErrorMessage(error, 'Lütfen tekrar dene.'),
        tone: 'error',
      });
    }
  };

  const submitRequest = handleSubmit(async (values) => {
    if (!post) return;
    if (!isAuthenticated) {
      router.push({ pathname: '/login', params: { redirectTo } });
      return;
    }

    try {
      const { data } = await api.post<AdoptionRequest>('/adoption-requests', {
        postId: post.id,
        message: values.message.trim(),
        housingType: emptyToUndefined(values.housingType),
        contactPhone: emptyToUndefined(values.contactPhone) || user?.contactPhone || undefined,
        hasOtherPets: values.hasOtherPets,
        hasChildren: values.hasChildren,
        experienceWithPets: emptyToUndefined(values.experienceWithPets),
        whyAdopt: emptyToUndefined(values.whyAdopt),
      });
      setMyRequest(data);
      reset(adoptionRequestDefaults);
      showToast({ title: 'Başvuru gönderildi', description: 'İlan sahibi başvurunu inceleyebilecek.', tone: 'success' });
    } catch (error) {
      showToast({
        title: 'Başvuru gönderilemedi',
        description: getApiErrorMessage(error, 'Lütfen tekrar dene.'),
        tone: 'error',
      });
    }
  });

  const startConversation = async () => {
    if (!post?.owner?.id) return;
    if (!isAuthenticated) {
      router.push({ pathname: '/login', params: { redirectTo } });
      return;
    }

    try {
      const { data } = await api.post('/conversations', {
        targetUserId: post.owner.id,
        postId: post.id,
      });
      router.push({ pathname: '/messages/[id]', params: { id: data.id } });
    } catch (error) {
      showToast({
        title: 'Sohbet açılamadı',
        description: getApiErrorMessage(error, 'Lütfen tekrar dene.'),
        tone: 'error',
      });
    }
  };

  const runReviewRequest = async (requestId: string, status: Extract<RequestStatus, 'APPROVED' | 'REJECTED'>) => {
    setReviewingRequestId(requestId);
    try {
      await api.patch(`/adoption-requests/${requestId}/status`, { status });
      await fetchPost();
      showToast({
        title: status === 'APPROVED' ? 'Başvuru onaylandı' : 'Başvuru reddedildi',
        description: 'Başvuru durumu güncellendi.',
        tone: 'success',
      });
    } catch (error) {
      showToast({
        title: 'Başvuru güncellenemedi',
        description: getApiErrorMessage(error, 'Lütfen tekrar dene.'),
        tone: 'error',
      });
    } finally {
      setReviewingRequestId(null);
    }
  };

  const confirmReviewRequest = (requestId: string, status: Extract<RequestStatus, 'APPROVED' | 'REJECTED'>) => {
    Alert.alert(
      status === 'APPROVED' ? 'Başvuruyu onayla' : 'Başvuruyu reddet',
      status === 'APPROVED' ? 'Bu başvuruyu onaylamak istiyor musun?' : 'Bu başvuruyu reddetmek istiyor musun?',
      [
        { text: 'Vazgeç', style: 'cancel' },
        { text: status === 'APPROVED' ? 'Onayla' : 'Reddet', style: status === 'APPROVED' ? 'default' : 'destructive', onPress: () => void runReviewRequest(requestId, status) },
      ],
    );
  };

  const runPostStatusUpdate = async (status: Extract<PostStatus, 'ADOPTED' | 'CLOSED'>) => {
    if (!post) return;

    setUpdatingStatus(status);
    try {
      const { data } = await api.patch<PetPost>(`/pet-posts/${post.id}/status`, { status });
      setPost((current) => (current ? { ...current, ...data } : data));
      await fetchPost();
      showToast({
        title: 'İlan güncellendi',
        description: `İlan durumu ${postStatusLabels[status].toLowerCase()} olarak değiştirildi.`,
        tone: 'success',
      });
    } catch (error) {
      showToast({
        title: 'İlan güncellenemedi',
        description: getApiErrorMessage(error, 'Lütfen tekrar dene.'),
        tone: 'error',
      });
    } finally {
      setUpdatingStatus(null);
    }
  };

  const confirmPostStatusUpdate = (status: Extract<PostStatus, 'ADOPTED' | 'CLOSED'>) => {
    Alert.alert(
      status === 'ADOPTED' ? 'Sahiplendirildi yap' : 'İlanı kapat',
      status === 'ADOPTED' ? 'İlanı sahiplendirildi durumuna almak istiyor musun?' : 'İlanı kapatmak istiyor musun?',
      [
        { text: 'Vazgeç', style: 'cancel' },
        { text: 'Güncelle', style: status === 'CLOSED' ? 'destructive' : 'default', onPress: () => void runPostStatusUpdate(status) },
      ],
    );
  };

  if (loading) {
    return <LoadingState label="İlan detayı açılıyor..." />;
  }

  if (loadError) {
    return <ErrorState title="İlan açılamadı" description={loadError} onRetry={fetchPost} />;
  }

  if (!post) {
    return <ErrorState title="İlan bulunamadı" description="Bu ilan kaldırılmış veya erişilemiyor olabilir." onRetry={fetchPost} />;
  }

  const images = post.images || [];
  const isAdmin = user?.role === 'ADMIN';
  const isOwner = isAuthenticated && user?.id === (post.owner?.id || post.ownerUserId);
  const isActivePost = post.status === 'ACTIVE' || !post.status;
  const ownerInitial = post.owner?.fullName?.charAt(0).toUpperCase();

  return (
    <ScrollView contentContainerStyle={[styles.container, { paddingBottom: bottomPadding }]} showsVerticalScrollIndicator={false}>
      {/* Hero Image Gallery */}
      <View style={styles.heroWrap}>
        <ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={(e) => {
            const index = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
            setActiveImageIndex(index);
          }}
        >
          {images.length > 0 ? (
            images.map((image, index) => (
              <GalleryImage key={`${image.imageUrl}-${index}`} imageUrl={image.imageUrl} />
            ))
          ) : (
            <PhotoPlaceholder />
          )}
        </ScrollView>
        <LinearGradient colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.55)']} style={styles.heroOverlay} />

        {/* Badges on image */}
        <View style={styles.heroBadges}>
          <Badge label={postTypeLabels[post.postType]} tone="orange" />
          {post.status ? <Badge label={postStatusLabels[post.status]} tone={getPostStatusTone(post.status)} /> : null}
          {post.isUrgent ? <Badge label="Acil" tone="red" /> : null}
        </View>

        {/* Favorite button */}
        {!isOwner && !isAdmin ? (
          <Pressable style={[styles.heroFavorite, isFavorite && styles.heroFavoriteActive]} onPress={toggleFavorite}>
            <Heart color={isFavorite ? '#fff' : colors.danger} fill={isFavorite ? '#fff' : 'transparent'} size={22} />
          </Pressable>
        ) : null}

        {/* Image dots */}
        {images.length > 1 ? (
          <View style={styles.heroDots}>
            {images.map((_, index) => (
              <View key={index} style={[styles.heroDot, index === activeImageIndex && styles.heroDotActive]} />
            ))}
          </View>
        ) : null}

        {/* Bottom info on image */}
        <View style={styles.heroBottom}>
          <Text style={styles.heroTitle} numberOfLines={2}>{post.title}</Text>
          <View style={styles.heroMeta}>
            <View style={styles.heroMetaItem}>
              <MapPin color="rgba(255,255,255,0.9)" size={14} />
              <Text style={styles.heroMetaText}>{[post.city, post.district].filter(Boolean).join(', ')}</Text>
            </View>
            {post.pet?.species ? (
              <View style={styles.heroGlassBadge}>
                <Text style={styles.heroGlassText}>{speciesLabels[post.pet.species]}</Text>
              </View>
            ) : null}
          </View>
        </View>
      </View>

      <View style={styles.contentBody}>
      {/* Pet Details */}
      <Section title="Hayvan Bilgileri">
        <Text style={styles.description}>{post.description}</Text>
        <View style={styles.metaGrid}>
          {post.pet?.name ? <MetaChip icon={<User color={colors.primary} size={14} />} label="Adı" value={post.pet.name} /> : null}
          <MetaChip icon={<MapPin color={colors.primary} size={14} />} label="Şehir" value={post.city} />
          {post.district ? <MetaChip icon={<MapPin color={colors.teal} size={14} />} label="İlçe" value={post.district} /> : null}
          {post.pet?.species ? <MetaChip label="Tür" value={speciesLabels[post.pet.species]} /> : null}
          {post.pet?.gender ? <MetaChip label="Cinsiyet" value={genderLabels[post.pet.gender]} /> : null}
          {post.pet?.size ? <MetaChip label="Boyut" value={sizeLabels[post.pet.size]} /> : null}
          {post.pet?.estimatedAgeMonths ? <MetaChip icon={<Calendar color={colors.amber} size={14} />} label="Yaş" value={`${post.pet.estimatedAgeMonths} ay`} /> : null}
          {post.pet?.breed ? <MetaChip label="Irk" value={post.pet.breed} /> : null}
          {post.pet?.color ? <MetaChip label="Renk" value={post.pet.color} /> : null}
          <MetaChip icon={<Syringe color={colors.success} size={14} />} label="Aşı" value={formatBoolean(post.pet?.isVaccinated)} highlight={post.pet?.isVaccinated} />
          <MetaChip icon={<Shield color={colors.blue} size={14} />} label="Kısır" value={formatBoolean(post.pet?.isNeutered)} highlight={post.pet?.isNeutered} />
        </View>
      </Section>

      {/* Health & Notes */}
      {(post.addressNote || post.pet?.healthSummary || post.pet?.vaccinationSummary || post.pet?.specialNeedsNote || post.pet?.temperament) ? (
        <Section title="Sağlık ve Notlar">
          {post.pet?.healthSummary ? <NoteCard icon={<Stethoscope color={colors.success} size={16} />} label="Sağlık Durumu" value={post.pet.healthSummary} /> : null}
          {post.pet?.vaccinationSummary ? <NoteCard icon={<Syringe color={colors.primary} size={16} />} label="Aşı Bilgisi" value={post.pet.vaccinationSummary} /> : null}
          {post.pet?.specialNeedsNote ? <NoteCard icon={<Heart color={colors.rose} size={16} />} label="Özel İhtiyaçlar" value={post.pet.specialNeedsNote} /> : null}
          {post.pet?.temperament ? <NoteCard icon={<User color={colors.amber} size={16} />} label="Karakter" value={post.pet.temperament} /> : null}
          {post.addressNote ? <NoteCard icon={<MapPin color={colors.teal} size={16} />} label="Konum Notu" value={post.addressNote} /> : null}
        </Section>
      ) : null}

      {/* Owner Section */}
      <View style={styles.ownerCard}>
        <LinearGradient colors={['#f97316', '#fb923c', '#f59e0b']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.ownerGradient}>
          <View style={styles.ownerInfo}>
            <View style={styles.ownerAvatar}>
              <Text style={styles.ownerAvatarText}>{ownerInitial || '?'}</Text>
            </View>
            <View style={styles.ownerText}>
              <Text style={styles.ownerName}>{post.owner?.fullName || 'İlan sahibi'}</Text>
              {post.owner?.email ? <Text style={styles.ownerEmail}>{post.owner.email}</Text> : null}
            </View>
          </View>
          {isOwner ? (
            <View style={styles.ownerBadgeWrap}>
              <View style={styles.ownerBadge}>
                <Text style={styles.ownerBadgeText}>Bu ilan sana ait</Text>
              </View>
            </View>
          ) : null}
        </LinearGradient>
        {!isOwner && !isAdmin ? (
          <View style={styles.ownerActions}>
            <Button title="Mesaj Gönder" icon={<MessageCircle color="#fff" size={18} />} onPress={startConversation} />
            <Button title="İlanı Şikayet Et" variant="ghost" icon={<AlertTriangle color={colors.primaryDark} size={18} />} onPress={() => setReportOpen(true)} />
          </View>
        ) : isAdmin ? (
          <View style={styles.ownerActions}>
            <Button title="Yönetim Paneline Dön" variant="secondary" onPress={() => router.push('/admin' as never)} />
          </View>
        ) : null}
      </View>

      {/* Admin section */}
      {isAdmin ? (
        <Section title="Yönetim">
          <Text style={styles.description}>Admin olarak ilanları ve şikayetleri yönetim panelinden denetleyebilirsin.</Text>
          <Button title="Yönetim Paneli" onPress={() => router.push('/admin' as never)} />
        </Section>
      ) : isOwner ? (
        <>
          {/* Owner Management */}
          <Section title="İlan Yönetimi">
            <Text style={styles.description}>İlanın son durumunu ve gelen başvuruları buradan yönetebilirsin.</Text>
            <Button
              title="İlanı Düzenle"
              variant="secondary"
              icon={<Pencil color={colors.primaryDark} size={18} />}
              onPress={() => router.push(`/listings/edit/${post.id}` as never)}
            />
            <View style={styles.actionRow}>
              <Button
                title="Sahiplendirildi"
                variant="secondary"
                loading={updatingStatus === 'ADOPTED'}
                disabled={!isActivePost || !!updatingStatus}
                onPress={() => confirmPostStatusUpdate('ADOPTED')}
              />
              <Button
                title="Kapat"
                variant="danger"
                loading={updatingStatus === 'CLOSED'}
                disabled={!isActivePost || !!updatingStatus}
                onPress={() => confirmPostStatusUpdate('CLOSED')}
              />
            </View>
          </Section>

          {/* Owner Requests */}
          <Section title={`Başvurular (${ownerRequests.length})`}>
            {ownerRequests.length === 0 ? (
              <Text style={styles.description}>Bu ilana henüz başvuru gelmedi.</Text>
            ) : (
              ownerRequests.map((request) => (
                <RequestReviewCard
                  key={request.id}
                  request={request}
                  reviewing={reviewingRequestId === request.id}
                  postActive={isActivePost}
                  onReview={confirmReviewRequest}
                />
              ))
            )}
          </Section>
        </>
      ) : (
        /* Adoption request section for other users */
        <Section title="Sahiplenme Başvurusu">
          {!isAuthenticated ? (
            <>
              <Text style={styles.description}>Başvuru yapmak için önce giriş yapmalısın.</Text>
              <Button title="Giriş Yap" onPress={() => router.push({ pathname: '/login', params: { redirectTo } })} />
            </>
          ) : myRequest ? (
            <MyRequestSummary request={myRequest} />
          ) : !isActivePost ? (
            <Text style={styles.description}>Bu ilan şu anda yeni başvuru kabul etmiyor.</Text>
          ) : (
            <>
              <Controller
                control={control}
                name="message"
                render={({ field: { onBlur, onChange, value } }) => (
                  <Field
                    label="Başvuru mesajı"
                    value={value}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    multiline
                    placeholder="Neden sahiplenmek istiyorsun? Yaşam koşullarını kısaca anlat."
                    error={errors.message?.message}
                  />
                )}
              />
              <Controller
                control={control}
                name="housingType"
                render={({ field: { onChange, value } }) => <ChoiceGroup value={value} options={housingTypeOptions} labels={housingTypeLabels} onChange={onChange} />}
              />
              <Controller
                control={control}
                name="contactPhone"
                render={({ field: { onBlur, onChange, value } }) => (
                  <Field
                    label="İletişim telefonu"
                    value={value}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    keyboardType="phone-pad"
                    placeholder={user?.contactPhone || 'Opsiyonel'}
                    error={errors.contactPhone?.message}
                  />
                )}
              />
              <Controller
                control={control}
                name="experienceWithPets"
                render={({ field: { onBlur, onChange, value } }) => (
                  <Field
                    label="Hayvan deneyimi"
                    value={value}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    multiline
                    placeholder="Daha önce hayvan baktıysan kısaca anlat."
                    error={errors.experienceWithPets?.message}
                  />
                )}
              />
              <Controller
                control={control}
                name="whyAdopt"
                render={({ field: { onBlur, onChange, value } }) => (
                  <Field
                    label="Neden sahiplenmek istiyorsun?"
                    value={value}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    multiline
                    placeholder="Bu dost için neden uygun bir yuva olduğunu anlat."
                    error={errors.whyAdopt?.message}
                  />
                )}
              />
              <Controller
                control={control}
                name="hasOtherPets"
                render={({ field: { onChange, value } }) => <ToggleRow label="Başka evcil hayvanım var" value={value} onChange={onChange} />}
              />
              <Controller
                control={control}
                name="hasChildren"
                render={({ field: { onChange, value } }) => <ToggleRow label="Çocuk bulunan bir evde yaşıyorum" value={value} onChange={onChange} />}
              />
              <Button title="Başvuruyu Gönder" loading={isSubmitting} icon={<Send color="#fff" size={18} />} onPress={submitRequest} />
            </>
          )}
        </Section>
      )}

      <ReportModal postId={post.id} visible={reportOpen} onClose={() => setReportOpen(false)} />
      </View>
    </ScrollView>
  );
}

/* ─── Sub-components ─── */

function GalleryImage({ imageUrl }: { imageUrl: string }) {
  const [failed, setFailed] = useState(false);
  const uri = failed ? null : buildImageUrl(imageUrl);

  if (!uri) return <PhotoPlaceholder />;

  return <Image source={{ uri }} style={styles.heroImage} onError={() => setFailed(true)} />;
}

function PhotoPlaceholder() {
  return (
    <LinearGradient colors={['#fff7ed', '#f1ece6']} style={styles.heroPlaceholder}>
      <Heart color="#c9bdb2" size={38} />
      <Text style={styles.placeholderText}>Görsel yok</Text>
    </LinearGradient>
  );
}

function MetaChip({ icon, label, value, highlight }: { icon?: React.ReactNode; label: string; value: string; highlight?: boolean | null }) {
  return (
    <View style={[styles.metaChip, highlight && styles.metaChipHighlight]}>
      {icon ? <View style={styles.metaChipIcon}>{icon}</View> : null}
      <View style={styles.metaChipText}>
        <Text style={styles.metaLabel}>{label}</Text>
        <Text style={[styles.metaValue, highlight && styles.metaValueHighlight]}>{value}</Text>
      </View>
    </View>
  );
}

function NoteCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <View style={styles.noteCard}>
      <View style={styles.noteHeader}>
        <View style={styles.noteIconWrap}>{icon}</View>
        <Text style={styles.noteLabel}>{label}</Text>
      </View>
      <Text style={styles.noteValue}>{value}</Text>
    </View>
  );
}

function formatBoolean(value?: boolean | null) {
  if (value == null) return '-';
  return value ? 'Evet' : 'Hayır';
}

function formatHousingType(value?: string | null) {
  if (!value) return '-';
  return housingTypeLabels[value as keyof typeof housingTypeLabels] || value;
}

function RequestReviewCard({
  request,
  reviewing,
  postActive,
  onReview,
}: {
  request: AdoptionRequest;
  reviewing: boolean;
  postActive: boolean;
  onReview: (requestId: string, status: Extract<RequestStatus, 'APPROVED' | 'REJECTED'>) => void;
}) {
  return (
    <View style={styles.requestCard}>
      <View style={styles.requestHeader}>
        <View style={styles.requestMain}>
          <View style={styles.requestAvatarRow}>
            <View style={styles.requestAvatar}>
              <Text style={styles.requestAvatarText}>{request.applicant?.fullName?.charAt(0).toUpperCase() || '?'}</Text>
            </View>
            <View style={styles.requestNameBlock}>
              <Text style={styles.requestUser}>{request.applicant?.fullName || 'Başvuran'}</Text>
              <Text style={styles.requestMeta}>{request.applicant?.email || '-'}</Text>
            </View>
          </View>
          {request.contactPhone || request.applicant?.contactPhone ? (
            <Text style={styles.requestMeta}>{request.contactPhone || request.applicant?.contactPhone}</Text>
          ) : null}
        </View>
        <Badge label={requestStatusLabels[request.status]} tone={getRequestStatusTone(request.status)} />
      </View>
      <RequestFact label="Mesaj" value={request.message} />
      <View style={styles.metaGrid}>
        <MetaChip label="Konut tipi" value={formatHousingType(request.housingType)} />
        <MetaChip label="Evcil hayvan" value={request.hasOtherPets ? 'Var' : 'Yok'} />
        <MetaChip label="Çocuk" value={request.hasChildren ? 'Var' : 'Yok'} />
        <MetaChip icon={<Calendar color={colors.amber} size={14} />} label="Tarih" value={formatDate(request.createdAt)} />
      </View>
      {request.experienceWithPets ? <RequestFact label="Deneyim" value={request.experienceWithPets} /> : null}
      {request.whyAdopt ? <RequestFact label="Sahiplenme nedeni" value={request.whyAdopt} /> : null}
      {request.statusHistory?.length ? <StatusHistory history={request.statusHistory} /> : null}
      {request.status === 'PENDING' && postActive ? (
        <View style={styles.actionRow}>
          <Button title="Onayla" loading={reviewing} disabled={reviewing} icon={<CheckCircle2 color="#fff" size={18} />} onPress={() => onReview(request.id, 'APPROVED')} />
          <Button title="Reddet" variant="danger" loading={reviewing} disabled={reviewing} icon={<XCircle color="#fff" size={18} />} onPress={() => onReview(request.id, 'REJECTED')} />
        </View>
      ) : null}
    </View>
  );
}

function MyRequestSummary({ request }: { request: AdoptionRequest }) {
  return (
    <>
      <Badge label={requestStatusLabels[request.status]} tone={getRequestStatusTone(request.status)} />
      <Text style={styles.description}>Bu ilana daha önce başvuru yaptın.</Text>
      <RequestFact label="Mesajın" value={request.message} />
      <View style={styles.metaGrid}>
        <MetaChip label="Konut tipi" value={formatHousingType(request.housingType)} />
        <MetaChip label="Evcil hayvan" value={request.hasOtherPets ? 'Var' : 'Yok'} />
        <MetaChip label="Çocuk" value={request.hasChildren ? 'Var' : 'Yok'} />
        <MetaChip label="Telefon" value={request.contactPhone || '-'} />
      </View>
      {request.statusHistory?.length ? <StatusHistory history={request.statusHistory} /> : null}
    </>
  );
}

function RequestFact({ label, value }: { label: string; value?: string | null }) {
  return (
    <View style={styles.factCard}>
      <Text style={styles.factLabel}>{label}</Text>
      <Text style={styles.factText}>{value || '-'}</Text>
    </View>
  );
}

function StatusHistory({ history }: { history: NonNullable<AdoptionRequest['statusHistory']> }) {
  return (
    <View style={styles.history}>
      <Text style={styles.historyTitle}>Durum geçmişi</Text>
      {history.map((item, index) => (
        <View key={item.id || `${item.newStatus}-${index}`} style={styles.historyRow}>
          <View style={styles.historyDot} />
          <Text style={styles.historyItem}>
            {requestStatusLabels[item.newStatus]} — {formatDate(item.changedAt)}
          </Text>
        </View>
      ))}
    </View>
  );
}

function ToggleRow({ label, value, onChange }: { label: string; value: boolean; onChange: (value: boolean) => void }) {
  return (
    <Pressable style={[styles.toggle, value && styles.toggleActive]} onPress={() => onChange(!value)}>
      <Text style={[styles.toggleText, value && styles.toggleTextActive]}>{label}</Text>
      <View style={[styles.togglePill, value && styles.togglePillActive]}>
        <Text style={[styles.togglePillText, value && styles.togglePillTextActive]}>{value ? 'Evet' : 'Hayır'}</Text>
      </View>
    </Pressable>
  );
}

function ChoiceGroup<T extends string>({ value, options, labels, onChange }: { value: T; options: readonly T[]; labels: Record<T, string>; onChange: (value: T) => void }) {
  return (
    <View style={styles.choiceWrap}>
      {options.map((option) => {
        const active = value === option;
        return (
          <Pressable key={option} style={[styles.choice, active && styles.choiceActive]} onPress={() => onChange(option)}>
            <Text style={[styles.choiceText, active && styles.choiceTextActive]}>{labels[option]}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function ReportModal({ postId, visible, onClose }: { postId: string; visible: boolean; onClose: () => void }) {
  const { showToast } = useToast();
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ReportFormValues>({
    defaultValues: reportDefaults,
    resolver: zodResolver(reportSchema),
  });

  const submit = handleSubmit(async (values) => {
    try {
      await api.post(`/reports/${postId}`, {
        reason: values.reason,
        description: emptyToUndefined(values.description),
      });
      reset(reportDefaults);
      onClose();
      showToast({ title: 'Şikayet alındı', description: 'Hassasiyetin için teşekkür ederiz.', tone: 'success' });
    } catch (error) {
      showToast({
        title: 'Şikayet gönderilemedi',
        description: getApiErrorMessage(error, 'Lütfen tekrar dene.'),
        tone: 'error',
      });
    }
  });

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.modalBackdrop}>
        <View style={styles.modalCard}>
          <View style={styles.modalHeader}>
            <View style={styles.modalTitleRow}>
              <View style={styles.modalIconWrap}>
                <AlertTriangle color={colors.danger} size={18} />
              </View>
              <Text style={styles.modalTitle}>İlanı Şikayet Et</Text>
            </View>
            <Pressable style={styles.closeButton} onPress={onClose}>
              <X color={colors.muted} size={20} />
            </Pressable>
          </View>
          <Controller
            control={control}
            name="reason"
            render={({ field: { onChange, value } }) => <ChoiceGroup value={value} options={reportReasons} labels={reportReasonLabels} onChange={onChange} />}
          />
          <Controller
            control={control}
            name="description"
            render={({ field: { onBlur, onChange, value } }) => (
              <Field
                label="Açıklama"
                value={value}
                onBlur={onBlur}
                onChangeText={onChange}
                multiline
                placeholder="İstersen detay ekleyebilirsin."
                error={errors.description?.message}
              />
            )}
          />
          <Button title="Şikayeti Gönder" variant="danger" loading={isSubmitting} onPress={submit} />
        </View>
      </View>
    </Modal>
  );
}

/* ─── Helpers ─── */

function getRequestStatusTone(status: RequestStatus) {
  if (status === 'APPROVED') return 'green' as const;
  if (status === 'REJECTED' || status === 'CANCELLED') return 'red' as const;
  return 'orange' as const;
}

function getPostStatusTone(status: PostStatus) {
  if (status === 'ACTIVE') return 'green' as const;
  if (status === 'ADOPTED') return 'blue' as const;
  if (status === 'CLOSED') return 'neutral' as const;
  return 'orange' as const;
}

/* ─── Styles ─── */

const styles = StyleSheet.create({
  container: {},
  contentBody: { gap: 16, paddingHorizontal: 16, paddingTop: 16 },

  /* ── Hero Image Gallery ── */
  heroWrap: {
    backgroundColor: '#efe7df',
    height: IMAGE_HEIGHT,
    overflow: 'hidden',
    position: 'relative',
  },
  heroImage: {
    height: IMAGE_HEIGHT,
    width: SCREEN_WIDTH,
  },
  heroPlaceholder: {
    alignItems: 'center',
    gap: 10,
    height: IMAGE_HEIGHT,
    justifyContent: 'center',
    width: SCREEN_WIDTH,
  },
  placeholderText: { color: '#a79d94', fontSize: 14, fontWeight: '800' },
  heroOverlay: {
    bottom: 0,
    height: IMAGE_HEIGHT * 0.55,
    left: 0,
    position: 'absolute',
    right: 0,
  },
  heroBadges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    left: 16,
    position: 'absolute',
    top: 16,
  },
  heroFavorite: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderRadius: 999,
    height: 46,
    justifyContent: 'center',
    position: 'absolute',
    right: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    top: 16,
    width: 46,
    elevation: 4,
  },
  heroFavoriteActive: { backgroundColor: colors.danger },
  heroDots: {
    bottom: 62,
    flexDirection: 'row',
    gap: 7,
    justifyContent: 'center',
    left: 0,
    position: 'absolute',
    right: 0,
  },
  heroDot: {
    backgroundColor: 'rgba(255,255,255,0.45)',
    borderRadius: 999,
    height: 7,
    width: 7,
  },
  heroDotActive: {
    backgroundColor: '#fff',
    width: 22,
  },
  heroBottom: {
    bottom: 0,
    gap: 8,
    left: 0,
    padding: 16,
    position: 'absolute',
    right: 0,
  },
  heroTitle: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '900',
    lineHeight: 30,
    textShadowColor: 'rgba(0,0,0,0.25)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  heroMeta: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
  },
  heroMetaItem: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 5,
  },
  heroMetaText: {
    color: 'rgba(255,255,255,0.92)',
    fontSize: 13,
    fontWeight: '800',
  },
  heroGlassBadge: {
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderColor: 'rgba(255,255,255,0.3)',
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  heroGlassText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '900',
  },

  /* ── Content ── */
  description: { color: colors.muted, fontSize: 15, lineHeight: 23 },
  metaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  metaChip: {
    alignItems: 'center',
    backgroundColor: '#fbf7f3',
    borderColor: colors.line,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 8,
    minWidth: '47%',
    padding: 12,
  },
  metaChipHighlight: {
    backgroundColor: '#e9f8f1',
    borderColor: '#bbf7d0',
  },
  metaChipIcon: {
    alignItems: 'center',
    backgroundColor: 'rgba(249,115,22,0.08)',
    borderRadius: 10,
    height: 30,
    justifyContent: 'center',
    width: 30,
  },
  metaChipText: { flex: 1, gap: 2 },
  metaLabel: { color: colors.muted, fontSize: 11, fontWeight: '800' },
  metaValue: { color: colors.ink, fontSize: 14, fontWeight: '900' },
  metaValueHighlight: { color: colors.success },

  /* ── Note Cards ── */
  noteCard: {
    backgroundColor: '#fbf7f3',
    borderColor: colors.line,
    borderRadius: 16,
    borderWidth: 1,
    gap: 8,
    padding: 14,
  },
  noteHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  noteIconWrap: {
    alignItems: 'center',
    backgroundColor: 'rgba(249,115,22,0.08)',
    borderRadius: 10,
    height: 32,
    justifyContent: 'center',
    width: 32,
  },
  noteLabel: { color: colors.ink, fontSize: 13, fontWeight: '900' },
  noteValue: { color: colors.muted, fontSize: 14, fontWeight: '700', lineHeight: 21 },

  /* ── Owner Card ── */
  ownerCard: {
    borderColor: 'rgba(255,210,184,0.7)',
    borderRadius: 22,
    borderWidth: 1,

    overflow: 'hidden',
    shadowColor: '#f97316',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 18,
    elevation: 4,
  },
  ownerGradient: {
    padding: 18,
  },
  ownerInfo: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 14,
  },
  ownerAvatar: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderColor: 'rgba(255,255,255,0.4)',
    borderRadius: 999,
    borderWidth: 2,
    height: 56,
    justifyContent: 'center',
    width: 56,
  },
  ownerAvatarText: { color: '#fff', fontSize: 22, fontWeight: '900' },
  ownerText: { flex: 1, gap: 3 },
  ownerName: { color: '#fff', fontSize: 18, fontWeight: '900' },
  ownerEmail: { color: 'rgba(255,255,255,0.82)', fontSize: 13, fontWeight: '700' },
  ownerBadgeWrap: { marginTop: 12 },
  ownerBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderColor: 'rgba(255,255,255,0.4)',
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  ownerBadgeText: { color: '#fff', fontSize: 12, fontWeight: '900' },
  ownerActions: {
    backgroundColor: colors.surface,
    gap: 10,
    padding: 16,
  },

  /* ── Request Card ── */
  requestCard: {
    backgroundColor: '#fbf7f3',
    borderColor: colors.line,
    borderRadius: 18,
    borderWidth: 1,
    gap: 12,
    padding: 14,
  },
  requestHeader: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
  },
  requestMain: { flex: 1, gap: 4 },
  requestAvatarRow: { alignItems: 'center', flexDirection: 'row', gap: 10 },
  requestAvatar: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 999,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  requestAvatarText: { color: '#fff', fontSize: 14, fontWeight: '900' },
  requestNameBlock: { flex: 1, gap: 2 },
  requestUser: { color: colors.ink, fontSize: 16, fontWeight: '900' },
  requestMeta: { color: colors.muted, fontSize: 12, fontWeight: '700' },

  /* ── Fact Card ── */
  factCard: {
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderRadius: 16,
    borderWidth: 1,
    gap: 6,
    padding: 14,
  },
  factLabel: { color: colors.muted, fontSize: 12, fontWeight: '900' },
  factText: { color: colors.ink, fontSize: 14, fontWeight: '700', lineHeight: 21 },

  /* ── Status History ── */
  history: {
    borderColor: colors.line,
    borderLeftWidth: 2,
    gap: 8,
    marginLeft: 6,
    paddingLeft: 14,
  },
  historyTitle: { color: colors.ink, fontSize: 13, fontWeight: '900' },
  historyRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  historyDot: {
    backgroundColor: colors.primary,
    borderRadius: 999,
    height: 8,
    left: -19,
    position: 'absolute',
    width: 8,
  },
  historyItem: { color: colors.muted, fontSize: 12, fontWeight: '700' },

  /* ── Toggles & Choices ── */
  actionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  toggle: {
    alignItems: 'center',
    backgroundColor: '#fbf7f3',
    borderColor: colors.line,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'space-between',
    padding: 14,
  },
  toggleActive: { backgroundColor: '#fff1e6', borderColor: colors.lineStrong },
  toggleText: { color: colors.muted, flex: 1, fontSize: 14, fontWeight: '800' },
  toggleTextActive: { color: colors.ink },
  togglePill: {
    backgroundColor: '#f1ece6',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  togglePillActive: { backgroundColor: colors.primary },
  togglePillText: { color: colors.muted, fontSize: 12, fontWeight: '900' },
  togglePillTextActive: { color: '#fff' },
  choiceWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  choice: {
    backgroundColor: '#fbf7f3',
    borderColor: colors.line,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  choiceActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  choiceText: { color: colors.muted, fontSize: 13, fontWeight: '900' },
  choiceTextActive: { color: '#fff' },

  /* ── Modal ── */
  modalBackdrop: {
    backgroundColor: 'rgba(0,0,0,0.4)',
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: colors.surface,
    borderColor: 'rgba(255,210,184,0.7)',
    borderRadius: 24,
    borderWidth: 1,
    gap: 14,
    padding: 20,
    shadowColor: '#f97316',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 8,
  },
  modalHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  modalTitleRow: { alignItems: 'center', flexDirection: 'row', gap: 10 },
  modalIconWrap: {
    alignItems: 'center',
    backgroundColor: '#fee2e2',
    borderRadius: 12,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  modalTitle: { color: colors.ink, fontSize: 18, fontWeight: '900' },
  closeButton: {
    alignItems: 'center',
    backgroundColor: '#fbf7f3',
    borderRadius: 12,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
});
