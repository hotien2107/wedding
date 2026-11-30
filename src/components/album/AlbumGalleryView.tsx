'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { COUPLE_INFO } from '@/data/weddingData';
import { useGuest } from '@/context/GuestContext';
import { TopNavigation } from '@/components/common/TopNavigation';
import { SmartWeddingImage } from '@/components/common/SmartWeddingImage';
import { WeddingSlideshowPlayer } from '@/components/album/WeddingSlideshowPlayer';
import {
  ZoomIn,
  X,
  ChevronLeft,
  ChevronRight,
  Download,
  Check,
  Heart,
} from 'lucide-react';

export function AlbumGalleryView() {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const { photos: storePhotos, slideshow } = useGuest();
  const photos = React.useMemo(
    () => storePhotos.filter((p) => p.visible).sort((a, b) => a.order - b.order),
    [storePhotos]
  );

  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [slideDirection, setSlideDirection] = useState<number>(1);
  const [downloadingAll, setDownloadingAll] = useState<boolean>(false);

  const dialogRef = useRef<HTMLDialogElement>(null);
  const touchStartX = useRef<number | null>(null);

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
    if (selectedIndex === null || photos.length === 0) return;
    setSlideDirection(-1);
    setSelectedIndex((prev) =>
      prev === null ? 0 : (prev - 1 + photos.length) % photos.length
    );
  }, [selectedIndex, photos.length]);

  const showNext = useCallback(() => {
    if (selectedIndex === null || photos.length === 0) return;
    setSlideDirection(1);
    setSelectedIndex((prev) =>
      prev === null ? 0 : (prev + 1) % photos.length
    );
  }, [selectedIndex, photos.length]);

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

  const activePhoto = selectedIndex !== null ? photos[selectedIndex] : null;

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#3A322A]">
      <TopNavigation />

      <main id="main-content" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        {/* Header Row + "Tải tất cả" Button top-right */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 border-b border-[#D9CDB8]/60 pb-8">
          <div>
            <span className="invitation-kicker text-[#C97B63]">Khoảnh Khắc Hạnh Phúc</span>
            <h1 className="heading-section mt-2 text-[#3A322A]">
              Album Ảnh Cưới {COUPLE_INFO.groomShort} &amp; {COUPLE_INFO.brideShort}
            </h1>
            <p className="mt-2 text-sm text-[#9A8C76]">
              Bộ ảnh kỷ niệm chung của hai chúng mình ({photos.length} khung hình).
            </p>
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
                <span>Tải tất cả ({photos.length} ảnh)</span>
              </>
            )}
          </button>
        </div>

        {/* WEDDING SLIDESHOW CINEMA PLAYER WITH AUTOMATIC EFFECTS */}
        {slideshow && slideshow.slides.length > 0 && (
          <section className="mt-10" aria-label="Trình chiếu Slide ảnh cưới">
            <WeddingSlideshowPlayer config={slideshow} />
          </section>
        )}

        {/* Unified Photo Grid */}
        <div className="mt-14 mb-6 flex items-center justify-between border-t border-[#D9CDB8]/60 pt-8">
          <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#3A322A]">
            Toàn Bộ Khung Hình Trong Album ({photos.length} ảnh)
          </h2>
          <span className="text-xs text-[#9A8C76]">Chạm vào từng ảnh để xem kích thước gốc</span>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {photos.map((photo, idx) => {
            const heightClass =
              photo.aspectRatio === 'landscape'
                ? 'h-[280px] sm:h-[300px]'
                : photo.aspectRatio === 'square'
                ? 'h-[340px] sm:h-[350px]'
                : 'h-[420px] sm:h-[440px]';

            return (
              <motion.figure
                key={photo.id}
                initial={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: 16 }
                }
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.4,
                  delay: prefersReducedMotion ? 0 : (idx % 6) * 0.06,
                  ease: 'easeOut',
                }}
                className="group relative overflow-hidden rounded-2xl border border-[#D9CDB8]/75 bg-[#F5F0E8] shadow-sm"
              >
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => openLightbox(idx)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      openLightbox(idx);
                    }
                  }}
                  aria-label={`Phóng to ảnh: ${photo.alt}`}
                  className={`relative w-full overflow-hidden ${heightClass} cursor-pointer`}
                >
                  <SmartWeddingImage
                    src={photo.thumbUrl || photo.url}
                    alt={photo.alt}
                    size="thumb"
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
                  />

                  {/* Dark overlay + center zoom icon on hover */}
                  <div
                    className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                    aria-hidden="true"
                  >
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/25 text-white backdrop-blur-md transition-transform duration-300 group-hover:scale-110">
                      <ZoomIn className="h-5 w-5" />
                    </span>
                  </div>

                  {/* Subtle index badge at bottom-left */}
                  <div className="pointer-events-none absolute bottom-3 left-3 z-10">
                    <span className="inline-flex items-center gap-1 rounded-full bg-black/55 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-md">
                      <Heart className="h-3 w-3 text-[#E8B4B8]" />
                      <span>#{idx + 1}</span>
                    </span>
                  </div>
                </div>
              </motion.figure>
            );
          })}
        </div>
      </main>

      {/* NATIVE <dialog> LIGHTBOX */}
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

            <div
              className="relative flex h-[75vh] w-full max-w-5xl items-center justify-center overflow-hidden"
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
                  className="relative flex h-full w-full items-center justify-center"
                >
                  <SmartWeddingImage
                    src={activePhoto.url}
                    alt={activePhoto.alt}
                    size="full"
                    className="max-h-full max-w-full object-contain"
                  />
                </motion.div>
              </AnimatePresence>
            </div>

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
                  {selectedIndex + 1} / {photos.length}
                </motion.span>
              </AnimatePresence>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
