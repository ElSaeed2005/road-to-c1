import React, { useMemo } from 'react';
import { DAYS, END, START, TOTAL, ar } from './lib';
import { ProgressRow, SHARED_SYNC, cairoDate } from './supabase';
import { absencesInWeek, BACKEND_FREE, BACKEND_WEEKDAYS, ENGLISH_FREE, formatFine, previousWeek, weekOf } from './fines';

const PEOPLE = [
    { name: 'محمد', key: 'mohamed' },
    { name: 'أيمن', key: 'ayman' },
];

function completedOf(row: ProgressRow): number {
    return row.tasks_completed ?? (row.tasks_done ? row.tasks_done.length : 0);
}

function isComplete(row: ProgressRow): boolean {
    return row.tasks_total > 0 && completedOf(row) >= row.tasks_total;
}

function levelOf(row: ProgressRow | undefined): number {
    if (!row) return 0;
    const done = completedOf(row);
    if (!done || !row.tasks_total) return 0;
    const pct = done / row.tasks_total;
    if (pct <= 0.25) return 1;
    if (pct <= 0.5) return 2;
    if (pct <= 0.75) return 3;
    return 4;
}

function dateRange(start: string, end: string): string[] {
    const out: string[] = [];
    const s = Date.UTC(...(start.split('-').map(Number).map((v, i) => (i === 1 ? v - 1 : v)) as [number, number, number]));
    const e = Date.UTC(...(end.split('-').map(Number).map((v, i) => (i === 1 ? v - 1 : v)) as [number, number, number]));
    for (let t = s; t <= e; t += 86400000) out.push(new Date(t).toISOString().slice(0, 10));
    return out;
}

const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

function arDate(iso: string): string {
    const [, m, d] = iso.split('-').map(Number);
    return `${ar(d)} ${MONTHS[m - 1] || ''}`;
}

const ALL_DAYS = dateRange(START, END);
const ENGLISH_DAYS = DAYS.map((d) => d.date);

function streakOf(rows: ProgressRow[], todayIso: string): number {
    const byDay = new Map(rows.map((r) => [r.day, r]));
    const idx = DAYS.findIndex((d) => d.date === todayIso);
    if (idx < 0) return 0;
    let i = idx;
    const todayRow = byDay.get(todayIso);
    if (!todayRow || !isComplete(todayRow)) i = idx - 1;
    let streak = 0;
    while (i >= 0) {
        const row = byDay.get(DAYS[i].date);
        if (!row || !isComplete(row)) break;
        streak += 1;
        i -= 1;
    }
    return streak;
}

function PersonCard({ name, english, active }: { name: string; english: ProgressRow[]; active: boolean }) {
    const byDay = new Map(english.map((r) => [r.day, r]));
    const daysDone = english.filter(isComplete).length;
    const tasks = english.reduce((sum, r) => sum + completedOf(r), 0);
    const totalTasks = english.reduce((sum, r) => sum + (r.tasks_total || 0), 0);
    const pct = totalTasks ? Math.round((tasks / totalTasks) * 100) : 0;
    const streak = streakOf(english, cairoDate());

    return <div className={`enpl-peer-card${active ? ' is-active' : ''}`}>
        <div className="enpl-peer-top">
            <span className="enpl-peer-name">{name}</span>
            {active ? <span className="enpl-peer-tag">إنت</span> : null}
        </div>
        <div className="enpl-peer-stats">
            <div><b>{ar(daysDone)}</b><span>يوم خلصهم من {ar(TOTAL)}</span></div>
            <div><b>{ar(streak)}</b><span>ستريك متواصل</span></div>
            <div><b>{ar(pct)}٪</b><span>من المهام</span></div>
        </div>
        <div className="enpl-peer-mini" aria-hidden="true">
            {DAYS.map((d) => {
                const row = byDay.get(d.date);
                const level = levelOf(row);
                const future = d.date > cairoDate();
                return <span key={d.n} className={`enpl-peer-cell${future ? ' is-future' : ` is-l${level}`}`} title={`${d.dow} ${ar(d.dayNum)} ${d.mon}`} />;
            })}
        </div>
    </div>;
}

function WeekTable({ rows, label, todayIso }: { rows: ProgressRow[]; label: string; todayIso: string }) {
    const week = weekOf(new Date());
    const target = label === 'الأسبوع اللي فات' ? previousWeek(week) : week;
    const data = PEOPLE.map((p) => {
        const mine = rows.filter((r) => r.user_name === p.key);
        const en = absencesInWeek(mine, target, 'english', ENGLISH_DAYS, todayIso);
        const be = absencesInWeek(mine, target, 'backend', ALL_DAYS, todayIso);
        return {
            name: p.name,
            enDone: en.scheduled.length - en.absences.length - en.pending.length,
            enScheduled: en.scheduled.length,
            enAbsent: en.absences.length,
            beDone: be.scheduled.length - be.absences.length - be.pending.length,
            beScheduled: be.scheduled.length,
            beAbsent: be.absences.length,
            fine: en.fine + be.fine,
        };
    });

    return <div className="enpl-peer-week">
        <div className="enpl-peer-week-head">
            <span>{label}</span>
            <span className="enpl-peer-week-range">{arDate(target.start)} — {arDate(target.end)}</span>
        </div>
        <table className="enpl-peer-table">
            <thead>
                <tr>
                    <th />
                    {data.map((d) => <th key={d.name}>{d.name}</th>)}
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td>أيام إنجليزي خلصها</td>
                    {data.map((d) => <td key={d.name}>{ar(d.enDone)} من {ar(d.enScheduled)}</td>)}
                </tr>
                <tr>
                    <td>غياب إنجليزي</td>
                    {data.map((d) => <td key={d.name} className={d.enAbsent > ENGLISH_FREE ? 'is-bad' : ''}>{ar(d.enAbsent)}</td>)}
                </tr>
                <tr>
                    <td>باك اند خلصها</td>
                    {data.map((d) => <td key={d.name}>{ar(d.beDone)} من {ar(d.beScheduled)}</td>)}
                </tr>
                <tr>
                    <td>غياب باك اند</td>
                    {data.map((d) => <td key={d.name} className={d.beAbsent > BACKEND_FREE ? 'is-bad' : ''}>{ar(d.beAbsent)}</td>)}
                </tr>
                <tr className="enpl-peer-total">
                    <td>الغرامة</td>
                    {data.map((d) => <td key={d.name} className={d.fine ? 'is-bad' : ''}>{formatFine(d.fine)}</td>)}
                </tr>
            </tbody>
        </table>
        <div className="enpl-peer-rule">
            إنجليزي: {ar(ENGLISH_FREE)} غياب مسموح في الأسبوع وبعدها {ar(50)} × الزيادة. باك اند ({BACKEND_WEEKDAYS.length} أيام في الأسبوع): {ar(BACKEND_FREE)} غياب مسموح وبعدها {ar(50)} × الزيادة. الأسبوع بيبدأ السبت.
        </div>
    </div>;
}

export function PeerSection({ rows, profile }: { rows: ProgressRow[]; profile: string }) {
    const todayIso = cairoDate();
    const english = useMemo(() => rows.filter((r) => r.track === 'english'), [rows]);
    const nothing = rows.length === 0;

    if (!SHARED_SYNC) {
        return <section className="enpl-peer" aria-label="الطرف التاني">
            <div className="enpl-peer-head">
                <span className="enpl-peer-title">الطرف التاني</span>
                <span className="enpl-peer-meta">محمد وأيمن · نفس الخطة، تقدم كل واحد لوحده</span>
            </div>
            <div className="enpl-peer-empty">المزامنة المشتركة متوقفة مؤقتًا لحد ما نراجع الأمان. علاماتك محفوظة على الجهاز ده ومش هتضيع، والمقارنة والغرامات هترجع لما المزامنة تشتغل تاني.</div>
        </section>;
    }

    return <section className="enpl-peer" aria-label="الطرف التاني">
        <div className="enpl-peer-head">
            <span className="enpl-peer-title">الطرف التاني</span>
            <span className="enpl-peer-meta">محمد وأيمن · نفس الخطة، تقدم كل واحد لوحده</span>
        </div>
        <div className="enpl-peer-cards">
            {PEOPLE.map((p) => <PersonCard
                key={p.key}
                name={p.name}
                english={english.filter((r) => r.user_name === p.key)}
                active={p.key === profile}
            />)}
        </div>
        {nothing
            ? <div className="enpl-peer-empty">لسه مفيش تقدم متسجل على السيرفر. أول ما أي حد يعلّم «تم» هيظهر هنا.</div>
            : <>
                <WeekTable rows={rows} label="الأسبوع الحالي" todayIso={todayIso} />
                <WeekTable rows={rows} label="الأسبوع اللي فات" todayIso={todayIso} />
            </>}
    </section>;
}
