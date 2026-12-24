export function formatDate(
  date: Date | string | number,
  options?: Intl.DateTimeFormatOptions,
): string {
  const value = date instanceof Date ? date : new Date(date);
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    ...options,
  }).format(value);
}

export function formatTime(
  date: Date | string | number,
  options?: Intl.DateTimeFormatOptions,
): string {
  const value = date instanceof Date ? date : new Date(date);
  return new Intl.DateTimeFormat('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    ...options,
  }).format(value);
}

function toValidDate(value?: string | null): Date | null {
  if (!value) {
    return null;
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Offer validity window for UI. Undefined when neither date exists. */
export function formatOfferDateRange(
  startAt?: string | null,
  endAt?: string | null,
): string | undefined {
  const start = toValidDate(startAt);
  const end = toValidDate(endAt);
  if (!start && !end) {
    return undefined;
  }

  const short: Intl.DateTimeFormatOptions = {
    day: '2-digit',
    month: 'short',
  };

  if (start && end) {
    return `${formatDate(start, short)} – ${formatDate(end, short)}`;
  }
  if (start) {
    return `From ${formatDate(start, short)}`;
  }
  return `Until ${formatDate(end!, short)}`;
}
