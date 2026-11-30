'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, useScroll, useTransform, useReducedMotion, AnimatePresence } from 'framer-motion';
import { COUPLE_INFO, EVENT_LIST } from '@/data/weddingData';
import { EventId, Guest, WeddingEvent } from '@/types/wedding';
import { useGuest } from '@/context/GuestContext';
import { EnvelopeGate } from '@/components/envelope/EnvelopeGate';
import { FlipCountdown } from '@/components/common/FlipCountdown';
import { TopNavigation } from '@/components/common/TopNavigation';
import { SmartWeddingImage } from '@/components/common/SmartWeddingImage';
import { WeddingSlideshowPlayer } from '@/components/album/WeddingSlideshowPlayer';
import {
  Calendar,
  MapPin,
  ArrowRight,
  ChevronDown,
  Sparkles,
  Heart,
  Images,
  MessageSquareHeart,
  CheckCircle2,
} from 'lucide-react';

interface MainInvitationViewProps {
  personalizedGuest?: Guest | null;
}

export function MainInvitationView({ personalizedGuest = null, slugToken }: { personalizedGuest?: Guest | null; slugToken?: string }) {
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion() ?? false;
  const {
    guest,
    setGuest,
    resolveGuestBySlug,
    envelopeOpened,
    setEnvelopeOpened,
    incrementPageViews,
    gatePhotos,
    slideshow,
  } = useGuest();
  const mainHeroUrl = gatePhotos?.main?.url || COUPLE_INFO.heroImage;

  const [isMobile, setIsMobile] = useState(false);
  const [publicEventFilter, setPublicEventFilter] = useState<EventId | 'all'>('all');
  const [activeCarouselIdx, setActiveCarouselIdx] = useState(0);
  const [navigatingEventId, setNavigatingEventId] = useState<EventId | null>(null);

  const heroSectionRef = useRef<HTMLElement>(null);
  const carouselRef = useRef<HTMLDivElement>(null);

  // Sync personalizedGuest from server route or client store into GuestContext
  useEffect(() => {
    if (personalizedGuest) {
      setGuest(personalizedGuest);
    } else if (slugToken) {
      const resolved = resolveGuestBySlug(slugToken);
      if (resolved) setGuest(resolved);
    }
  }, [personalizedGuest, slugToken, resolveGuestBySlug, setGuest]);

  const activeGuest = personalizedGuest || (slugToken ? resolveGuestBySlug(slugToken) : null) || guest;

  useEffect(() => {
    const updateViewport = () => setIsMobile(window.innerWidth < 768);
    updateViewport();
    window.addEventListener('resize', updateViewport);
    return () => window.removeEventListener('resize', updateViewport);
  }, []);

  // Increment page view stat once on client mount (pure client state, no DB needed)
  useEffect(() => {
    incrementPageViews();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Parallax Hero: translateY = scrollY * 0.3 on desktop; disabled on mobile & reduced-motion
  const { scrollY } = useScroll();
  const heroParallaxY = useTransform(
    scrollY,
    [0, 900],
    [0, prefersReducedMotion || isMobile ? 0 : 270]
  );
  const scrollIndicatorOpacity = useTransform(scrollY, [0, 180], [1, 0]);

  const handleEnvelopeOpened = () => {
    setEnvelopeOpened(true);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    }
  };

  // Filter events:
  // - If personalized guest link: ONLY show the events the guest is invited to
  // - If public link: show all 3 cards + filter pill "Bạn được mời sự kiện nào?"
  const displayedEvents: WeddingEvent[] = React.useMemo(() => {
    if (activeGuest && activeGuest.invitedEvents.length > 0) {
      return EVENT_LIST.filter((ev) => activeGuest.invitedEvents.includes(ev.id));
    }
    if (publicEventFilter === 'all') {
      return EVENT_LIST;
    }
    return EVENT_LIST.filter((ev) => ev.id === publicEventFilter);
  }, [activeGuest, publicEventFilter]);

  // Handle mobile snap carousel scroll position to update active indicator dot
  const handleCarouselScroll = () => {
    if (!carouselRef.current) return;
    const container = carouselRef.current;
    const cardWidth = container.clientWidth * 0.85;
    const index = Math.round(container.scrollLeft / cardWidth);
    setActiveCarouselIdx(Math.max(0, Math.min(displayedEvents.length - 1, index)));
  };

  // Click card: shared transition -> Page 2 slides in from right (0.5s ease-in-out), old page fades + slides slightly left
  const handleSelectEventCard = (eventId: EventId) => {
    if (prefersReducedMotion) {
      router.push(`/su-kien/${eventId}`);
      return;
    }
    setNavigatingEventId(eventId);
    setTimeout(() => {
      router.push(`/su-kien/${eventId}`);
    }, 420);
  };

  return (
    <>
      {/* TRANG 0: ENVELOPE GATE (shown until user clicks the wax seal) */}
      <AnimatePresence>
        {!envelopeOpened && (
          <EnvelopeGate
            onOpened={handleEnvelopeOpened}
            guestName={activeGuest?.name}
            guestHonorific={activeGuest?.honorific}
          />
        )}
      </AnimatePresence>

      {/* TRANG 1: MAIN INVITATION PAGE */}
      <motion.div
        animate={
          navigatingEventId && !prefersReducedMotion
            ? { x: -60, opacity: 0 }
            : { x: 0, opacity: 1 }
        }
        transition={{ duration: 0.45, ease: 'easeInOut' }}
        className="min-h-screen bg-[#FFFDF9] text-[#3A322A]"
      >
        <TopNavigation />

        <main id="main-content">
          {/* A. KHỐI HERO (100vh) */}
          <section
            ref={heroSectionRef}
            className="relative flex min-h-[calc(100vh-57px)] w-full flex-col items-center justify-center overflow-hidden px-4 py-16 text-center text-white"
            aria-label="Lời mời đám cưới chính"
          >
            {/* Full-screen Wedding Photo with Desktop Parallax */}
            <motion.div
              style={{ y: heroParallaxY }}
              className="pointer-events-none absolute inset-0 -top-12 -bottom-12 z-0"
            >
              <SmartWeddingImage
                src={mainHeroUrl}
                alt={`Ảnh cưới của ${COUPLE_INFO.groomName} và ${COUPLE_INFO.brideName}`}
                priority
                size="full"
                className="h-full w-full object-cover object-center"
              />
            </motion.div>

            {/* Dark gradient overlay 35% from bottom up + subtle vignette for text legibility */}
            <div
              className="pointer-events-none absolute inset-0 z-10"
              style={{
                background:
                  'linear-gradient(to top, rgba(22, 18, 15, 0.78) 0%, rgba(28, 23, 19, 0.42) 50%, rgba(28, 23, 19, 0.35) 100%)',
              }}
              aria-hidden="true"
            />

            {/* Sequential Hero Text Reveal */}
            <div className="relative z-20 mx-auto flex max-w-4xl flex-col items-center">
              {/* 1. Personalized Greeting (0.5s) */}
              {activeGuest ? (
                <motion.div
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
                  animate={envelopeOpened ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.5, delay: 0.1 }}
                  className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#D4AF6A]/55 bg-[#1E1915]/60 px-5 py-2 text-sm sm:text-base backdrop-blur-md"
                >
                  <Sparkles className="h-4 w-4 text-[#F5D796]" aria-hidden="true" />
                  <span>
                    Kính mời {activeGuest.honorific || 'anh/chị'}{' '}
                    <strong className="font-semibold text-[#F5D796]">{activeGuest.name}</strong>
                  </span>
                </motion.div>
              ) : (
                <motion.div
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
                  animate={envelopeOpened ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.5, delay: 0.1 }}
                  className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/30 px-4 py-1.5 text-xs uppercase tracking-[0.2em] text-[#F5D796] backdrop-blur-sm"
                >
                  <span>Thiệp Cưới Trực Tuyến</span>
                </motion.div>
              )}

              {/* 2. "TRÂN TRỌNG KÍNH MỜI" uppercase wide letter-spacing (delay 0.2s) */}
              <motion.p
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
                animate={envelopeOpened ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="invitation-kicker text-[#F5F0E8]/90"
              >
                TRÂN TRỌNG KÍNH MỜI
              </motion.p>

              {/* 3. Bride & Groom Short Names in artistic wedding script font + stylized "&" bounce */}
              <h1 className="heading-script-couple mt-4 flex flex-col items-center justify-center gap-1 sm:flex-row sm:gap-7 text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.45)]">
                <motion.span
                  initial={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, y: 24, filter: 'blur(8px)' }
                  }
                  animate={
                    envelopeOpened
                      ? { opacity: 1, y: 0, filter: 'blur(0px)' }
                      : {}
                  }
                  transition={{ duration: 0.75, delay: 0.4, ease: 'easeOut' }}
                  className="whitespace-nowrap"
                >
                  {COUPLE_INFO.groomShort}
                </motion.span>

                <motion.span
                  initial={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 0 }
                  }
                  animate={
                    envelopeOpened
                      ? prefersReducedMotion
                        ? { opacity: 1 }
                        : { opacity: 1, scale: [0, 1.24, 1] }
                      : {}
                  }
                  transition={{ duration: 0.65, delay: 0.9, ease: 'easeOut' }}
                  className="font-serif italic font-normal text-[#F5D796] px-2 text-3xl sm:text-5xl"
                >
                  &amp;
                </motion.span>

                <motion.span
                  initial={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, y: 24, filter: 'blur(8px)' }
                  }
                  animate={
                    envelopeOpened
                      ? { opacity: 1, y: 0, filter: 'blur(0px)' }
                      : {}
                  }
                  transition={{ duration: 0.75, delay: 0.55, ease: 'easeOut' }}
                  className="whitespace-nowrap"
                >
                  {COUPLE_INFO.brideShort}
                </motion.span>
              </h1>

              {/* 4. Main Wedding Date "20 . 12 . 2026" (delay 1.0s) */}
              <motion.div
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
                animate={envelopeOpened ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.6, delay: 1.0 }}
                className="mt-6 flex items-center gap-4"
              >
                <span className="h-[1px] w-10 sm:w-16 bg-[#F5D796]/60" aria-hidden="true" />
                <p className="font-serif text-xl sm:text-2xl tracking-[0.28em] text-[#FFFDF9] font-medium">
                  {COUPLE_INFO.mainDateDisplay}
                </p>
                <span className="h-[1px] w-10 sm:w-16 bg-[#F5D796]/60" aria-hidden="true" />
              </motion.div>

              {/* 5. Flip-clock Countdown 3 boxes NGÀY / GIỜ / PHÚT (delay 1.2s) */}
              <motion.div
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 24 }}
                animate={envelopeOpened ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.65, delay: 1.2, ease: 'easeOut' }}
                className="mt-8"
              >
                <FlipCountdown
                  targetIsoDate={COUPLE_INFO.mainIsoDate}
                  variant="hero"
                />
              </motion.div>

              {/* CTA to scroll to 3 Event Cards */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={envelopeOpened ? { opacity: 1 } : {}}
                transition={{ duration: 0.6, delay: 1.45 }}
                className="mt-10"
              >
                <a
                  href="#events-section"
                  className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/15 px-6 py-3 text-xs sm:text-sm font-medium uppercase tracking-[0.18em] text-white backdrop-blur-md transition hover:bg-white hover:text-[#3A322A]"
                >
                  <span>Khám phá {activeGuest ? `${displayedEvents.length} buổi lễ của bạn` : '3 buổi lễ'}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </motion.div>
            </div>

            {/* 6. Scroll Indicator blinking arrow at bottom */}
            <motion.a
              href="#events-section"
              aria-label="Cuộn xuống xem danh sách sự kiện"
              style={{ opacity: scrollIndicatorOpacity }}
              animate={
                prefersReducedMotion
                  ? undefined
                  : { y: [0, 10, 0] }
              }
              transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute bottom-6 left-1/2 z-20 -translate-x-1/2 flex flex-col items-center gap-1 text-white/80 hover:text-white"
            >
              <span className="text-[10px] uppercase tracking-[0.22em]">Cuộn xuống</span>
              <ChevronDown className="h-5 w-5" aria-hidden="true" />
            </motion.a>
          </section>

          {/* B. KHỐI 3 CARD SỰ KIỆN */}
          <section
            id="events-section"
            className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28"
            aria-labelledby="events-heading"
          >
            {/* Section Header */}
            <div className="mx-auto max-w-2xl text-center">
              <span className="invitation-kicker text-[#C97B63]">Hành Trình Hạnh Phúc</span>
              <h2 id="events-heading" className="heading-section mt-2 text-[#3A322A]">
                {activeGuest
                  ? `Sự kiện trân trọng kính mời ${activeGuest.name}`
                  : 'Chúng tôi có 3 buổi lễ – mời bạn xem chi tiết'}
              </h2>
              <p className="prose-wedding mx-auto mt-3 text-sm sm:text-base text-[#9A8C76]">
                {activeGuest ? (
                  <>
                    Niềm vui của hai gia đình sẽ trọn vẹn hơn khi có sự hiện diện của{' '}
                    {activeGuest.honorific || 'bạn'} tại{' '}
                    <strong className="text-[#3A322A]">
                      {displayedEvents.map((e) => e.name).join(' & ')}
                    </strong>
                    .
                  </>
                ) : (
                  COUPLE_INFO.storyQuote
                )}
              </p>

              {/* Public Link Filter Pill: "Bạn được mời sự kiện nào?" */}
              {!activeGuest && (
                <div className="mt-8 flex flex-col items-center gap-3">
                  <span className="text-xs font-medium uppercase tracking-[0.16em] text-[#9A8C76]">
                    Bạn được mời sự kiện nào?
                  </span>
                  <div
                    role="group"
                    aria-label="Lọc theo sự kiện bạn được mời"
                    className="inline-flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-[#D9CDB8] bg-[#F5F0E8]/80 p-1.5"
                  >
                    <button
                      type="button"
                      onClick={() => setPublicEventFilter('all')}
                      aria-pressed={publicEventFilter === 'all'}
                      className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-medium transition-all duration-300 ${
                        publicEventFilter === 'all'
                          ? 'bg-[#C97B63] text-white shadow-sm'
                          : 'text-[#3A322A] hover:bg-white/70'
                      }`}
                    >
                      Tất cả 3 sự kiện
                    </button>
                    {EVENT_LIST.map((ev) => {
                      const isSelected = publicEventFilter === ev.id;
                      return (
                        <button
                          key={ev.id}
                          type="button"
                          onClick={() => setPublicEventFilter(ev.id)}
                          aria-pressed={isSelected}
                          style={{
                            backgroundColor: isSelected ? ev.accentColor : undefined,
                            color: isSelected ? '#3A322A' : undefined,
                          }}
                          className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm font-medium transition-all duration-300 ${
                            isSelected
                              ? 'shadow-sm font-semibold'
                              : 'text-[#3A322A] hover:bg-white/70'
                          }`}
                        >
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: ev.accentColor }}
                            aria-hidden="true"
                          />
                          <span>
                            {ev.name} ({ev.shortTitle})
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Option for personalized guest to switch to public view if they want to see all */}
              {activeGuest && (
                <div className="mt-4 flex items-center justify-center gap-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F0E8] px-3.5 py-1 text-xs text-[#9A8C76]">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#C97B63]" aria-hidden="true" />
                    Đã lọc theo lời mời cá nhân của bạn
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setGuest(null);
                      router.push('/');
                    }}
                    className="text-xs font-medium text-[#C97B63] underline underline-offset-4 hover:text-[#3A322A]"
                  >
                    Xem toàn bộ 3 lễ
                  </button>
                </div>
              )}
            </div>

            {/* Cards Grid (Desktop horizontal / single centered larger card) or Snap Carousel (Mobile) */}
            <div
              ref={carouselRef}
              onScroll={handleCarouselScroll}
              className={`mt-12 ${
                displayedEvents.length === 1
                  ? 'flex justify-center'
                  : displayedEvents.length === 2
                  ? 'flex gap-7 overflow-x-auto snap-x snap-mandatory pb-6 md:grid md:grid-cols-2 md:max-w-5xl md:mx-auto md:overflow-visible'
                  : 'flex gap-7 overflow-x-auto snap-x snap-mandatory pb-6 md:grid md:grid-cols-3 md:overflow-visible'
              }`}
            >
              {displayedEvents.map((event, idx) => {
                const isSingleCard = displayedEvents.length === 1;
                return (
                  <motion.article
                    key={event.id}
                    initial={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: 28, scale: 0.95 }
                    }
                    whileInView={
                      prefersReducedMotion
                        ? { opacity: 1 }
                        : { opacity: 1, y: 0, scale: 1 }
                    }
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      duration: 0.7,
                      delay: prefersReducedMotion ? 0 : idx * 0.15,
                      ease: 'easeOut',
                    }}
                    whileHover={
                      prefersReducedMotion
                        ? undefined
                        : { y: -8, transition: { duration: 0.35, ease: 'easeOut' } }
                    }
                    onClick={() => handleSelectEventCard(event.id)}
                    className={`group relative flex flex-col justify-between overflow-hidden rounded-3xl border-2 cursor-pointer select-none snap-center shrink-0 transition-shadow duration-300 ${
                      isSingleCard
                        ? 'w-full max-w-[540px] min-h-[580px] sm:min-h-[640px]'
                        : 'w-[88vw] max-w-[420px] md:w-full md:max-w-none min-h-[530px] sm:min-h-[580px]'
                    } ${event.isNearest ? 'pulse-nearest-card' : 'shadow-xl hover:shadow-2xl'}`}
                    style={{
                      borderColor: event.accentColor,
                    }}
                  >
                    {/* Card Background Photo (Ảnh cổng từng sự kiện) with 1 -> 1.06 hover zoom (0.35s) */}
                    <div className="absolute inset-0 overflow-hidden">
                      <SmartWeddingImage
                        src={gatePhotos?.[event.id]?.url || event.cardImage}
                        alt={
                          gatePhotos?.[event.id]?.caption ||
                          `Ảnh cổng ${event.fullTitle} tại ${event.venueName}`
                        }
                        size="thumb"
                        className="h-full w-full object-cover transition-transform duration-350 ease-out group-hover:scale-[1.06]"
                      />
                      {/* Lighter Event Accent Color Overlay (30%) so wedding photo is vivid and clear */}
                      <div
                        className="absolute inset-0 mix-blend-multiply opacity-30 transition-opacity duration-300 group-hover:opacity-40"
                        style={{ backgroundColor: event.accentColor }}
                        aria-hidden="true"
                      />
                      <div
                        className="absolute inset-0 bg-gradient-to-t from-[#1D1814]/95 via-[#1D1814]/35 to-transparent"
                        aria-hidden="true"
                      />
                    </div>

                    {/* Top Row: Event Tag & "Sắp diễn ra" Pulsing Badge */}
                    <div className="relative z-10 flex items-center justify-between p-6">
                      <span
                        className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#3A322A] shadow-sm"
                        style={{ backgroundColor: event.accentColor }}
                      >
                        Ảnh cổng • {event.name}
                      </span>

                      {event.isNearest && (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-black/55 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-md">
                          <span
                            className="h-2 w-2 rounded-full animate-ping"
                            style={{ backgroundColor: event.accentColor }}
                            aria-hidden="true"
                          />
                          <span
                            className="h-2 w-2 -ml-3 rounded-full"
                            style={{ backgroundColor: event.accentColor }}
                            aria-hidden="true"
                          />
                          <span>Sắp diễn ra</span>
                        </span>
                      )}
                    </div>

                    {/* Bottom Content: Title, Date/Time, Short Address, CTA Button */}
                    <div className="relative z-10 mt-auto flex flex-col p-6 text-white">
                      <p className="text-xs uppercase tracking-[0.2em] text-white/80">
                        {event.hostTitle}
                      </p>
                      <h3 className="heading-card mt-1 font-serif text-2xl sm:text-3xl font-semibold text-white">
                        {event.shortTitle}
                      </h3>

                      <div className="mt-4 space-y-2 border-t border-white/20 pt-4 text-xs sm:text-sm text-white/90">
                        <div className="flex items-center gap-2.5">
                          <Calendar
                            className="h-4 w-4 shrink-0"
                            style={{ color: event.accentColor }}
                            aria-hidden="true"
                          />
                          <span>
                            {event.dateDisplay} • <strong>{event.timeDisplay}</strong>
                          </span>
                        </div>
                        <div className="flex items-start gap-2.5">
                          <MapPin
                            className="h-4 w-4 shrink-0 mt-0.5"
                            style={{ color: event.accentColor }}
                            aria-hidden="true"
                          />
                          <span className="line-clamp-2">{event.shortAddress}</span>
                        </div>
                      </div>

                      <div className="mt-6">
                        <span
                          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/35 bg-white/15 px-4 py-3 text-xs sm:text-sm font-semibold tracking-wider uppercase text-white backdrop-blur-sm transition-colors duration-300 group-hover:border-transparent group-hover:text-[#3A322A]"
                          style={
                            {
                              '--hover-bg': event.accentColor,
                            } as React.CSSProperties
                          }
                        >
                          <span className="transition-colors duration-300 group-hover:text-white">
                            Xem chi tiết →
                          </span>
                        </span>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>

            {/* Mobile Carousel Snap Indicator Dots (active dot scales up) */}
            {displayedEvents.length > 1 && (
              <div
                className="mt-2 flex items-center justify-center gap-2 md:hidden"
                aria-label="Chỉ báo vị trí thẻ sự kiện"
              >
                {displayedEvents.map((ev, idx) => {
                  const isActive = idx === activeCarouselIdx;
                  return (
                    <button
                      key={ev.id}
                      type="button"
                      aria-label={`Cuộn tới thẻ ${ev.name}`}
                      onClick={() => {
                        if (!carouselRef.current) return;
                        const cardWidth = carouselRef.current.clientWidth * 0.85;
                        carouselRef.current.scrollTo({
                          left: idx * cardWidth,
                          behavior: prefersReducedMotion ? 'auto' : 'smooth',
                        });
                        setActiveCarouselIdx(idx);
                      }}
                      className={`h-2.5 rounded-full transition-all duration-300 ${
                        isActive ? 'w-7 bg-[#C97B63] scale-110' : 'w-2.5 bg-[#D9CDB8]'
                      }`}
                    />
                  );
                })}
              </div>
            )}

            {/* Embedded Wedding Slideshow Section on Main Invitation Page */}
            {slideshow && slideshow.slides.length > 0 && (
              <div className="mt-20">
                <div className="mb-6 text-center">
                  <span className="invitation-kicker text-[#C97B63]">Thước Phim Kỷ Niệm</span>
                  <h2 className="heading-section mt-2 text-[#3A322A]">
                    Slide Ảnh Cưới {COUPLE_INFO.groomShort} &amp; {COUPLE_INFO.brideShort}
                  </h2>
                </div>
                <WeddingSlideshowPlayer config={slideshow} />
              </div>
            )}

            {/* Quick Links to Album & RSVP + Wishes Wall */}
            <div className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div className="flex flex-col justify-between rounded-2xl border border-[#D9CDB8] bg-[#F5F0E8]/70 p-6 sm:p-8">
                <div>
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#C97B63]/15 text-[#C97B63]">
                    <Images className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="heading-card mt-4 text-[#3A322A]">Album Ảnh Cưới Của Chúng Mình</h3>
                  <p className="mt-2 text-sm text-[#9A8C76]">
                    Cùng ngắm nhìn bộ ảnh cưới kỷ niệm đáng nhớ nhất của {COUPLE_INFO.groomShort} &amp;{' '}
                    {COUPLE_INFO.brideShort}.
                  </p>
                </div>
                <div className="mt-6">
                  <Link
                    href="/album"
                    className="inline-flex items-center gap-2 rounded-full bg-[#3A322A] px-5 py-2.5 text-xs sm:text-sm font-medium text-[#FFFDF9] transition hover:bg-[#C97B63]"
                  >
                    <span>Mở Album Cưới</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-2xl border border-[#D9CDB8] bg-[#F5F0E8]/70 p-6 sm:p-8">
                <div>
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#C97B63]/15 text-[#C97B63]">
                    <MessageSquareHeart className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="heading-card mt-4 text-[#3A322A]">Xác Nhận Tham Dự &amp; Sổ Lưu Bút</h3>
                  <p className="mt-2 text-sm text-[#9A8C76]">
                    Gửi lời chúc phúc tốt đẹp và xác nhận sự hiện diện của bạn để gia đình chuẩn bị chu đáo nhất.
                  </p>
                </div>
                <div className="mt-6">
                  <Link
                    href="/rsvp"
                    className="inline-flex items-center gap-2 rounded-full bg-[#C97B63] px-5 py-2.5 text-xs sm:text-sm font-medium text-white transition hover:bg-[#3A322A]"
                  >
                    <span>Gửi RSVP &amp; Lời chúc</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </section>
        </main>

        {/* Footer */}
        <footer className="border-t border-[#D9CDB8]/60 bg-[#F5F0E8] py-12 text-center text-xs text-[#9A8C76]">
          <div className="mx-auto max-w-4xl px-4">
            <p className="font-script text-3xl sm:text-4xl text-[#3A322A]">
              {COUPLE_INFO.groomShort} <span className="text-[#C97B63] px-1">&amp;</span> {COUPLE_INFO.brideShort}
            </p>
            <p className="mt-2">Sự hiện diện của quý khách là niềm vinh hạnh lớn lao của gia đình chúng tôi.</p>
          </div>
        </footer>
      </motion.div>
    </>
  );
}
