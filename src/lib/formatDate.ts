const formatter = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' });

/** Formats an ISO date like "2016-11-29" as "Tuesday, November 29", the same day in every timezone. */
export function formatDate(isoDate: string) {
  return formatter.format(new Date(isoDate));
}
