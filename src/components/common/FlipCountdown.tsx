'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';

interface FlipCountdownProps {
  targetIsoDate: string;
  accentColor?: string;
  variant?: 'hero' | 'event';
  pulseEverySecond?: boolean;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function calculateTimeLeft(targetIso: string): TimeLeft {
  const diff = new Date(targetIso).getTime() - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / 1000 / 60) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

function FlipUnit({
  value,
  label,
  accentColor,
  variant,
  reducedMotion,
}: {
  value: number;
  label: string;
  accentColor?: string;
  variant: 'hero' | 'event';
  reducedMotion: boolean;
}) {
  const formatted = String(value).padStart(2, '0');
  const isHero = variant === 'hero';

  return (
    <div className="flex flex-col items-center">
      <div
        className="relative flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-xl border shadow-md overflow-hidden perspective-1000"
        style={{
          backgroundColor: isHero ? 'rgba(25, 21, 18, 0.55)' : '#FFFDF9',
          borderColor: isHero ? 'rgba(255, 253, 249, 0.25)' : accentColor || '#C97B63',
          backdropFilter: isHero ? 'blur(8px)' : undefined,
        }}
      >
        {/* Horizontal split line for flip-clock aesthetic */}
        <div
          className="pointer-events-none absolute inset-x-0 top-1/2 h-[1px] z-10"
          style={{
            backgroundColor: isHero ? 'rgba(255, 255, 255, 0.14)' : 'rgba(58, 50, 42, 0.08)',
          }}
          aria-hidden="true"
        />

        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={formatted}
            initial={
              reducedMotion
                ? { opacity: 0 }
                : { rotateX: -90, opacity: 0, y: -8 }
            }
            animate={
              reducedMotion
                ? { opacity: 1 }
                : { rotateX: 0, opacity: 1, y: 0 }
            }
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { rotateX: 90, opacity: 0, y: 8 }
            }
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="font-serif text-2xl sm:text-3xl font-semibold tracking-wider select-none"
            style={{
              color: isHero ? '#FFFFFF' : accentColor || '#3A322A',
              transformOrigin: 'center center',
            }}
          >
            {formatted}
          </motion.span>
        </AnimatePresence>
      </div>
      <span
        className="mt-2 text-[11px] sm:text-xs font-medium uppercase tracking-[0.2em]"
        style={{
          color: isHero ? 'rgba(255, 253, 249, 0.85)' : '#9A8C76',
        }}
      >
        {label}
      </span>
    </div>
  );
}

export function FlipCountdown({
  targetIsoDate,
  accentColor,
  variant = 'hero',
  pulseEverySecond = false,
}: FlipCountdownProps) {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const [mounted, setMounted] = useState(false);
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => calculateTimeLeft(targetIsoDate));

  useEffect(() => {
    setMounted(true);
    setTimeLeft(calculateTimeLeft(targetIsoDate));
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft(targetIsoDate));
    }, 1000);
    return () => clearInterval(timer);
  }, [targetIsoDate]);

  const displayTime = mounted ? timeLeft : { days: 52, hours: 11, minutes: 16, seconds: 0 };

  return (
    <motion.div
      animate={
        pulseEverySecond && !prefersReducedMotion
          ? { scale: [1, 1.015, 1] }
          : undefined
      }
      transition={
        pulseEverySecond && !prefersReducedMotion
          ? { duration: 1, repeat: Infinity, ease: 'easeInOut' }
          : undefined
      }
      className="inline-flex items-center gap-3 sm:gap-5"
      role="timer"
      aria-label={`Đếm ngược đến ngày lễ: còn ${displayTime.days} ngày, ${displayTime.hours} giờ, ${displayTime.minutes} phút`}
    >
      <FlipUnit
        value={displayTime.days}
        label="NGÀY"
        accentColor={accentColor}
        variant={variant}
        reducedMotion={prefersReducedMotion}
      />
      <span
        className=" -mt-5 font-serif text-xl sm:text-2xl opacity-60"
        style={{ color: variant === 'hero' ? '#FFFFFF' : accentColor || '#9A8C76' }}
        aria-hidden="true"
      >
        :
      </span>
      <FlipUnit
        value={displayTime.hours}
        label="GIỜ"
        accentColor={accentColor}
        variant={variant}
        reducedMotion={prefersReducedMotion}
      />
      <span
        className="-mt-5 font-serif text-xl sm:text-2xl opacity-60"
        style={{ color: variant === 'hero' ? '#FFFFFF' : accentColor || '#9A8C76' }}
        aria-hidden="true"
      >
        :
      </span>
      <FlipUnit
        value={displayTime.minutes}
        label="PHÚT"
        accentColor={accentColor}
        variant={variant}
        reducedMotion={prefersReducedMotion}
      />
      {variant === 'event' && (
        <>
          <span
            className="-mt-5 font-serif text-xl sm:text-2xl opacity-60"
            style={{ color: accentColor || '#9A8C76' }}
            aria-hidden="true"
          >
            :
          </span>
          <FlipUnit
            value={displayTime.seconds}
            label="GIÂY"
            accentColor={accentColor}
            variant={variant}
            reducedMotion={prefersReducedMotion}
          />
        </>
      )}
    </motion.div>
  );
}
