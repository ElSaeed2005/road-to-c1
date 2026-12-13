/* Fines: an absence is a scheduled day that ended with nothing recorded.
   English is daily: 2 free absences a week, then 50, 100, 150...
   Backend is Sun / Wed / Fri: 1 free absence a week, then 50, 100... */

import { ProgressRow, Track } from './supabase';

export const FINE_STEP = 50;
export const ENGLISH_FREE = 2;
export const BACKEND_FREE = 1;
export const BACKEND_WEEKDAYS = [0, 3, 5]; // Sunday, Wednesday, Friday (Cairo week starts Saturday)

export type WeekRange = { start: string; end: string; label: string };

function iso(d: Date): string {
    return new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit',
    }).format(d);
}

/** Saturday..Friday week that contains `date`. */
export function weekOf(date: Date): WeekRange {
    const cairoNow = new Date(new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit',
    }).format(date) + 'T00:00:00Z');
    const dow = cairoNow.getUTCDay(); // 0=Sun
    const sinceSaturday = (dow + 1) % 7;
    const start = new Date(cairoNow.getTime() - sinceSaturday * 86400000);
    const end = new Date(start.getTime() + 6 * 86400000);
    return { start: iso(start), end: iso(end), label: `${iso(start)} → ${iso(end)}` };
}

export function previousWeek(week: WeekRange): WeekRange {
    const start = new Date(week.start + 'T00:00:00Z');
    const prevStart = new Date(start.getTime() - 7 * 86400000);
    const prevEnd = new Date(start.getTime() - 86400000);
    return { start: iso(prevStart), end: iso(prevEnd), label: `${iso(prevStart)} → ${iso(prevEnd)}` };
}

export function weekdayOf(day: string): number {
    return new Date(day + 'T00:00:00Z').getUTCDay();
}

export type AbsenceResult = {
    absences: string[];
    scheduled: string[];
    /** days whose date is today: still running, so neither done nor an absence */
    pending: string[];
    fine: number;
    allowed: number;
};

/** `rows` are one person's rows. `planDays` are the days the plan actually covers. */
export function absencesInWeek(
    rows: ProgressRow[],
    week: WeekRange,
    track: Track,
    planDays: string[],
    todayIso: string,
): AbsenceResult {
    const allowed = track === 'english' ? ENGLISH_FREE : BACKEND_FREE;
    const byDay = new Map<string, ProgressRow>();
    rows.filter((r) => r.track === track).forEach((r) => byDay.set(r.day, r));

    const scheduled: string[] = [];
    const absences: string[] = [];
    const pending: string[] = [];
    for (const day of planDays) {
        if (day < week.start || day > week.end) continue;
        if (day > todayIso) continue; // the future is not an absence yet
        if (track === 'backend' && !BACKEND_WEEKDAYS.includes(weekdayOf(day))) continue;
        scheduled.push(day);
        if (day === todayIso) { pending.push(day); continue; } // today is still running
        const row = byDay.get(day);
        const done = row ? (row.tasks_completed ?? (row.tasks_done ? row.tasks_done.length : 0)) : 0;
        if (!done) absences.push(day);
    }

    const extra = Math.max(0, absences.length - allowed);
    return { absences, scheduled, pending, fine: extra * FINE_STEP, allowed };
}

export function formatFine(value: number): string {
    return value === 0 ? 'مفيش' : `${value} جنيه`;
}
