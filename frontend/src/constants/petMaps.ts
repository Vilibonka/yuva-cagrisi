/**
 * Shared mapping constants for pet-related enums.
 * Single source of truth – used across PostDetails, PostCard, AnimalInfoCard, etc.
 */

export const speciesMap: Record<string, string> = {
  DOG: '🐕 Köpek',
  CAT: '🐈 Kedi',
  BIRD: '🐦 Kuş',
  RABBIT: '🐇 Tavşan',
  OTHER: '🐾 Diğer',
};

export const speciesEmojis: Record<string, string> = {
  DOG: '🐕',
  CAT: '🐈',
  BIRD: '🐦',
  RABBIT: '🐇',
  OTHER: '🐾',
};

export const speciesLabels: Record<string, string> = {
  DOG: 'Köpek',
  CAT: 'Kedi',
  BIRD: 'Kuş',
  RABBIT: 'Tavşan',
  OTHER: 'Diğer',
};

export const genderMap: Record<string, string> = {
  MALE: 'Erkek',
  FEMALE: 'Dişi',
};

export const sizeMap: Record<string, string> = {
  SMALL: 'Küçük',
  MEDIUM: 'Orta',
  LARGE: 'Büyük',
};

export const housingTypeMap: Record<string, string> = {
  DETACHED: 'Müstakil',
  APARTMENT: 'Apartman',
  OTHER: 'Diğer',
};

export const statusLabel: Record<string, string> = {
  ACTIVE: 'Aktif',
  ADOPTED: 'Sahiplendirildi',
  CLOSED: 'Kapatıldı',
};

export const postTypeLabels: Record<string, { label: string; color: string }> = {
  FOUND_STRAY: { label: 'Sokakta Bulunan', color: 'bg-sky-500' },
  REHOME_OWNED_PET: { label: 'Sahiplendirme', color: 'bg-amber-500' },
  TEMP_HOME_NEEDED: { label: 'Geçici Yuva', color: 'bg-violet-500' },
};

/**
 * Returns a human-readable age group string from estimated months.
 */
export function getAgeGroup(months?: number): string {
  if (months === undefined || months === null) return 'Bilinmiyor';
  if (months <= 3) return 'Bebek';
  if (months <= 12) return 'Genç';
  if (months <= 48) return 'Yetişkin';
  return 'Yaşlı';
}
