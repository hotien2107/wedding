export type EventId = 'nha-gai' | 'nha-trai' | 'bao-hy';

export type GatePhotoKey = 'main' | 'nha-gai' | 'nha-trai' | 'bao-hy';

export interface GatePhotoSlot {
  key: GatePhotoKey;
  label: string;
  subtitle: string;
  url: string;
  bannerUrl?: string;
  caption?: string;
}

export type GatePhotosMap = Record<GatePhotoKey, GatePhotoSlot>;

export type SlideEffectType = 'auto-mix' | 'ken-burns' | 'romantic-glow' | 'flip-3d' | 'glide';

export type BuiltinMusicId =
  | 'builtin:canon-in-d'
  | 'builtin:love-waltz'
  | 'builtin:sweet-promise';

export interface SlideItem {
  id: string;
  url: string;
  thumbUrl: string;
  caption: string;
  source: 'album' | 'upload';
  albumPhotoId?: string;
  order: number;
}

export interface SlideshowConfig {
  enabled: boolean;
  title: string;
  subtitle: string;
  effect: SlideEffectType;
  durationMs: number;
  showPetalsAndSparkles: boolean;
  showCaptions: boolean;
  musicEnabled?: boolean;
  musicTrack?: string; // 'builtin:canon-in-d' | 'builtin:love-waltz' | 'builtin:sweet-promise' | '/photos/music-...' | 'https://...'
  musicTitle?: string;
  musicVolume?: number;
  slides: SlideItem[];
}

export interface TimelineItem {
  time: string;
  title: string;
  description: string;
  icon: 'welcome' | 'ring' | 'champagne' | 'music' | 'heart' | 'camera' | 'farewell';
}

export interface WeddingEvent {
  id: EventId;
  name: string;
  shortTitle: string;
  fullTitle: string;
  accentColor: string;
  accentDark: string;
  accentLight: string;
  dateDisplay: string;
  timeDisplay: string;
  isoDateTime: string;
  endDateTime: string;
  venueName: string;
  shortAddress: string;
  fullAddress: string;
  mapEmbedUrl: string;
  mapDirectionsUrl: string;
  heroImage: string;
  cardImage: string;
  blurDataUrl: string;
  hostTitle: string;
  parentsName: string;
  isNearest?: boolean;
  timeline: TimelineItem[];
}

export interface AlbumPhoto {
  id: string;
  url: string;
  thumbUrl: string;
  blurDataUrl: string;
  alt: string;
  eventId?: EventId;
  aspectRatio: 'portrait' | 'landscape' | 'square';
  visible: boolean;
  order: number;
  isGatePhoto?: boolean;
}

export interface PhotosServerConfig {
  updatedAt: string;
  gatePhotos: GatePhotosMap;
  albumPhotos: AlbumPhoto[];
  slideshow?: SlideshowConfig;
}

export type AttendingStatus = 'yes' | 'no' | 'maybe';

export interface EventRsvpRecord {
  guestId: string;
  guestName?: string;
  eventId: EventId;
  attending: AttendingStatus;
  companions: number;
  updatedAt: string;
}

export interface Guest {
  id: string;
  name: string;
  honorific?: string; // e.g. "Anh/Chị", "Bạn", "Cô/Chú"
  slug: string;
  token: string;
  invitedEvents: EventId[];
  rsvp: Partial<Record<EventId, { attending: AttendingStatus; companions: number }>>;
  createdAt: string;
}

export interface Wish {
  id: string;
  guestName: string;
  message: string;
  createdAt: string;
  approved: boolean;
  eventBadge?: EventId;
}

export interface StoreData {
  guests: Guest[];
  rsvps: EventRsvpRecord[];
  wishes: Wish[];
  photos: AlbumPhoto[];
  gatePhotos?: GatePhotosMap;
  slideshow?: SlideshowConfig;
  stats: {
    pageViews: number;
  };
}
