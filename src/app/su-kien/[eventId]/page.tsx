import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { WEDDING_EVENTS, COUPLE_INFO } from '@/data/weddingData';
import { EventId } from '@/types/wedding';
import { EventDetailView } from '@/components/event/EventDetailView';

interface EventPageProps {
  params: Promise<{ eventId: string }>;
}

export async function generateMetadata({ params }: EventPageProps): Promise<Metadata> {
  const { eventId } = await params;
  const event = WEDDING_EVENTS[eventId];
  if (!event) {
    return { title: 'Sự kiện đám cưới' };
  }
  return {
    title: `${event.fullTitle} | ${COUPLE_INFO.groomShort} & ${COUPLE_INFO.brideShort}`,
    description: `${event.shortTitle} diễn ra vào ${event.dateDisplay} (${event.timeDisplay}) tại ${event.venueName}.`,
  };
}

export default async function EventDetailPage({ params }: EventPageProps) {
  const { eventId } = await params;
  if (!['nha-gai', 'nha-trai', 'bao-hy'].includes(eventId)) {
    notFound();
  }

  return <EventDetailView initialEventId={eventId as EventId} />;
}
