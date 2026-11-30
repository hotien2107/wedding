import React from 'react';
import type { Metadata } from 'next';
import { RsvpWishesView } from '@/components/rsvp/RsvpWishesView';
import { COUPLE_INFO } from '@/data/weddingData';

export const metadata: Metadata = {
  title: `RSVP & Sổ Lưu Bút Lời Chúc | ${COUPLE_INFO.groomName} & ${COUPLE_INFO.brideName}`,
  description: 'Xác nhận tham dự đám cưới và gửi lời chúc phúc tới cô dâu chú rể.',
};

export default function RsvpPage() {
  return <RsvpWishesView />;
}
