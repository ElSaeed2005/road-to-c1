import React from 'react';
import { DAYS, Day, END, START, TOTAL, ar, arIsoDate, tasksDoneFor } from './lib';

const DOW = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

function dowOf(day: Day): number {
    const [y, m, d] = String(day.date).split('-').map(Number);
    return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

function levelOf(day: Day, done: Record<string, boolean>, today: number): number {
    if (day.n > today) return -1;
    const total = day.tasks.length;
    if (!total) return 0;
    const finished = tasksDoneFor(done, day);
    if (finished === 0) return 0;
    const pct = finished / total;
    if (pct <= 0.25) return 1;
    if (pct <= 0.5) return 2;
    if (pct <= 0.75) return 3;
    return 4;
}

export function Heatmap({ today, done }: { today: number; done: Record<string, boolean> }) {
    const cells: (Day | null)[] = [];
    const first = DAYS[0];
    if (!first) return null;
    for (let i = 0; i < dowOf(first); i += 1) cells.push(null);
    DAYS.forEach((d) => cells.push(d));
    while (cells.length % 7 !== 0) cells.push(null);

    const columns: (Day | null)[][] = [];
    for (let i = 0; i < cells.length; i += 7) columns.push(cells.slice(i, i + 7));

    let lastMonth = '';
    const monthLabels = columns.map((col) => {
        const d = col.find((c) => c);
        if (!d) return '';
        const key = `${d.mon} ${d.year}`;
        if (key === lastMonth) return '';
        lastMonth = key;
        return d.mon;
    });

    const activeDays = DAYS.filter((d) => d.n <= today && tasksDoneFor(done, d) > 0).length;

    return <section className="enpl-heat" aria-label="خريطة النشاط">
        <div className="enpl-heat-head">
            <span className="enpl-heat-title">خريطة النشاط</span>
            <span className="enpl-heat-meta">{arIsoDate(START)} — {arIsoDate(END)}</span>
        </div>
        <div className="enpl-heat-scroll">
            <div className="enpl-heat-inner">
                <div className="enpl-heat-days" aria-hidden="true">
                    {DOW.map((d) => <span key={d}>{d}</span>)}
                </div>
                <div>
                    <div className="enpl-heat-months" aria-hidden="true">
                        {monthLabels.map((label, i) => <div className="enpl-heat-mcell" key={i}>
                            {label ? <span>{label}</span> : null}
                        </div>)}
                    </div>
                    <div className="enpl-heat-cols">
                        {columns.map((col, ci) => <div className="enpl-heat-col" key={ci}>
                            {col.map((day, ri) => {
                                if (!day) return <span className="enpl-heat-cell is-out" key={ri} />;
                                const level = levelOf(day, done, today);
                                const finished = tasksDoneFor(done, day);
                                const cls = level < 0 ? 'is-future' : `is-l${level}`;
                                const isToday = day.n === today;
                                const label = level < 0
                                    ? `يوم ${ar(day.n)} · ${day.dow} ${ar(day.dayNum)} ${day.mon} · لسه`
                                    : `يوم ${ar(day.n)} · ${day.dow} ${ar(day.dayNum)} ${day.mon} · ${ar(finished)} من ${ar(day.tasks.length)}`;
                                return <span
                                    key={ri}
                                    className={`enpl-heat-cell ${cls}${isToday ? ' is-today' : ''}`}
                                    style={{ animationDelay: `${Math.min(700, ci * 9 + ri * 2)}ms` }}
                                    title={label}
                                />;
                            })}
                        </div>)}
                    </div>
                </div>
            </div>
        </div>
        <div className="enpl-heat-foot">
            <span className="enpl-heat-count">{ar(activeDays)} يوم فيهم نشاط من {ar(TOTAL)}</span>
            <span className="enpl-heat-legend">
                <span>أقل</span>
                <i className="enpl-heat-cell is-l0" />
                <i className="enpl-heat-cell is-l1" />
                <i className="enpl-heat-cell is-l2" />
                <i className="enpl-heat-cell is-l3" />
                <i className="enpl-heat-cell is-l4" />
                <span>أكثر</span>
            </span>
        </div>
    </section>;
}
