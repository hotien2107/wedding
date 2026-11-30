import React from 'react';
import type { Metadata } from 'next';
import { AdminDashboardView } from '@/components/admin/AdminDashboardView';
import { COUPLE_INFO } from '@/data/weddingData';

export const metadata: Metadata = {
  title: `Quản Trị Thiệp Cưới | ${COUPLE_INFO.groomShort} & ${COUPLE_INFO.brideShort}`,
  description: 'Quản lý danh sách khách mời, tạo link cá nhân hóa, quản lý album ảnh và duyệt lời chúc.',
};

export default function AdminPage() {
  return <AdminDashboardView />;
}
