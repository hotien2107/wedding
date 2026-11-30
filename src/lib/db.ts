import { INITIAL_STORE_DATA } from '@/data/weddingData';
import { StoreData, Guest } from '@/types/wedding';

export function readStore(): StoreData {
  return INITIAL_STORE_DATA;
}

export function slugifyVietnamese(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function generateRandomToken(length = 5): string {
  const chars = 'abcdefghjkmnpqrstuvwxyz23456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

/**
 * Resolves a guest by combined `[slug]-[token]` string or by `id` from mock data.
 * Example: `nguyen-van-a-k9m2x` -> slug: `nguyen-van-a`, token: `k9m2x`.
 */
export function findGuestBySlugAndToken(
  slugToken: string,
  guestsList: Guest[] = INITIAL_STORE_DATA.guests
): Guest | null {
  const decoded = decodeURIComponent(slugToken).trim().toLowerCase();

  const exactMatch = guestsList.find(
    (g) =>
      `${g.slug}-${g.token}`.toLowerCase() === decoded ||
      g.slug.toLowerCase() === decoded ||
      g.id.toLowerCase() === decoded
  );
  if (exactMatch) return exactMatch;

  const lastDash = decoded.lastIndexOf('-');
  if (lastDash > 0) {
    const slugPart = decoded.slice(0, lastDash);
    const tokenPart = decoded.slice(lastDash + 1);
    const found = guestsList.find(
      (g) => g.slug.toLowerCase() === slugPart && g.token.toLowerCase() === tokenPart
    );
    if (found) return found;
  }

  return null;
}
