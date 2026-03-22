// Date utility functions for the project tracker

const today = (): Date => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
};

export function parseDate(dateStr: string): Date {
    const [year, month, day] = dateStr.split('-').map(Number);
    return new Date(year, month - 1, day);
}

export function isToday(dateStr: string): boolean {
    const t = today();
    const d = parseDate(dateStr);
    return d.getFullYear() === t.getFullYear() &&
        d.getMonth() === t.getMonth() &&
        d.getDate() === t.getDate();
}

export function isOverdue(dateStr: string): boolean {
    return parseDate(dateStr) < today();
}

export function daysOverdue(dateStr: string): number {
    const diff = today().getTime() - parseDate(dateStr).getTime();
    return Math.floor(diff / (1000 * 60 * 60 * 24));
}

export function formatDueDate(dateStr: string): { label: string; isOverdue: boolean; isToday: boolean; daysOverdueCount: number } {
    if (isToday(dateStr)) {
        return { label: 'Due Today', isOverdue: false, isToday: true, daysOverdueCount: 0 };
    }
    const overdueCount = daysOverdue(dateStr);
    if (overdueCount > 7) {
        return { label: `${overdueCount}d overdue`, isOverdue: true, isToday: false, daysOverdueCount: overdueCount };
    }
    if (overdueCount > 0) {
        return { label: `${overdueCount}d overdue`, isOverdue: true, isToday: false, daysOverdueCount: overdueCount };
    }
    const d = parseDate(dateStr);
    const options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };
    return { label: d.toLocaleDateString('en-US', options), isOverdue: false, isToday: false, daysOverdueCount: 0 };
}

export function getDaysInMonth(year: number, month: number): number {
    return new Date(year, month + 1, 0).getDate();
}

export function getCurrentMonthBounds(): { year: number; month: number; startDate: Date; endDate: Date; totalDays: number } {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const startDate = new Date(year, month, 1);
    const totalDays = getDaysInMonth(year, month);
    const endDate = new Date(year, month, totalDays);
    return { year, month, startDate, endDate, totalDays };
}

export function dayOffsetInMonth(dateStr: string, monthStart: Date): number | null {
    const d = parseDate(dateStr);
    const start = new Date(monthStart);
    start.setHours(0, 0, 0, 0);
    d.setHours(0, 0, 0, 0);
    const diff = Math.floor((d.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return diff;
}

export function getTodayOffset(monthStart: Date): number {
    return dayOffsetInMonth(today().toISOString().slice(0, 10), monthStart) ?? 0;
}

export function formatMonthLabel(year: number, month: number): string {
    return new Date(year, month, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export function getDayLabel(year: number, month: number, day: number): string {
    return new Date(year, month, day).toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' });
}
