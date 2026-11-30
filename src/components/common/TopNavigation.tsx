'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useGuest } from '@/context/GuestContext';
import { COUPLE_INFO } from '@/data/weddingData';
import { Heart, Image as ImageIcon, MessageSquareHeart, CalendarHeart, Sparkles, MailOpen } from 'lucide-react';

export function TopNavigation() {
  const pathname = usePathname();
  const { guest, setEnvelopeOpened } = useGuest();
  const router = useRouter();

  const homeHref = guest ? `/thiep/${guest.slug}-${guest.token}` : '/';

  // Admin is completely hidden from the public navigation bar; only accessible by direct URL `/admin`
  const navItems = [
    { href: homeHref, label: 'Thiệp chính', icon: Heart, match: (p: string) => p === '/' || p.startsWith('/thiep') },
    { href: '/su-kien/nha-gai', label: 'Chi tiết 3 lễ', icon: CalendarHeart, match: (p: string) => p.startsWith('/su-kien') },
    { href: '/album', label: 'Album cưới', icon: ImageIcon, match: (p: string) => p.startsWith('/album') },
    { href: '/rsvp', label: 'RSVP & Lời chúc', icon: MessageSquareHeart, match: (p: string) => p.startsWith('/rsvp') },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#D9CDB8]/60 bg-[#FFFDF9]/85 backdrop-blur-md">
      <a href="#main-content" className="visually-hidden rounded bg-[#C97B63] px-4 py-2 text-white focus:fixed focus:left-4 focus:top-4 focus:z-50">
        Chuyển đến nội dung chính
      </a>
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-2.5 sm:px-6">
        {/* Minimalist Monogram Logo Only (No full/short names on navbar) */}
        <Link
          href={homeHref}
          aria-label={`Trang chủ thiệp cưới ${COUPLE_INFO.groomShort} & ${COUPLE_INFO.brideShort}`}
          className="group flex shrink-0 items-center justify-center whitespace-nowrap text-[#3A322A] transition-transform duration-300 hover:scale-105"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center whitespace-nowrap rounded-full border-2 border-[#D4AF6A]/75 bg-[#F5F0E8] font-serif text-xs font-bold tracking-tighter text-[#C97B63] shadow-sm">
            {COUPLE_INFO.monogram}
          </span>
        </Link>

        {guest && (
          <div className="hidden md:flex items-center gap-1.5 rounded-full border border-[#D4AF6A]/40 bg-[#FCF9F2] px-3.5 py-1 text-xs text-[#3A322A]">
            <Sparkles className="h-3.5 w-3.5 text-[#D4AF6A]" aria-hidden="true" />
            <span>
              Kính mời: <strong className="font-semibold text-[#C97B63]">{guest.name}</strong>
            </span>
          </div>
        )}

        <nav aria-label="Điều hướng chính" className="flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={() => {
              setEnvelopeOpened(false);
              if (pathname !== '/' && !pathname.startsWith('/thiep')) {
                router.push(homeHref);
              }
            }}
            className="flex items-center gap-1.5 rounded-full border border-[#D4AF6A]/60 bg-[#FCF9F2] px-3 py-1.5 text-xs sm:text-sm font-medium text-[#3A322A] transition hover:border-[#C97B63] hover:bg-[#F5F0E8]"
            title="Mở phong bì thiệp cưới"
          >
            <MailOpen className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#C97B63]" aria-hidden="true" />
            <span>Phong bì</span>
          </button>

          {navItems.map((item) => {
            const Icon = item.icon;
            const active = item.match(pathname);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs sm:text-sm font-medium transition-all duration-300 ${
                  active
                    ? 'bg-[#C97B63] text-white shadow-sm'
                    : 'text-[#3A322A]/80 hover:bg-[#F5F0E8] hover:text-[#3A322A]'
                }`}
              >
                <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                <span className="hidden sm:inline">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
