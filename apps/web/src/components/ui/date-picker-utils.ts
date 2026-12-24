export type CalendarDate = { year: number; month: number; day: number };

export function parseDate(value: string): CalendarDate | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [year, month, day] = value.split('-').map(Number);
  if (year < 1 || month < 1 || month > 12 || day < 1) return null;
  const date = new Date(0);
  date.setFullYear(year, month - 1, day);
  date.setHours(12, 0, 0, 0);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
    ? { year, month, day }
    : null;
}

export function formatDate(date: CalendarDate): string {
  return `${String(date.year).padStart(4, '0')}-${String(date.month).padStart(2, '0')}-${String(date.day).padStart(2, '0')}`;
}

export function calendarDays(year: number, month: number, weekStartsOn: 0 | 1): CalendarDate[] {
  const first = new Date(0);
  first.setFullYear(year, month - 1, 1);
  first.setHours(12, 0, 0, 0);
  first.setDate(1 - ((first.getDay() - weekStartsOn + 7) % 7));
  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(first);
    date.setDate(first.getDate() + index);
    return { year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate() };
  });
}
