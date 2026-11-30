/**
 * Lightweight Supabase Postgres REST Client (PostgREST).
 * Works out-of-the-box with NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY
 * without requiring heavy native dependencies, and falls back gracefully to local state
 * when env vars are not yet configured.
 */

import {
  Guest,
  AlbumPhoto,
  Wish,
  EventRsvpRecord,
  EventId,
  AttendingStatus,
} from '@/types/wedding';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, '') || '';
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export function isSupabaseConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}

function getHeaders(preferReturn = false): HeadersInit {
  const headers: Record<string, string> = {
    apikey: SUPABASE_ANON_KEY,
    Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
    'Content-Type': 'application/json',
  };
  if (preferReturn) {
    headers['Prefer'] = 'return=representation';
  }
  return headers;
}

// --- DB Row Mappers (snake_case Postgres <-> camelCase TypeScript) ---

interface DbPhotoRow {
  id: string;
  url: string;
  thumb_url: string;
  blur_data_url: string;
  alt: string;
  event_id: EventId;
  aspect_ratio: 'portrait' | 'landscape' | 'square';
  visible: boolean;
  display_order: number;
}

interface DbGuestRow {
  id: string;
  name: string;
  honorific: string;
  slug: string;
  token: string;
  invited_events: EventId[];
  rsvp: Partial<Record<EventId, { attending: AttendingStatus; companions: number }>>;
  created_at: string;
}

interface DbWishRow {
  id: string;
  guest_name: string;
  message: string;
  created_at: string;
  approved: boolean;
  event_badge?: EventId;
}

interface DbRsvpRow {
  guest_id: string;
  guest_name: string;
  event_id: EventId;
  attending: AttendingStatus;
  companions: number;
  updated_at: string;
}

export async function fetchAllFromSupabase(): Promise<{
  photos?: AlbumPhoto[];
  guests?: Guest[];
  wishes?: Wish[];
  rsvps?: EventRsvpRecord[];
} | null> {
  if (!isSupabaseConfigured()) return null;

  try {
    const [photosRes, guestsRes, wishesRes, rsvpsRes] = await Promise.all([
      fetch(`${SUPABASE_URL}/rest/v1/wedding_photos?select=*&order=display_order.asc`, {
        headers: getHeaders(),
      }),
      fetch(`${SUPABASE_URL}/rest/v1/wedding_guests?select=*&order=created_at.desc`, {
        headers: getHeaders(),
      }),
      fetch(`${SUPABASE_URL}/rest/v1/wedding_wishes?select=*&order=created_at.desc`, {
        headers: getHeaders(),
      }),
      fetch(`${SUPABASE_URL}/rest/v1/wedding_rsvps?select=*&order=updated_at.desc`, {
        headers: getHeaders(),
      }),
    ]);

    const result: {
      photos?: AlbumPhoto[];
      guests?: Guest[];
      wishes?: Wish[];
      rsvps?: EventRsvpRecord[];
    } = {};

    if (photosRes.ok) {
      const rows: DbPhotoRow[] = await photosRes.json();
      if (Array.isArray(rows) && rows.length > 0) {
        result.photos = rows.map((r) => ({
          id: r.id,
          url: r.url,
          thumbUrl: r.thumb_url || r.url,
          blurDataUrl: r.blur_data_url,
          alt: r.alt,
          eventId: r.event_id,
          aspectRatio: r.aspect_ratio || 'landscape',
          visible: r.visible,
          order: r.display_order,
        }));
      }
    }

    if (guestsRes.ok) {
      const rows: DbGuestRow[] = await guestsRes.json();
      if (Array.isArray(rows) && rows.length > 0) {
        result.guests = rows.map((r) => ({
          id: r.id,
          name: r.name,
          honorific: r.honorific,
          slug: r.slug,
          token: r.token,
          invitedEvents: r.invited_events || [],
          rsvp: r.rsvp || {},
          createdAt: r.created_at,
        }));
      }
    }

    if (wishesRes.ok) {
      const rows: DbWishRow[] = await wishesRes.json();
      if (Array.isArray(rows) && rows.length > 0) {
        result.wishes = rows.map((r) => ({
          id: r.id,
          guestName: r.guest_name,
          message: r.message,
          createdAt: r.created_at,
          approved: r.approved,
          eventBadge: r.event_badge,
        }));
      }
    }

    if (rsvpsRes.ok) {
      const rows: DbRsvpRow[] = await rsvpsRes.json();
      if (Array.isArray(rows) && rows.length > 0) {
        result.rsvps = rows.map((r) => ({
          guestId: r.guest_id,
          guestName: r.guest_name,
          eventId: r.event_id,
          attending: r.attending,
          companions: r.companions,
          updatedAt: r.updated_at,
        }));
      }
    }

    return result;
  } catch (err) {
    console.warn('Supabase sync skipped or failed:', err);
    return null;
  }
}

export async function upsertPhotosToSupabase(photos: AlbumPhoto[]): Promise<boolean> {
  if (!isSupabaseConfigured()) return false;
  try {
    const payload: DbPhotoRow[] = photos.map((p, idx) => ({
      id: p.id,
      url: p.url,
      thumb_url: p.thumbUrl,
      blur_data_url: p.blurDataUrl,
      alt: p.alt,
      event_id: p.eventId,
      aspect_ratio: p.aspectRatio,
      visible: p.visible,
      display_order: idx + 1,
    }));

    const res = await fetch(`${SUPABASE_URL}/rest/v1/wedding_photos`, {
      method: 'POST',
      headers: {
        ...getHeaders(),
        Prefer: 'resolution=merge-duplicates',
      },
      body: JSON.stringify(payload),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function deletePhotoFromSupabase(photoId: string): Promise<boolean> {
  if (!isSupabaseConfigured()) return false;
  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/wedding_photos?id=eq.${encodeURIComponent(photoId)}`,
      {
        method: 'DELETE',
        headers: getHeaders(),
      }
    );
    return res.ok;
  } catch {
    return false;
  }
}

export async function insertGuestToSupabase(guest: Guest): Promise<boolean> {
  if (!isSupabaseConfigured()) return false;
  try {
    const row: DbGuestRow = {
      id: guest.id,
      name: guest.name,
      honorific: guest.honorific || 'anh/chị',
      slug: guest.slug,
      token: guest.token,
      invited_events: guest.invitedEvents,
      rsvp: guest.rsvp || {},
      created_at: guest.createdAt,
    };
    const res = await fetch(`${SUPABASE_URL}/rest/v1/wedding_guests`, {
      method: 'POST',
      headers: {
        ...getHeaders(),
        Prefer: 'resolution=merge-duplicates',
      },
      body: JSON.stringify(row),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function insertWishToSupabase(wish: Wish): Promise<boolean> {
  if (!isSupabaseConfigured()) return false;
  try {
    const row: DbWishRow = {
      id: wish.id,
      guest_name: wish.guestName,
      message: wish.message,
      created_at: wish.createdAt,
      approved: wish.approved,
      event_badge: wish.eventBadge,
    };
    const res = await fetch(`${SUPABASE_URL}/rest/v1/wedding_wishes`, {
      method: 'POST',
      headers: {
        ...getHeaders(),
        Prefer: 'resolution=merge-duplicates',
      },
      body: JSON.stringify(row),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function updateWishApprovalInSupabase(
  wishId: string,
  approved: boolean
): Promise<boolean> {
  if (!isSupabaseConfigured()) return false;
  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/wedding_wishes?id=eq.${encodeURIComponent(wishId)}`,
      {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify({ approved }),
      }
    );
    return res.ok;
  } catch {
    return false;
  }
}

export async function upsertRsvpsToSupabase(
  records: EventRsvpRecord[],
  updatedGuest?: Guest
): Promise<boolean> {
  if (!isSupabaseConfigured()) return false;
  try {
    const rows: DbRsvpRow[] = records.map((r) => ({
      guest_id: r.guestId,
      guest_name: r.guestName || 'Khách quý',
      event_id: r.eventId,
      attending: r.attending,
      companions: r.companions,
      updated_at: r.updatedAt,
    }));

    await fetch(`${SUPABASE_URL}/rest/v1/wedding_rsvps`, {
      method: 'POST',
      headers: {
        ...getHeaders(),
        Prefer: 'resolution=merge-duplicates',
      },
      body: JSON.stringify(rows),
    });

    if (updatedGuest) {
      await insertGuestToSupabase(updatedGuest);
    }
    return true;
  } catch {
    return false;
  }
}
