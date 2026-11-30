import type { Metadata } from 'next';
import './globals.css';
import { GuestProvider } from '@/context/GuestContext';
import { FloatingMusicPlayer } from '@/components/common/FloatingMusicPlayer';
import { COUPLE_INFO } from '@/data/weddingData';

export const metadata: Metadata = {
  title: `Thiệp Cưới ${COUPLE_INFO.groomName} & ${COUPLE_INFO.brideName} | 20.12.2026`,
  description: `Trân trọng kính mời quý khách đến dự chuỗi 3 buổi lễ: Lễ Vu Quy (Nhà Gái), Lễ Thành Hôn (Nhà Trai) và Tiệc Báo Hỷ của ${COUPLE_INFO.groomName} & ${COUPLE_INFO.brideName}.`,
  openGraph: {
    title: `Thiệp Cưới ${COUPLE_INFO.groomName} & ${COUPLE_INFO.brideName}`,
    description: `Cùng chung vui trong chuỗi 3 sự kiện trọng đại của chúng mình vào tháng 12/2026.`,
    images: [
      {
        url: COUPLE_INFO.heroImage,
        width: 1200,
        height: 630,
        alt: `Ảnh cưới ${COUPLE_INFO.groomName} & ${COUPLE_INFO.brideName}`,
      },
    ],
    type: 'website',
    locale: 'vi_VN',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,400;1,600&family=Great+Vibes&family=Inter:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,400;1,600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#F5F0E8] text-[#3A322A] antialiased">
        <GuestProvider>
          {children}
          <FloatingMusicPlayer />
        </GuestProvider>
      </body>
    </html>
  );
}
