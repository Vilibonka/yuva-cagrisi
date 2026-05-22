/**
 * Shared date and time formatting utilities.
 */

/**
 * Formats a date string or object to local Turkish date & time string.
 * @example "23.05.2026 14:30:15"
 */
export function formatDate(value: string | Date | undefined | null): string {
  if (!value) {
    return '-';
  }
  return new Date(value).toLocaleString('tr-TR');
}

/**
 * Formats a date string or object to local Turkish date-only string.
 * @example "23.05.2026"
 */
export function formatDateOnly(value: string | Date | undefined | null): string {
  if (!value) {
    return '-';
  }
  return new Date(value).toLocaleDateString('tr-TR');
}

/**
 * Formats a date string or object to relative "time ago" string.
 */
export function timeAgo(value: string | Date | undefined | null): string {
  if (!value) return '-';
  const date = new Date(value);
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 60) return 'şimdi';
  
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} dakika önce`;
  
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} saat önce`;
  
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} gün önce`;
  
  const months = Math.floor(days / 30);
  if (months < 12) return `${months} ay önce`;
  
  const years = Math.floor(months / 12);
  return `${years} yıl önce`;
}
