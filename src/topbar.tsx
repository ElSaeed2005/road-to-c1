import React, { useEffect, useRef, useState } from 'react';

/* Sticky study bar: big session timer, Arabic date, brand. Timer keeps its state
   across reloads and feeds the "hours done" tile. */

type Session = { running: boolean; startedAt: number | null; accumulated: number };

const SESSION_KEY = 'enpl.session.v1';
const DAILY_KEY = 'enpl.sessions.v1';

function readSession(): Session {
    try {
        const raw = localStorage.getItem(SESSION_KEY);
        if (raw) return JSON.parse(raw) as Session;
    } catch (err) { /* ignore */ }
    return { running: false, startedAt: null, accumulated: 0 };
}

function writeSession(s: Session): void {
    try { localStorage.setItem(SESSION_KEY, JSON.stringify(s)); } catch (err) { /* ignore */ }
}

function readDaily(): Record<string, number> {
    try {
        const raw = localStorage.getItem(DAILY_KEY);
        if (raw) return JSON.parse(raw) as Record<string, number>;
    } catch (err) { /* ignore */ }
    return {};
}

function writeDaily(d: Record<string, number>): void {
    try { localStorage.setItem(DAILY_KEY, JSON.stringify(d)); } catch (err) { /* ignore */ }
}

export function cairoToday(): string {
    return new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit',
    }).format(new Date());
}

function elapsedOf(s: Session): number {
    return s.accumulated + (s.running && s.startedAt ? Math.max(0, Date.now() - s.startedAt) / 1000 : 0);
}

function clock(total: number): string {
    const t = Math.max(0, Math.floor(total));
    const h = String(Math.floor(t / 3600)).padStart(2, '0');
    const m = String(Math.floor((t % 3600) / 60)).padStart(2, '0');
    const s = String(t % 60).padStart(2, '0');
    return `${h}:${m}:${s}`;
}

const AR_DAYS = ['الأحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة', 'السبت'];
const AR_MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

function arabicDate(): string {
    const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Africa/Cairo', weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric',
    }).formatToParts(new Date());
    const get = (t: string) => (parts.find((p) => p.type === t) || {}).value || '';
    const day = Number(get('day'));
    const month = Number(get('month'));
    const year = get('year');
    const wd = get('weekday');
    const idx = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(wd);
    const ar = (v: number | string) => String(v).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);
    return `${AR_DAYS[idx >= 0 ? idx : 0]} ${ar(day)} ${AR_MONTHS[month - 1]} ${ar(year)}`;
}

export function Logo() {
    return <div className="enpl-logo">
        <span className="enpl-logo-tile" aria-hidden="true">¢1</span>
        <span className="enpl-logo-text">
            <span className="enpl-logo-word">яσυтє тσ ¢1</span>
            <span className="enpl-logo-sub">خطة الإنجليزي · ٢٣٢ يوم</span>
        </span>
    </div>;
}

export function TopBar({ onSessionMinutes, children }: { onSessionMinutes: (hours: number) => void; children?: React.ReactNode }) {
    const [session, setSession] = useState<Session>(readSession);
    const [tick, setTick] = useState(0);
    const lastCommitted = useRef<number>(elapsedOf(readSession()));

    useEffect(() => {
        const id = window.setInterval(() => setTick((t) => t + 1), 1000);
        return () => window.clearInterval(id);
    }, []);

    useEffect(() => {
        if (!session.running) return;
        const id = window.setInterval(() => setTick((t) => t + 1), 1000);
        return () => window.clearInterval(id);
    }, [session.running]);

    const elapsed = elapsedOf(session) + (session.running ? 0 : 0);

    // commit finished seconds into today's total
    const commit = (seconds: number) => {
        if (seconds <= 0) return;
        const daily = readDaily();
        const today = cairoToday();
        daily[today] = (daily[today] || 0) + seconds;
        writeDaily(daily);
        const mins = Object.values(daily).reduce((sum, v) => sum + v, 0) / 3600;
        onSessionMinutes(mins);
    };

    useEffect(() => {
        const daily = readDaily();
        const hours = Object.values(daily).reduce((sum, v) => sum + v, 0) / 3600;
        onSessionMinutes(hours);
    }, []);

    const start = () => {
        const next: Session = { running: true, startedAt: Date.now(), accumulated: session.accumulated };
        setSession(next);
        writeSession(next);
    };

    const pause = () => {
        const now = elapsedOf(session);
        const next: Session = { running: false, startedAt: null, accumulated: now };
        setSession(next);
        writeSession(next);
        commit(now - lastCommitted.current);
        lastCommitted.current = now;
    };

    const reset = () => {
        const now = elapsedOf(session);
        commit(now - lastCommitted.current);
        lastCommitted.current = 0;
        const next: Session = { running: false, startedAt: null, accumulated: 0 };
        setSession(next);
        writeSession(next);
    };

    return <header className="enpl-topbar">
        <div className="enpl-topbar-side enpl-topbar-left">
            <span className="enpl-topbar-clock" aria-live="off">{clock(elapsed)}</span>
            <span className="enpl-topbar-date">{arabicDate()}</span>
        </div>
        <div className="enpl-topbar-brand">
            <Logo />
        </div>
        <div className="enpl-topbar-actions">
            <button
                type="button"
                className={`enpl-topbar-btn is-primary${session.running ? ' is-running' : ''}`}
                onClick={session.running ? pause : start}
                aria-label={session.running ? 'إيقاف مؤقت' : 'تشغيل'}
            >{session.running ? 'إيقاف' : 'تشغيل'}</button>
            <button type="button" className="enpl-topbar-btn" onClick={reset} aria-label="تصفير">تصفير</button>
        </div>
        {children ? <div className="enpl-topbar-extra">{children}</div> : null}
    </header>;
}
