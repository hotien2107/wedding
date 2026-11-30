'use client';

import React, { useState, useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { COUPLE_INFO } from '@/data/weddingData';
import { soundEngine } from '@/lib/sound';
import { useGuest } from '@/context/GuestContext';
import { SmartWeddingImage } from '@/components/common/SmartWeddingImage';
import { Volume2, VolumeX, Sparkles } from 'lucide-react';

interface EnvelopeGateProps {
  onOpened: () => void;
  guestName?: string;
  guestHonorific?: string;
}

interface Petal {
  id: number;
  left: string;
  delay: number;
  duration: number;
  size: number;
  rotateStart: number;
}

const PETALS: Petal[] = [
  { id: 1, left: '12%', delay: 0, duration: 11.5, size: 14, rotateStart: 15 },
  { id: 2, left: '28%', delay: 2.2, duration: 13.0, size: 18, rotateStart: -25 },
  { id: 3, left: '46%', delay: 4.5, duration: 12.2, size: 13, rotateStart: 40 },
  { id: 4, left: '64%', delay: 1.1, duration: 12.8, size: 16, rotateStart: -15 },
  { id: 5, left: '78%', delay: 3.4, duration: 11.8, size: 15, rotateStart: 30 },
  { id: 6, left: '89%', delay: 5.0, duration: 13.5, size: 12, rotateStart: -45 },
];

export function EnvelopeGate({ onOpened, guestName, guestHonorific }: EnvelopeGateProps) {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const { isSoundMuted, setSoundMuted, gatePhotos } = useGuest();
  const mainGateUrl = gatePhotos?.main?.url || COUPLE_INFO.heroImage;

  // Animation stages:
  // 'idle' -> 'opening' (seal cracks + top flap flips open + inner card rises out of pocket) -> 'zooming' (inner card zooms up & cross-fades to Page 1)
  const [stage, setStage] = useState<'idle' | 'opening' | 'zooming'>('idle');
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkViewport = () => setIsMobile(window.innerWidth < 768);
    checkViewport();
    window.addEventListener('resize', checkViewport);
    return () => window.removeEventListener('resize', checkViewport);
  }, []);

  const handleOpenEnvelope = () => {
    if (stage !== 'idle') return;

    // Play subtle wax seal pop + paper rustle sound unless muted, then start background music
    try {
      void soundEngine.playEnvelopeOpenSound();
      if (!isSoundMuted) {
        setTimeout(() => {
          if (!soundEngine.getMuted() && !soundEngine.getIsPlaying()) {
            void soundEngine.startBackgroundMusic();
          }
        }, 1200);
      }
    } catch {
      // ignore audio errors if blocked by browser
    }

    setStage('opening');

    // Step 5: At 1.35s, zoom the inner card and fade out the gate
    setTimeout(() => {
      setStage('zooming');
    }, 1350);

    // Step 6: At 2.3s, finish opening and reveal Page 1
    setTimeout(() => {
      onOpened();
    }, 2300);
  };

  const activePetals = prefersReducedMotion ? [] : isMobile ? PETALS.slice(0, 4) : PETALS;

  return (
    <motion.div
      initial={{ backgroundColor: '#FFFFFF', opacity: 1 }}
      animate={{
        backgroundColor: '#F5F0E8',
        opacity: stage === 'zooming' ? 0 : 1,
      }}
      transition={{
        backgroundColor: { duration: 0.6, ease: 'easeOut' },
        opacity: { duration: 0.7, ease: 'easeInOut' },
      }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden select-none noise-overlay px-4"
      aria-label={`Cổng mở thiệp cưới ${COUPLE_INFO.groomName} và ${COUPLE_INFO.brideName}`}
    >
      {/* Diagonal top-left radial light beam */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 75% 60% at 15% 12%, rgba(255, 253, 249, 0.85) 0%, rgba(232, 180, 184, 0.14) 42%, rgba(245, 240, 232, 0) 75%)',
        }}
        aria-hidden="true"
      />

      {/* Mute/Unmute Sound Effects Toggle at Top Right of Gate */}
      <div className="absolute right-5 top-5 z-50">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setSoundMuted(!isSoundMuted);
          }}
          aria-label={isSoundMuted ? 'Bật hiệu ứng âm thanh mở thiệp' : 'Tắt hiệu ứng âm thanh mở thiệp'}
          className="flex items-center gap-1.5 rounded-full border border-[#D9CDB8] bg-[#FFFDF9]/90 px-3.5 py-2 text-xs font-medium text-[#3A322A] shadow-sm backdrop-blur-sm transition hover:border-[#C97B63]"
        >
          {isSoundMuted ? (
            <>
              <VolumeX className="h-3.5 w-3.5 text-[#9A8C76]" aria-hidden="true" />
              <span>Âm thanh: Tắt</span>
            </>
          ) : (
            <>
              <Volume2 className="h-3.5 w-3.5 text-[#C97B63]" aria-hidden="true" />
              <span>Âm thanh: Bật</span>
            </>
          )}
        </button>
      </div>

      {/* Falling Petals (5-7 slow falling petals, ~12s loop) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {activePetals.map((petal) => (
          <motion.div
            key={petal.id}
            initial={{ y: -40, x: 0, rotate: petal.rotateStart, opacity: 0 }}
            animate={{
              y: ['0vh', '105vh'],
              x: [0, 22, -16, 12],
              rotate: [petal.rotateStart, petal.rotateStart + 180, petal.rotateStart + 340],
              opacity: [0, 0.5, 0.5, 0],
            }}
            transition={{
              duration: petal.duration,
              delay: petal.delay,
              repeat: Infinity,
              ease: 'linear',
            }}
            style={{ left: petal.left }}
            className="absolute top-0"
          >
            <svg
              width={petal.size}
              height={petal.size * 1.25}
              viewBox="0 0 24 30"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M12 1C6.5 6.5 2 13.5 3.5 21C5 28.5 12 29 12 29C12 29 19 28.5 20.5 21C22 13.5 17.5 6.5 12 1Z"
                fill="#E8B4B8"
                fillOpacity="0.65"
              />
            </svg>
          </motion.div>
        ))}
      </div>

      {/* Personalized Guest Subtitle above envelope if present */}
      {guestName && (
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: stage === 'idle' ? 1 : 0, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-4 text-center px-4 z-30"
        >
          <p className="text-xs uppercase tracking-[0.25em] text-[#9A8C76]">Thiệp mời dành riêng cho</p>
          <p className="mt-1 font-serif text-lg sm:text-xl text-[#3A322A]">
            Kính mời {guestHonorific || 'anh/chị'}{' '}
            <strong className="font-semibold text-[#C97B63]">{guestName}</strong>
          </p>
        </motion.div>
      )}

      {/* MAIN ENVELOPE STAGE: Click anywhere on the seal or envelope to trigger opening */}
      <div
        onClick={handleOpenEnvelope}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleOpenEnvelope();
          }
        }}
        aria-label="Chạm vào con dấu sáp T & T để mở phong bì thiệp cưới"
        className="relative flex flex-col items-center justify-center w-[92vw] max-w-[440px] sm:max-w-[500px] h-[530px] sm:h-[620px] cursor-pointer perspective-1000"
      >
        {/* LAYER 1 (BACK): Envelope Back Panel */}
        <motion.div
          animate={
            stage === 'idle'
              ? { opacity: 1, scale: 1 }
              : {
                  opacity: [1, 1, 0],
                  scale: [1, 0.96, 0.88],
                }
          }
          transition={{
            duration: 0.65,
            delay: stage === 'idle' ? 0 : 1.0,
            ease: 'easeInOut',
          }}
          className="absolute inset-0 z-10 rounded-2xl border-2 border-[#D9CDB8] bg-[#EAE0CE] shadow-[0_28px_70px_-15px_rgba(58,50,42,0.3)]"
        />

        {/* LAYER 2 (MIDDLE, z-20): INNER WEDDING INVITATION CARD
            When 'opening', it slides UP out of the envelope pocket (-115px) and scales up */}
        <motion.div
          initial={{ y: 30, scale: 0.92, opacity: 0.95 }}
          animate={
            stage === 'idle'
              ? { y: 24, scale: 0.93, opacity: 0.95 }
              : stage === 'opening'
              ? { y: -95, scale: 1.02, opacity: 1 }
              : { y: -40, scale: 1.18, opacity: 1 }
          }
          transition={{
            duration: stage === 'zooming' ? 0.75 : 0.75,
            delay: stage === 'opening' ? 0.35 : 0,
            ease: [0.22, 1, 0.36, 1],
          }}
          style={{
            zIndex: stage === 'idle' ? 15 : 35,
          }}
          className="absolute inset-x-4 sm:inset-x-6 top-6 bottom-6 flex flex-col items-center justify-between rounded-2xl border-2 border-[#D4AF6A] bg-[#FFFDF9] p-5 sm:p-7 text-center shadow-[0_25px_60px_rgba(58,50,42,0.35)] overflow-hidden"
        >
          {/* Wedding Photo Banner on the Invitation Card */}
          <div className="relative h-44 sm:h-56 w-full overflow-hidden rounded-xl border border-[#D9CDB8]">
            <SmartWeddingImage
              src={mainGateUrl}
              alt={`${COUPLE_INFO.groomName} & ${COUPLE_INFO.brideName}`}
              priority
              size="thumb"
              className="h-full w-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent" />
            <div className="absolute bottom-3 inset-x-0 flex items-center justify-center gap-1.5 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.26em] text-[#FFFDF9]">
              <Sparkles className="h-3.5 w-3.5 text-[#F5D796]" />
              <span>Trân Trọng Kính Mời</span>
              <Sparkles className="h-3.5 w-3.5 text-[#F5D796]" />
            </div>
          </div>

          <div className="my-auto py-3">
            <p className="font-script text-4xl sm:text-5xl text-[#3A322A]">
              {COUPLE_INFO.groomShort}
            </p>
            <p className="my-0.5 font-serif text-lg sm:text-xl italic text-[#C97B63]">&amp;</p>
            <p className="font-script text-4xl sm:text-5xl text-[#3A322A]">
              {COUPLE_INFO.brideShort}
            </p>
            <div className="mt-3 inline-block rounded-full border border-[#D4AF6A]/60 bg-[#F5F0E8] px-5 py-1.5 text-xs sm:text-sm font-semibold tracking-[0.15em] text-[#3A322A]">
              {COUPLE_INFO.mainDateDisplay}
            </div>
          </div>

          <div className="w-full border-t border-[#D9CDB8]/60 pt-3">
            <span className="font-serif text-xs sm:text-sm italic text-[#9A8C76]">
              Nhà gái 20/12 • Nhà trai 27/12 • Báo hỷ 31/12/2026
            </span>
          </div>
        </motion.div>

        {/* LAYER 3 (FRONT POCKET, z-25): Left, Right & Bottom Envelope Folds */}
        <motion.div
          animate={
            stage === 'idle'
              ? { opacity: 1, scale: 1 }
              : {
                  opacity: [1, 1, 0],
                  scale: [1, 0.96, 0.88],
                }
          }
          transition={{
            duration: 0.65,
            delay: stage === 'idle' ? 0 : 1.0,
            ease: 'easeInOut',
          }}
          className="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-2xl"
        >
          {/* Decorative inner frame line */}
          <div className="absolute inset-3.5 rounded-xl border border-[#D9CDB8]/65 z-20" />

          <svg
            className="absolute inset-0 h-full w-full rounded-2xl"
            viewBox="0 0 340 480"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {/* Left fold */}
            <polygon points="0,0 170,235 0,480" fill="#F1EAE0" stroke="#D9CDB8" strokeWidth="1.2" />
            {/* Right fold */}
            <polygon points="340,0 170,235 340,480" fill="#EFE7DB" stroke="#D9CDB8" strokeWidth="1.2" />
            {/* Bottom fold */}
            <polygon points="0,480 170,220 340,480" fill="#F5F0E8" stroke="#D9CDB8" strokeWidth="1.5" />
          </svg>

          {/* Framed Couple Portrait + Names on Envelope Front Bottom */}
          <div className="absolute bottom-5 sm:bottom-7 inset-x-6 z-20 flex flex-col items-center text-center">
            <div className="mb-2.5 h-20 w-20 sm:h-24 sm:w-24 overflow-hidden rounded-full border-2 border-[#D4AF6A] shadow-md">
              <SmartWeddingImage
                src={mainGateUrl}
                alt={`${COUPLE_INFO.groomShort} & ${COUPLE_INFO.brideShort}`}
                priority
                size="thumb"
                className="h-full w-full object-cover"
              />
            </div>
            <p className="font-script text-3xl sm:text-4xl text-[#3A322A] whitespace-nowrap">
              {COUPLE_INFO.groomShort} <span className="text-[#C97B63] px-1">&amp;</span> {COUPLE_INFO.brideShort}
            </p>
            <p className="mt-1 font-sans text-[11px] sm:text-xs tracking-[0.16em] uppercase text-[#9A8C76]">
              Nhà gái 20/12 • Nhà trai 27/12 • Báo hỷ 31/12
            </p>
          </div>
        </motion.div>

        {/* LAYER 4 (TOP FLAP): Flips open 180deg around top edge (0.15s - 0.75s) */}
        <motion.div
          initial={{ rotateX: 0 }}
          animate={{
            rotateX: stage === 'idle' ? 0 : -180,
            opacity: stage === 'zooming' ? 0 : 1,
          }}
          transition={{
            rotateX: {
              duration: 0.65,
              delay: stage === 'idle' ? 0 : 0.15,
              ease: [0.4, 0, 0.2, 1],
            },
            opacity: {
              duration: 0.4,
              delay: 1.1,
            },
          }}
          style={{
            transformOrigin: 'top center',
            zIndex: stage === 'idle' ? 30 : 12,
          }}
          className="pointer-events-none absolute inset-x-0 top-0 h-[51%] preserve-3d"
          aria-hidden="true"
        >
          <svg
            className="h-full w-full drop-shadow-md"
            viewBox="0 0 340 245"
            preserveAspectRatio="none"
          >
            <polygon
              points="0,0 340,0 170,238"
              fill="#EDE4D3"
              stroke="#D9CDB8"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <polyline
              points="16,8 170,222 324,8"
              fill="none"
              stroke="#D4AF6A"
              strokeOpacity="0.5"
              strokeWidth="1.2"
            />
          </svg>
        </motion.div>

        {/* LAYER 5 (WAX SEAL "T & T", z-40): Splits into 2 halves immediately on click (0 - 0.35s) */}
        <div className="absolute left-1/2 top-[48.5%] z-40 -translate-x-1/2 -translate-y-1/2">
          {/* Ambient radial glow ring pulsing while waiting */}
          {stage === 'idle' && !prefersReducedMotion && (
            <motion.div
              animate={{
                scale: [1, 1.55],
                opacity: [0.45, 0],
              }}
              transition={{
                duration: 2.2,
                repeat: Infinity,
                ease: 'easeOut',
              }}
              className="pointer-events-none absolute inset-0 rounded-full bg-[#B23A2E]"
              aria-hidden="true"
            />
          )}

          {stage === 'idle' ? (
            <motion.button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleOpenEnvelope();
              }}
              aria-label="Chạm vào con dấu sáp T và T để mở thiệp cưới"
              animate={
                prefersReducedMotion
                  ? undefined
                  : { scale: [1, 1.06, 1] }
              }
              transition={{
                duration: 2.2,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              whileHover={
                prefersReducedMotion
                  ? undefined
                  : {
                      scale: 1.1,
                      boxShadow: '0 0 30px rgba(178, 58, 46, 0.7)',
                      transition: { duration: 0.25 },
                    }
              }
              whileTap={{ scale: 0.94 }}
              className="group relative flex h-[90px] w-[90px] sm:h-[98px] sm:w-[98px] cursor-pointer items-center justify-center rounded-full bg-[#B23A2E] text-[#F7E3B5] shadow-[0_10px_25px_rgba(110,25,18,0.5),inset_0_2px_4px_rgba(255,255,255,0.35),inset_0_-4px_6px_rgba(65,12,8,0.6)]"
            >
              <span
                className="pointer-events-none absolute inset-2 rounded-full border border-[#D4AF6A]/70 shadow-[inset_0_1px_3px_rgba(0,0,0,0.45)]"
                aria-hidden="true"
              />
              <span className="font-serif text-lg sm:text-xl font-bold tracking-wider text-[#F6DFA8] drop-shadow-[0_1px_2px_rgba(45,8,5,0.8)]">
                {COUPLE_INFO.monogram}
              </span>
            </motion.button>
          ) : (
            /* Cracked 2 halves of the red wax seal */
            <div className="pointer-events-none relative h-[90px] w-[90px] sm:h-[98px] sm:w-[98px]" aria-hidden="true">
              <motion.div
                initial={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
                animate={{ x: -28, y: 6, rotate: -16, opacity: 0 }}
                transition={{ duration: 0.38, ease: 'easeOut' }}
                style={{ clipPath: 'polygon(0 0, 52% 0, 45% 50%, 54% 100%, 0 100%)' }}
                className="absolute inset-0 flex items-center justify-center rounded-full bg-[#B23A2E] shadow-lg"
              >
                <span className="absolute inset-2 rounded-full border border-[#D4AF6A]/65" />
                <span className="font-serif text-lg sm:text-xl font-bold tracking-wider text-[#F6DFA8]">
                  {COUPLE_INFO.monogram}
                </span>
              </motion.div>

              <motion.div
                initial={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
                animate={{ x: 28, y: 6, rotate: 16, opacity: 0 }}
                transition={{ duration: 0.38, ease: 'easeOut' }}
                style={{ clipPath: 'polygon(52% 0, 100% 0, 100% 100%, 54% 100%, 45% 50%)' }}
                className="absolute inset-0 flex items-center justify-center rounded-full bg-[#B23A2E] shadow-lg"
              >
                <span className="absolute inset-2 rounded-full border border-[#D4AF6A]/65" />
                <span className="font-serif text-lg sm:text-xl font-bold tracking-wider text-[#F6DFA8]">
                  {COUPLE_INFO.monogram}
                </span>
              </motion.div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Prompt Text: "Chạm để mở thiệp" */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{
          opacity: stage === 'idle' ? 1 : 0,
          y: stage === 'idle' ? 0 : 10,
        }}
        transition={{ duration: 0.4 }}
        className="mt-6 z-40 text-center"
      >
        <button
          type="button"
          onClick={handleOpenEnvelope}
          className="cursor-pointer rounded-full border border-[#D9CDB8] bg-[#FFFDF9]/85 px-6 py-2.5 font-sans text-xs sm:text-sm font-semibold tracking-[0.2em] uppercase text-[#3A322A] shadow-sm transition hover:border-[#C97B63] hover:text-[#C97B63]"
        >
          ✨ Chạm vào dấu sáp để mở thiệp
        </button>
      </motion.div>
    </motion.div>
  );
}
