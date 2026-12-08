import { clsx, type ClassValue } from 'clsx'

/** Merge conditional class names. */
export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs)
}

/** Locale-format a stat number (1545 → "1,545"). */
export function formatNumber(value: number): string {
  return value.toLocaleString('en-US')
}
