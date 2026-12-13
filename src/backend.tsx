import React from 'react';
import { Callout, Caption, Group, Paragraph, TextLink } from '@instinct/files';
import { BACKEND_NOTION_URL } from './config';
import { START, ar } from './lib';
import { BACKEND_WEEKDAYS } from './fines';
import { BackToday } from './ui';

export const BACKEND_DAYS = [
    { id: 'd1', name: 'اليوم الأول', note: 'أساسيات .NET وC# والبيئة' },
    { id: 'd2', name: 'اليوم التاني', note: 'قواعد البيانات وSQL' },
    { id: 'd3', name: 'اليوم التالت', note: 'قواعد البيانات (تكملة)' },
    { id: 'd4', name: 'مشروع على أول ٣ محاضرات', note: 'مشروع عملي يربط التلات أيام' },
];

const DAY_NAMES = ['الأحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة', 'السبت'];

/** Which page of the backend file a scheduled day is on.
    One step per week from the plan start: week 1 = اليوم الأول, then التاني,
    then التالت, and from week 4 on it stays on the project. */
export function backendSession(dateIso: string): { index: number; page: typeof BACKEND_DAYS[number]; week: number } {
    const start = Date.UTC(...(START.split('-').map(Number).map((v, i) => (i === 1 ? v - 1 : v)) as [number, number, number]));
    const at = Date.UTC(...(dateIso.split('-').map(Number).map((v, i) => (i === 1 ? v - 1 : v)) as [number, number, number]));
    const week = Math.max(1, Math.floor((at - start) / (7 * 86400000)) + 1);
    const index = Math.min(Math.max(week - 1, 0), BACKEND_DAYS.length - 1);
    return { index, page: BACKEND_DAYS[index], week };
}

export function isBackendDay(weekday: number): boolean {
    return BACKEND_WEEKDAYS.includes(weekday);
}

/** The one backend task for a scheduled day. */
export function BackendCard({ dateIso, done, onToggle }: { dateIso: string; done: boolean; onToggle: () => void }) {
    return <section className={`enpl-backend${done ? ' is-done' : ''}`}>
        <div className="enpl-backend-head">
            <span className="enpl-backend-kicker">مسار الباك اند</span>
            <span className="enpl-backend-day">.NET Backend</span>
        </div>
        <button
            type="button"
            className="enpl-check enpl-backend-check"
            aria-pressed={done}
            aria-label={done ? 'إلغاء تسجيل يوم الباك اند' : 'تم يوم الباك اند'}
            onClick={onToggle}
        ><span aria-hidden="true">✓</span></button>
        <div className="enpl-backend-body">
            <p className="enpl-backend-title">كمّل اليوم اللي بعده في ملف الباك اند</p>
            <p className="enpl-backend-note">التراك ده ٣ أيام في الأسبوع بس: الأحد والأربع والجمعة.</p>
            <ul className="enpl-links">
                <li><TextLink href={BACKEND_NOTION_URL}>افتح ملف الباك اند</TextLink></li>
            </ul>
        </div>
    </section>;
}

export function BackendView({ doneDays }: { doneDays: Record<string, boolean> }) {
    const finished = BACKEND_DAYS.filter((d) => doneDays[d.id]).length;
    return <>
        <BackToday />
        <Group label="باك اند" heading="مسار الباك اند (.NET)">
            <Paragraph>تراك منفصل عن الإنجليزي: ٣ أيام في الأسبوع، الأحد والأربع والجمعة. باقي الأيام مفيش مهام باك اند خالص، عشان تفضل مركز على الإنجليزي.</Paragraph>
            <Callout title="الملف الأصلي" tone="note">
                <Paragraph>الخطة كلها موجودة في ملف الباك اند على نوشن: «الملف الكبير — تراك الباك اند (.NET Backend)». فيه قسم قواعد البيانات بأربع صفحات، وقسم C# لسه فاضي.</Paragraph>
                <TextLink href={BACKEND_NOTION_URL}>افتح ملف الباك اند على نوشن</TextLink>
            </Callout>
        </Group>

        <Group label={`${ar(finished)} من ${ar(BACKEND_DAYS.length)}`} heading="الأيام اللي في الملف">
            <ul className="enpl-backendlist">
                {BACKEND_DAYS.map((d, i) => <li key={d.id} className={doneDays[d.id] ? 'is-done' : ''}>
                    <span className="enpl-backendnum">{ar(i + 1)}</span>
                    <span className="enpl-backendname">{d.name}</span>
                    <span className="enpl-backendnote">{d.note}</span>
                    <span className="enpl-backendstate">{doneDays[d.id] ? 'تم' : 'لسه'}</span>
                </li>)}
            </ul>
            <Caption>الأيام اللي بتتعلّم عليها هنا هي اللي بتغذي غرامات الباك اند: غياب واحد مسموح في الأسبوع، وبعد كده ٥٠ جنيه لكل غياب.</Caption>
        </Group>

        <Group label="الجدول" heading="أيام الباك اند في الأسبوع">
            <div className="enpl-backendweek">
                {DAY_NAMES.map((name, i) => <div key={name} className={`enpl-backendpill${isBackendDay(i) ? ' is-on' : ''}`}>
                    <span>{name}</span>
                </div>)}
            </div>
        </Group>
    </>;
}
