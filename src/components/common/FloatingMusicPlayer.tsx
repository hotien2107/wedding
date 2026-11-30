'use client';

import React from 'react';
import { useGuest } from '@/context/GuestContext';
import { VolumeX } from 'lucide-react';

export function FloatingMusicPlayer() {
  const { isPlayingMusic, toggleMusic } = useGuest();

  return (
    <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2">
      <button
        type="button"
        onClick={toggleMusic}
        aria-label={isPlayingMusic ? 'Tắt nhạc nền đám cưới' : 'Bật nhạc nền đám cưới'}
        aria-pressed={isPlayingMusic}
        className="group relative flex h-12 w-12 items-center justify-center rounded-full border border-[#D9CDB8] bg-[#FFFDF9]/90 text-[#3A322A] shadow-lg backdrop-blur-md transition-all duration-300 hover:scale-105 hover:border-[#C97B63] hover:bg-[#FFFDF9]"
      >
        {isPlayingMusic ? (
          <div className="flex h-4 items-end gap-1" aria-hidden="true">
            <span className="h-4 w-1 rounded-full bg-[#C97B63] animate-eq-1" />
            <span className="h-4 w-1 rounded-full bg-[#C97B63] animate-eq-2" />
            <span className="h-4 w-1 rounded-full bg-[#C97B63] animate-eq-3" />
          </div>
        ) : (
          <VolumeX className="h-5 w-5 text-[#9A8C76] transition-colors group-hover:text-[#C97B63]" aria-hidden="true" />
        )}

        <span className="pointer-events-none absolute right-14 whitespace-nowrap rounded-full border border-[#D9CDB8]/70 bg-[#FFFDF9]/95 px-3 py-1 text-xs font-medium text-[#3A322A] opacity-0 shadow-sm transition-opacity duration-200 group-hover:opacity-100">
          {isPlayingMusic ? 'Đang phát nhạc nền' : 'Bật nhạc nền'}
        </span>
      </button>
    </div>
  );
}
