export const SPECIES_MAP: Record<string, string> = {
  DOG: '🐕 Köpek',
  CAT: '🐈 Kedi',
  BIRD: '🐦 Kuş',
  RABBIT: '🐇 Tavşan',
  OTHER: '🐾 Diğer',
} as const;

export const GENDER_MAP: Record<string, string> = {
  MALE: 'Erkek',
  FEMALE: 'Dişi',
} as const;

export const SIZE_MAP: Record<string, string> = {
  SMALL: 'Küçük',
  MEDIUM: 'Orta',
  LARGE: 'Büyük',
} as const;

export const HOUSING_TYPE_MAP: Record<string, string> = {
  DETACHED: 'Müstakil',
  APARTMENT: 'Apartman',
  OTHER: 'Diğer',
} as const;

export const STATUS_LABEL: Record<string, string> = {
  ACTIVE: 'Aktif',
  ADOPTED: 'Sahiplendirildi',
  CLOSED: 'Kapatıldı',
} as const;

export const STATUS_COLOR: Record<string, string> = {
  ACTIVE: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  ADOPTED: 'bg-blue-50 text-blue-700 ring-blue-200',
  CLOSED: 'bg-gray-100 text-gray-600 ring-gray-200',
} as const;
