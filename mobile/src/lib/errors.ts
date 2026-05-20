import { isAxiosError } from 'axios';

type ApiErrorBody = {
  message?: string | string[];
  error?: string;
};

function normalizeMessage(message: unknown) {
  if (Array.isArray(message)) {
    const messages = message.filter((item): item is string => typeof item === 'string' && item.trim().length > 0);
    return messages.length > 0 ? messages.join('\n') : null;
  }

  if (typeof message === 'string' && message.trim().length > 0) {
    return message;
  }

  return null;
}

export function getApiErrorMessages(error: unknown) {
  if (isAxiosError<ApiErrorBody | string>(error)) {
    const data = error.response?.data;

    if (typeof data === 'string' && data.trim().length > 0) {
      return [data];
    }

    if (!data || typeof data !== 'object') {
      return [];
    }

    const messages = [data.message, data.error]
      .flatMap((message) => (Array.isArray(message) ? message : [message]))
      .filter((message): message is string => typeof message === 'string' && message.trim().length > 0);

    return [...new Set(messages)];
  }

  return [];
}

export function getApiErrorMessage(error: unknown, fallback: string) {
  if (isAxiosError<ApiErrorBody | string>(error)) {
    const data = error.response?.data;

    if (typeof data === 'string' && data.trim().length > 0) {
      return data;
    }

    if (!data || typeof data !== 'object') {
      return fallback;
    }

    const message = normalizeMessage(data?.message) || normalizeMessage(data?.error);
    if (message) return message;
  }

  return fallback;
}

export function getApiFieldError(error: unknown, field: 'email' | 'contactPhone' | 'fullName') {
  const messages = getApiErrorMessages(error);
  const fieldKeywords: Record<'email' | 'contactPhone' | 'fullName', string[]> = {
    email: ['email', 'e-posta', 'eposta', 'mail'],
    contactPhone: ['telefon', 'phone', 'contactphone'],
    fullName: ['fullName', 'full name', 'ad soyad', 'isim'],
  };
  const duplicateKeywords = ['unique', 'already', 'exists', 'zaten', 'kullanılıyor', 'kullanilıyor', 'kullaniliyor', 'mevcut'];
  const keywords = fieldKeywords[field];

  const directMatch = messages.find((message) => {
    const normalized = message.toLocaleLowerCase('tr-TR');
    return keywords.some((keyword) => normalized.includes(keyword.toLocaleLowerCase('tr-TR')));
  });

  if (!directMatch) return null;

  const normalized = directMatch.toLocaleLowerCase('tr-TR');
  if (duplicateKeywords.some((keyword) => normalized.includes(keyword))) {
    if (field === 'email') return 'Bu e-posta adresi zaten kullanılıyor.';
    if (field === 'contactPhone') return 'Bu telefon numarası zaten kullanılıyor.';
  }

  return directMatch;
}
