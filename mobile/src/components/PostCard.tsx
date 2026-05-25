import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Heart, Image as ImageIcon, MapPin, Timer } from 'lucide-react-native';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Badge, colors } from '@/components/Design';
import { buildImageUrl } from '@/lib/config';
import { formatTimeAgo, postTypeLabels, speciesLabels } from '@/lib/labels';
import { PetPost } from '@/types';

interface PostCardProps {
  post: PetPost;
  isFavorite?: boolean;
  onPress: () => void;
  onToggleFavorite?: () => void;
}

export function PostCard({ post, isFavorite, onPress, onToggleFavorite }: PostCardProps) {
  const [imageFailed, setImageFailed] = React.useState(false);
  const primaryImage = post.images?.find((image) => image.isPrimary) || post.images?.[0];
  const imageUrl = imageFailed ? null : buildImageUrl(primaryImage?.imageUrl);
  const species = post.pet?.species ? speciesLabels[post.pet.species] : 'Dost';
  const ageLabel = getAgeLabel(post.pet?.estimatedAgeMonths);
  const ownerInitial = post.owner?.fullName?.charAt(0).toUpperCase();

  React.useEffect(() => {
    setImageFailed(false);
  }, [primaryImage?.imageUrl]);

  return (
    <View style={styles.card}>
      <Pressable style={({ pressed }) => pressed && styles.pressed} onPress={onPress}>
        <View style={styles.imageWrap}>
          {imageUrl ? (
            <Image source={{ uri: imageUrl }} style={styles.image} onError={() => setImageFailed(true)} />
          ) : (
            <LinearGradient colors={['#fff7ed', '#f1ece6']} style={styles.placeholder}>
              <ImageIcon color="#c9bdb2" size={34} />
              <Text style={styles.placeholderText}>Görsel yok</Text>
            </LinearGradient>
          )}
          <LinearGradient colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.54)']} style={styles.imageOverlay} />
          <View style={styles.badgeWrap}>
            <Badge label={postTypeLabels[post.postType] || 'İlan'} tone="orange" />
            {post.isUrgent ? <Badge label="Acil" tone="red" /> : null}
          </View>
          <View style={styles.bottomBadges}>
            <View style={styles.glassBadge}>
              <Text style={styles.glassBadgeText}>{species}</Text>
            </View>
            {ageLabel ? (
              <View style={styles.glassBadge}>
                <Text style={styles.glassBadgeText}>{ageLabel}</Text>
              </View>
            ) : null}
          </View>
          <View style={styles.timeBadge}>
            <Timer color="#fff" size={12} />
            <Text style={styles.timeText}>{formatTimeAgo(post.createdAt)}</Text>
          </View>
        </View>

        <View style={styles.body}>
          <Text numberOfLines={2} style={styles.title}>
            {post.title}
          </Text>
          <Text numberOfLines={2} style={styles.description}>
            {post.description}
          </Text>
          <View style={styles.footer}>
            <View style={styles.location}>
              <MapPin color={colors.primary} size={15} />
              <Text numberOfLines={1} style={styles.meta}>
                {typeof post.city === 'object' && post.city ? (post.city as any).name : (post.city || 'Bilinmiyor')}
              </Text>
            </View>
            {post.owner ? (
              <View style={styles.owner}>
                <View style={styles.ownerAvatar}>
                  <Text style={styles.ownerInitial}>{ownerInitial || '?'}</Text>
                </View>
                <Text numberOfLines={1} style={styles.ownerName}>{post.owner.fullName}</Text>
              </View>
            ) : (
              <Text style={styles.metaStrong}>{species}</Text>
            )}
          </View>
        </View>
      </Pressable>
      {onToggleFavorite ? (
        <Pressable style={[styles.favorite, isFavorite && styles.favoriteActive]} onPress={onToggleFavorite} hitSlop={8}>
          <Heart color={isFavorite ? '#fff' : colors.danger} fill={isFavorite ? '#fff' : 'transparent'} size={20} />
        </Pressable>
      ) : null}
    </View>
  );
}

function getAgeLabel(months?: number | null) {
  if (!months) return null;
  if (months <= 3) return 'Bebek';
  if (months <= 12) return 'Genç';
  if (months <= 48) return 'Yetişkin';
  return 'Yaşlı';
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'rgba(255,255,255,0.94)',
    borderColor: 'rgba(255,210,184,0.78)',
    borderRadius: 24,
    borderWidth: 1,
    marginBottom: 18,
    overflow: 'hidden',
    shadowColor: '#f97316',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.1,
    shadowRadius: 22,
    elevation: 4,
  },
  pressed: { opacity: 0.92, transform: [{ scale: 0.995 }] },
  imageWrap: {
    backgroundColor: '#efe7df',
    height: 230,
    position: 'relative',
  },
  image: { height: '100%', width: '100%' },
  imageOverlay: {
    bottom: 0,
    height: 120,
    left: 0,
    position: 'absolute',
    right: 0,
  },
  placeholder: {
    alignItems: 'center',
    flex: 1,
    gap: 8,
    justifyContent: 'center',
  },
  placeholderText: { color: '#a79d94', fontWeight: '800' },
  badgeWrap: {
    gap: 8,
    left: 12,
    position: 'absolute',
    top: 12,
  },
  favorite: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderRadius: 999,
    height: 42,
    justifyContent: 'center',
    position: 'absolute',
    right: 12,
    top: 12,
    width: 42,
    zIndex: 2,
  },
  favoriteActive: { backgroundColor: colors.danger },
  bottomBadges: {
    bottom: 12,
    flexDirection: 'row',
    gap: 7,
    left: 12,
    position: 'absolute',
  },
  glassBadge: {
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  glassBadgeText: { color: colors.ink, fontSize: 12, fontWeight: '900' },
  timeBadge: {
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.46)',
    borderRadius: 12,
    bottom: 12,
    flexDirection: 'row',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 6,
    position: 'absolute',
    right: 12,
  },
  timeText: { color: '#fff', fontSize: 11, fontWeight: '800' },
  body: { gap: 9, padding: 16 },
  title: { color: colors.ink, fontSize: 18, fontWeight: '900', lineHeight: 23 },
  description: { color: colors.muted, fontSize: 14, lineHeight: 21 },
  footer: {
    alignItems: 'center',
    borderTopColor: '#f5e7dc',
    borderTopWidth: 1,
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'space-between',
    paddingTop: 12,
  },
  location: { alignItems: 'center', flex: 1, flexDirection: 'row', gap: 5 },
  meta: { color: colors.muted, flex: 1, fontSize: 13, fontWeight: '800' },
  metaStrong: { color: colors.ink, fontSize: 13, fontWeight: '900' },
  owner: { alignItems: 'center', flexDirection: 'row', gap: 6, maxWidth: '48%' },
  ownerAvatar: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 999,
    height: 26,
    justifyContent: 'center',
    width: 26,
  },
  ownerInitial: { color: '#fff', fontSize: 11, fontWeight: '900' },
  ownerName: { color: colors.muted, flexShrink: 1, fontSize: 12, fontWeight: '800' },
});
