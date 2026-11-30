'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { EVENT_LIST, WEDDING_EVENTS, INITIAL_STORE_DATA } from '@/data/weddingData';
import { EventId, Wish } from '@/types/wedding';
import { useGuest } from '@/context/GuestContext';
import { TopNavigation } from '@/components/common/TopNavigation';
import {
  Heart,
  Sparkles,
  Loader2,
  Send,
  Calendar,
  MapPin,
  Smile,
} from 'lucide-react';

const QUICK_EMOJIS = ['🥂', '💖', '🌸', '✨', '🎉', '💍', '🥰', '🕊️'];

function formatRelativeDate(isoStr: string): string {
  try {
    const d = new Date(isoStr);
    return d.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  } catch {
    return 'Vừa xong';
  }
}

export function RsvpWishesView() {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const { guest, wishes: storeWishes, submitRsvp, addWish } = useGuest();

  // Form states
  const [guestName, setGuestName] = useState<string>(guest?.name || '');
  const [selectedEvents, setSelectedEvents] = useState<EventId[]>(() => {
    if (guest) {
      const preChecked = (Object.keys(guest.rsvp || {}) as EventId[]).filter(
        (id) => guest.rsvp?.[id]?.attending === 'yes'
      );
      return preChecked.length > 0 ? preChecked : [...guest.invitedEvents];
    }
    return ['nha-trai'];
  });
  const [companions, setCompanions] = useState<number>(1);
  const [wishMessage, setWishMessage] = useState<string>('');
  const [nameFocused, setNameFocused] = useState<boolean>(false);
  const [messageFocused, setMessageFocused] = useState<boolean>(false);

  // Submission & Toast states
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [submittedTick, setSubmittedTick] = useState<boolean>(false);
  const [showToast, setShowToast] = useState<boolean>(false);

  // Wishes wall states (approved wishes from client context)
  const wishes = React.useMemo(
    () => storeWishes.filter((w) => w.approved),
    [storeWishes]
  );
  const [highlightedWishId, setHighlightedWishId] = useState<string | null>(null);

  // Sync guest name if context loads after mount
  useEffect(() => {
    if (guest && !guestName) {
      setGuestName(guest.name);
      if (guest.invitedEvents.length > 0) {
        setSelectedEvents([...guest.invitedEvents]);
      }
    }
  }, [guest, guestName]);

  // Events shown in checkboxes: only invited events if personalized link; all 3 if public
  const availableEvents = React.useMemo(() => {
    if (guest && guest.invitedEvents.length > 0) {
      return EVENT_LIST.filter((ev) => guest.invitedEvents.includes(ev.id));
    }
    return EVENT_LIST;
  }, [guest]);

  const toggleEventCheckbox = (eventId: EventId) => {
    setSelectedEvents((prev) =>
      prev.includes(eventId) ? prev.filter((id) => id !== eventId) : [...prev, eventId]
    );
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || !guestName.trim()) return;

    setSubmitting(true);
    setSubmittedTick(false);

    const trimmedName = guestName.trim();
    const trimmedWish = wishMessage.trim();

    // 1. Save RSVP in pure client state
    const rsvpPayload = availableEvents.map((ev) => ({
      eventId: ev.id,
      attending: (selectedEvents.includes(ev.id) ? 'yes' : 'no') as 'yes' | 'no',
      companions: selectedEvents.includes(ev.id) ? companions : 0,
    }));

    submitRsvp(guest?.id || 'public-guest', trimmedName, rsvpPayload);

    // 2. Save Wish in pure client state if non-empty
    if (trimmedWish) {
      const createdWish = addWish(trimmedName, trimmedWish, selectedEvents[0] || 'nha-trai');
      setHighlightedWishId(createdWish.id);
      setTimeout(() => {
        setHighlightedWishId(null);
      }, 2200);
    }

    // Spec: Spinner 0.8s -> SVG tick draw -> Toast "Cảm ơn bạn đã xác nhận!" slides from top, auto-hides after 3s
    setTimeout(() => {
      setSubmitting(false);
      setSubmittedTick(true);
      setShowToast(true);
      setWishMessage('');

      setTimeout(() => {
        setShowToast(false);
      }, 3000);
    }, 800);
  };

  return (
    <div className="min-h-screen bg-[#F5F0E8] text-[#3A322A]">
      <TopNavigation />

      {/* Top Slide-Down Toast ("Cảm ơn bạn đã xác nhận!", auto-hides after 3s) */}
      <div aria-live="polite" className="fixed inset-x-0 top-16 z-50 flex justify-center pointer-events-none px-4">
        <AnimatePresence>
          {showToast && (
            <motion.div
              initial={{ opacity: 0, y: -32, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -24, scale: 0.95 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
              className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-[#D4AF6A] bg-[#FFFDF9] px-6 py-3.5 text-sm font-semibold text-[#3A322A] shadow-xl"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#8A9A7B] text-white">
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </span>
              <span>Cảm ơn bạn đã xác nhận! Lời chúc của bạn đã được ghi nhận.</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <main id="main-content" className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20">
        {/* Centered RSVP Form Card */}
        <div className="mx-auto max-w-2xl rounded-3xl border border-[#D9CDB8] bg-[#FFFDF9] p-6 sm:p-10 shadow-[0_20px_50px_-15px_rgba(58,50,42,0.1)]">
          <div className="text-center">
            <span className="invitation-kicker text-[#C97B63]">Hiện Diện &amp; Chúc Phúc</span>
            <h1 className="heading-section mt-2 text-[#3A322A]">
              Xác nhận tham dự &amp; Lời chúc
            </h1>
            <p className="mt-2 text-sm text-[#9A8C76]">
              {guest
                ? `Thiệp mời riêng của ${guest.honorific || 'anh/chị'} ${guest.name}. Bạn có thể chỉnh sửa tên hoặc chọn buổi lễ tham dự dưới đây.`
                : 'Hãy cho chúng mình biết bạn sẽ tham dự buổi lễ nào và gửi đôi lời chúc phúc nhé!'}
            </p>
          </div>

          <form onSubmit={handleFormSubmit} className="mt-8 space-y-7">
            {/* 1. Guest Name Input (auto-filled if personalized link, editable, floating label + center-expanding underline) */}
            <div className="relative pt-4">
              <label
                htmlFor="rsvp-guest-name"
                className={`pointer-events-none absolute left-0 transition-all duration-300 ${
                  nameFocused || guestName
                    ? 'top-0 text-xs font-semibold text-[#C97B63]'
                    : 'top-6 text-sm text-[#9A8C76]'
                }`}
              >
                Tên của bạn (hoặc tên hiển thị trên tường lời chúc) *
              </label>
              <input
                id="rsvp-guest-name"
                name="guestName"
                type="text"
                required
                autoComplete="name"
                value={guestName}
                onFocus={() => setNameFocused(true)}
                onBlur={() => setNameFocused(false)}
                onChange={(e) => setGuestName(e.target.value)}
                className="w-full border-b border-[#D9CDB8] bg-transparent py-2.5 text-base font-medium text-[#3A322A] focus:outline-none"
              />
              <motion.span
                initial={false}
                animate={{ scaleX: nameFocused ? 1 : 0 }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
                style={{ transformOrigin: 'center' }}
                className="pointer-events-none absolute bottom-0 inset-x-0 h-[2px] bg-[#C97B63]"
                aria-hidden="true"
              />
            </div>

            {/* 2. Event Checkboxes with SVG stroke-dashoffset draw & subtle text line-through/accent */}
            <fieldset>
              <legend className="text-xs font-semibold uppercase tracking-wider text-[#9A8C76] mb-3">
                Sự kiện bạn sẽ tham dự ({availableEvents.length} buổi lễ)
              </legend>
              <div className="space-y-3">
                {availableEvents.map((ev) => {
                  const checked = selectedEvents.includes(ev.id);
                  return (
                    <label
                      key={ev.id}
                      style={{
                        borderColor: checked ? ev.accentColor : '#D9CDB8',
                        backgroundColor: checked ? ev.accentLight : '#FFFFFF',
                      }}
                      className="group flex min-h-[60px] cursor-pointer items-center justify-between gap-4 rounded-2xl border p-4 transition-all duration-250 hover:border-[#C97B63]"
                    >
                      <div className="flex items-center gap-3.5">
                        <input
                          type="checkbox"
                          name={`event-${ev.id}`}
                          checked={checked}
                          onChange={() => toggleEventCheckbox(ev.id)}
                          className="sr-only"
                        />

                        {/* Custom Checkbox Box with SVG stroke-dashoffset draw */}
                        <span
                          style={{
                            borderColor: checked ? ev.accentDark : '#9A8C76',
                            backgroundColor: checked ? ev.accentColor : 'transparent',
                          }}
                          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-2 transition-colors duration-200"
                          aria-hidden="true"
                        >
                          <svg
                            className="h-4 w-4 text-[#3A322A]"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="3.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <motion.path
                              d="M20 6L9 17l-5-5"
                              initial={false}
                              animate={{
                                pathLength: checked ? 1 : 0,
                                opacity: checked ? 1 : 0,
                              }}
                              transition={{ duration: 0.28, ease: 'easeOut' }}
                            />
                          </svg>
                        </span>

                        <div>
                          <div className="flex items-center gap-2">
                            <span
                              className={`font-serif text-base sm:text-lg font-semibold transition-all duration-300 ${
                                checked
                                  ? 'text-[#3A322A] decoration-[#C97B63]/60 line-through decoration-1'
                                  : 'text-[#3A322A]'
                              }`}
                            >
                              {ev.name} – {ev.shortTitle}
                            </span>
                            {checked && (
                              <span
                                className="rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#3A322A]"
                                style={{ backgroundColor: ev.accentColor }}
                              >
                                Tham dự
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#9A8C76]">
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="h-3 w-3" aria-hidden="true" />
                              {ev.dateDisplay} ({ev.timeDisplay})
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3 w-3" aria-hidden="true" />
                              {ev.venueName}
                            </span>
                          </p>
                        </div>
                      </div>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            {/* 3. Companions Input — Smoothly slides open when at least 1 event is ticked */}
            <AnimatePresence initial={false}>
              {selectedEvents.length > 0 && (
                <motion.div
                  key="rsvp-companions-slide"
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
                  <div className="rounded-2xl border border-[#D9CDB8] bg-[#F5F0E8]/60 p-4 sm:p-5">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#3A322A]">
                      Số người đi kèm (ngoài bạn)
                    </label>
                    <div className="mt-3 flex flex-wrap items-center gap-2.5">
                      {[0, 1, 2, 3, 4, 5].map((num) => (
                        <button
                          key={num}
                          type="button"
                          onClick={() => setCompanions(num)}
                          className={`h-10 rounded-xl px-4 text-xs sm:text-sm font-semibold transition ${
                            companions === num
                              ? 'bg-[#C97B63] text-white shadow-sm'
                              : 'bg-[#FFFDF9] text-[#3A322A] border border-[#D9CDB8] hover:border-[#C97B63]'
                          }`}
                        >
                          {num === 0 ? 'Đi 1 mình' : `+${num} người`}
                        </button>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* 4. Wish Textarea + Light Emoji Picker */}
            <div className="relative pt-2">
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="rsvp-wish-message"
                  className={`text-xs font-semibold uppercase tracking-wider transition-colors ${
                    messageFocused ? 'text-[#C97B63]' : 'text-[#9A8C76]'
                  }`}
                >
                  Lời chúc gửi tới cô dâu &amp; chú rể
                </label>
                <div className="flex items-center gap-1" role="group" aria-label="Chèn nhanh biểu tượng cảm xúc">
                  <Smile className="h-3.5 w-3.5 text-[#9A8C76] mr-1" aria-hidden="true" />
                  {QUICK_EMOJIS.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => setWishMessage((prev) => `${prev}${emoji}`)}
                      aria-label={`Chèn biểu tượng ${emoji}`}
                      className="rounded-lg p-1 text-base transition hover:scale-125 hover:bg-[#F5F0E8]"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative">
                <textarea
                  id="rsvp-wish-message"
                  name="message"
                  rows={4}
                  placeholder="Viết lời chúc hạnh phúc của bạn dành cho Hồ Hoàng Việt Tiến & Phan Thanh Tuyền..."
                  value={wishMessage}
                  onFocus={() => setMessageFocused(true)}
                  onBlur={() => setMessageFocused(false)}
                  onChange={(e) => setWishMessage(e.target.value)}
                  className="w-full rounded-2xl border border-[#D9CDB8] bg-[#FFFFFF] p-4 text-sm sm:text-base text-[#3A322A] placeholder:text-[#9A8C76]/65 focus:border-[#C97B63] focus:outline-none"
                />
                <motion.span
                  initial={false}
                  animate={{ scaleX: messageFocused ? 1 : 0 }}
                  transition={{ duration: 0.3, ease: 'easeOut' }}
                  style={{ transformOrigin: 'center' }}
                  className="pointer-events-none absolute bottom-0 inset-x-4 h-[2px] bg-[#C97B63]"
                  aria-hidden="true"
                />
              </div>
            </div>

            {/* 5. Submit Button ("Gửi xác nhận") */}
            <button
              type="submit"
              disabled={submitting}
              className="flex w-full min-h-[52px] items-center justify-center gap-2.5 rounded-full bg-[#C97B63] px-8 py-4 text-sm font-semibold uppercase tracking-[0.18em] text-white shadow-lg transition hover:bg-[#3A322A] disabled:opacity-70"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                  <span>Đang gửi xác nhận...</span>
                </>
              ) : submittedTick ? (
                <>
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
                      transition={{ duration: 0.4 }}
                    />
                  </svg>
                  <span>Đã gửi xác nhận &amp; lời chúc!</span>
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>Gửi xác nhận</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* BỨC TƯỜNG LỜI CHÚC (Wishes Wall: cards drop gently into place translateY -20px -> 0, stagger 0.1s; new card pops + soft gold highlight fading over 2s) */}
        <section className="mt-20" aria-labelledby="wishes-wall-heading">
          <div className="text-center">
            <span className="invitation-kicker text-[#C97B63]">Sổ Lưu Bút Yêu Thương</span>
            <h2 id="wishes-wall-heading" className="heading-section mt-2 text-[#3A322A]">
              Bức tường lời chúc ({wishes.length})
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence initial={false}>
              {wishes.map((wish, idx) => {
                const isNewHighlight = wish.id === highlightedWishId;
                const initialLetter = wish.guestName.trim().charAt(0).toUpperCase() || 'K';
                const badgeEvent = wish.eventBadge ? WEDDING_EVENTS[wish.eventBadge] : null;

                return (
                  <motion.article
                    key={wish.id}
                    layout
                    initial={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : isNewHighlight
                        ? { opacity: 0, scale: 0.85, y: -24 }
                        : { opacity: 0, y: -20 }
                    }
                    animate={{
                      opacity: 1,
                      scale: 1,
                      y: 0,
                      backgroundColor: isNewHighlight ? '#FCF3D9' : '#FFFDF9',
                    }}
                    transition={{
                      duration: 0.5,
                      delay: isNewHighlight || prefersReducedMotion ? 0 : idx * 0.1,
                      backgroundColor: { duration: 1.8 },
                    }}
                    className={`flex flex-col justify-between rounded-2xl border p-6 shadow-sm transition-colors duration-700 ${
                      isNewHighlight
                        ? 'border-[#D4AF6A] ring-2 ring-[#D4AF6A]/40'
                        : 'border-[#D9CDB8]/80'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-serif text-base font-bold text-[#3A322A]"
                            style={{
                              backgroundColor: badgeEvent?.accentColor || '#E8B4B8',
                            }}
                            aria-hidden="true"
                          >
                            {initialLetter}
                          </div>
                          <div>
                            <h3 className="font-serif text-base font-semibold text-[#3A322A]">
                              {wish.guestName}
                            </h3>
                            <p className="text-[11px] text-[#9A8C76]">
                              {formatRelativeDate(wish.createdAt)}
                            </p>
                          </div>
                        </div>

                        {badgeEvent && (
                          <span
                            className="rounded-full px-2.5 py-0.5 text-[10px] font-semibold text-[#3A322A]"
                            style={{ backgroundColor: badgeEvent.accentColor }}
                          >
                            {badgeEvent.name}
                          </span>
                        )}
                      </div>

                      <p className="mt-4 text-sm leading-relaxed text-[#3A322A]/90">
                        “{wish.message}”
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-end text-[#C97B63]/60">
                      <Heart className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </div>
        </section>
      </main>
    </div>
  );
}
