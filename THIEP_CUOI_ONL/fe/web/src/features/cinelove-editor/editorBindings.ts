import type { CineLoveFieldBinding, CineLoveNodeOverride, CineLoveSharedData } from './cineLoveTypes';

export function expandDateBindings(fields: CineLoveFieldBinding[]): CineLoveFieldBinding[] {
  return [...new Set(fields.includes('weddingDate') ? [...fields, 'dayOfWeek', 'lunarDate', 'calendar', 'countdown'] as CineLoveFieldBinding[] : fields)];
}
export function sharedPatchBindings(patch: Partial<CineLoveSharedData>): CineLoveFieldBinding[] {
  const fields: CineLoveFieldBinding[] = [];
  for (const key of ['brideName', 'groomName', 'weddingDate', 'ceremonyTime', 'receptionTime', 'venueName', 'venueAddress', 'brideShortName', 'groomShortName', 'brideFatherName', 'brideMotherName', 'groomFatherName', 'groomMotherName', 'invitationText', 'loveStory'] as const) {
    if (Object.prototype.hasOwnProperty.call(patch, key)) fields.push(key);
  }
  if (['mapUrl', 'venueName', 'venueAddress'].some(key => Object.prototype.hasOwnProperty.call(patch, key))) fields.push('map');
  if (patch.syncDateEverywhere === true) fields.push('weddingDate');
  if (['activeEventId', 'ceremonyTime', 'receptionTime', 'syncCountdown', 'timezone'].some(key => Object.prototype.hasOwnProperty.call(patch,key))) fields.push('countdown');
  return expandDateBindings(fields);
}
export function eventBoundSharedData(shared: CineLoveSharedData, eventId?: string): CineLoveSharedData {
  const event = eventId && shared.events?.find(item => item.id === eventId);
  return event ? { ...shared, weddingDate: event.date, ceremonyTime: event.time, receptionTime: event.time,
    venueName: event.venue, venueAddress: event.address || '', mapUrl: event.mapUrl || '' } : shared;
}
function equalValue(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false;
  const left = Object.entries(a), right = Object.entries(b);
  return left.length === right.length && left.every(([key, value]) => equalValue(value, (b as Record<string, unknown>)[key]));
}
export function equalDesignState(a: Record<string, CineLoveNodeOverride>, b: Record<string, CineLoveNodeOverride>): boolean { return equalValue(a, b); }
