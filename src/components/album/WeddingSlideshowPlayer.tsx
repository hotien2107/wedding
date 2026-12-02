'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { SlideEffectType, SlideItem, SlideshowConfig } from '@/types/wedding';
import { soundEngine } from '@/lib/sound';
import { parseMusicSource } from '@/lib/music';
import { SmartWeddingImage } from '@/components/common/SmartWeddingImage';
import { Wand2, Music, VolumeX, AlertCircle } from 'lucide-react';

interface WeddingSlideshowPlayerProps {
  config: SlideshowConfig;
  compact?: boolean;
  /**
   * Default false: Pure video-loop appearance on client with only the Music On/Off button.
   * Set true only inside /admin preview if effect switcher is needed.
   */
  editable?: boolean;
  onEffectChange?: (effect: SlideEffectType) => void;
  /** Optional controlled music state (used by /admin "Nghe thử nhạc Slide" button) */
  externalMusicPlaying?: boolean;
  onMusicPlayingChange?: (playing: boolean) => void;
}

const CONCRETE_EFFECTS: Exclude<SlideEffectType, 'auto-mix'>[] = [
  'ken-burns',
  'romantic-glow',
  'flip-3d',
  'glide',
];

const EFFECT_LABELS: Record<SlideEffectType, string> = {
  'auto-mix': '✨ Tự động đa hiệu ứng (Cinema MV)',
  'ken-burns': '🎬 Điện ảnh Ken Burns & Pan sâu',
  'romantic-glow': '🌸 Trôi nổi lãng mạn & Hòa sáng',
  'flip-3d': '📖 Không gian 3D & Lật khung',
  glide: '🎞️ Lướt Parallax đa lớp',
};

const BOKEH_PARTICLES = [
  { id: 1, left: '8%', top: '22%', size: 14, duration: 7.5, delay: 0 },
  { id: 2, left: '19%', top: '76%', size: 20, duration: 9.0, delay: 1.0 },
  { id: 3, left: '36%', top: '16%', size: 10, duration: 8.2, delay: 1.8 },
  { id: 4, left: '54%', top: '82%', size: 18, duration: 8.8, delay: 0.4 },
  { id: 5, left: '73%', top: '20%', size: 15, duration: 7.9, delay: 1.5 },
  { id: 6, left: '88%', top: '68%', size: 22, duration: 9.4, delay: 2.2 },
  { id: 7, left: '64%', top: '42%', size: 11, duration: 6.8, delay: 0.9 },
  { id: 8, left: '28%', top: '48%', size: 16, duration: 8.5, delay: 2.6 },
];

const FLOATING_PETALS = [
  { id: 1, startX: '12%', endX: '24%', duration: 10.5, delay: 0, size: 16, rotate: 240 },
  { id: 2, startX: '34%', endX: '22%', duration: 12.0, delay: 2.1, size: 13, rotate: -280 },
  { id: 3, startX: '58%', endX: '70%', duration: 11.2, delay: 1.2, size: 18, rotate: 310 },
  { id: 4, startX: '82%', endX: '68%', duration: 10.8, delay: 3.4, size: 15, rotate: -220 },
  { id: 5, startX: '46%', endX: '55%', duration: 12.5, delay: 4.2, size: 14, rotate: 195 },
];

export function WeddingSlideshowPlayer({
  config,
  compact = false,
  editable = false,
  onEffectChange,
  externalMusicPlaying,
  onMusicPlayingChange,
}: WeddingSlideshowPlayerProps) {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const slides: SlideItem[] = config.slides || [];

  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [direction, setDirection] = useState<number>(1);
  const [activeEffect, setActiveEffect] = useState<SlideEffectType>(
    config.effect || 'auto-mix'
  );

  // Scoped Slide-only Music Playback State (supports YouTube, SoundCloud, Google Drive, MP3, and built-in melodies)
  const [internalMusicPlaying, setInternalMusicPlaying] = useState<boolean>(false);
  const [musicError, setMusicError] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const isMusicPlaying =
    typeof externalMusicPlaying === 'boolean' ? externalMusicPlaying : internalMusicPlaying;

  const setMusicPlaying = useCallback(
    (next: boolean) => {
      setInternalMusicPlaying(next);
      onMusicPlayingChange?.(next);
    },
    [onMusicPlayingChange]
  );

  const parsedMusic = React.useMemo(
    () => parseMusicSource(config.musicTrack),
    [config.musicTrack]
  );
  const volume = config.musicVolume ?? 0.8;

  useEffect(() => {
    setActiveEffect(config.effect || 'auto-mix');
  }, [config.effect]);

  // Synchronize actual audio playback whenever `isMusicPlaying` or `parsedMusic` changes
  useEffect(() => {
    setMusicError(null);

    if (!isMusicPlaying) {
      soundEngine.stopBackgroundMusic();
      if (audioRef.current) {
        audioRef.current.pause();
      }
      return;
    }

    if (parsedMusic.kind === 'youtube' || parsedMusic.kind === 'soundcloud') {
      // Played via the embedded <iframe> rendered below when isMusicPlaying === true
      soundEngine.stopBackgroundMusic();
      if (audioRef.current) {
        audioRef.current.pause();
      }
      return;
    }

    if (parsedMusic.kind === 'builtin') {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      void soundEngine.startBackgroundMusic(parsedMusic.playableUrl, volume);
      return;
    }

    if (parsedMusic.kind === 'google-drive' || parsedMusic.kind === 'direct-audio') {
      soundEngine.stopBackgroundMusic();
      const audio = audioRef.current;
      if (audio) {
        audio.src = parsedMusic.playableUrl;
        audio.volume = volume;
        audio.loop = true;
        audio.play().catch(() => {
          setMusicError('Không thể phát link nhạc này. Kiểm tra lại quyền chia sẻ hoặc định dạng file.');
          setMusicPlaying(false);
        });
      }
      return;
    }

    if (parsedMusic.kind === 'unsupported') {
      setMusicError(parsedMusic.warning || 'Link nhạc không được hỗ trợ.');
      setMusicPlaying(false);
    }
  }, [isMusicPlaying, parsedMusic, volume, setMusicPlaying]);

  // Stop Slide music automatically when leaving the page / unmounting the Slide
  useEffect(() => {
    return () => {
      soundEngine.stopBackgroundMusic();
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  const handleToggleSlideMusic = () => {
    if (isMusicPlaying) {
      setMusicPlaying(false);
    } else {
      setMusicError(null);
      setMusicPlaying(true);
    }
  };

  useEffect(() => {
    if (currentIndex >= slides.length && slides.length > 0) {
      setCurrentIndex(0);
    }
  }, [slides.length, currentIndex]);

  const goNext = useCallback(() => {
    if (slides.length <= 1) return;
    setDirection(1);
    setCurrentIndex((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  // Continuous auto-advance like a video
  const durationMs = Math.max(2500, config.durationMs || 4500);
  const durationSec = durationMs / 1000;

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      goNext();
    }, durationMs);
    return () => clearInterval(timer);
  }, [slides.length, durationMs, goNext]);

  if (slides.length === 0) {
    return null;
  }

  const currentSlide = slides[currentIndex] || slides[0];
  const prevSlide = slides[(currentIndex - 1 + slides.length) % slides.length] || currentSlide;
  const nextSlide = slides[(currentIndex + 1) % slides.length] || currentSlide;

  // Resolve concrete animation effect for current slide index
  const resolvedEffect: Exclude<SlideEffectType, 'auto-mix'> =
    activeEffect === 'auto-mix'
      ? CONCRETE_EFFECTS[currentIndex % CONCRETE_EFFECTS.length]
      : activeEffect;

  const isEven = currentIndex % 2 === 0;
  const driftX = currentIndex % 3 === 0 ? 24 : currentIndex % 3 === 1 ? -24 : 16;
  const driftY = isEven ? -16 : 16;
  const tiltDeg = isEven ? 2.2 : -2.2;

  const getOuterFrameMotion = () => {
    if (prefersReducedMotion) {
      return {
        initial: { opacity: 0 },
        animate: { opacity: 1, transition: { duration: 0.5 } },
        exit: { opacity: 0, transition: { duration: 0.5 } },
      };
    }

    switch (resolvedEffect) {
      case 'ken-burns':
        return {
          initial: {
            opacity: 0,
            scale: isEven ? 0.9 : 1.08,
            x: isEven ? -40 : 40,
            y: isEven ? 18 : -18,
            rotate: isEven ? -2.5 : 2.5,
          },
          animate: {
            opacity: 1,
            scale: isEven ? [0.94, 1.02, 1.06] : [1.06, 1.0, 0.95],
            x: isEven ? [-28, 6, 22] : [28, -6, -22],
            y: isEven ? [14, -5, -14] : [-14, 5, 14],
            rotate: isEven ? [-1.8, 0.5, 1.6] : [1.8, -0.5, -1.6],
            transition: {
              opacity: { duration: 0.65, ease: 'easeOut' },
              scale: { duration: durationSec, ease: 'easeInOut' },
              x: { duration: durationSec, ease: 'easeInOut' },
              y: { duration: durationSec, ease: 'easeInOut' },
              rotate: { duration: durationSec, ease: 'easeInOut' },
            },
          },
          exit: {
            opacity: 0,
            scale: isEven ? 1.12 : 0.9,
            x: isEven ? 45 : -45,
            transition: { duration: 0.7, ease: 'easeInOut' },
          },
        };

      case 'romantic-glow':
        return {
          initial: {
            opacity: 0,
            scale: 0.88,
            y: 35,
            rotate: isEven ? -3 : 3,
          },
          animate: {
            opacity: 1,
            scale: [0.94, 1.02, 1.05],
            x: [isEven ? -20 : 20, 0, isEven ? 20 : -20],
            y: [18, -4, -15],
            rotate: [isEven ? -2.2 : 2.2, 0, isEven ? 1.8 : -1.8],
            transition: {
              opacity: { duration: 0.65, ease: 'easeOut' },
              scale: { duration: durationSec, ease: 'easeInOut' },
              x: { duration: durationSec, ease: 'easeInOut' },
              y: { duration: durationSec, ease: 'easeInOut' },
              rotate: { duration: durationSec, ease: 'easeInOut' },
            },
          },
          exit: {
            opacity: 0,
            scale: 1.1,
            y: -25,
            transition: { duration: 0.7, ease: 'easeInOut' },
          },
        };

      case 'flip-3d':
        return {
          initial: {
            opacity: 0,
            rotateY: direction * 65,
            rotateZ: direction * -4,
            scale: 0.86,
            x: direction * 90,
          },
          animate: {
            opacity: 1,
            rotateY: [direction * 18, 0, direction * -10],
            rotateZ: [direction * -1.8, 0, direction * 1.4],
            scale: [0.95, 1.02, 1.05],
            x: [direction * 28, 0, direction * -20],
            y: [12, -4, -12],
            transition: {
              opacity: { duration: 0.6, ease: 'easeOut' },
              rotateY: { duration: durationSec, ease: 'easeInOut' },
              rotateZ: { duration: durationSec, ease: 'easeInOut' },
              scale: { duration: durationSec, ease: 'easeInOut' },
              x: { duration: durationSec, ease: 'easeInOut' },
              y: { duration: durationSec, ease: 'easeInOut' },
            },
          },
          exit: {
            opacity: 0,
            rotateY: direction * -55,
            scale: 0.88,
            x: direction * -85,
            transition: { duration: 0.7, ease: 'easeInOut' },
          },
        };

      case 'glide':
      default:
        return {
          initial: {
            opacity: 0,
            x: direction * 120,
            y: isEven ? -24 : 24,
            rotate: direction * 4.5,
            scale: 0.9,
          },
          animate: {
            opacity: 1,
            x: [direction * 35, 0, direction * -30],
            y: [isEven ? -16 : 16, 0, isEven ? 16 : -16],
            rotate: [direction * 2.5, 0, direction * -2],
            scale: [0.96, 1.02, 1.05],
            transition: {
              opacity: { duration: 0.6, ease: 'easeOut' },
              x: { duration: durationSec, ease: 'easeInOut' },
              y: { duration: durationSec, ease: 'easeInOut' },
              rotate: { duration: durationSec, ease: 'easeInOut' },
              scale: { duration: durationSec, ease: 'easeInOut' },
            },
          },
          exit: {
            opacity: 0,
            x: direction * -120,
            rotate: direction * -4,
            scale: 0.92,
            transition: { duration: 0.7, ease: 'easeInOut' },
          },
        };
    }
  };

  const outerMotion = getOuterFrameMotion();

  return (
    <div className="relative overflow-hidden rounded-3xl border-2 border-[#D4AF6A]/75 bg-[#14100E] text-white shadow-[0_28px_80px_rgba(25,21,18,0.45)] select-none">
      {/* Dedicated HTML5 Audio element for MP3 / M4A / Google Drive / Dropbox links */}
      <audio
        ref={audioRef}
        preload="none"
        loop
        onError={() => {
          if (isMusicPlaying) {
            setMusicError(
              'Không tải được file nhạc. Nếu là Google Drive, hãy bật quyền "Bất kỳ ai có đường liên kết".'
            );
            setMusicPlaying(false);
          }
        }}
        className="hidden"
      />

      {/* Official YouTube / SoundCloud Embedded Audio Player (non-zero size & opacity-0 so autoplay never gets blocked) */}
      {isMusicPlaying &&
        (parsedMusic.kind === 'youtube' || parsedMusic.kind === 'soundcloud') && (
          <iframe
            key={`embed-music-${parsedMusic.kind}-${parsedMusic.playableUrl}`}
            title="Nhạc nền Slide ảnh cưới"
            src={parsedMusic.playableUrl}
            allow="autoplay; encrypted-media; picture-in-picture"
            referrerPolicy="strict-origin-when-cross-origin"
            className="pointer-events-none absolute bottom-0 right-0 h-[120px] w-[200px] opacity-0 -z-10"
          />
        )}

      {/* Hidden Preloader for Next & Previous Slides so transitions never wait on network download */}
      {slides.length > 1 && (
        <div
          className="pointer-events-none fixed -left-[9999px] -top-[9999px] h-1 w-1 overflow-hidden opacity-0"
          aria-hidden="true"
        >
          <SmartWeddingImage src={nextSlide.url} alt="" size="full" priority />
          <SmartWeddingImage src={prevSlide.url} alt="" size="full" />
        </div>
      )}

      {/* Optional Effect Switcher ONLY shown in /admin (editable === true); completely hidden on client */}
      {editable && (
        <div className="relative z-30 flex items-center justify-between border-b border-white/10 bg-[#191512]/90 px-4 py-2.5 backdrop-blur-md">
          <span className="text-xs font-medium text-white/75">
            Chế độ xem trước Admin • Slide {currentIndex + 1}/{slides.length}
          </span>
          <div className="relative flex items-center">
            <Wand2 className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[#F5D796]" />
            <select
              aria-label="Chọn hiệu ứng chuyển cảnh Slide"
              value={activeEffect}
              onChange={(e) => {
                const nextEffect = e.target.value as SlideEffectType;
                setActiveEffect(nextEffect);
                onEffectChange?.(nextEffect);
              }}
              className="rounded-full border border-[#D4AF6A]/45 bg-white/10 pl-8 pr-3 py-1 text-xs font-medium text-[#FFFDF9] backdrop-blur-md focus:border-[#F5D796] focus:outline-none"
            >
              {(Object.keys(EFFECT_LABELS) as SlideEffectType[]).map((eff) => (
                <option key={eff} value={eff} className="bg-[#25201B] text-white">
                  {EFFECT_LABELS[eff]}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* =====================================================================
          VIDEO-STYLE CINEMA STAGE WITH FLOATING MUSIC ON/OFF BUTTON
         ===================================================================== */}
      <div
        className={`relative w-full overflow-hidden perspective-1000 ${
          compact ? 'h-[400px] sm:h-[480px]' : 'h-[460px] sm:h-[580px] md:h-[640px]'
        }`}
      >
        {/* FLOATING MUSIC ON/OFF BUTTON RIGHT ON THE SLIDE */}
        <div className="absolute right-4 top-4 z-40 flex flex-col items-end gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleToggleSlideMusic();
            }}
            aria-label={isMusicPlaying ? 'Tắt nhạc Slide' : 'Bật nhạc Slide'}
            aria-pressed={isMusicPlaying}
            className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold shadow-lg backdrop-blur-md transition-all duration-300 ${
              isMusicPlaying
                ? 'border-[#F5D796] bg-[#191512]/80 text-[#F5D796] hover:bg-[#191512]'
                : 'border-white/30 bg-black/55 text-white/90 hover:border-[#F5D796] hover:text-[#F5D796]'
            }`}
          >
            {isMusicPlaying ? (
              <>
                <span className="flex items-end gap-[2.5px] h-3.5" aria-hidden="true">
                  <motion.span
                    animate={{ height: ['35%', '100%', '40%'] }}
                    transition={{ duration: 0.55, repeat: Infinity }}
                    className="w-[2.5px] rounded-full bg-[#F5D796]"
                  />
                  <motion.span
                    animate={{ height: ['100%', '35%', '90%'] }}
                    transition={{ duration: 0.45, repeat: Infinity }}
                    className="w-[2.5px] rounded-full bg-[#F5D796]"
                  />
                  <motion.span
                    animate={{ height: ['45%', '95%', '30%'] }}
                    transition={{ duration: 0.65, repeat: Infinity }}
                    className="w-[2.5px] rounded-full bg-[#F5D796]"
                  />
                </span>
                <span>Tắt nhạc</span>
              </>
            ) : (
              <>
                <VolumeX className="h-3.5 w-3.5 text-[#F5D796]" aria-hidden="true" />
                <Music className="h-3.5 w-3.5 text-[#F5D796] -ml-1" aria-hidden="true" />
                <span>Bật nhạc</span>
              </>
            )}
          </button>

          {musicError && (
            <div className="max-w-[260px] rounded-xl border border-[#E8B4B8]/60 bg-[#191512]/90 px-3 py-2 text-[11px] text-[#F5D796] shadow-lg backdrop-blur-md flex items-start gap-1.5">
              <AlertCircle className="h-3.5 w-3.5 shrink-0 text-[#E8B4B8] mt-0.5" />
              <span>{musicError}</span>
            </div>
          )}
        </div>

        {/* LAYER 1: CONTINUOUSLY MOVING BLURRED BACKGROUND PHOTO (Counter-parallax) */}
        <AnimatePresence initial={false} mode="sync">
          <motion.div
            key={`bg-blur-${currentSlide.id}-${currentIndex}`}
            initial={{
              opacity: 0,
              scale: isEven ? 1.36 : 1.18,
              x: isEven ? 36 : -36,
              y: isEven ? -20 : 20,
              rotate: isEven ? 2.5 : -2.5,
            }}
            animate={
              prefersReducedMotion
                ? { opacity: 0.74, scale: 1.25 }
                : {
                    opacity: 0.82,
                    scale: isEven ? [1.36, 1.22] : [1.18, 1.36],
                    x: isEven ? [36, -36] : [-36, 36],
                    y: isEven ? [-20, 20] : [20, -20],
                    rotate: isEven ? [2.5, -2] : [-2.5, 2],
                    transition: {
                      opacity: { duration: 0.75, ease: 'easeInOut' },
                      scale: { duration: durationSec + 1.0, ease: 'linear' },
                      x: { duration: durationSec + 1.0, ease: 'linear' },
                      y: { duration: durationSec + 1.0, ease: 'linear' },
                      rotate: { duration: durationSec + 1.0, ease: 'linear' },
                    },
                  }
            }
            exit={{
              opacity: 0,
              transition: { duration: 0.8, ease: 'easeInOut' },
            }}
            className="pointer-events-none absolute -inset-12 z-0 blur-[26px] saturate-150 brightness-[0.68]"
            aria-hidden="true"
          >
            <SmartWeddingImage
              src={currentSlide.thumbUrl || currentSlide.url}
              alt=""
              size="thumb"
              priority
              className="h-full w-full object-cover"
            />
          </motion.div>
        </AnimatePresence>

        {/* LAYER 2: ANIMATED WARM GOLDEN LIGHT LEAK SWEEP & RADIAL VIGNETTE */}
        {!prefersReducedMotion && (
          <motion.div
            animate={{
              x: ['-35%', '35%', '-35%'],
              opacity: [0.22, 0.42, 0.22],
            }}
            transition={{
              duration: 9,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            style={{
              background:
                'radial-gradient(circle at 50% 45%, rgba(245, 215, 150, 0.42) 0%, rgba(232, 180, 184, 0.22) 38%, transparent 72%)',
            }}
            className="pointer-events-none absolute -inset-20 z-[5]"
            aria-hidden="true"
          />
        )}
        <div
          className="pointer-events-none absolute inset-0 z-[6]"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(20,16,14,0.12) 0%, rgba(20,16,14,0.58) 80%, rgba(15,12,10,0.85) 100%)',
          }}
          aria-hidden="true"
        />

        {/* LAYER 3: FLOATING 3D ECHO FRAMES ON LEFT & RIGHT */}
        {slides.length > 1 && !prefersReducedMotion && (
          <div
            className="pointer-events-none absolute inset-0 z-10 hidden sm:block"
            aria-hidden="true"
          >
            {/* Left Floating Echo Frame (Previous Slide) */}
            <AnimatePresence initial={false} mode="sync">
              <motion.div
                key={`echo-prev-${prevSlide.id}-${currentIndex}`}
                initial={{ opacity: 0, x: -55, rotate: -14, scale: 0.78 }}
                animate={{
                  opacity: 0.36,
                  x: [-16, 10, -10],
                  y: [-12, 12, -8],
                  rotate: [-11, -7, -10],
                  scale: [0.82, 0.88, 0.84],
                  transition: {
                    opacity: { duration: 0.65 },
                    x: { duration: durationSec, ease: 'easeInOut' },
                    y: { duration: durationSec, ease: 'easeInOut' },
                    rotate: { duration: durationSec, ease: 'easeInOut' },
                    scale: { duration: durationSec, ease: 'easeInOut' },
                  },
                }}
                exit={{
                  opacity: 0,
                  x: -45,
                  scale: 0.75,
                  transition: { duration: 0.65, ease: 'easeInOut' },
                }}
                className="absolute left-6 md:left-14 top-1/2 -translate-y-1/2 h-56 w-40 md:h-72 md:w-52 overflow-hidden rounded-2xl border-4 border-white/30 bg-white/10 p-1.5 shadow-2xl blur-[2.5px]"
              >
                <div className="h-full w-full overflow-hidden rounded-xl">
                  <SmartWeddingImage
                    src={prevSlide.thumbUrl || prevSlide.url}
                    alt=""
                    size="thumb"
                    className="h-full w-full object-cover"
                  />
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Right Floating Echo Frame (Next Slide) */}
            <AnimatePresence initial={false} mode="sync">
              <motion.div
                key={`echo-next-${nextSlide.id}-${currentIndex}`}
                initial={{ opacity: 0, x: 55, rotate: 14, scale: 0.78 }}
                animate={{
                  opacity: 0.36,
                  x: [16, -10, 10],
                  y: [12, -12, 8],
                  rotate: [11, 7, 10],
                  scale: [0.84, 0.89, 0.83],
                  transition: {
                    opacity: { duration: 0.65 },
                    x: { duration: durationSec, ease: 'easeInOut' },
                    y: { duration: durationSec, ease: 'easeInOut' },
                    rotate: { duration: durationSec, ease: 'easeInOut' },
                    scale: { duration: durationSec, ease: 'easeInOut' },
                  },
                }}
                exit={{
                  opacity: 0,
                  x: 45,
                  scale: 0.75,
                  transition: { duration: 0.65, ease: 'easeInOut' },
                }}
                className="absolute right-6 md:right-14 top-1/2 -translate-y-1/2 h-56 w-40 md:h-72 md:w-52 overflow-hidden rounded-2xl border-4 border-white/30 bg-white/10 p-1.5 shadow-2xl blur-[2.5px]"
              >
                <div className="h-full w-full overflow-hidden rounded-xl">
                  <SmartWeddingImage
                    src={nextSlide.thumbUrl || nextSlide.url}
                    alt=""
                    size="thumb"
                    className="h-full w-full object-cover"
                  />
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        )}

        {/* LAYER 4: MAIN FOREGROUND PHOTO WITH SEAMLESS OVERLAPPING CROSS-FADE */}
        <div className="relative z-20 h-full w-full overflow-hidden">
          <AnimatePresence initial={false} mode="sync">
            <motion.div
              key={`main-slide-${currentSlide.id}-${currentIndex}`}
              initial={outerMotion.initial}
              animate={outerMotion.animate}
              exit={outerMotion.exit}
              className="absolute inset-0 flex items-center justify-center p-5 sm:p-8"
            >
              <div className="relative flex h-full max-h-full items-center justify-center">
                {/* Decorative Counter-Tilted Back Polaroid Card Glow */}
                {!prefersReducedMotion && (
                  <motion.div
                    animate={{
                      rotate: [tiltDeg * -1.8, tiltDeg * 1.4, tiltDeg * -1.5],
                      scale: [1.02, 1.05, 1.02],
                    }}
                    transition={{ duration: durationSec, ease: 'easeInOut' }}
                    className="pointer-events-none absolute -inset-2.5 rounded-3xl border border-[#F5D796]/35 bg-gradient-to-br from-white/20 via-[#D4AF6A]/15 to-transparent shadow-2xl backdrop-blur-sm"
                    aria-hidden="true"
                  />
                )}

                {/* Luxury Framed Main Photo Container with Inner Continuous Panning */}
                <div className="relative flex h-full max-h-full items-center justify-center overflow-hidden rounded-2xl border-[5px] border-[#FFFDF9]/90 bg-[#1F1A17] shadow-[0_28px_75px_rgba(0,0,0,0.75)] ring-1 ring-[#D4AF6A]/60">
                  <motion.div
                    animate={
                      prefersReducedMotion
                        ? undefined
                        : {
                            scale: isEven ? [1.0, 1.1] : [1.1, 1.0],
                            x: [0, driftX * 0.45],
                            y: [0, driftY * 0.45],
                          }
                    }
                    transition={{
                      duration: durationSec + 0.5,
                      ease: 'linear',
                    }}
                    className="relative flex h-full w-full items-center justify-center overflow-hidden"
                  >
                    <SmartWeddingImage
                      src={currentSlide.url}
                      alt=""
                      size="full"
                      priority
                      className="max-h-[340px] sm:max-h-[490px] md:max-h-[550px] w-auto max-w-[86vw] sm:max-w-[74vw] object-contain"
                    />
                  </motion.div>

                  <div
                    className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-inset ring-white/25"
                    aria-hidden="true"
                  />
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* LAYER 5: FLOATING ROSE PETALS & GOLDEN BOKEH SPARKLES */}
        {config.showPetalsAndSparkles && !prefersReducedMotion && (
          <div className="pointer-events-none absolute inset-0 z-25 overflow-hidden" aria-hidden="true">
            {BOKEH_PARTICLES.map((p) => (
              <motion.span
                key={`bokeh-${p.id}`}
                initial={{ opacity: 0.15, scale: 0.7, y: 0, x: 0 }}
                animate={{
                  opacity: [0.18, 0.75, 0.18],
                  scale: [0.8, 1.45, 0.8],
                  y: [0, -42, 0],
                  x: [0, p.id % 2 === 0 ? 24 : -24, 0],
                }}
                transition={{
                  duration: p.duration,
                  delay: p.delay,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                style={{
                  left: p.left,
                  top: p.top,
                  width: p.size,
                  height: p.size,
                }}
                className="absolute rounded-full bg-gradient-to-br from-[#FFFDF9] to-[#F5D796] blur-[2px] shadow-[0_0_16px_rgba(245,215,150,0.8)]"
              />
            ))}

            {FLOATING_PETALS.map((petal) => (
              <motion.div
                key={`slide-petal-${petal.id}`}
                initial={{ top: '-8%', left: petal.startX, rotate: 0, opacity: 0 }}
                animate={{
                  top: ['-8%', '108%'],
                  left: [petal.startX, petal.endX],
                  rotate: [0, petal.rotate],
                  opacity: [0, 0.65, 0.65, 0],
                }}
                transition={{
                  duration: petal.duration,
                  delay: petal.delay,
                  repeat: Infinity,
                  ease: 'linear',
                }}
                className="absolute"
              >
                <svg
                  width={petal.size}
                  height={petal.size * 1.25}
                  viewBox="0 0 24 30"
                  fill="none"
                >
                  <path
                    d="M12 1C6.5 6.5 2 13.5 3.5 21C5 28.5 12 29 12 29C12 29 19 28.5 20.5 21C22 13.5 17.5 6.5 12 1Z"
                    fill="#E8B4B8"
                    fillOpacity="0.7"
                  />
                </svg>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
