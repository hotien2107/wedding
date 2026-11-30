import React from 'react';
import type { Metadata } from 'next';
import { AlbumGalleryView } from '@/components/album/AlbumGalleryView';
import { COUPLE_INFO } from '@/data/weddingData';

export const metadata: Metadata = {
  title: `Album Cưới 3 Sự Kiện | ${COUPLE_INFO.groomName} & ${COUPLE_INFO.brideName}`,
  description: 'Ngắm nhìn bộ ảnh cưới kỷ niệm Lễ Vu Quy (Nhà Gái), Lễ Thành Hôn (Nhà Trai) và Tiệc Báo Hỷ.',
};

export default function AlbumPage() {
  return <AlbumGalleryView />;
}
