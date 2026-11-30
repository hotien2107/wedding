'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  Guest,
  EventId,
  Wish,
  AlbumPhoto,
  EventRsvpRecord,
  AttendingStatus,
  GatePhotosMap,
  GatePhotoKey,
  SlideshowConfig,
  SlideItem,
  SlideEffectType,
} from '@/types/wedding';
import {
  INITIAL_STORE_DATA,
  INITIAL_GATE_PHOTOS,
  INITIAL_PHOTOS,
  INITIAL_SLIDESHOW,
} from '@/data/weddingData';
import { slugifyVietnamese, generateRandomToken, findGuestBySlugAndToken } from '@/lib/db';
import { soundEngine } from '@/lib/sound';
import { normalizeWeddingImageUrl, parseBatchImageUrls } from '@/lib/drive';

interface GuestContextValue {
  guest: Guest | null;
  setGuest: (guest: Guest | null) => void;
  resolveGuestBySlug: (slugToken: string) => Guest | null;
  envelopeOpened: boolean;
  setEnvelopeOpened: (opened: boolean) => void;
  isPlayingMusic: boolean;
  toggleMusic: () => void;
  isSoundMuted: boolean;
  setSoundMuted: (muted: boolean) => void;
  isEventInvited: (eventId: EventId) => boolean;
  // Gate Photos ("Ảnh cổng chính", "Ảnh cổng Nhà gái", "Ảnh cổng Nhà trai", "Ảnh cổng Lễ báo hỷ")
  gatePhotos: GatePhotosMap;
  updateGatePhoto: (
    key: GatePhotoKey,
    updates: { url?: string; bannerUrl?: string; caption?: string }
  ) => Promise<void>;
  // Slideshow ("Slide ảnh cưới tự động kèm hiệu ứng")
  slideshow: SlideshowConfig;
  updateSlideshow: (nextSlideshow: SlideshowConfig) => void;
  toggleAlbumPhotoInSlideshow: (photo: AlbumPhoto) => void;
  selectAllAlbumPhotosForSlideshow: () => void;
  clearSlideshow: () => void;
  addUploadedSlidePhoto: (rawUrl: string, caption: string) => SlideItem;
  addUploadedSlidePhotosBatch: (multilineUrls: string, captionPrefix: string) => SlideItem[];
  removeSlideItem: (slideId: string) => void;
  // Local files in `public/photos/` & Server JSON persistence (`data/photosConfig.json`)
  localServerFiles: string[];
  serverSavedAt: string | null;
  isSavingServer: boolean;
  savePhotosConfigToServer: (
    customGatePhotos?: GatePhotosMap,
    customAlbumPhotos?: AlbumPhoto[],
    customSlideshow?: SlideshowConfig
  ) => Promise<boolean>;
  uploadLocalFilesToServer: (
    files: FileList | File[],
    slot: GatePhotoKey | 'album' | 'slide' | 'music'
  ) => Promise<string[]>;
  // Guests, RSVPs, Wishes & Album Photos
  guests: Guest[];
  addGuest: (name: string, honorific: string, invitedEvents: EventId[]) => Guest;
  rsvps: EventRsvpRecord[];
  submitRsvp: (
    guestId: string,
    guestName: string,
    events: { eventId: EventId; attending: AttendingStatus; companions: number }[]
  ) => void;
  wishes: Wish[];
  addWish: (guestName: string, message: string, eventBadge?: EventId) => Wish;
  toggleWishApproval: (wishId: string, approved: boolean) => void;
  photos: AlbumPhoto[];
  updatePhotos: (newPhotos: AlbumPhoto[]) => void;
  addPhoto: (
    rawUrl: string,
    alt: string,
    aspectRatio?: 'portrait' | 'landscape' | 'square'
  ) => AlbumPhoto;
  addPhotosBatch: (
    multilineUrls: string,
    defaultAltPrefix: string,
    aspectRatio?: 'portrait' | 'landscape' | 'square'
  ) => AlbumPhoto[];
  deletePhoto: (photoId: string) => void;
  pageViews: number;
  incrementPageViews: () => void;
}

const GuestContext = createContext<GuestContextValue | undefined>(undefined);

const STORAGE_GUEST_KEY = 'wedding_personalized_guest_v7';
const STORAGE_ENVELOPE_KEY = 'wedding_envelope_opened_v7';
const STORAGE_STORE_KEY = 'wedding_react_server_store_v7';

const DEFAULT_BLUR =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAQAAAADCAIAAAA7ljmRAAAACXBIWXMAAAsTAAALEwEAmpwYAAAAMklEQVR4nAEnANj/AOrl4N3b19TPysrHwgCxr6qon5qWkouJiIEA3tzb0tHQzMrIwb6+WOgY4Oec8N4AAAAASUVORK5CYII=';

export function GuestProvider({ children }: { children: React.ReactNode }) {
  const [guest, setGuestState] = useState<Guest | null>(null);
  const [envelopeOpened, setEnvelopeOpenedState] = useState<boolean>(false);
  const [isPlayingMusic, setIsPlayingMusic] = useState<boolean>(false);
  const [isSoundMuted, setIsSoundMuted] = useState<boolean>(false);

  const [gatePhotos, setGatePhotos] = useState<GatePhotosMap>(INITIAL_GATE_PHOTOS);
  const [photos, setPhotos] = useState<AlbumPhoto[]>(INITIAL_PHOTOS);
  const [slideshow, setSlideshow] = useState<SlideshowConfig>(INITIAL_SLIDESHOW);
  const [localServerFiles, setLocalServerFiles] = useState<string[]>([]);
  const [serverSavedAt, setServerSavedAt] = useState<string | null>(null);
  const [isSavingServer, setIsSavingServer] = useState<boolean>(false);

  const [guests, setGuests] = useState<Guest[]>(INITIAL_STORE_DATA.guests);
  const [rsvps, setRsvps] = useState<EventRsvpRecord[]>(INITIAL_STORE_DATA.rsvps);
  const [wishes, setWishes] = useState<Wish[]>(INITIAL_STORE_DATA.wishes);
  const [pageViews, setPageViews] = useState<number>(INITIAL_STORE_DATA.stats.pageViews);

  // Load initial state from localStorage + pull authoritative photo paths from Next.js server (`data/photosConfig.json`)
  useEffect(() => {
    try {
      const savedGuest = sessionStorage.getItem(STORAGE_GUEST_KEY);
      if (savedGuest) {
        setGuestState(JSON.parse(savedGuest));
      }
      const savedEnv = sessionStorage.getItem(STORAGE_ENVELOPE_KEY);
      if (savedEnv === 'true') {
        setEnvelopeOpenedState(true);
      }
      const savedStore = localStorage.getItem(STORAGE_STORE_KEY);
      if (savedStore) {
        const parsed = JSON.parse(savedStore);
        if (Array.isArray(parsed.guests)) setGuests(parsed.guests);
        if (Array.isArray(parsed.rsvps)) setRsvps(parsed.rsvps);
        if (Array.isArray(parsed.wishes)) setWishes(parsed.wishes);
        if (typeof parsed.pageViews === 'number') setPageViews(parsed.pageViews);
      }
    } catch {
      // ignore storage errors
    }

    // Subscribe to soundEngine state changes so FloatingMusicPlayer & Slideshow stay 100% in sync
    const unsubscribeSound = soundEngine.subscribe((playing) => {
      setIsPlayingMusic(playing);
    });

    // Fetch live `data/photosConfig.json` and `public/photos/` file list from the React/Next.js server
    fetch('/api/photos', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (data?.ok && data.config) {
          if (data.config.gatePhotos) {
            setGatePhotos(data.config.gatePhotos);
          }
          if (Array.isArray(data.config.albumPhotos)) {
            setPhotos(data.config.albumPhotos);
          }
          if (data.config.slideshow) {
            setSlideshow(data.config.slideshow);
            if (data.config.slideshow.musicTrack) {
              soundEngine.setTrack(
                data.config.slideshow.musicTrack,
                data.config.slideshow.musicVolume
              );
            }
          }
          if (data.config.updatedAt) {
            setServerSavedAt(data.config.updatedAt);
          }
        }
        if (Array.isArray(data?.localFiles)) {
          setLocalServerFiles(data.localFiles);
        }
      })
      .catch(() => {
        // Fallback to bundled defaults if offline
      });

    return () => {
      unsubscribeSound();
    };
  }, []);

  const persistStore = useCallback(
    (next: {
      guests?: Guest[];
      rsvps?: EventRsvpRecord[];
      wishes?: Wish[];
      photos?: AlbumPhoto[];
      gatePhotos?: GatePhotosMap;
      slideshow?: SlideshowConfig;
      pageViews?: number;
    }) => {
      try {
        const payload = {
          guests: next.guests ?? guests,
          rsvps: next.rsvps ?? rsvps,
          wishes: next.wishes ?? wishes,
          photos: next.photos ?? photos,
          gatePhotos: next.gatePhotos ?? gatePhotos,
          slideshow: next.slideshow ?? slideshow,
          pageViews: next.pageViews ?? pageViews,
        };
        localStorage.setItem(STORAGE_STORE_KEY, JSON.stringify(payload));
      } catch {
        // ignore
      }
    },
    [guests, rsvps, wishes, photos, gatePhotos, slideshow, pageViews]
  );

  // Persist photo paths directly to `data/photosConfig.json` on the Next.js server
  const savePhotosConfigToServer = useCallback(
    async (
      customGatePhotos?: GatePhotosMap,
      customAlbumPhotos?: AlbumPhoto[],
      customSlideshow?: SlideshowConfig
    ): Promise<boolean> => {
      setIsSavingServer(true);
      try {
        const res = await fetch('/api/photos', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            gatePhotos: customGatePhotos ?? gatePhotos,
            albumPhotos: customAlbumPhotos ?? photos,
            slideshow: customSlideshow ?? slideshow,
          }),
        });
        const data = await res.json();
        if (data?.ok) {
          setServerSavedAt(data.config?.updatedAt || new Date().toISOString());
          if (Array.isArray(data.localFiles)) {
            setLocalServerFiles(data.localFiles);
          }
          return true;
        }
        return false;
      } catch {
        return false;
      } finally {
        setIsSavingServer(false);
      }
    },
    [gatePhotos, photos, slideshow]
  );

  // Upload local image file(s) from the user's computer into `public/photos/` on the Next.js server
  const uploadLocalFilesToServer = async (
    files: FileList | File[],
    slot: GatePhotoKey | 'album' | 'slide' | 'music'
  ): Promise<string[]> => {
    const fileArray = Array.from(files);
    if (fileArray.length === 0) return [];
    const formData = new FormData();
    formData.append('slot', slot);
    fileArray.forEach((f) => formData.append('files', f));

    setIsSavingServer(true);
    try {
      const res = await fetch('/api/photos', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (data?.ok && Array.isArray(data.savedPaths)) {
        if (Array.isArray(data.localFiles)) {
          setLocalServerFiles(data.localFiles);
        }
        return data.savedPaths as string[];
      }
      return [];
    } catch {
      return [];
    } finally {
      setIsSavingServer(false);
    }
  };

  // Update one of the 4 Gate Photo slots (`main`, `nha-gai`, `nha-trai`, `bao-hy`) and save to Next.js server JSON
  const updateGatePhoto = async (
    key: GatePhotoKey,
    updates: { url?: string; bannerUrl?: string; caption?: string }
  ) => {
    const currentSlot = gatePhotos[key];
    const normalizedMain =
      updates.url !== undefined ? normalizeWeddingImageUrl(updates.url).url : currentSlot.url;
    const normalizedBanner =
      updates.bannerUrl !== undefined
        ? updates.bannerUrl.trim()
          ? normalizeWeddingImageUrl(updates.bannerUrl).url
          : normalizedMain
        : currentSlot.bannerUrl || normalizedMain;

    const nextGatePhotos: GatePhotosMap = {
      ...gatePhotos,
      [key]: {
        ...currentSlot,
        url: normalizedMain,
        bannerUrl: normalizedBanner,
        caption: updates.caption !== undefined ? updates.caption : currentSlot.caption,
      },
    };

    setGatePhotos(nextGatePhotos);
    persistStore({ gatePhotos: nextGatePhotos });
    await savePhotosConfigToServer(nextGatePhotos, photos, slideshow);
  };

  // Update slideshow configuration and persist to Next.js server JSON
  const updateSlideshow = (nextSlideshow: SlideshowConfig) => {
    setSlideshow(nextSlideshow);
    if (nextSlideshow.musicTrack) {
      soundEngine.setTrack(nextSlideshow.musicTrack, nextSlideshow.musicVolume);
    }
    persistStore({ slideshow: nextSlideshow });
    void savePhotosConfigToServer(gatePhotos, photos, nextSlideshow);
  };

  // Toggle an existing AlbumPhoto into or out of the Slideshow
  const toggleAlbumPhotoInSlideshow = (photo: AlbumPhoto) => {
    const exists = slideshow.slides.some(
      (s) => s.albumPhotoId === photo.id || s.url === photo.url
    );
    let nextSlides: SlideItem[];
    if (exists) {
      nextSlides = slideshow.slides
        .filter((s) => s.albumPhotoId !== photo.id && s.url !== photo.url)
        .map((s, idx) => ({ ...s, order: idx + 1 }));
    } else {
      const newSlide: SlideItem = {
        id: `slide-album-${photo.id}-${Date.now()}`,
        url: photo.url,
        thumbUrl: photo.thumbUrl,
        caption: photo.alt,
        source: 'album',
        albumPhotoId: photo.id,
        order: slideshow.slides.length + 1,
      };
      nextSlides = [...slideshow.slides, newSlide];
    }

    updateSlideshow({
      ...slideshow,
      slides: nextSlides,
    });
  };

  const selectAllAlbumPhotosForSlideshow = () => {
    const existingUploadSlides = slideshow.slides.filter((s) => s.source === 'upload');
    const albumSlides: SlideItem[] = photos
      .filter((p) => p.visible)
      .map((p, idx) => ({
        id: `slide-album-${p.id}`,
        url: p.url,
        thumbUrl: p.thumbUrl,
        caption: p.alt,
        source: 'album' as const,
        albumPhotoId: p.id,
        order: idx + 1,
      }));
    const combined = [...existingUploadSlides, ...albumSlides].map((s, idx) => ({
      ...s,
      order: idx + 1,
    }));
    updateSlideshow({
      ...slideshow,
      slides: combined,
    });
  };

  const clearSlideshow = () => {
    updateSlideshow({
      ...slideshow,
      slides: [],
    });
  };

  // Upload/add a dedicated Slide photo (independent of or in addition to Album)
  const addUploadedSlidePhoto = (rawUrl: string, caption: string): SlideItem => {
    const normalized = normalizeWeddingImageUrl(rawUrl);
    const newSlide: SlideItem = {
      id: `slide-upload-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      url: normalized.url,
      thumbUrl: normalized.thumbUrl,
      caption,
      source: 'upload',
      order: slideshow.slides.length + 1,
    };
    const nextSlides = [...slideshow.slides, newSlide].map((s, idx) => ({
      ...s,
      order: idx + 1,
    }));
    updateSlideshow({
      ...slideshow,
      slides: nextSlides,
    });
    return newSlide;
  };

  const addUploadedSlidePhotosBatch = (
    multilineUrls: string,
    captionPrefix: string
  ): SlideItem[] => {
    const parsedList = parseBatchImageUrls(multilineUrls);
    if (parsedList.length === 0) return [];
    const now = Date.now();
    const created: SlideItem[] = parsedList.map((item, idx) => ({
      id: `slide-upload-${now}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      url: item.url,
      thumbUrl: item.thumbUrl,
      caption: `${captionPrefix} (${idx + 1})`,
      source: 'upload' as const,
      order: slideshow.slides.length + idx + 1,
    }));
    const nextSlides = [...slideshow.slides, ...created].map((s, idx) => ({
      ...s,
      order: idx + 1,
    }));
    updateSlideshow({
      ...slideshow,
      slides: nextSlides,
    });
    return created;
  };

  const removeSlideItem = (slideId: string) => {
    const nextSlides = slideshow.slides
      .filter((s) => s.id !== slideId)
      .map((s, idx) => ({ ...s, order: idx + 1 }));
    updateSlideshow({
      ...slideshow,
      slides: nextSlides,
    });
  };

  const setGuest = (newGuest: Guest | null) => {
    setGuestState(newGuest);
    try {
      if (newGuest) {
        sessionStorage.setItem(STORAGE_GUEST_KEY, JSON.stringify(newGuest));
      } else {
        sessionStorage.removeItem(STORAGE_GUEST_KEY);
      }
    } catch {
      // ignore
    }
  };

  const resolveGuestBySlug = (slugToken: string): Guest | null => {
    return findGuestBySlugAndToken(slugToken, guests);
  };

  const setEnvelopeOpened = (opened: boolean) => {
    setEnvelopeOpenedState(opened);
    try {
      sessionStorage.setItem(STORAGE_ENVELOPE_KEY, opened ? 'true' : 'false');
    } catch {
      // ignore
    }
  };

  const toggleMusic = () => {
    if (soundEngine.getIsPlaying()) {
      soundEngine.stopBackgroundMusic();
      setIsPlayingMusic(false);
    } else {
      setIsSoundMuted(false);
      soundEngine.setMuted(false);
      void soundEngine.startBackgroundMusic(
        slideshow.musicTrack || 'builtin:canon-in-d',
        slideshow.musicVolume
      );
    }
  };

  const setSoundMuted = (muted: boolean) => {
    setIsSoundMuted(muted);
    soundEngine.setMuted(muted);
    if (muted && isPlayingMusic) {
      setIsPlayingMusic(false);
    }
  };

  const isEventInvited = (eventId: EventId): boolean => {
    if (!guest) return true;
    return guest.invitedEvents.includes(eventId);
  };

  const addGuest = (name: string, honorific: string, invitedEvents: EventId[]): Guest => {
    const newGuest: Guest = {
      id: `guest-${Date.now()}`,
      name,
      honorific,
      slug: slugifyVietnamese(name) || 'khach-moi',
      token: generateRandomToken(5),
      invitedEvents,
      rsvp: {},
      createdAt: new Date().toISOString(),
    };
    const nextGuests = [newGuest, ...guests];
    setGuests(nextGuests);
    persistStore({ guests: nextGuests });
    return newGuest;
  };

  const submitRsvp = (
    guestId: string,
    guestName: string,
    events: { eventId: EventId; attending: AttendingStatus; companions: number }[]
  ) => {
    const now = new Date().toISOString();
    const nextRsvps = [...rsvps];
    const nextGuests = guests.map((g) => ({ ...g, rsvp: { ...(g.rsvp || {}) } }));

    events.forEach((ev) => {
      const existingIdx = nextRsvps.findIndex(
        (r) =>
          r.guestId === guestId &&
          r.eventId === ev.eventId &&
          (guestId !== 'public-guest' || r.guestName === guestName)
      );
      const record: EventRsvpRecord = {
        guestId,
        guestName,
        eventId: ev.eventId,
        attending: ev.attending,
        companions: Number(ev.companions) || 0,
        updatedAt: now,
      };

      if (existingIdx >= 0) {
        nextRsvps[existingIdx] = record;
      } else {
        nextRsvps.unshift(record);
      }

      const targetGuest = nextGuests.find(
        (g) => g.id === guestId || g.name.toLowerCase() === guestName.toLowerCase()
      );
      if (targetGuest) {
        targetGuest.rsvp[ev.eventId] = {
          attending: ev.attending,
          companions: Number(ev.companions) || 0,
        };
      }
    });

    setRsvps(nextRsvps);
    setGuests(nextGuests);
    persistStore({ rsvps: nextRsvps, guests: nextGuests });
  };

  const addWish = (guestName: string, message: string, eventBadge: EventId = 'nha-trai'): Wish => {
    const newWish: Wish = {
      id: `wish-${Date.now()}`,
      guestName,
      message,
      createdAt: new Date().toISOString(),
      approved: true,
      eventBadge,
    };
    const nextWishes = [newWish, ...wishes];
    setWishes(nextWishes);
    persistStore({ wishes: nextWishes });
    return newWish;
  };

  const toggleWishApproval = (wishId: string, approved: boolean) => {
    const nextWishes = wishes.map((w) => (w.id === wishId ? { ...w, approved } : w));
    setWishes(nextWishes);
    persistStore({ wishes: nextWishes });
  };

  const updatePhotos = (newPhotos: AlbumPhoto[]) => {
    setPhotos(newPhotos);
    persistStore({ photos: newPhotos });
    void savePhotosConfigToServer(gatePhotos, newPhotos, slideshow);
  };

  const addPhoto = (
    rawUrl: string,
    alt: string,
    aspectRatio: 'portrait' | 'landscape' | 'square' = 'portrait'
  ): AlbumPhoto => {
    const normalized = normalizeWeddingImageUrl(rawUrl);
    const newPhoto: AlbumPhoto = {
      id: `photo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      url: normalized.url,
      thumbUrl: normalized.thumbUrl,
      blurDataUrl: DEFAULT_BLUR,
      alt,
      aspectRatio,
      visible: true,
      order: 1,
    };
    const nextPhotos = [newPhoto, ...photos].map((p, idx) => ({ ...p, order: idx + 1 }));
    setPhotos(nextPhotos);
    persistStore({ photos: nextPhotos });
    void savePhotosConfigToServer(gatePhotos, nextPhotos, slideshow);
    return newPhoto;
  };

  const addPhotosBatch = (
    multilineUrls: string,
    defaultAltPrefix: string,
    aspectRatio: 'portrait' | 'landscape' | 'square' = 'portrait'
  ): AlbumPhoto[] => {
    const parsedList = parseBatchImageUrls(multilineUrls);
    if (parsedList.length === 0) return [];

    const now = Date.now();
    const createdPhotos: AlbumPhoto[] = parsedList.map((item, idx) => ({
      id: `photo-${now}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      url: item.url,
      thumbUrl: item.thumbUrl,
      blurDataUrl: DEFAULT_BLUR,
      alt: `${defaultAltPrefix} (${idx + 1})`,
      aspectRatio,
      visible: true,
      order: idx + 1,
    }));

    const nextPhotos = [...createdPhotos, ...photos].map((p, idx) => ({
      ...p,
      order: idx + 1,
    }));

    setPhotos(nextPhotos);
    persistStore({ photos: nextPhotos });
    void savePhotosConfigToServer(gatePhotos, nextPhotos, slideshow);
    return createdPhotos;
  };

  const deletePhoto = (photoId: string) => {
    const nextPhotos = photos
      .filter((p) => p.id !== photoId)
      .map((p, idx) => ({ ...p, order: idx + 1 }));
    setPhotos(nextPhotos);
    persistStore({ photos: nextPhotos });
    void savePhotosConfigToServer(gatePhotos, nextPhotos, slideshow);
  };

  const incrementPageViews = () => {
    setPageViews((prev) => {
      const next = prev + 1;
      persistStore({ pageViews: next });
      return next;
    });
  };

  return (
    <GuestContext.Provider
      value={{
        guest,
        setGuest,
        resolveGuestBySlug,
        envelopeOpened,
        setEnvelopeOpened,
        isPlayingMusic,
        toggleMusic,
        isSoundMuted,
        setSoundMuted,
        isEventInvited,
        gatePhotos,
        updateGatePhoto,
        slideshow,
        updateSlideshow,
        toggleAlbumPhotoInSlideshow,
        selectAllAlbumPhotosForSlideshow,
        clearSlideshow,
        addUploadedSlidePhoto,
        addUploadedSlidePhotosBatch,
        removeSlideItem,
        localServerFiles,
        serverSavedAt,
        isSavingServer,
        savePhotosConfigToServer,
        uploadLocalFilesToServer,
        guests,
        addGuest,
        rsvps,
        submitRsvp,
        wishes,
        addWish,
        toggleWishApproval,
        photos,
        updatePhotos,
        addPhoto,
        addPhotosBatch,
        deletePhoto,
        pageViews,
        incrementPageViews,
      }}
    >
      {children}
    </GuestContext.Provider>
  );
}

export function useGuest() {
  const ctx = useContext(GuestContext);
  if (!ctx) {
    throw new Error('useGuest must be used within a GuestProvider');
  }
  return ctx;
}
