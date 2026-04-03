/**
 * @fileoverview Utility functions for HealPoint.
 * Includes class name merging, date formatting, and slot availability helpers.
 */

import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import {
  format,
  parseISO,
  isToday,
  isTomorrow,
  addDays,
  isBefore,
  startOfDay,
} from 'date-fns';

/**
 * Merges Tailwind CSS class names, resolving conflicts intelligently.
 *
 * @param inputs - Class name values to merge
 * @returns Merged class name string
 *
 * @example
 * cn('px-4 py-2', condition && 'bg-blue-500') // => 'px-4 py-2 bg-blue-500'
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Formats an ISO date string to a human-readable display format.
 *
 * @param isoDate - ISO date string (e.g., '2025-04-10')
 * @param formatStr - date-fns format string (default: 'MMMM d, yyyy')
 * @returns Formatted date string
 *
 * @example
 * formatDate('2025-04-10') // => 'April 10, 2025'
 */
export function formatDate(isoDate: string, formatStr = 'MMMM d, yyyy'): string {
  try {
    return format(parseISO(isoDate), formatStr);
  } catch {
    return isoDate;
  }
}

/**
 * Returns a friendly label for a given date.
 * - 'Today' if the date is today
 * - 'Tomorrow' if the date is tomorrow
 * - Formatted date string otherwise
 *
 * @param isoDate - ISO date string
 * @returns Human-friendly date label
 */
export function getFriendlyDateLabel(isoDate: string): string {
  const date = parseISO(isoDate);
  if (isToday(date)) return 'Today';
  if (isTomorrow(date)) return 'Tomorrow';
  return format(date, 'EEE, MMM d');
}

/**
 * Generates an array of available booking dates starting from today.
 * Excludes past dates.
 *
 * @param daysAhead - Number of days ahead to generate (default: 30)
 * @returns Array of ISO date strings
 */
export function getAvailableBookingDates(daysAhead = 30): string[] {
  const today = startOfDay(new Date());
  return Array.from({ length: daysAhead }, (_, i) =>
    format(addDays(today, i), 'yyyy-MM-dd')
  );
}

/**
 * Determines if a given date string is in the past.
 *
 * @param isoDate - ISO date string to check
 * @returns True if the date is before today
 */
export function isPastDate(isoDate: string): boolean {
  return isBefore(parseISO(isoDate), startOfDay(new Date()));
}

/**
 * Formats a time slot string (24h) to a 12-hour AM/PM display format.
 *
 * @param timeSlot - 24-hour time string, e.g. '14:30'
 * @returns 12-hour formatted string, e.g. '2:30 PM'
 */
export function formatTimeSlot(timeSlot: string): string {
  const [hourStr, minuteStr] = timeSlot.split(':');
  const hour = parseInt(hourStr, 10);
  const minute = minuteStr || '00';
  const period = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 || 12;
  return `${displayHour}:${minute} ${period}`;
}

/**
 * Capitalizes the first letter of each word in a string.
 *
 * @param str - Input string
 * @returns Title-cased string
 */
export function toTitleCase(str: string): string {
  return str.replace(/\w\S*/g, (word) =>
    word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
  );
}

/**
 * Truncates a string to a given length, appending '...' if truncated.
 *
 * @param str - String to truncate
 * @param maxLength - Maximum allowed length (default: 100)
 * @returns Truncated string
 */
export function truncate(str: string, maxLength = 100): string {
  if (str.length <= maxLength) return str;
  return `${str.slice(0, maxLength - 3)}...`;
}

/**
 * Gets the initials from a full name (up to 2 characters).
 *
 * @param name - Full name string
 * @returns Uppercase initials (e.g., 'John Doe' => 'JD')
 */
export function getInitials(name: string): string {
  return name
    .split(' ')
    .slice(0, 2)
    .map((n) => n.charAt(0))
    .join('')
    .toUpperCase();
}
