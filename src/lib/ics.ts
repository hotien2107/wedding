import { WeddingEvent } from '@/types/wedding';
import { COUPLE_INFO } from '@/data/weddingData';

function formatToICSDate(isoStr: string): string {
  const date = new Date(isoStr);
  return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
}

export function downloadEventICS(event: WeddingEvent) {
  const start = formatToICSDate(event.isoDateTime);
  const end = formatToICSDate(event.endDateTime);
  const now = formatToICSDate(new Date().toISOString());

  const title = `${event.shortTitle} (${event.name}) - Đám cưới ${COUPLE_INFO.groomName} & ${COUPLE_INFO.brideName}`;
  const description = `Trân trọng kính mời bạn tham dự ${event.fullTitle} của ${COUPLE_INFO.groomName} & ${COUPLE_INFO.brideName}. Địa điểm: ${event.venueName} (${event.fullAddress}).`;

  const icsLines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//MinhQuanThanhThaoWedding//VN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:wedding-${event.id}@minhquan-thanhthao.vn`,
    `DTSTAMP:${now}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${title}`,
    `DESCRIPTION:${description}`,
    `LOCATION:${event.venueName}, ${event.fullAddress}`,
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  const blob = new Blob([icsLines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `dam-cuoi-${event.id}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
