import React from 'react';
import type { Metadata } from 'next';
import { findGuestBySlugAndToken } from '@/lib/db';
import { MainInvitationView } from '@/components/home/MainInvitationView';
import { COUPLE_INFO } from '@/data/weddingData';

interface ThiepPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ThiepPageProps): Promise<Metadata> {
  const { slug } = await params;
  const guest = findGuestBySlugAndToken(slug);

  if (guest) {
    return {
      title: `Kính mời ${guest.honorific || 'anh/chị'} ${guest.name} | Thiệp cưới ${COUPLE_INFO.groomShort} & ${COUPLE_INFO.brideShort}`,
      description: `Thiệp mời đám cưới dành riêng cho ${guest.name}. Trân trọng kính mời bạn đến chung vui cùng ${COUPLE_INFO.groomName} & ${COUPLE_INFO.brideName}.`,
    };
  }

  return {
    title: `Thiệp Cưới ${COUPLE_INFO.groomName} & ${COUPLE_INFO.brideName}`,
  };
}

export default async function PersonalizedInvitationPage({ params }: ThiepPageProps) {
  const { slug } = await params;
  const guest = findGuestBySlugAndToken(slug);

  return <MainInvitationView personalizedGuest={guest} slugToken={slug} />;
}
