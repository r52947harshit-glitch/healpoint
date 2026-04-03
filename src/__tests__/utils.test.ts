/**
 * @fileoverview Unit tests for src/lib/utils.ts
 * Covers: cn, formatDate, getFriendlyDateLabel, isPastDate,
 * getAvailableBookingDates, formatTimeSlot, toTitleCase, truncate, getInitials
 */

import {
  cn,
  formatDate,
  getFriendlyDateLabel,
  isPastDate,
  getAvailableBookingDates,
  formatTimeSlot,
  toTitleCase,
  truncate,
  getInitials,
} from '@/lib/utils';
import { format, addDays } from 'date-fns';

describe('cn()', () => {
  it('merges class names', () => {
    expect(cn('foo', 'bar')).toBe('foo bar');
  });

  it('resolves Tailwind conflicts by keeping last', () => {
    expect(cn('px-4', 'px-6')).toBe('px-6');
  });

  it('handles falsy values', () => {
    expect(cn('foo', false && 'bar', undefined, 'baz')).toBe('foo baz');
  });
});

describe('formatDate()', () => {
  it('formats ISO date to default readable format', () => {
    expect(formatDate('2025-04-10')).toBe('April 10, 2025');
  });

  it('accepts custom format strings', () => {
    expect(formatDate('2025-04-10', 'dd/MM/yyyy')).toBe('10/04/2025');
  });

  it('returns original string on invalid date', () => {
    expect(formatDate('not-a-date')).toBe('not-a-date');
  });
});

describe('getFriendlyDateLabel()', () => {
  it('returns "Today" for today', () => {
    const today = format(new Date(), 'yyyy-MM-dd');
    expect(getFriendlyDateLabel(today)).toBe('Today');
  });

  it('returns "Tomorrow" for tomorrow', () => {
    const tomorrow = format(addDays(new Date(), 1), 'yyyy-MM-dd');
    expect(getFriendlyDateLabel(tomorrow)).toBe('Tomorrow');
  });

  it('returns formatted date for other days', () => {
    const future = format(addDays(new Date(), 5), 'yyyy-MM-dd');
    const label = getFriendlyDateLabel(future);
    expect(label).toMatch(/^[A-Z][a-z]{2},/); // e.g. "Mon, Apr 14"
  });
});

describe('isPastDate()', () => {
  it('returns true for a past date', () => {
    expect(isPastDate('2020-01-01')).toBe(true);
  });

  it('returns false for today or future', () => {
    const today = format(new Date(), 'yyyy-MM-dd');
    expect(isPastDate(today)).toBe(false);
    const future = format(addDays(new Date(), 2), 'yyyy-MM-dd');
    expect(isPastDate(future)).toBe(false);
  });
});

describe('getAvailableBookingDates()', () => {
  it('returns the correct number of dates', () => {
    expect(getAvailableBookingDates(7)).toHaveLength(7);
  });

  it('starts from today', () => {
    const dates = getAvailableBookingDates(5);
    const today = format(new Date(), 'yyyy-MM-dd');
    expect(dates[0]).toBe(today);
  });

  it('default returns 30 dates', () => {
    expect(getAvailableBookingDates()).toHaveLength(30);
  });
});

describe('formatTimeSlot()', () => {
  it('converts 24h to 12h AM', () => {
    expect(formatTimeSlot('09:00')).toBe('9:00 AM');
  });

  it('converts 24h to 12h PM', () => {
    expect(formatTimeSlot('14:30')).toBe('2:30 PM');
  });

  it('handles midnight (00:00)', () => {
    expect(formatTimeSlot('00:00')).toBe('12:00 AM');
  });

  it('handles noon (12:00)', () => {
    expect(formatTimeSlot('12:00')).toBe('12:00 PM');
  });
});

describe('toTitleCase()', () => {
  it('capitalizes each word', () => {
    expect(toTitleCase('hello world')).toBe('Hello World');
  });

  it('lowercases the rest of each word', () => {
    expect(toTitleCase('DOCTOR SMITH')).toBe('Doctor Smith');
  });
});

describe('truncate()', () => {
  it('does not truncate short strings', () => {
    expect(truncate('short', 100)).toBe('short');
  });

  it('truncates long strings with ellipsis', () => {
    const result = truncate('a'.repeat(110), 100);
    expect(result).toHaveLength(100);
    expect(result.endsWith('...')).toBe(true);
  });

  it('uses default maxLength of 100', () => {
    expect(truncate('a'.repeat(101)).endsWith('...')).toBe(true);
  });
});

describe('getInitials()', () => {
  it('returns first letter of each part (max 2)', () => {
    expect(getInitials('John Doe')).toBe('JD');
  });

  it('handles single name', () => {
    expect(getInitials('Alice')).toBe('A');
  });

  it('uses only first 2 words', () => {
    expect(getInitials('John Michael Doe')).toBe('JM');
  });

  it('uppercases the result', () => {
    expect(getInitials('jane doe')).toBe('JD');
  });
});
