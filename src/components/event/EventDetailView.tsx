'use client';

import React, { useState, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  motion,
  AnimatePresence,
  useScroll,
  useSpring,
  useReducedMotion,
} from 'framer-motion';
import { EVENT_LIST, WEDDING_EVENTS, COUPLE_INFO } from '@/data/weddingData';
import { EventId, AttendingStatus, TimelineItem } from '@/types/wedding';
import { useGuest } from '@/context/GuestContext';
import { FlipCountdown } from '@/components/common/FlipCountdown';
import { TopNavigation } from '@/components/common/TopNavigation';
import { downloadEventICS } from '@/lib/ics';
import {
  Calendar,
  MapPin,
  Navigation,
  CalendarPlus,
  Heart,
  Sparkles,
  Wine,
  Music,
  Camera,
  HandHeart,
  Gem,
  ArrowLeft,
  Loader2,
  ExternalLink,
} from 'lucide-react';

interface EventDetailViewProps {
  initialEventId: EventId;
}

function TimelineIcon({ type, color }: { type: TimelineItem['icon']; color: string }) {
  const props = { className: 'h-4 w-4', style: { color }, 'aria-hidden': true as const };
  switch (type) {
    case 'ring':
      return <Gem {...props} />;
    case 'champagne':
      return <Wine {...props} />;
    case 'music':
      return <Music {...props} />;
    case 'camera':
      return <Camera {...props} />;
    case 'heart':
      return <Heart {...props} />;
    case 'farewell':
      return <HandHeart {...props} />;
    default:
      return <Sparkles {...props} />;
  }
}

export function EventDetailView({ initialEventId }: EventDetailViewProps) {
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion() ?? false;
  const { guest, submitRsvp, gatePhotos } = useGuest();

  const [currentEventId, setCurrentEventId] = useState<EventId>(initialEventId);
  const event = WEDDING_EVENTS[currentEventId] || WEDDING_EVENTS['nha-gai'];
  const eventGateSlot = gatePhotos?.[currentEventId];
  const eventGatePhotoUrl = eventGateSlot?.url || event.cardImage;
  const eventHeroBannerUrl = eventGateSlot?.bannerUrl || eventGatePhotoUrl || event.heroImage;

  // Timeline scroll-progress vertical line ref
  const timelineContainerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: timelineContainerRef,
    offset: ['start 75%', 'end 65%'],
  });
  const scaleY = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 28,
    restDelta: 0.001,
  });

  // Event-specific RSVP Form State
  const existingRsvp = guest?.rsvp?.[currentEventId];
  const [guestNameInput, setGuestNameInput] = useState<string>(guest?.name || '');
  const [attending, setAttending] = useState<AttendingStatus>(existingRsvp?.attending || 'yes');
  const [companions, setCompanions] = useState<number>(existingRsvp?.companions ?? 1);
  const [nameFocused, setNameFocused] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  const handleTabSwitch = (newEventId: EventId) => {
    if (newEventId === currentEventId) return;
    setCurrentEventId(newEventId);
    setSubmittedSuccess(false);
    // Keep URL in sync without full page reload
    window.history.replaceState(null, '', `/su-kien/${newEventId}`);
  };

  const handleRsvpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setSubmittedSuccess(false);

    submitRsvp(guest?.id || 'public-guest', guestNameInput.trim() || guest?.name || 'Khách quý', [
      {
        eventId: currentEventId,
        attending,
        companions: attending === 'yes' ? companions : 0,
      },
    ]);

    // Spec: Spinner 0.8s -> SVG tick draw -> "Đã ghi nhận, cảm ơn bạn!" fade-up
    setTimeout(() => {
      setSubmitting(false);
      setSubmittedSuccess(true);
    }, 800);
  };

  const homeHref = guest ? `/thiep/${guest.slug}-${guest.token}` : '/';

  return (
    <motion.div
      initial={prefersReducedMotion ? { opacity: 0 } : { x: '100%', opacity: 0.5 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: 'easeInOut' }}
      className="min-h-screen bg-[#FFFDF9] text-[#3A322A]"
      style={
        {
          '--event-accent': event.accentColor,
          '--event-dark': event.accentDark,
          '--event-light': event.accentLight,
        } as React.CSSProperties
      }
    >
      <TopNavigation />

      {/* FIXED TOP 3-EVENT SWITCHER BAR */}
      <div className="sticky top-[57px] z-30 border-b border-[#D9CDB8]/70 bg-[#FFFDF9]/95 shadow-sm backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl items-center justify-center px-4">
          <div
            role="tablist"
            aria-label="Chuyển nhanh giữa 3 sự kiện đám cưới"
            className="grid w-full grid-cols-3"
          >
            {EVENT_LIST.map((ev) => {
              const isActive = ev.id === currentEventId;
              const isInvited = !guest || guest.invitedEvents.includes(ev.id);
              return (
                <button
                  key={ev.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleTabSwitch(ev.id)}
                  className={`relative flex flex-col items-center justify-center py-3.5 px-2 text-xs sm:text-sm font-medium transition-colors duration-300 ${
                    isActive
                      ? 'text-[#3A322A] font-semibold'
                      : 'text-[#9A8C76] hover:text-[#3A322A]'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <span
                      className="h-2.5 w-2.5 rounded-full transition-transform duration-300"
                      style={{
                        backgroundColor: ev.accentColor,
                        transform: isActive ? 'scale(1.25)' : 'scale(1)',
                      }}
                      aria-hidden="true"
                    />
                    <span>{ev.name}</span>
                    {guest && isInvited && (
                      <span className="hidden sm:inline-block rounded-full bg-[#F5F0E8] px-2 py-0.5 text-[10px] text-[#3A322A]">
                        Được mời
                      </span>
                    )}
                  </div>
                  <span className="mt-0.5 text-[11px] opacity-75 hidden sm:block">
                    {ev.shortTitle}
                  </span>

                  {/* Sliding Active Underline with Framer Motion layoutId (0.3s) */}
                  {isActive && (
                    <motion.div
                      layoutId="event-active-tab-underline"
                      transition={{ duration: 0.3, ease: 'easeInOut' }}
                      className="absolute bottom-0 inset-x-3 h-[3px] rounded-t-full"
                      style={{ backgroundColor: ev.accentColor }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* MAIN EVENT CONTENT WITH TAB TRANSITION */}
      <AnimatePresence mode="wait">
        <motion.main
          key={event.id}
          id="main-content"
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: -24 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
        >
          {/* 1. HERO SỰ KIỆN */}
          <section
            className="relative flex min-h-[72vh] w-full flex-col items-center justify-center overflow-hidden px-4 py-16 text-center text-white"
            aria-label={`Thông tin chính ${event.fullTitle}`}
          >
            <Image
              src={eventHeroBannerUrl}
              alt={event.fullTitle}
              fill
              priority
              placeholder="blur"
              blurDataURL={event.blurDataUrl}
              className="object-cover object-center"
              sizes="100vw"
            />
            {/* 40% Event Accent Overlay + Dark readable gradient */}
            <div
              className="pointer-events-none absolute inset-0 mix-blend-multiply opacity-40"
              style={{ backgroundColor: event.accentColor }}
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#191512]/90 via-[#191512]/55 to-[#191512]/35"
              aria-hidden="true"
            />

            {/* Fast Sequential Hero Reveal (total ~0.8s) */}
            <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center">
              <motion.span
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.05 }}
                className="inline-flex items-center gap-2 rounded-full px-4 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-[#3A322A] shadow-sm"
                style={{ backgroundColor: event.accentColor }}
              >
                {event.hostTitle}
              </motion.span>

              <motion.h1
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.15 }}
                className="heading-hero mt-4 text-white"
              >
                {event.shortTitle.toUpperCase()}
              </motion.h1>

              <motion.p
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.25 }}
                className="mt-2 font-serif text-base sm:text-lg italic text-white/90"
              >
                Chủ hôn: {event.parentsName}
              </motion.p>

              <motion.div
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.35 }}
                className="mt-6 flex flex-wrap items-center justify-center gap-4 text-sm sm:text-base text-white/95"
              >
                <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 backdrop-blur-md">
                  <Calendar className="h-4 w-4" style={{ color: event.accentColor }} aria-hidden="true" />
                  <span>
                    {event.dateDisplay} — <strong>{event.timeDisplay}</strong>
                  </span>
                </span>
                <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 backdrop-blur-md">
                  <MapPin className="h-4 w-4" style={{ color: event.accentColor }} aria-hidden="true" />
                  <span>{event.venueName}</span>
                </span>
              </motion.div>

              {/* Event Countdown with Accent Color & Subtle Pulse every second */}
              <motion.div
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.45 }}
                className="mt-8"
              >
                <FlipCountdown
                  targetIsoDate={event.isoDateTime}
                  accentColor={event.accentDark}
                  variant="event"
                  pulseEverySecond={true}
                />
              </motion.div>

              {/* Action Buttons: "Chỉ đường" + "Thêm vào lịch (.ics)" */}
              <motion.div
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.55 }}
                className="mt-8 flex flex-wrap items-center justify-center gap-3.5"
              >
                <a
                  href="#map-section"
                  style={{ backgroundColor: event.accentColor }}
                  className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs sm:text-sm font-semibold uppercase tracking-wider text-[#3A322A] shadow-md transition hover:scale-105"
                >
                  <Navigation className="h-4 w-4" aria-hidden="true" />
                  <span>Chỉ đường</span>
                </a>

                <button
                  type="button"
                  onClick={() => downloadEventICS(event)}
                  className="inline-flex items-center gap-2 rounded-full border border-white/45 bg-white/15 px-6 py-3 text-xs sm:text-sm font-semibold uppercase tracking-wider text-white backdrop-blur-md transition hover:bg-white hover:text-[#3A322A]"
                >
                  <CalendarPlus className="h-4 w-4" aria-hidden="true" />
                  <span>Thêm vào lịch (.ics)</span>
                </button>
              </motion.div>
            </div>
          </section>

          {/* 1B. KHUNG ẢNH CỔNG ĐÓN KHÁCH RIÊNG CỦA SỰ KIỆN (Nhà gái / Nhà trai / Lễ báo hỷ) */}
          <section
            className="mx-auto max-w-4xl px-4 pt-16 pb-4 sm:px-6"
            aria-labelledby="gate-photo-heading"
          >
            <motion.div
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.65, ease: 'easeOut' }}
              style={{ backgroundColor: event.accentLight }}
              className="overflow-hidden rounded-3xl border-2 border-[#D9CDB8] p-6 sm:p-10 shadow-md"
            >
              <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-12">
                {/* Framed Gate Portrait */}
                <div className="md:col-span-6 flex justify-center">
                  <div
                    className="relative w-full max-w-[340px] aspect-[3/4] overflow-hidden rounded-2xl border-4 bg-[#FFFDF9] p-2 shadow-xl"
                    style={{ borderColor: event.accentColor }}
                  >
                    <div className="relative h-full w-full overflow-hidden rounded-xl">
                      <Image
                        src={eventGatePhotoUrl}
                        alt={
                          eventGateSlot?.caption ||
                          `Ảnh cổng ${event.name} (${event.shortTitle})`
                        }
                        fill
                        placeholder="blur"
                        blurDataURL={event.blurDataUrl}
                        className="object-cover"
                        sizes="(max-width: 768px) 85vw, 340px"
                      />
                    </div>
                  </div>
                </div>

                {/* Gate Portrait Story & Welcome Info */}
                <div className="md:col-span-6 text-center md:text-left">
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#3A322A]"
                    style={{ backgroundColor: event.accentColor }}
                  >
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Ảnh Cổng • {event.name}</span>
                  </span>

                  <h2
                    id="gate-photo-heading"
                    className="heading-section mt-3 text-2xl sm:text-3xl text-[#3A322A]"
                  >
                    {event.shortTitle}
                  </h2>

                  <p className="mt-2 font-script text-3xl sm:text-4xl text-[#C97B63]">
                    {COUPLE_INFO.groomShort} &amp; {COUPLE_INFO.brideShort}
                  </p>

                  <p className="mt-4 text-sm leading-relaxed text-[#9A8C76]">
                    {eventGateSlot?.caption ||
                      `Hình ảnh cổng chào đón quý khách tại ${event.shortTitle} (${event.name}).`}
                  </p>

                  <div className="mt-6 space-y-2.5 rounded-2xl border border-[#D9CDB8]/80 bg-[#FFFDF9] p-4 text-left text-xs sm:text-sm text-[#3A322A]">
                    <div className="flex items-center gap-2.5">
                      <Calendar
                        className="h-4 w-4 shrink-0"
                        style={{ color: event.accentDark }}
                      />
                      <span>
                        <strong>{event.dateDisplay}</strong> • {event.timeDisplay}
                      </span>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <MapPin
                        className="h-4 w-4 shrink-0 mt-0.5"
                        style={{ color: event.accentDark }}
                      />
                      <span>{event.venueName} — {event.shortAddress}</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </section>

          {/* 2. TIMELINE TRONG NGÀY (Scroll-linked vertical line + popping nodes) */}
          <section
            className="mx-auto max-w-4xl px-4 py-20 sm:px-6"
            aria-labelledby="timeline-heading"
          >
            <div className="text-center">
              <span
                className="invitation-kicker font-semibold"
                style={{ color: event.accentDark }}
              >
                Chương Trình Chi Tiết
              </span>
              <h2 id="timeline-heading" className="heading-section mt-2 text-[#3A322A]">
                Lịch trình trong ngày – {event.name}
              </h2>
              <p className="mt-2 text-sm text-[#9A8C76]">
                {event.dateDisplay} tại {event.venueName}
              </p>
            </div>

            <div
              ref={timelineContainerRef}
              className="relative mx-auto mt-14 max-w-2xl pl-8 sm:pl-12"
            >
              {/* Background static vertical track */}
              <div
                className="absolute left-3.5 sm:left-5 top-2 bottom-2 w-[2px] bg-[#D9CDB8]/60"
                aria-hidden="true"
              />

              {/* Scroll-progress animated vertical line (scaleY 0 -> 1, origin top) */}
              <motion.div
                style={{
                  scaleY: prefersReducedMotion ? 1 : scaleY,
                  transformOrigin: 'top',
                  backgroundColor: event.accentColor,
                }}
                className="absolute left-3.5 sm:left-5 top-2 bottom-2 w-[3px] rounded-full"
                aria-hidden="true"
              />

              <div className="space-y-10">
                {event.timeline.map((item, idx) => (
                  <div key={item.time} className="relative flex items-start gap-5">
                    {/* Pop-in Circle Node (scale 0 -> 1.3 -> 1 when scrolled into view) */}
                    <motion.div
                      initial={prefersReducedMotion ? { opacity: 0 } : { scale: 0, opacity: 0 }}
                      whileInView={
                        prefersReducedMotion
                          ? { opacity: 1 }
                          : { scale: [0, 1.3, 1], opacity: 1 }
                      }
                      viewport={{ once: true, amount: 0.6 }}
                      transition={{ duration: 0.5, delay: idx * 0.08, ease: 'easeOut' }}
                      style={{
                        borderColor: event.accentColor,
                        backgroundColor: '#FFFDF9',
                      }}
                      className="absolute -left-8 sm:-left-11 top-1 flex h-9 w-9 items-center justify-center rounded-full border-2 shadow-sm z-10"
                    >
                      <TimelineIcon type={item.icon} color={event.accentDark} />
                    </motion.div>

                    {/* Milestone Content Card Fade-up */}
                    <motion.div
                      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.4 }}
                      transition={{ duration: 0.6, delay: idx * 0.1, ease: 'easeOut' }}
                      style={{ backgroundColor: event.accentLight }}
                      className="w-full rounded-2xl border border-[#D9CDB8]/70 p-5 sm:p-6 shadow-sm"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className="inline-block rounded-full px-3 py-1 text-xs font-bold tracking-wider text-[#3A322A]"
                          style={{ backgroundColor: event.accentColor }}
                        >
                          {item.time}
                        </span>
                        <span className="text-xs font-medium text-[#9A8C76]">
                          Mốc {idx + 1} / {event.timeline.length}
                        </span>
                      </div>
                      <h3 className="heading-card mt-3 text-lg sm:text-xl font-semibold text-[#3A322A]">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-sm text-[#9A8C76] leading-relaxed">
                        {item.description}
                      </p>
                    </motion.div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 3. BẢN ĐỒ GOOGLE MAPS (fade-in + scale 0.96 -> 1 when scrolled into view) */}
          <section
            id="map-section"
            className="mx-auto max-w-4xl px-4 py-12 sm:px-6"
            aria-labelledby="map-heading"
          >
            <motion.div
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.65, ease: 'easeOut' }}
              className="overflow-hidden rounded-3xl border border-[#D9CDB8] bg-[#F5F0E8]/60 p-6 sm:p-8 shadow-md"
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <span
                    className="invitation-kicker font-semibold"
                    style={{ color: event.accentDark }}
                  >
                    Địa Điểm Tổ Chức
                  </span>
                  <h2 id="map-heading" className="heading-card mt-1 text-2xl text-[#3A322A]">
                    {event.venueName}
                  </h2>
                  <p className="mt-1 text-sm text-[#9A8C76]">{event.fullAddress}</p>
                </div>

                <a
                  href={event.mapDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ backgroundColor: event.accentColor }}
                  className="inline-flex shrink-0 items-center gap-2 rounded-full px-5 py-3 text-xs sm:text-sm font-semibold text-[#3A322A] shadow-sm transition hover:opacity-90"
                >
                  <span>Mở Google Maps</span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>

              <div className="mt-6 overflow-hidden rounded-2xl border border-[#D9CDB8] bg-white h-[320px] sm:h-[380px]">
                <iframe
                  title={`Bản đồ chỉ đường tới ${event.venueName}`}
                  src={event.mapEmbedUrl}
                  className="h-full w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>
            </motion.div>
          </section>

          {/* 4. RSVP RIÊNG CHO SỰ KIỆN NÀY */}
          <section
            className="mx-auto max-w-2xl px-4 py-16 sm:px-6"
            aria-labelledby="event-rsvp-heading"
          >
            <div
              className="rounded-3xl border border-[#D9CDB8] p-6 sm:p-10 shadow-lg"
              style={{ backgroundColor: event.accentLight }}
            >
              <div className="text-center">
                <span
                  className="invitation-kicker font-semibold"
                  style={{ color: event.accentDark }}
                >
                  Xác Nhận Tham Dự • {event.name}
                </span>
                <h2 id="event-rsvp-heading" className="heading-card mt-2 text-2xl sm:text-3xl text-[#3A322A]">
                  Bạn có tham dự buổi lễ này không?
                </h2>
                <p className="mt-2 text-sm text-[#9A8C76]">
                  {event.shortTitle} — {event.dateDisplay} ({event.timeDisplay})
                </p>
              </div>

              <form onSubmit={handleRsvpSubmit} className="mt-8 space-y-6">
                {/* Floating label + expanding center underline input for Guest Name */}
                <div className="relative pt-4">
                  <label
                    htmlFor="event-guest-name"
                    className={`pointer-events-none absolute left-0 transition-all duration-300 ${
                      nameFocused || guestNameInput
                        ? 'top-0 text-xs font-semibold'
                        : 'top-6 text-sm text-[#9A8C76]'
                    }`}
                    style={{
                      color: nameFocused ? event.accentDark : undefined,
                    }}
                  >
                    Tên của bạn (hoặc gia đình) *
                  </label>
                  <input
                    id="event-guest-name"
                    name="guestName"
                    type="text"
                    required
                    autoComplete="name"
                    value={guestNameInput}
                    onFocus={() => setNameFocused(true)}
                    onBlur={() => setNameFocused(false)}
                    onChange={(e) => setGuestNameInput(e.target.value)}
                    className="w-full border-b border-[#D9CDB8] bg-transparent py-2.5 text-base text-[#3A322A] focus:outline-none"
                  />
                  {/* Center-expanding underline (scaleX 0 -> 1, 0.3s) */}
                  <motion.span
                    initial={false}
                    animate={{ scaleX: nameFocused ? 1 : 0 }}
                    transition={{ duration: 0.3, ease: 'easeOut' }}
                    style={{
                      backgroundColor: event.accentDark,
                      transformOrigin: 'center',
                    }}
                    className="pointer-events-none absolute bottom-0 inset-x-0 h-[2px]"
                    aria-hidden="true"
                  />
                </div>

                {/* Attendance Radio Options: Có / Không / Chưa chắc */}
                <fieldset>
                  <legend className="text-xs font-semibold uppercase tracking-wider text-[#9A8C76] mb-3">
                    Lựa chọn của bạn
                  </legend>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {[
                      { value: 'yes', label: 'Có, mình sẽ đến' },
                      { value: 'no', label: 'Tiếc quá, mình bận' },
                      { value: 'maybe', label: 'Chưa chắc chắn' },
                    ].map((opt) => {
                      const selected = attending === opt.value;
                      return (
                        <label
                          key={opt.value}
                          style={{
                            borderColor: selected ? event.accentDark : '#D9CDB8',
                            backgroundColor: selected ? event.accentColor : '#FFFDF9',
                          }}
                          className="flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium text-[#3A322A] transition-all duration-200 hover:border-[#3A322A]/40"
                        >
                          <input
                            type="radio"
                            name="attending"
                            value={opt.value}
                            checked={selected}
                            onChange={() => setAttending(opt.value as AttendingStatus)}
                            className="sr-only"
                          />
                          <span>{opt.label}</span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>

                {/* Slide-open Companions Field when "Có" is selected (max-height 0 -> auto + fade 0.35s) */}
                <AnimatePresence initial={false}>
                  {attending === 'yes' && (
                    <motion.div
                      key="companions-drawer"
                      initial={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : { height: 0, opacity: 0 }
                      }
                      animate={
                        prefersReducedMotion
                          ? { opacity: 1 }
                          : { height: 'auto', opacity: 1 }
                      }
                      exit={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : { height: 0, opacity: 0 }
                      }
                      transition={{ duration: 0.35, ease: 'easeInOut' }}
                      className="overflow-hidden"
                    >
                      <div className="rounded-2xl border border-[#D9CDB8] bg-[#FFFDF9] p-4">
                        <label
                          htmlFor="event-companions"
                          className="block text-xs font-semibold uppercase tracking-wider text-[#3A322A]"
                        >
                          Số người đi cùng bạn (không tính bạn)
                        </label>
                        <div className="mt-3 flex items-center gap-3">
                          {[0, 1, 2, 3, 4].map((num) => (
                            <button
                              key={num}
                              type="button"
                              onClick={() => setCompanions(num)}
                              style={{
                                backgroundColor: companions === num ? event.accentColor : '#F5F0E8',
                                borderColor: companions === num ? event.accentDark : 'transparent',
                              }}
                              className="h-10 w-10 rounded-xl border text-sm font-semibold text-[#3A322A] transition"
                            >
                              {num === 0 ? 'Chỉ mình' : `+${num}`}
                            </button>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Submit Button with Spinner (0.8s) -> SVG Checkmark -> Thank You Message */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    style={{ backgroundColor: event.accentDark }}
                    className="relative flex w-full min-h-[50px] items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold uppercase tracking-wider text-white shadow-md transition hover:opacity-95 disabled:opacity-70"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                        <span>Đang gửi xác nhận...</span>
                      </>
                    ) : submittedSuccess ? (
                      <span className="inline-flex items-center gap-2">
                        <svg
                          className="h-5 w-5 text-white"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <motion.path
                            d="M20 6L9 17l-5-5"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 0.4, ease: 'easeOut' }}
                          />
                        </svg>
                        <span>Đã xác nhận thành công</span>
                      </span>
                    ) : (
                      <span>Gửi xác nhận cho {event.name}</span>
                    )}
                  </button>

                  <div aria-live="polite" className="min-h-[28px] mt-3 text-center">
                    <AnimatePresence>
                      {submittedSuccess && (
                        <motion.p
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.35 }}
                          className="text-sm font-medium text-[#3A322A]"
                        >
                          ✨ Đã ghi nhận, cảm ơn bạn! Bạn cũng có thể gửi lời chúc tại{' '}
                          <Link href="/rsvp" className="underline font-semibold" style={{ color: event.accentDark }}>
                            Sổ lưu bút
                          </Link>
                          .
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </form>
            </div>
          </section>

          {/* 5. NÚT "XEM CẢ 3 SỰ KIỆN" / "VỀ TRANG CHÍNH" */}
          <div className="mx-auto max-w-4xl px-4 pb-20 text-center">
            <div className="flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => router.push(homeHref)}
                className="inline-flex items-center gap-2 rounded-full border border-[#D9CDB8] bg-[#F5F0E8] px-6 py-3 text-xs sm:text-sm font-semibold uppercase tracking-wider text-[#3A322A] transition hover:border-[#C97B63]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Về trang chính / Xem cả 3 sự kiện</span>
              </button>

              <Link
                href="/rsvp"
                className="inline-flex items-center gap-2 rounded-full bg-[#C97B63] px-6 py-3 text-xs sm:text-sm font-semibold uppercase tracking-wider text-white transition hover:opacity-90"
              >
                <span>RSVP tổng hợp &amp; Gửi lời chúc →</span>
              </Link>
            </div>
          </div>
        </motion.main>
      </AnimatePresence>
    </motion.div>
  );
}
