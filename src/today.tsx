import React from 'react';
import { Callout, Caption, FileButton, Group, Paragraph, TextLink } from '@instinct/files';
import {
    DAYS, Day, END, PHASE_LABEL, SKILL_AR, TOTAL, ar, arIsoDate, checkpointOf, dayMinutes, isDayDone,
    longDate, phaseOf, sourceById, streakOf, tasksDoneFor,
} from './lib';
import { Ar } from './ui';
import { QUOTES } from './quotes';
import { Heatmap } from './heatmap';
import { useCountUp, useFill } from './motion';
import { BACKEND_NOTION_URL } from './config';
import { START } from './lib';
import { backendSession } from './backend';

type Props = {
    today: number;
    done: Record<string, boolean>;
    saved: { ready: boolean; message: string };
    toggle: (key: string) => void;
    finishDay: (day: Day) => void;
    extraHours?: number;
    backend?: { dateIso: string; done: boolean; onToggle: () => void; locked: boolean } | null;
};

function TaskRow({ task, index, day, done, toggle }: {
    task: any; index: number; day: Day; done: Record<string, boolean>; toggle: (key: string) => void;
}) {
    const key = `${day.n}:${index}`;
    const checked = !!done[key];
    return <li className={`enpl-task${checked ? ' is-done' : ''}`} data-skill={task.skill}>
        <button
            type="button"
            className="enpl-check"
            aria-pressed={checked}
            aria-label={checked ? `إلغاء ${task.title}` : `خلصت ${task.title}`}
            onClick={() => toggle(key)}
        >
            <span aria-hidden="true">✓</span>
        </button>
        <div className="enpl-taskbody">
            <div className="enpl-taskhead">
                <span className="enpl-skill" data-skill={task.skill}>{SKILL_AR[task.skill] || task.skill}</span>
                <span className="enpl-tasktitle"><Ar text={task.title} /></span>
                <span className="enpl-min">{ar(task.min)} د</span>
            </div>
            <p className="enpl-detail"><Ar text={task.detail} /></p>
            {task.files && task.files.length ? <ul className="enpl-links enpl-files">
                {task.files.map((f: any) => <li key={f.url}><TextLink href={f.url}>{f.name}</TextLink></li>)}
            </ul> : null}
            {task.links.length ? <ul className="enpl-links">
                {task.links.map((id: string) => {
                    const src = sourceById(id);
                    if (!src) return null;
                    return <li key={id}><TextLink href={src.url}>{src.name}</TextLink></li>;
                })}
            </ul> : null}
        </div>
    </li>;
}

function BackendTaskRow({ dateIso, done, onToggle, locked }: {
    dateIso: string; done: boolean; onToggle: () => void; locked: boolean;
}) {
    const { page, week } = backendSession(dateIso);
    return <li className={`enpl-task enpl-task-backend${done ? ' is-done' : ''}${locked ? ' is-locked' : ''}`}>
        <button
            type="button"
            className="enpl-check"
            aria-pressed={done}
            disabled={locked}
            aria-disabled={locked}
            aria-label={locked ? 'الباك اند مقفول النهاردة' : done ? 'إلغاء مذاكرة الباك اند' : 'خلصت مذاكرة الباك اند'}
            onClick={() => { if (!locked) onToggle(); }}
        >
            <span aria-hidden="true">{locked ? '🔒' : '✓'}</span>
        </button>
        <div className="enpl-taskbody">
            <div className="enpl-taskhead">
                <span className="enpl-skill is-backend">باك اند</span>
                <span className="enpl-tasktitle">مذاكرة محاضرة الباك اند — <Ar text={page.name} /></span>
                <span className="enpl-min">مسار منفصل</span>
            </div>
            <p className="enpl-detail"><Ar text={`${page.note}. المحاضرة دي مش من الـ١٥٠ دقيقة بتاعة الإنجليزي، ومابتتحسبش في مهام النهاردة. الأسبوع ${week} من الخطة.`} /></p>
            <ul className="enpl-links enpl-files">
                <li><TextLink href={BACKEND_NOTION_URL}>افتح ملف الباك اند على نوشن</TextLink></li>
            </ul>
            {locked ? <p className="enpl-locked">مش النهاردة — الباك اند الأحد والأربع والجمعة بس. المهمة دي بتتفتح في أيامها، ومابتتحسبش النهاردة على الستريك ولا الغرامة.</p> : null}
        </div>
    </li>;
}

function WeekStrip({ today, done }: { today: number; done: Record<string, boolean> }) {
    const day = DAYS[today - 1];
    const weekStart = today - (day.n - 1) % 7;
    const cells = Array.from({ length: 7 }, (_, i) => weekStart + i);
    return <div className="enpl-strip" role="list" aria-label="أيام الأسبوع">
        {cells.map((n) => {
            const d = DAYS[n - 1];
            if (!d) return null;
            const state = n < today ? (isDayDone(done, d) ? 'done' : 'missed')
                : n === today ? (isDayDone(done, d) ? 'done-today' : 'today') : 'locked';
            const label = state === 'done' || state === 'done-today' ? 'خلصت'
                : state === 'missed' ? 'مفيش تسجيل'
                    : state === 'today' ? 'النهاردة' : 'مقفول';
            return <div className={`enpl-pill is-${state}`} role="listitem" key={n}>
                <span className="enpl-pill-day">{d.dow}</span>
                <span className="enpl-pill-num">{ar(d.dayNum)}</span>
                <span className="enpl-pill-state">{label}</span>
            </div>;
        })}
    </div>;
}

function doneMinutes(done: Record<string, boolean>): number {
    let total = 0;
    DAYS.forEach((day) => {
        day.tasks.forEach((task, i) => {
            if (done[`${day.n}:${i}`]) total += task.min;
        });
    });
    return total;
}

export function TodayView({ today, done, saved, toggle, finishDay, extraHours = 0, backend = null }: Props) {
    if (today < 1) {
        return <Group label="لسه" heading={`الخطة بتبدأ ${arIsoDate(START)}`}>
            <Paragraph>النهاردة يوم راحة: مفيش مهام، ومفيش حاجة بتتحسب عليك، لا ستريك ولا غرامة.</Paragraph>
            <Paragraph>الخطة بتبدأ بكرة بيوم ١ من {TOTAL}، والتايمر فوق شغال عادي لو عايز تبدأ بدري.</Paragraph>
            <Caption>الصفحة بتقلب لوحدها بعد نص الليل، وهتلاقي مهام يوم ١ جاهزة.</Caption>
        </Group>;
    }
    if (today > TOTAL) {
        return <Group label="خلصت" heading="الخطة خلصت">
            <Paragraph>آخر يوم كان {arIsoDate(END)}. اعمل امتحان C1 Advanced كامل عشان تعرف وصلت فين.</Paragraph>
            <Caption>{ar(Math.round(doneMinutes(done) / 60))} ساعة مسجلة من {ar(Math.round(DAYS.reduce((s, d) => s + dayMinutes(d), 0) / 60))}.</Caption>
        </Group>;
    }

    const day = DAYS[today - 1];
    const phase = phaseOf(day.phase);
    const cp = checkpointOf(day.checkpoint);
    const checked = tasksDoneFor(done, day);
    const total = day.tasks.length;
    const finished = isDayDone(done, day);
    const minutesLeft = day.tasks.reduce((sum, t, i) => (done[`${day.n}:${i}`] ? sum : sum + t.min), 0);
    const streak = streakOf(done, today);
    const dayPct = Math.round((checked / total) * 100);
    const hoursDone = doneMinutes(done) / 60 + extraHours;
    const planMinutes = DAYS.reduce((sum, d) => sum + dayMinutes(d), 0);
    const overallPct = planMinutes ? Math.round((doneMinutes(done) / planMinutes) * 100) : 0;

    const quote = QUOTES[(day.n - 1) % QUOTES.length];

    const shownOverall = useCountUp(overallPct);
    const shownStreak = useCountUp(streak);
    const shownHours = useCountUp(Math.round(hoursDone * 10) / 10);
    const shownLeft = useCountUp(TOTAL - day.n);
    const barWidth = useFill(dayPct);

    return <>
        <figure className="enpl-quote">
            <blockquote className="enpl-quote-text">{quote.text}</blockquote>
            <figcaption className="enpl-quote-src">{quote.source}</figcaption>
        </figure>

        <div className="enpl-hero">
            <div className="enpl-hero-top">
                <div className="enpl-hero-day">
                    <span className="enpl-hero-kicker">يوم</span>
                    <span className="enpl-hero-num">{ar(day.n)}</span>
                    <span className="enpl-hero-of">من {ar(TOTAL)}</span>
                </div>
                <div className="enpl-hero-side">
                    <span className="enpl-hero-phase">{phase ? PHASE_LABEL[day.phase] : ''}</span>
                    <span className="enpl-hero-date">{longDate(day)}</span>
                </div>
            </div>
            <div className="enpl-bar" aria-hidden="true"><div className="enpl-bar-fill" style={{ width: `${barWidth}%` }} /></div>
            <Caption>{finished
                ? `خلصت مهام النهاردة كلها، ${ar(checked)} من ${ar(total)}.`
                : `${ar(checked)} من ${ar(total)} مهمة النهاردة، وفاضل ${ar(minutesLeft)} دقيقة.`}</Caption>
            <div className="enpl-tiles">
                <div className="enpl-tile"><span>التقدم الكلي</span><strong>{ar(Math.round(shownOverall))}%</strong></div>
                <div className="enpl-tile"><span>الستريك</span><strong>{Math.round(shownStreak) === 0 ? 'لسه مفيش' : `${ar(Math.round(shownStreak))} يوم`}</strong></div>
                <div className="enpl-tile"><span>ساعات خلصتها</span><strong>{ar(shownHours.toFixed(1))}</strong></div>
                <div className="enpl-tile"><span>أيام باقية</span><strong>{ar(Math.round(shownLeft))}</strong></div>
            </div>
        </div>

        <Group label="هدف النهاردة" heading={day.theme}>
            <Paragraph><Ar text={`${day.goal}.`} /> ابدأ من فوق وانزل بالترتيب.</Paragraph>
            {cp ? <Callout title={`محطة: ${cp.title}`} tone="warning"><Ar text={cp.note} /></Callout> : null}
            <div className="enpl-track">
                <span className="enpl-skill">إنجليزي</span>
                <span className="enpl-track-meta">{ar(total)} مهام · {ar(dayMinutes(day))} دقيقة</span>
            </div>
            <ul className="enpl-tasks">
                {day.tasks.map((task, i) => (
                    <TaskRow key={i} task={task} index={i} day={day} done={done} toggle={toggle} />
                ))}
            </ul>
            <div className="enpl-actions">
                <FileButton variant="primary" disabled={finished} onClick={() => finishDay(day)}>
                    {finished ? 'تم تسجيل النهاردة' : 'خلصت النهاردة كلها'}
                </FileButton>
                {saved.ready ? null : <Caption>العلامات دي مؤقتة على الجهاز ده، وهتتشال لما تقفل الصفحة.</Caption>}
            </div>
            {finished ? <Callout title="بكرة" tone="note">الصفحة بتقلب لوحدها بعد نص الليل على يوم {ar(day.n + 1)}. مفيش حاجة تانية مطلوبة منك النهاردة.</Callout> : null}
        </Group>

        {backend ? <Group label="مسار منفصل عن الإنجليزي" heading="مهام الباك اند">
            <div className="enpl-track is-backend">
                <span className="enpl-skill is-backend">باك اند</span>
                <span className="enpl-track-meta">{backend.locked ? 'مقفول النهاردة · مش من الـ١٥٠ دقيقة' : 'مهمة واحدة · مش من الـ١٥٠ دقيقة'}</span>
            </div>
            <ul className="enpl-tasks">
                <BackendTaskRow dateIso={backend.dateIso} done={backend.done} onToggle={backend.onToggle} locked={backend.locked} />
            </ul>
            <Caption>الباك اند ٣ أيام في الأسبوع (الأحد والأربع والجمعة) ووقته مش محسوب في الـ١٥٠ دقيقة. القسم ظاهر كل يوم، بس مقفول في غير أيامه ومابيتحسبش.</Caption>
        </Group> : null}

        <Group label="أسبوعك" heading="أيام الأسبوع الحالي">
            <WeekStrip today={today} done={done} />
        </Group>

        <Heatmap today={today} done={done} />
    </>;
}
