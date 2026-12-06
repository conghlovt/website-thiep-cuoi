import type { CineLoveEventItem, CineLoveSharedData } from './cineLoveTypes';
import { SolarDate } from '@nghiavuive/lunar_date_vi';

export const WEDDING_TIMEZONE = 'Asia/Ho_Chi_Minh';
/** Resolve wall-clock time without silently guessing during DST gaps/folds.
 * Intl supplies IANA offsets; candidates are verified against the exact local
 * date/time. Multiple candidates require the user to choose a different time. */
export function weddingEventInstant(event: Pick<CineLoveEventItem, 'date' | 'time' | 'timezone'>): Date | null {
  if (!isWeddingDate(event.date) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(event.time)) return null;
  try {
    const formatter = new Intl.DateTimeFormat('en-GB-u-ca-gregory-nu-latn', { timeZone: event.timezone || WEDDING_TIMEZONE, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
    const partsAt = (stamp: number) => Object.fromEntries(formatter.formatToParts(stamp).filter(part => part.type !== 'literal').map(part => [part.type, part.value]));
    const wall = Date.parse(`${event.date}T${event.time}:00Z`);
    const offsets = new Set<number>();
    for (let hours = -36; hours <= 36; hours += 6) {
      const sample = wall + hours * 3600000, p = partsAt(sample);
      offsets.add(Date.parse(`${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:${p.second}Z`) - sample);
    }
    const matches = [...offsets].map(offset => wall - offset).filter(candidate => {
      const p = partsAt(candidate);
      return `${p.year}-${p.month}-${p.day}` === event.date && `${p.hour}:${p.minute}` === event.time;
    });
    return matches.length === 1 ? new Date(matches[0]) : null;
  } catch { return null; }
}
export function isWeddingDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number(value.slice(0, 4)) < 1900) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}
/** Vietnamese calendar data (UTC+7), not the browser's Chinese calendar. */
export function weddingLunarDate(value: string) {
  if (!isWeddingDate(value)) return null;
  const [year, month, day] = value.split('-').map(Number);
  try {
    const date = new SolarDate({ year, month, day }).toLunarDate().get();
    return { day: date.day, month: date.month, year: date.year, leapMonth: date.leap_month, yearName: date.year_name };
  } catch { return null; }
}
export function weddingLunarLabel(value: string): string {
  const date = weddingLunarDate(value);
  return date ? `${date.day}/${date.month}${date.leapMonth ? ' nhuận' : ''} năm ${date.yearName}` : '';
}
export function synchronizeEventDates(events: CineLoveEventItem[], date: string): CineLoveEventItem[] {
  return events.map(event => event.syncWithMainDate === false ? event : { ...event, date });
}
/** Keep legacy array order unless an explicit display order was saved. */
export function orderedWeddingEvents(events: CineLoveEventItem[] = []): CineLoveEventItem[] {
  return events.map((event, index) => ({ event, index })).sort((a, b) =>
    (a.event.displayOrder ?? a.index) - (b.event.displayOrder ?? b.index) || a.index - b.index).map(item => item.event);
}
export function visibleWeddingEvents(shared?: CineLoveSharedData): CineLoveEventItem[] {
  return orderedWeddingEvents(shared?.events).filter(event => event.isVisible !== false);
}
export function moveWeddingEvent(events: CineLoveEventItem[], id: string, direction: -1 | 1): CineLoveEventItem[] {
  const ordered = orderedWeddingEvents(events), index = ordered.findIndex(event => event.id === id), target = index + direction;
  if (index < 0 || target < 0 || target >= ordered.length) return events;
  [ordered[index], ordered[target]] = [ordered[target], ordered[index]];
  return ordered.map((event, displayOrder) => ({ ...event, displayOrder }));
}
/** Resolve both ends using the event's IANA zone, including overnight and DST. */
export function weddingEventEndInstant(event: CineLoveEventItem): Date | null {
  const start = weddingEventInstant(event);
  if (!start) return null;
  if (!event.endTime) return new Date(start.getTime() + 2 * 60 * 60 * 1000);
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(event.endTime) || event.endTime === event.time) return null;
  const date = new Date(`${event.date}T00:00:00Z`);
  if (event.endTime < event.time) date.setUTCDate(date.getUTCDate() + 1);
  const end = weddingEventInstant({ ...event, date: date.toISOString().slice(0, 10), time: event.endTime });
  return end && end > start ? end : null;
}
export function selectedWeddingEvent(shared?: CineLoveSharedData): CineLoveEventItem | null {
  if (!shared) return null;
  const events = visibleWeddingEvents(shared);
  const selected = events.find(event => event.id === shared.activeEventId) || events[0];
  return selected ? { ...selected, timezone: selected.timezone || shared.timezone || WEDDING_TIMEZONE } : { id: 'main', title: 'Lễ cưới', date: shared.weddingDate,
    time: shared.receptionTime || shared.ceremonyTime, venue: shared.venueName, address: shared.venueAddress, mapUrl: shared.mapUrl, timezone: shared.timezone || WEDDING_TIMEZONE };
}
const utcStamp = (value: Date) => value.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
export function weddingCalendarEvent(shared?: CineLoveSharedData) {
  const event = selectedWeddingEvent(shared);
  if (!event || !isWeddingDate(event.date) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(event.time)) return null;
  const start = weddingEventInstant(event);
  if (!start) return null;
  const end = weddingEventEndInstant(event);
  if (!end) return null;
  const couple = [shared?.brideName, shared?.groomName].filter(Boolean).join(' & ');
  return { id: event.id, title: `${event.title}${couple ? ': ' + couple : ''}`, start: utcStamp(start), end: utcStamp(end),
    location: [event.venue, event.address].filter(Boolean).join(', '), description: event.description || `Trân trọng kính mời bạn tham dự ${event.title.toLowerCase()} ngày ${event.date}.`, timezone: event.timezone || WEDDING_TIMEZONE };
}
export function googleWeddingCalendarUrl(shared?: CineLoveSharedData): string {
  const event = weddingCalendarEvent(shared);
  if (!event) return '';
  const query = new URLSearchParams({ action: 'TEMPLATE', text: event.title, dates: `${event.start}/${event.end}`, details: event.description, location: event.location, ctz: event.timezone });
  return `https://calendar.google.com/calendar/render?${query}`;
}
const escapeIcs = (text: string) => text.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/;/g, '\\;').replace(/,/g, '\\,');
function foldIcs(line: string): string {
  const lines = []; let part = '', bytes = 0;
  for (const character of line) {
    const size = new TextEncoder().encode(character).length;
    if (bytes + size > 74) { lines.push(part); part = ' '; bytes = 1; }
    part += character; bytes += size;
  }
  return [...lines, part].join('\r\n');
}
export function weddingIcs(shared?: CineLoveSharedData, now = new Date()): string | null {
  const event = weddingCalendarEvent(shared);
  if (!event) return null;
  const uid = Array.from(event.title + event.id).reduce((hash, char) => Math.imul(hash ^ char.charCodeAt(0), 16777619) >>> 0, 2166136261).toString(16);
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Lovea//Wedding Invitation//VI', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
    `UID:${uid}-${event.start}@lovea`, `DTSTAMP:${utcStamp(now)}`, `DTSTART:${event.start}`, `DTEND:${event.end}`,
    `SUMMARY:${escapeIcs(event.title)}`, `DESCRIPTION:${escapeIcs(event.description)}`, `LOCATION:${escapeIcs(event.location)}`,
    'END:VEVENT', 'END:VCALENDAR'].map(foldIcs).join('\r\n') + '\r\n';
}
