'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { WEDDING_EVENTS } from '@/data/weddingData';
import { EventId } from '@/types/wedding';
import { useGuest } from '@/context/GuestContext';
import { TopNavigation } from '@/components/common/TopNavigation';
import {
  ZoomIn,
  X,
  ChevronLeft,
  ChevronRight,
  Download,
  Check,
} from 'lucide-react';

type FilterTab = 'all' | EventId;

export function AlbumGalleryView() {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const { photos: storePhotos, gatePhotos } = useGuest();
  const photos = React.useMemo(
    () => storePhotos.filter((p) => p.visible).sort((a, b) => a.order - b.order),
    [storePhotos]
  );
  const [activeFilter, setActiveFilter] = useState<FilterTab>('all');
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [slideDirection, setSlideDirection] = useState<number>(1);
  const [downloadingAll, setDownloadingAll] = useState<boolean>(false);

  const dialogRef = useRef<HTMLDialogElement>(null);
  const touchStartX = useRef<number | null>(null);

  const displayedGateEvents: EventId[] = React.useMemo(() => {
    const allEventIds: EventId[] = ['nha-gai', 'nha-trai', 'bao-hy'];
    if (activeFilter === 'all') return allEventIds;
    return [activeFilter];
  }, [activeFilter]);

  const filteredPhotos = React.useMemo(() => {
    if (activeFilter === 'all') return photos;
    return photos.filter((p) => p.eventId === activeFilter);
  }, [photos, activeFilter]);

  const openLightbox = (idx: number) => {
    setSelectedIndex(idx);
    if (dialogRef.current && !dialogRef.current.open) {
      dialogRef.current.showModal();
    }
  };

  const closeLightbox = useCallback(() => {
    if (dialogRef.current && dialogRef.current.open) {
      dialogRef.current.close();
    }
    setSelectedIndex(null);
  }, []);

  const showPrev = useCallback(() => {
    if (selectedIndex === null || filteredPhotos.length === 0) return;
    setSlideDirection(-1);
    setSelectedIndex((prev) =>
      prev === null ? 0 : (prev - 1 + filteredPhotos.length) % filteredPhotos.length
    );
  }, [selectedIndex, filteredPhotos.length]);

  const showNext = useCallback(() => {
    if (selectedIndex === null || filteredPhotos.length === 0) return;
    setSlideDirection(1);
    setSelectedIndex((prev) =>
      prev === null ? 0 : (prev + 1) % filteredPhotos.length
    );
  }, [selectedIndex, filteredPhotos.length]);

  // Keyboard ArrowLeft / ArrowRight navigation inside lightbox
  useEffect(() => {
    if (selectedIndex === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        showPrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        showNext();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedIndex, showPrev, showNext]);

  // Light-dismiss pointer outside check for native <dialog>
  const handleDialogPointerUp = (e: React.PointerEvent<HTMLDialogElement>) => {
    if (e.target === dialogRef.current) {
      closeLightbox();
    }
  };

  const handleDownloadAll = () => {
    setDownloadingAll(true);
    setTimeout(() => {
      setDownloadingAll(false);
    }, 1800);
  };

  const activePhoto = selectedIndex !== null ? filteredPhotos[selectedIndex] : null;

  const filterTabs: { id: FilterTab; label: string; color: string; bgLight: string }[] = [
    { id: 'all', label: 'Tất cả', color: '#C97B63', bgLight: '#F5F0E8' },
    {
      id: 'nha-gai',
      label: 'Nhà gái',
      color: WEDDING_EVENTS['nha-gai'].accentColor,
      bgLight: WEDDING_EVENTS['nha-gai'].accentLight,
    },
    {
      id: 'nha-trai',
      label: 'Nhà trai',
      color: WEDDING_EVENTS['nha-trai'].accentColor,
      bgLight: WEDDING_EVENTS['nha-trai'].accentLight,
    },
    {
      id: 'bao-hy',
      label: 'Báo hỷ',
      color: WEDDING_EVENTS['bao-hy'].accentColor,
      bgLight: WEDDING_EVENTS['bao-hy'].accentLight,
    },
  ];

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#3A322A]">
      <TopNavigation />

      <main id="main-content" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        {/* Header Row + Optional "Tải tất cả" Button top-right */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 border-b border-[#D9CDB8]/60 pb-8">
          <div>
            <span className="invitation-kicker text-[#C97B63]">Khoảnh Khắc Đáng Nhớ</span>
            <h1 className="heading-section mt-2 text-[#3A322A]">Album của chúng tôi</h1>
          </div>

          <button
            type="button"
            onClick={handleDownloadAll}
            className="inline-flex self-start sm:self-auto items-center gap-2 rounded-full border border-[#D9CDB8] bg-[#F5F0E8] px-5 py-2.5 text-xs sm:text-sm font-medium text-[#3A322A] transition hover:border-[#C97B63] hover:bg-[#FFFDF9]"
          >
            {downloadingAll ? (
              <>
                <Check className="h-4 w-4 text-[#8A9A7B]" aria-hidden="true" />
                <span>Đang chuẩn bị bộ ảnh...</span>
              </>
            ) : (
              <>
                <Download className="h-4 w-4 text-[#C97B63]" aria-hidden="true" />
                <span>Tải tất cả ({filteredPhotos.length} ảnh)</span>
              </>
            )}
          </button>
        </div>

        {/* Filter Tabs: Tất cả / Nhà gái / Nhà trai / Báo hỷ (active tab light accent background + underline) */}
        <div
          role="tablist"
          aria-label="Lọc ảnh cưới theo sự kiện"
          className="mt-8 flex flex-wrap items-center gap-2.5"
        >
          {filterTabs.map((tab) => {
            const isActive = activeFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  setActiveFilter(tab.id);
                  setSelectedIndex(null);
                }}
                style={{
                  backgroundColor: isActive ? tab.bgLight : 'transparent',
                }}
                className={`relative rounded-xl px-5 py-2.5 text-xs sm:text-sm font-medium transition-colors duration-300 ${
                  isActive ? 'text-[#3A322A] font-semibold' : 'text-[#9A8C76] hover:text-[#3A322A]'
                }`}
              >
                <span className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: tab.color }}
                    aria-hidden="true"
                  />
                  <span>{tab.label}</span>
                </span>
                {isActive && (
                  <motion.div
                    layoutId="album-filter-underline"
                    transition={{ duration: 0.3, ease: 'easeInOut' }}
                    className="absolute bottom-0 inset-x-3 h-[2.5px] rounded-full"
                    style={{ backgroundColor: tab.color }}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Featured Gate Photos Section ("Ảnh Cổng Nhà Gái / Nhà Trai / Lễ Báo Hỷ") */}
        <section className="mt-10" aria-label="Ảnh cổng 3 buổi lễ">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-serif text-lg sm:text-xl font-semibold text-[#3A322A]">
              {activeFilter === 'all'
                ? 'Ảnh Cổng 3 Sự Kiện (Nhà Gái • Nhà Trai • Lễ Báo Hỷ)'
                : `Ảnh Cổng ${WEDDING_EVENTS[activeFilter].name} (${WEDDING_EVENTS[activeFilter].shortTitle})`}
            </h2>
          </div>

          <div
            className={`grid gap-5 ${
              displayedGateEvents.length === 1
                ? 'grid-cols-1 max-w-sm'
                : 'grid-cols-1 sm:grid-cols-3'
            }`}
          >
            {displayedGateEvents.map((evId) => {
              const ev = WEDDING_EVENTS[evId];
              const slot = gatePhotos?.[evId];
              const gateUrl = slot?.url || ev.cardImage;
              return (
                <div
                  key={evId}
                  style={{
                    borderColor: ev.accentColor,
                    backgroundColor: ev.accentLight,
                  }}
                  className="overflow-hidden rounded-2xl border-2 p-3 shadow-sm"
                >
                  <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-[#F5F0E8]">
                    <Image
                      src={gateUrl}
                      alt={slot?.caption || `Ảnh cổng ${ev.name}`}
                      fill
                      placeholder="blur"
                      blurDataURL={ev.blurDataUrl}
                      className="object-cover"
                      sizes="(max-width: 640px) 95vw, 340px"
                    />
                    <span
                      style={{ backgroundColor: ev.accentColor }}
                      className="absolute left-3 top-3 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#3A322A] shadow"
                    >
                      Ảnh Cổng • {ev.name}
                    </span>
                  </div>
                  <div className="mt-3 px-1">
                    <p className="font-serif text-base font-semibold text-[#3A322A]">
                      {ev.shortTitle} ({ev.name})
                    </p>
                    <p className="mt-0.5 text-xs text-[#9A8C76]">
                      {slot?.caption || ev.dateDisplay}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Masonry Photo Grid with gap 12px (gap-3) & FLIP layout animation */}
        <div className="mt-12 mb-4 border-t border-[#D9CDB8]/60 pt-8">
          <h2 className="font-serif text-lg sm:text-xl font-semibold text-[#3A322A]">
            Tất cả khoảnh khắc trong Album ({filteredPhotos.length} ảnh)
          </h2>
        </div>
        <motion.div
          layout
          className="mt-4 columns-1 sm:columns-2 lg:columns-3 gap-3 space-y-3"
        >
          <AnimatePresence mode="popLayout">
            {filteredPhotos.map((photo, idx) => {
              const ev = WEDDING_EVENTS[photo.eventId];
              const heightClass =
                photo.aspectRatio === 'portrait'
                  ? 'aspect-[3/4]'
                  : photo.aspectRatio === 'square'
                  ? 'aspect-square'
                  : 'aspect-[4/3]';

              return (
                <motion.figure
                  key={photo.id}
                  layout
                  initial={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, y: 15, scale: 0.95 }
                  }
                  animate={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : { opacity: 1, y: 0, scale: 1 }
                  }
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 0.95 }
                  }
                  transition={{
                    duration: 0.4,
                    delay: prefersReducedMotion ? 0 : (idx % 6) * 0.08,
                    ease: 'easeOut',
                  }}
                  className="group relative break-inside-avoid overflow-hidden rounded-2xl border border-[#D9CDB8]/60 bg-[#F5F0E8]"
                >
                  <button
                    type="button"
                    onClick={() => openLightbox(idx)}
                    aria-label={`Phóng to ảnh: ${photo.alt}`}
                    className={`relative block w-full overflow-hidden ${heightClass} cursor-pointer text-left`}
                  >
                    <Image
                      src={photo.thumbUrl}
                      alt={photo.alt}
                      fill
                      placeholder="blur"
                      blurDataURL={photo.blurDataUrl}
                      className="object-cover transition-transform duration-400 ease-out group-hover:scale-[1.08]"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />

                    {/* Dark overlay + center zoom icon on hover */}
                    <div
                      className="absolute inset-0 flex flex-col items-center justify-center bg-black/45 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                      aria-hidden="true"
                    >
                      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-md transition-transform duration-300 group-hover:scale-110">
                        <ZoomIn className="h-5 w-5" />
                      </span>
                    </div>

                    {/* Event badge at bottom-left */}
                    <div className="pointer-events-none absolute bottom-3 left-3 z-10">
                      <span
                        className="inline-block rounded-full px-3 py-1 text-[11px] font-semibold text-[#3A322A] shadow-sm"
                        style={{ backgroundColor: ev?.accentColor || '#E8B4B8' }}
                      >
                        {ev?.name}
                      </span>
                    </div>
                  </button>
                </motion.figure>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </main>

      {/* NATIVE <dialog> LIGHTBOX (Accessible top-layer modal, Esc & swipe support) */}
      <dialog
        ref={dialogRef}
        aria-label="Trình xem ảnh phóng to"
        onClose={() => setSelectedIndex(null)}
        onPointerUp={handleDialogPointerUp}
        className="m-0 h-screen max-h-screen w-screen max-w-none bg-transparent p-0 text-white open:flex open:flex-col open:items-center open:justify-center"
      >
        {activePhoto && selectedIndex !== null && (
          <div
            className="relative flex h-full w-full flex-col items-center justify-center px-4 py-12"
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0].clientX;
            }}
            onTouchEnd={(e) => {
              if (touchStartX.current === null) return;
              const deltaX = e.changedTouches[0].clientX - touchStartX.current;
              if (deltaX > 50) showPrev();
              else if (deltaX < -50) showNext();
              touchStartX.current = null;
            }}
          >
            {/* Close Button X (rotates 90deg on hover per spec) */}
            <button
              type="button"
              onClick={closeLightbox}
              aria-label="Đóng trình xem ảnh"
              className="group absolute right-5 top-5 z-30 flex h-12 w-12 items-center justify-center rounded-full border border-white/25 bg-black/50 text-white backdrop-blur-md transition hover:bg-white hover:text-[#3A322A]"
            >
              <X
                className="h-5 w-5 transition-transform duration-300 group-hover:rotate-90"
                aria-hidden="true"
              />
            </button>

            {/* Previous Slide Button */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                showPrev();
              }}
              aria-label="Ảnh trước đó"
              className="absolute left-4 top-1/2 z-30 -translate-y-1/2 flex h-12 w-12 items-center justify-center rounded-full border border-white/25 bg-black/50 text-white backdrop-blur-md transition hover:bg-white hover:text-[#3A322A]"
            >
              <ChevronLeft className="h-6 w-6" aria-hidden="true" />
            </button>

            {/* Next Slide Button */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                showNext();
              }}
              aria-label="Ảnh tiếp theo"
              className="absolute right-4 top-1/2 z-30 -translate-y-1/2 flex h-12 w-12 items-center justify-center rounded-full border border-white/25 bg-black/50 text-white backdrop-blur-md transition hover:bg-white hover:text-[#3A322A]"
            >
              <ChevronRight className="h-6 w-6" aria-hidden="true" />
            </button>

            {/* Horizontal Sliding Image Container (0.35s) */}
            <div
              className="relative flex h-[72vh] w-full max-w-5xl items-center justify-center overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <AnimatePresence mode="wait" custom={slideDirection}>
                <motion.div
                  key={activePhoto.id}
                  custom={slideDirection}
                  initial={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { x: slideDirection * 90, opacity: 0, scale: 0.96 }
                  }
                  animate={{ x: 0, opacity: 1, scale: 1 }}
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { x: slideDirection * -90, opacity: 0, scale: 0.96 }
                  }
                  transition={{ duration: 0.35, ease: 'easeOut' }}
                  className="relative h-full w-full"
                >
                  <Image
                    src={activePhoto.url}
                    alt={activePhoto.alt}
                    fill
                    placeholder="blur"
                    blurDataURL={activePhoto.blurDataUrl}
                    className="object-contain"
                    sizes="95vw"
                  />
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Bottom Caption + Fading Counter "3 / 12" */}
            <div
              className="mt-4 flex flex-col items-center text-center"
              onClick={(e) => e.stopPropagation()}
            >
              <p className="max-w-xl text-sm sm:text-base text-white/90">{activePhoto.alt}</p>
              <AnimatePresence mode="wait">
                <motion.span
                  key={selectedIndex}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="mt-1.5 rounded-full bg-white/15 px-3.5 py-1 text-xs font-medium tracking-widest text-white/80"
                >
                  {selectedIndex + 1} / {filteredPhotos.length}
                </motion.span>
              </AnimatePresence>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
