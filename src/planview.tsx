import React from 'react';
import { Callout, Caption, Group, Link, Paragraph, TextLink } from '@instinct/files';
import {
    CHECKPOINTS, DAYS, Day, PHASES, PHASE_LABEL, SKILL_AR, TOTAL, TOTAL_HOURS, ar,
    dayMinutes, isDayDone, longDate, sourceById,
} from './lib';
import { Ar, BackToday, Stats } from './ui';

function DayRow({ day, today, done, showTheme }: {
    day: Day; today: number; done: Record<string, boolean>; showTheme: boolean;
}) {
    const isPast = day.n < today;
    const isToday = day.n === today;
    const finished = isDayDone(done, day);

    const row = <div className="enpl-row">
        <span className="enpl-day-head">
            <span className="enpl-day-n">يوم {ar(day.n)}</span>
            <span className="enpl-day-date">{day.dow} {ar(day.dayNum)} {day.mon}</span>
        </span>
        {isToday
            ? <Link className="enpl-day-link" to="/">افتح</Link>
            : isPast
                ? <span className={`enpl-badge ${finished ? 'is-ok' : 'is-miss'}`}>{finished ? 'تم' : 'مفيش تسجيل'}</span>
                : <span className="enpl-badge is-lock">مقفول</span>}
        {showTheme ? <span className="enpl-day-theme"><Ar text={day.theme} /></span> : null}
    </div>;

    if (isToday) return <div className="enpl-day is-today">{row}</div>;

    if (isPast) {
        return <details className="enpl-day is-past">
            <summary>{row}</summary>
            <ul className="enpl-daytasks">
                {day.tasks.map((t, i) => (
                    <li key={i}>
                        <span className="enpl-skill" data-skill={t.skill}>{SKILL_AR[t.skill] || t.skill}</span>
                        <span className="enpl-daytasktitle"><Ar text={t.title} /></span>
                        <span className="enpl-daytasklinks">
                            {t.links.map((id) => {
                                const s = sourceById(id);
                                return s ? <TextLink key={id} href={s.url}>{s.name}</TextLink> : null;
                            })}
                            {(t.files || []).map((f: any) => <TextLink key={f.url} href={f.url}>{f.name}</TextLink>)}
                        </span>
                    </li>
                ))}
            </ul>
            <Caption>{ar(dayMinutes(day))} دقيقة. {day.goal}</Caption>
        </details>;
    }

    return <div className="enpl-day is-locked">{row}</div>;
}

export function PlanView({ today, done }: { today: number; done: Record<string, boolean> }) {
    return <>
        <BackToday />
        <Group label="الخطة" heading={`${ar(TOTAL)} يوم في ٧ شهور ونص`}>
            <Stats items={[
                { label: 'عدد الأيام', value: `${ar(TOTAL)} يوم` },
                { label: 'المراحل', value: '٤ مراحل' },
                { label: 'وقت المذاكرة', value: `${ar(TOTAL_HOURS)} ساعة تقريبًا` },
                { label: 'المحطات', value: '٤ اختبارات' },
            ]} />
            <Callout title="بصراحة عن الجدول" tone="warning">
                <Paragraph>الخطة دلوقتي ساعتين ونص كل يوم، يعني حوالي {ar(TOTAL_HOURS)} ساعة على ٢٣٢ يوم. المتوسط اللي بيفصل A2 عن C1 هو من ٥٥٠ لـ ٧٠٠ ساعة مذاكرة واتصال باللغة، فالهدف بقى في المتناول.</Paragraph>
                <Paragraph>B2 مضمون يوم {ar(196)} لو مشيت على الخطة. وC1 يوم ٣١ يوليو متوقع، بشرط واحد: كلام حقيقي مع ناس، HelloTalk أو italki، مرة في الأسبوع على الأقل من المرحلة التانية، واستماع يومي مش تمارين بس. اللي بيوقف الناس في النقطة دي هو الكلام، مش القواعد.</Paragraph>
            </Callout>
        </Group>

        <Group label="المحطات" heading="٤ محطات بتقيس فيها نفسك">
            <div className="enpl-cps">
                {CHECKPOINTS.map((c: any, i: number) => {
                    const d = DAYS[c.day - 1];
                    const test = sourceById(c.test);
                    return <div className="enpl-cp" key={c.id}>
                        <div className="enpl-cp-head">
                            <span className="enpl-cp-num">{ar(i + 1)}</span>
                            <span className="enpl-cp-title"><Ar text={c.title} /></span>
                            <span className="enpl-lv"><Ar text={c.target} /></span>
                        </div>
                        <p className="enpl-cp-date"><Ar text={`يوم ${ar(c.day)}، ${longDate(d)}`} /></p>
                        <p className="enpl-cp-note"><Ar text={c.note} /></p>
                        {test ? <TextLink href={test.url}>{test.name}</TextLink> : null}
                    </div>;
                })}
            </div>
        </Group>

        {PHASES.map((phase: any) => {
            const days = DAYS.filter((d) => d.phase === phase.id);
            let lastMonth = '';
            let lastTheme = '';
            return <Group key={phase.id} label={PHASE_LABEL[phase.id]} heading={phase.name}>
                <Paragraph>{phase.goal}</Paragraph>
                <div className="enpl-days">
                    {days.map((d) => {
                        const monthLabel = d.mon !== lastMonth ? d.mon : null;
                        lastMonth = d.mon;
                        const showTheme = d.theme !== lastTheme;
                        lastTheme = d.theme;
                        return <React.Fragment key={d.n}>
                            {monthLabel ? <div className="enpl-month">{monthLabel} {ar(d.year)}</div> : null}
                            <DayRow day={d} today={today} done={done} showTheme={showTheme} />
                        </React.Fragment>;
                    })}
                </div>
            </Group>;
        })}
    </>;
}
