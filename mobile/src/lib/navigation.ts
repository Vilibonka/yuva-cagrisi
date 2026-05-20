export function getRedirectTarget(value?: string | string[], fallback = '/') {
  const target = Array.isArray(value) ? value[0] : value;

  if (!target || !target.startsWith('/') || target.startsWith('//')) {
    return fallback;
  }

  return target;
}

export function getPostAuthRedirectTarget(role?: string | null, redirectTo?: string | string[]) {
  if (role === 'ADMIN') return '/admin';
  return getRedirectTarget(redirectTo);
}
