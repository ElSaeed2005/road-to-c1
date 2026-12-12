import { PLAN } from './data/plan';

export type Task = { skill: string; title: string; detail: string; min: number; links: string[] };
export type Day = {
    n: number; date: string; dow: string; dayNum: number; mon: string; year: number;
    week: number; phase: string; theme: string; topic: string; grammar: string;
    goal: string; vocabCum: number; vocabNew: number; checkpoint: string | null; tasks: Task[];
};
export type Source = { id: string; name: string; url: string; skill: string; lv: string; note: string };

export const DAYS: Day[] = PLAN.days;
export const SOURCES: Source[] = PLAN.sources;
export const APPS: any[] = PLAN.apps;
export const PHASES: any[] = PLAN.phases;
export const CHECKPOINTS: any[] = PLAN.checkpoints;
export const TOTAL: number = PLAN.totalDays;
export const START: string = PLAN.start;
export const END: string = PLAN.end;
export const TOTAL_HOURS: number = PLAN.totalHours;

const AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

export function ar(value: number | string): string {
    return String(value).replace(/\d/g, (d) => AR_DIGITS[Number(d)]);
}

export const SKILL_AR: Record<string, string> = {
    listening: 'استماع',
    speaking: 'كلام',
    vocabulary: 'مفردات',
    reading: 'قراءة',
    writing: 'كتابة',
    grammar: 'قواعد',
    review: 'مراجعة',
    test: 'اختبار',
};

export const SKILL_ORDER = ['listening', 'speaking', 'vocabulary', 'reading', 'writing', 'grammar', 'test'];

export const PHASE_LABEL: Record<string, string> = {
    p1: 'أسبوع التشخيص',
    p2: 'من A2 لـ B1',
    p3: 'من B1 لـ B2',
    p4: 'تثبيت B2',
    p5: 'من B2 لـ C1',
};

export function todayISO(): string {
    return new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit',
    }).format(new Date());
}

export function dayIndex(iso: string): number {
    const [y, m, d] = iso.split('-').map(Number);
    const [sy, sm, sd] = START.split('-').map(Number);
    return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(sy, sm - 1, sd)) / 86400000) + 1;
}

export function sourceById(id: string): Source | undefined {
    return SOURCES.find((s) => s.id === id);
}

export function longDate(d: Day): string {
    return `${d.dow} ${ar(d.dayNum)} ${d.mon} ${ar(d.year)}`;
}

export function shortDate(d: Day): string {
    return `${ar(d.dayNum)} ${d.mon}`;
}

export function dayMinutes(d: Day): number {
    return d.tasks.reduce((sum, t) => sum + t.min, 0);
}

export function streakOf(done: Record<string, boolean>, today: number): number {
    let d = done[String(today)] ? today : today - 1;
    let s = 0;
    while (d >= 1 && done[String(d)]) {
        s += 1;
        d -= 1;
    }
    return s;
}

export function doneCount(done: Record<string, boolean>): number {
    return Object.keys(done).filter((k) => done[k]).length;
}

export function phaseOf(id: string) {
    return PHASES.find((p: any) => p.id === id);
}

export function checkpointOf(id: string | null) {
    if (!id) return undefined;
    return CHECKPOINTS.find((c: any) => c.id === id);
}

export function tasksDoneFor(done: Record<string, boolean>, day: Day): number {
    return day.tasks.filter((_, i) => done[`${day.n}:${i}`]).length;
}

export function isDayDone(done: Record<string, boolean>, day: Day): boolean {
    return !!done[String(day.n)] || tasksDoneFor(done, day) === day.tasks.length;
}

const AR_MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
    'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

/** '2026-12-13' -> '١٣ ديسمبر ٢٠٢٦' */
export function arIsoDate(iso: string): string {
    const [y, m, d] = iso.split('-').map(Number);
    return `${ar(d)} ${AR_MONTHS[m - 1]} ${ar(y)}`;
}
