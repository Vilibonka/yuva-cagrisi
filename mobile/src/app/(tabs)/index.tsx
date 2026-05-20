import { LinearGradient } from 'expo-linear-gradient';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { LayoutDashboard, LogIn, MessageSquare, Plus, Search, SlidersHorizontal, User, X } from 'lucide-react-native';

import { CitySelect } from '@/components/CitySelect';
import { Button, EmptyState, ErrorState, SkeletonList, colors, useToast } from '@/components/Design';
import { PostCard } from '@/components/PostCard';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import { getApiErrorMessage } from '@/lib/errors';
import { genderLabels, sizeLabels, speciesLabels } from '@/lib/labels';
import { AnimalSize, Gender, PaginatedResponse, PetPost, SavedPost, Species } from '@/types';

const PAGE_SIZE = 12;

const speciesOptions: { value: Species | ''; label: string }[] = [
  { value: '', label: 'Tümü' },
  { value: 'DOG', label: speciesLabels.DOG },
  { value: 'CAT', label: speciesLabels.CAT },
  { value: 'BIRD', label: speciesLabels.BIRD },
  { value: 'RABBIT', label: speciesLabels.RABBIT },
  { value: 'OTHER', label: speciesLabels.OTHER },
];

const genderOptions: { value: Gender | ''; label: string }[] = [
  { value: '', label: 'Tümü' },
  { value: 'MALE', label: genderLabels.MALE },
  { value: 'FEMALE', label: genderLabels.FEMALE },
  { value: 'UNKNOWN', label: genderLabels.UNKNOWN },
];

const sizeOptions: { value: AnimalSize | ''; label: string }[] = [
  { value: '', label: 'Tümü' },
  { value: 'SMALL', label: sizeLabels.SMALL },
  { value: 'MEDIUM', label: sizeLabels.MEDIUM },
  { value: 'LARGE', label: sizeLabels.LARGE },
];

export default function HomeScreen() {
  const { isAuthenticated, user, isLoading: authLoading } = useAuth();
  const { showToast } = useToast();
  const [posts, setPosts] = useState<PetPost[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [total, setTotal] = useState(0);
  const [city, setCity] = useState('');
  const [species, setSpecies] = useState<Species | ''>('');
  const [gender, setGender] = useState<Gender | ''>('');
  const [size, setSize] = useState<AnimalSize | ''>('');
  const [search, setSearch] = useState('');
  const isAdmin = user?.role === 'ADMIN';

  const query = useMemo(() => {
    const params = new URLSearchParams();
    if (city.trim()) params.append('city', city.trim());
    if (species) params.append('species', species);
    if (gender) params.append('gender', gender);
    if (size) params.append('size', size);
    if (search.trim()) params.append('q', search.trim());
    return params.toString();
  }, [city, gender, search, size, species]);

  const activeFilterCount = [city, species, gender, size, search.trim()].filter(Boolean).length;

  const loadPosts = useCallback(
    async (nextPage = 1, append = false) => {
      const params = new URLSearchParams(query);
      params.set('page', String(nextPage));
      params.set('limit', String(PAGE_SIZE));

      const { data } = await api.get<PetPost[] | PaginatedResponse<PetPost>>(`/pet-posts?${params.toString()}`);
      const nextPosts = Array.isArray(data) ? data : data.data;
      const nextMeta = Array.isArray(data) ? null : data.meta;

      setPosts((current) => (append ? mergePosts(current, nextPosts) : nextPosts));
      setPage(nextMeta?.page || nextPage);
      setHasNextPage(nextMeta?.hasNextPage || false);
      setTotal(nextMeta?.total ?? nextPosts.length);
    },
    [query],
  );

  const loadFavorites = useCallback(async () => {
    if (!isAuthenticated) {
      setFavoriteIds(new Set());
      return;
    }

    const { data } = await api.get<SavedPost[]>('/users/me/saved-posts');
    setFavoriteIds(new Set(data.map((item) => item.postId)));
  }, [isAuthenticated]);

  const loadScreen = useCallback(
    async ({ withLoading = false }: { withLoading?: boolean } = {}) => {
      if (withLoading) setLoading(true);
      setLoadError(null);
      try {
        await Promise.all([loadPosts(1, false), loadFavorites()]);
      } catch (error) {
        setLoadError(getApiErrorMessage(error, 'İlanlar yüklenemedi. Lütfen tekrar dene.'));
      } finally {
        if (withLoading) setLoading(false);
      }
    },
    [loadFavorites, loadPosts],
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadScreen({ withLoading: true });
    }, search.trim() ? 300 : 0);
    return () => clearTimeout(timer);
  }, [loadScreen, search]);

  const refresh = async () => {
    setRefreshing(true);
    await loadScreen();
    setRefreshing(false);
  };

  const loadMore = async () => {
    if (loading || loadingMore || refreshing || !hasNextPage) return;

    setLoadingMore(true);
    try {
      await loadPosts(page + 1, true);
    } catch (error) {
      showToast({
        title: 'İlanlar yüklenemedi',
        description: getApiErrorMessage(error, 'Daha fazla ilan yüklenemedi. Lütfen tekrar dene.'),
        tone: 'error',
      });
    } finally {
      setLoadingMore(false);
    }
  };

  const toggleFavorite = async (postId: string) => {
    if (!isAuthenticated) {
      router.push({ pathname: '/login', params: { redirectTo: '/' } });
      return;
    }

    try {
      const { data } = await api.post(`/users/me/saved-posts/${postId}`);
      setFavoriteIds((current) => {
        const next = new Set(current);
        if (data.saved) next.add(postId);
        else next.delete(postId);
        return next;
      });
    } catch (error) {
      showToast({
        title: 'Favori güncellenemedi',
        description: getApiErrorMessage(error, 'Lütfen tekrar dene.'),
        tone: 'error',
      });
    }
  };

  const clearFilters = () => {
    setCity('');
    setSpecies('');
    setGender('');
    setSize('');
    setSearch('');
  };

  if (authLoading || loading) {
    return <SkeletonList variant="post" count={3} withHeader />;
  }

  if (loadError) {
    return <ErrorState title="İlanlar yüklenemedi" description={loadError} onRetry={() => loadScreen({ withLoading: true })} />;
  }

  return (
    <FlatList
      data={posts}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.list}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.primary} />}
      ListHeaderComponent={
        <View style={styles.header}>
          <LinearGradient colors={['#fff7ed', '#fff1e6', '#ffffff']} style={styles.hero}>
            <View style={styles.eyebrow}>
              <Text style={styles.eyebrowText}>Sahiplendirme İlanları</Text>
            </View>
            <Text style={styles.title}>
              Yuva Arayan <Text style={styles.titleAccent}>Canlar</Text>
            </Text>
            <Text style={styles.subtitle}>Sevgi dolu bir yuvaya kavuşmayı bekleyen dostlarımızı keşfet.</Text>
            <View style={styles.statsRow}>
              <MiniStat label={`${total || posts.length} ilan`} />
              <MiniStat label="Güvenli süreç" />
              <MiniStat label="Mutlu yuvalar" />
            </View>
          </LinearGradient>

          <View style={styles.actions}>
            {isAuthenticated ? (
              isAdmin ? (
                <Button title="Yönetim Paneli" icon={<LayoutDashboard color="#fff" size={18} />} onPress={() => router.push('/admin' as never)} />
              ) : (
                <>
                  <Button title="İlan Ver" icon={<Plus color="#fff" size={18} />} onPress={() => router.push('/create')} />
                  <Pressable style={styles.iconButton} onPress={() => router.push('/messages')}>
                    <MessageSquare color={colors.primaryDark} size={21} />
                  </Pressable>
                  <Pressable style={styles.iconButton} onPress={() => router.push('/profile')}>
                    <User color={colors.primaryDark} size={21} />
                  </Pressable>
                </>
              )
            ) : (
              <>
                <Button title="Giriş Yap" icon={<LogIn color="#fff" size={18} />} onPress={() => router.push({ pathname: '/login', params: { redirectTo: '/' } })} />
                <Button title="Kayıt Ol" variant="secondary" onPress={() => router.push({ pathname: '/register', params: { redirectTo: '/' } })} />
              </>
            )}
          </View>

          {isAuthenticated ? <Text style={styles.welcome}>Merhaba, {user?.fullName?.split(' ')[0]}</Text> : null}

          <View style={styles.filterCard}>
            <View style={styles.filterTop}>
              <View style={styles.filterTitleRow}>
                <SlidersHorizontal color={colors.primaryDark} size={18} />
                <Text style={styles.filterTitle}>Filtreler</Text>
                {activeFilterCount > 0 ? <Text style={styles.filterCount}>{activeFilterCount}</Text> : null}
              </View>
              {activeFilterCount > 0 ? (
                <Pressable style={styles.clearButton} onPress={clearFilters}>
                  <X color={colors.danger} size={15} />
                  <Text style={styles.clearText}>Temizle</Text>
                </Pressable>
              ) : null}
            </View>

            <SearchInput value={search} onChange={setSearch} />

            <CitySelect label="Şehir" value={city} onChange={setCity} allowEmpty emptyLabel="Tüm şehirler" placeholder="Şehre göre filtrele" />

            <FilterRow title="Tür" data={speciesOptions} value={species} onChange={setSpecies} />
            <FilterRow title="Cinsiyet" data={genderOptions} value={gender} onChange={setGender} />
            <FilterRow title="Boyut" data={sizeOptions} value={size} onChange={setSize} />

            <Text style={styles.resultText}>{loading ? 'Yükleniyor...' : `${total || posts.length} ilan bulundu`}</Text>
          </View>
        </View>
      }
      ListEmptyComponent={<EmptyState title="İlan bulunamadı" description="Filtreleri değiştirerek veya temizleyerek tekrar deneyebilirsin." />}
      ListFooterComponent={
        loadingMore ? (
          <ActivityIndicator color={colors.primary} style={styles.footerLoader} />
        ) : !hasNextPage && posts.length > 0 ? (
          <Text style={styles.endText}>Tüm ilanlar bu kadar. Aradığını bulamadıysan filtreleri değiştirmeyi dene.</Text>
        ) : null
      }
      onEndReached={loadMore}
      onEndReachedThreshold={0.35}
      renderItem={({ item }) => (
        <PostCard
          post={item}
          isFavorite={favoriteIds.has(item.id)}
          onPress={() => router.push({ pathname: '/post/[id]', params: { id: item.id } })}
          onToggleFavorite={() => toggleFavorite(item.id)}
        />
      )}
    />
  );
}

function SearchInput({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <View style={styles.realSearchWrap}>
      <Search color={colors.subtle} size={18} />
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder="İlan, tür veya açıklama ara"
        placeholderTextColor={colors.subtle}
        style={styles.searchInput}
        autoCapitalize="none"
        returnKeyType="search"
      />
    </View>
  );
}

function FilterRow<T extends string>({
  title,
  data,
  value,
  onChange,
}: {
  title: string;
  data: { value: T | ''; label: string }[];
  value: T | '';
  onChange: (value: T | '') => void;
}) {
  return (
    <View style={styles.filterGroup}>
      <Text style={styles.filterGroupTitle}>{title}</Text>
      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        data={data}
        keyExtractor={(item) => item.value || `${title}-all`}
        contentContainerStyle={styles.filters}
        renderItem={({ item }) => {
          const active = item.value === value;
          return (
            <Pressable style={[styles.filterChip, active && styles.filterChipActive]} onPress={() => onChange(item.value)}>
              <Text style={[styles.filterText, active && styles.filterTextActive]}>{item.label}</Text>
            </Pressable>
          );
        }}
      />
    </View>
  );
}

function MiniStat({ label }: { label: string }) {
  return (
    <View style={styles.miniStat}>
      <Text style={styles.miniStatText}>{label}</Text>
    </View>
  );
}

function mergePosts(current: PetPost[], nextPosts: PetPost[]) {
  const seen = new Set(current.map((post) => post.id));
  return [...current, ...nextPosts.filter((post) => !seen.has(post.id))];
}

const styles = StyleSheet.create({
  list: { padding: 16, paddingBottom: 32 },
  header: { gap: 16, marginBottom: 16 },
  hero: {
    borderColor: 'rgba(255,210,184,0.8)',
    borderRadius: 28,
    borderWidth: 1,
    overflow: 'hidden',
    padding: 20,
  },
  eyebrow: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.86)',
    borderColor: colors.lineStrong,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  eyebrowText: { color: colors.primaryDark, fontSize: 12, fontWeight: '900' },
  title: { color: colors.ink, fontSize: 36, fontWeight: '900', lineHeight: 42, marginTop: 16 },
  titleAccent: { color: colors.primary },
  subtitle: { color: colors.muted, fontSize: 15, lineHeight: 22, marginTop: 8 },
  statsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16 },
  miniStat: {
    backgroundColor: 'rgba(255,255,255,0.84)',
    borderColor: colors.line,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },
  miniStatText: { color: colors.muted, fontSize: 12, fontWeight: '900' },
  actions: { alignItems: 'center', flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  iconButton: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderColor: colors.lineStrong,
    borderRadius: 16,
    borderWidth: 1,
    height: 50,
    justifyContent: 'center',
    width: 50,
  },
  welcome: { color: colors.muted, fontSize: 13, fontWeight: '900' },
  filterCard: {
    backgroundColor: 'rgba(255,255,255,0.94)',
    borderColor: 'rgba(255,210,184,0.75)',
    borderRadius: 24,
    borderWidth: 1,
    gap: 13,
    padding: 16,
    shadowColor: '#f97316',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 3,
  },
  filterTop: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  filterTitleRow: { alignItems: 'center', flexDirection: 'row', gap: 8 },
  filterTitle: { color: colors.ink, fontSize: 16, fontWeight: '900' },
  filterCount: {
    backgroundColor: colors.primary,
    borderRadius: 999,
    color: '#fff',
    fontSize: 11,
    fontWeight: '900',
    minWidth: 21,
    overflow: 'hidden',
    paddingHorizontal: 7,
    paddingVertical: 2,
    textAlign: 'center',
  },
  clearButton: { alignItems: 'center', flexDirection: 'row', gap: 5, padding: 6 },
  clearText: { color: colors.danger, fontSize: 12, fontWeight: '900' },
  realSearchWrap: {
    alignItems: 'center',
    backgroundColor: colors.surfaceSoft,
    borderColor: colors.line,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 10,
    minHeight: 52,
    paddingHorizontal: 14,
  },
  searchInput: { color: colors.ink, flex: 1, fontSize: 15, fontWeight: '700', minHeight: 52 },
  filterGroup: { gap: 8 },
  filterGroupTitle: { color: colors.muted, fontSize: 12, fontWeight: '900', textTransform: 'uppercase' },
  filters: { gap: 8, paddingRight: 16 },
  filterChip: {
    backgroundColor: colors.surfaceSoft,
    borderColor: colors.line,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  filterChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  filterText: { color: colors.muted, fontWeight: '900' },
  filterTextActive: { color: '#fff' },
  resultText: { color: colors.muted, fontSize: 13, fontWeight: '900' },
  footerLoader: { paddingVertical: 20 },
  endText: {
    backgroundColor: 'rgba(255,255,255,0.82)',
    borderColor: colors.line,
    borderRadius: 16,
    borderWidth: 1,
    color: colors.muted,
    fontSize: 13,
    fontWeight: '800',
    lineHeight: 19,
    marginTop: 4,
    overflow: 'hidden',
    padding: 14,
    textAlign: 'center',
  },
});
