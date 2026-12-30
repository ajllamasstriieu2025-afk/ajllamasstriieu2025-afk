/** Convert an event instant to the local Madrid calendar date. */
export function madridDateKey(instant = new Date()): string {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(instant).map(part => [part.type, part.value]));
  return parts.year + '-' + parts.month + '-' + parts.day;
}
