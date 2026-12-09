export const WEEKDAY_SHORT_LABELS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'] as const;
export const WEEKDAY_FULL_LABELS = [
  'Segunda-feira',
  'Terça-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sábado',
  'Domingo',
] as const;

export function toIsoDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseIsoDate(isoDate: string): Date {
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

/** Returns 0 = Monday ... 6 = Sunday */
export function getMonFirstDayIndex(date: Date): number {
  const jsDay = date.getDay(); // 0 = Sun, 1 = Mon ... 6 = Sat
  return jsDay === 0 ? 6 : jsDay - 1;
}

export function addDays(date: Date, days: number): Date {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  copy.setDate(copy.getDate() + days);
  return copy;
}

export function getStartOfWeekMonday(referenceDate: Date = new Date()): Date {
  const dayIndex = getMonFirstDayIndex(referenceDate);
  return addDays(referenceDate, -dayIndex);
}

export interface WeekDayInfo {
  dayIndex: number;
  shortLabel: string;
  fullLabel: string;
  date: Date;
  isoDate: string;
  dayNumber: number;
  isToday: boolean;
}

export function getWeekDatesMonToSun(referenceDate: Date = new Date()): WeekDayInfo[] {
  const monday = getStartOfWeekMonday(referenceDate);
  const todayIso = toIsoDateString(new Date());

  return Array.from({ length: 7 }, (_, index) => {
    const date = addDays(monday, index);
    const isoDate = toIsoDateString(date);
    return {
      dayIndex: index,
      shortLabel: WEEKDAY_SHORT_LABELS[index],
      fullLabel: WEEKDAY_FULL_LABELS[index],
      date,
      isoDate,
      dayNumber: date.getDate(),
      isToday: isoDate === todayIso,
    };
  });
}

export function formatTodayHeaderPtBr(date: Date = new Date()): string {
  const formatted = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(date);
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

export function formatShortDatePtBr(isoDate: string): string {
  const date = parseIsoDate(isoDate);
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
  })
    .format(date)
    .replace('.', '');
}

export function formatFullDatePtBr(isoDate: string): string {
  const date = parseIsoDate(isoDate);
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
}

export function getGreetingPtBr(date: Date = new Date()): string {
  const hour = date.getHours();
  if (hour < 12) return 'Bom dia';
  if (hour < 18) return 'Boa tarde';
  return 'Boa noite';
}
