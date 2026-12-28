import type { StorageLocation } from '../types/fridge';

const MS_PER_DAY = 1000 * 60 * 60 * 24;

export function getTodayString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function parseDateToUtcMs(dateStr: string): number | null {
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) {
    return null;
  }
  const [year, month, day] = parts;
  return Date.UTC(year, month - 1, day);
}

export function getDaysSince(dateStr: string): number {
  const targetMs = parseDateToUtcMs(dateStr);
  const todayMs = parseDateToUtcMs(getTodayString());
  if (targetMs === null || todayMs === null) {
    return 0;
  }
  return Math.floor((todayMs - targetMs) / MS_PER_DAY);
}

export function formatElapsedLabel(
  dateStr: string,
  storage?: StorageLocation,
): string {
  const days = getDaysSince(dateStr);
  const place = storage === '냉동' ? '냉동실' : '냉장고';

  if (days < 0) {
    return `${Math.abs(days)}일 후 입고 예정`;
  }
  if (days === 0) {
    return '오늘 입고';
  }
  return `${place}에 들어간 지 ${days}일`;
}

export function formatDateDisplay(dateStr: string): string {
  if (!dateStr) return '-';
  return dateStr.replace(/-/g, '.');
}